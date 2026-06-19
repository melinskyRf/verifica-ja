import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { detectSearchType, maskValue, normalizeValue } from "./fraud-utils";

// Server-only HMAC. Uses CRYPT_SECRET if available, falls back to project ref.
async function hashValue(normalized: string): Promise<string> {
  const { createHmac } = await import("crypto");
  const secret = process.env.CRYPT_SECRET ?? process.env.SUPABASE_PROJECT_ID ?? "verificaja-dev-salt";
  return createHmac("sha256", secret).update(normalized).digest("hex");
}

export const runSearch = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { value: string }) =>
    z.object({ value: z.string().trim().min(3).max(200) }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const apis = await import("./apis/mock.server");
    const { calculateScore } = await import("./score-engine.server");

    const searchType = detectSearchType(data.value);
    if (searchType === "unknown") {
      throw new Error("Formato não reconhecido. Digite telefone, CPF, email ou chave PIX.");
    }

    // Rate limit: máx 20 consultas/min e 1 a cada 1.5s
    const sinceMin = new Date(Date.now() - 60_000).toISOString();
    const { data: recent } = await supabase
      .from("searches")
      .select("created_at")
      .eq("user_id", userId)
      .gt("created_at", sinceMin)
      .order("created_at", { ascending: false })
      .limit(20);
    if (recent && recent.length >= 20) {
      throw new Error("RATE_LIMIT: Muitas consultas em pouco tempo. Aguarde um minuto.");
    }
    if (recent && recent[0] && Date.now() - new Date(recent[0].created_at).getTime() < 1500) {
      throw new Error("RATE_LIMIT: Aguarde um instante antes da próxima consulta.");
    }

    // Check credits (plano ilimitado pula)
    const { data: profile, error: profileErr } = await supabase
      .from("profiles")
      .select("credits, plan")
      .eq("id", userId)
      .single();
    if (profileErr || !profile) throw new Error("Perfil não encontrado.");
    const isUnlimited = profile.plan === "unlimited";
    if (!isUnlimited && profile.credits <= 0) {
      throw new Error("NO_CREDITS: Sem créditos disponíveis. Faça upgrade do plano ou compre um pacote.");
    }

    const normalized = normalizeValue(data.value, searchType);
    const valueHash = await hashValue(normalized);
    const masked = maskValue(data.value, searchType);

    // Community reports (always live)
    const { data: community } = await supabaseAdmin
      .from("community_reports")
      .select("report_count, fraud_type, last_reported_at")
      .eq("target_value_hash", valueHash)
      .maybeSingle();

    // Cache check
    const { data: cached } = await supabaseAdmin
      .from("score_cache")
      .select("*")
      .eq("search_value_hash", valueHash)
      .gt("expires_at", new Date().toISOString())
      .maybeSingle();

    let finalResult: any;

    if (cached) {
      finalResult = {
        searchType,
        score: cached.score,
        riskLevel: cached.risk_level,
        breakdown: (cached.raw_results as any).breakdown,
        communityReports: community,
        fromCache: true,
      };
    } else {
      // Fan-out to APIs in parallel
      let apiResults: Record<string, any> = {};
      if (searchType === "phone") {
        const [ipqs, tc, wa] = await Promise.allSettled([
          apis.checkIPQSPhone(normalized),
          apis.checkTruecaller(normalized),
          apis.checkWhatsApp(normalized),
        ]);
        apiResults = {
          ipqs: ipqs.status === "fulfilled" ? ipqs.value : null,
          truecaller: tc.status === "fulfilled" ? tc.value : null,
          whapi: wa.status === "fulfilled" ? wa.value : null,
        };
      } else if (searchType === "cpf") {
        const [rec, bd, dj, sc] = await Promise.allSettled([
          apis.checkReceitaFederal(normalized),
          apis.checkBigDataCorp(normalized),
          apis.checkDataJud(normalized),
          apis.checkOpenSanctions(normalized),
        ]);
        apiResults = {
          receita: rec.status === "fulfilled" ? rec.value : null,
          bigdata: bd.status === "fulfilled" ? bd.value : null,
          datajud: dj.status === "fulfilled" ? dj.value : null,
          sanctions: sc.status === "fulfilled" ? sc.value : null,
        };
      } else if (searchType === "email") {
        const [ab, hi] = await Promise.allSettled([
          apis.checkAbstractEmail(normalized),
          apis.checkHIBP(normalized),
        ]);
        apiResults = {
          abstract: ab.status === "fulfilled" ? ab.value : null,
          hibp: hi.status === "fulfilled" ? hi.value : null,
        };
      } else if (searchType === "pix_key") {
        const [pk, sc] = await Promise.allSettled([
          apis.checkPixKey(normalized),
          apis.checkOpenSanctions(normalized),
        ]);
        apiResults = {
          pix: pk.status === "fulfilled" ? pk.value : null,
          sanctions: sc.status === "fulfilled" ? sc.value : null,
        };
      }

      const { score, riskLevel, breakdown } = calculateScore({
        searchType,
        apiResults,
        communityReports: community ?? null,
      });

      finalResult = { searchType, score, riskLevel, breakdown, communityReports: community };

      // Persist cache (24h)
      await supabaseAdmin.from("score_cache").upsert(
        {
          search_value_hash: valueHash,
          search_type: searchType,
          score,
          risk_level: riskLevel,
          raw_results: { breakdown, apiResults } as any,
          expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        },
        { onConflict: "search_value_hash" },
      );
    }

    // Persist user-facing search record (RLS-scoped)
    const { data: searchRow, error: insertErr } = await supabase
      .from("searches")
      .insert({
        user_id: userId,
        search_type: searchType,
        search_value_masked: masked,
        search_value_hash: valueHash,
        score: finalResult.score,
        risk_level: finalResult.riskLevel,
        result_data: finalResult as any,
        credits_used: isUnlimited ? 0 : 1,
      })
      .select("id")
      .single();
    if (insertErr) throw new Error(insertErr.message);

    // Debit credit + log transaction (skip se ilimitado)
    if (!isUnlimited) {
      await supabase
        .from("profiles")
        .update({ credits: profile.credits - 1 })
        .eq("id", userId);
      await supabase.from("credit_transactions").insert({
        user_id: userId,
        type: "use",
        amount: -1,
        description: `Consulta de ${searchType}`,
      });
    }

    return {
      searchId: searchRow.id,
      creditsRemaining: isUnlimited ? Infinity : profile.credits - 1,
      masked,
      ...finalResult,
    };
  });

const PACKS: Record<number, { credits: number; priceCents: number; label: string }> = {
  10: { credits: 10, priceCents: 990, label: "Pacote 10 consultas" },
  20: { credits: 20, priceCents: 1990, label: "Pacote 20 consultas" },
  35: { credits: 35, priceCents: 3590, label: "Pacote 35 consultas" },
};

export const purchasePack = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { packSize: 10 | 20 | 35 }) =>
    z.object({ packSize: z.union([z.literal(10), z.literal(20), z.literal(35)]) }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const pack = PACKS[data.packSize];
    if (!pack) throw new Error("Pacote inválido.");

    const { data: profile, error } = await supabase
      .from("profiles")
      .select("credits")
      .eq("id", userId)
      .single();
    if (error || !profile) throw new Error("Perfil não encontrado.");

    // TODO: integração real com Stripe/PIX. Por ora, crédito imediato (modo dev).
    await supabase
      .from("profiles")
      .update({ credits: profile.credits + pack.credits })
      .eq("id", userId);
    await supabase.from("credit_transactions").insert({
      user_id: userId,
      type: "purchase",
      amount: pack.credits,
      description: `${pack.label} (R$ ${(pack.priceCents / 100).toFixed(2).replace(".", ",")})`,
    });

    return { ok: true, creditsAdded: pack.credits, newBalance: profile.credits + pack.credits };
  });


export const submitReport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: { value?: string; searchId?: string; fraudType: string; description?: string }) =>
      z
        .object({
          value: z.string().trim().min(3).max(200).optional(),
          searchId: z.string().uuid().optional(),
          fraudType: z.string().min(1).max(40),
          description: z.string().max(500).optional(),
        })
        .refine((d) => d.value || d.searchId, {
          message: "Informe um valor ou searchId.",
        })
        .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { userId, supabase } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    let searchType: ReturnType<typeof detectSearchType>;
    let valueHash: string;
    let masked: string;

    if (data.searchId) {
      // Denúncia a partir de uma consulta existente — usa o hash já gravado
      const { data: row, error } = await supabase
        .from("searches")
        .select("search_type, search_value_hash, search_value_masked")
        .eq("id", data.searchId)
        .eq("user_id", userId)
        .single();
      if (error || !row) throw new Error("Consulta não encontrada.");
      searchType = row.search_type as any;
      valueHash = row.search_value_hash;
      masked = row.search_value_masked;
    } else {
      const value = data.value!;
      searchType = detectSearchType(value);
      if (searchType === "unknown") throw new Error("Formato inválido.");
      const normalized = normalizeValue(value, searchType);
      valueHash = await hashValue(normalized);
      masked = maskValue(value, searchType);
    }

    const { data: existing } = await supabaseAdmin
      .from("community_reports")
      .select("id, report_count")
      .eq("target_value_hash", valueHash)
      .maybeSingle();

    if (existing) {
      await supabaseAdmin
        .from("community_reports")
        .update({
          report_count: existing.report_count + 1,
          last_reported_at: new Date().toISOString(),
          fraud_type: data.fraudType,
        })
        .eq("id", existing.id);
    } else {
      await supabaseAdmin.from("community_reports").insert({
        reported_by: userId,
        target_type: searchType,
        target_value_hash: valueHash,
        target_value_masked: masked,
        fraud_type: data.fraudType,
        description: data.description ?? null,
      });
    }

    // Invalidate cache so next search reflects the new community signal
    await supabaseAdmin.from("score_cache").delete().eq("search_value_hash", valueHash);
    return { ok: true };
  });

export const getDashboardData = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const [profileRes, searchesRes, statsRes] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).single(),
      supabase
        .from("searches")
        .select("id, search_type, search_value_masked, score, risk_level, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(20),
      supabase
        .from("searches")
        .select("risk_level", { count: "exact" })
        .eq("user_id", userId),
    ]);
    if (profileRes.error) throw new Error(profileRes.error.message);
    const allRiskRows = statsRes.data ?? [];
    return {
      profile: profileRes.data,
      searches: searchesRes.data ?? [],
      stats: {
        total: allRiskRows.length,
        alerts: allRiskRows.filter((r: any) => r.risk_level !== "safe").length,
      },
    };
  });

export const getSearchById = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: row, error } = await supabase
      .from("searches")
      .select("*")
      .eq("id", data.id)
      .eq("user_id", userId)
      .single();
    if (error || !row) throw new Error("Consulta não encontrada.");
    return row;
  });
