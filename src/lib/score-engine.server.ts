import type { SearchType, RiskLevel } from "./fraud-utils";

export interface BreakdownItem {
  source: string;
  label: string;
  score: number;
  weight: number;
  details: string;
  status: "ok" | "warning" | "danger" | "unknown";
}

export interface ScoreInput {
  searchType: SearchType;
  apiResults: Record<string, any>;
  communityReports: { report_count: number; fraud_type: string } | null;
}

export interface ScoreOutput {
  score: number;
  riskLevel: RiskLevel;
  breakdown: BreakdownItem[];
}

function statusFromScore(s: number): "ok" | "warning" | "danger" {
  return s >= 65 ? "danger" : s >= 35 ? "warning" : "ok";
}

export function calculateScore({ searchType, apiResults, communityReports }: ScoreInput): ScoreOutput {
  const breakdown: BreakdownItem[] = [];
  let weighted = 0;
  let totalWeight = 0;

  // Community (weight 25)
  const communityScore = (() => {
    if (!communityReports) return 0;
    const c = communityReports.report_count;
    if (c >= 10) return 95;
    if (c >= 5) return 80;
    if (c >= 2) return 60;
    if (c >= 1) return 40;
    return 0;
  })();
  breakdown.push({
    source: "community",
    label: "Denúncias da comunidade",
    score: communityScore,
    weight: 25,
    details: communityReports
      ? `Reportado ${communityReports.report_count}x — ${communityReports.fraud_type}`
      : "Nenhuma denúncia registrada",
    status: statusFromScore(communityScore),
  });
  weighted += communityScore * 25;
  totalWeight += 25;

  if (searchType === "phone") {
    if (apiResults.ipqs) {
      const s = apiResults.ipqs.fraud_score ?? 0;
      breakdown.push({
        source: "ipqs",
        label: "Score de risco (IPQS)",
        score: s,
        weight: 30,
        details: `${apiResults.ipqs.line_type ?? "?"} · ${apiResults.ipqs.carrier ?? ""}${apiResults.ipqs.recent_abuse ? " · abuso recente" : ""}`,
        status: statusFromScore(s),
      });
      weighted += s * 30;
      totalWeight += 30;
    }
    if (apiResults.truecaller) {
      const s = (apiResults.truecaller.spamScore ?? 0) * 10;
      breakdown.push({
        source: "truecaller",
        label: "Reputação (Truecaller)",
        score: s,
        weight: 20,
        details: apiResults.truecaller.spamType
          ? `Marcado como: ${apiResults.truecaller.spamType}`
          : "Sem marcações de spam",
        status: statusFromScore(s),
      });
      weighted += s * 20;
      totalWeight += 20;
    }
    if (apiResults.whapi) {
      breakdown.push({
        source: "whapi",
        label: "WhatsApp",
        score: 0,
        weight: 5,
        details: apiResults.whapi.hasWhatsApp ? "Número ativo no WhatsApp" : "Número sem WhatsApp",
        status: "ok",
      });
    }
  }

  if (searchType === "cpf") {
    if (apiResults.receita) {
      const sit = apiResults.receita.situacao;
      const s = sit === "CANCELADO" ? 90 : sit === "SUSPENSO" ? 70 : sit === "IRREGULAR" ? 50 : 0;
      breakdown.push({
        source: "receita",
        label: "Receita Federal",
        score: s,
        weight: 20,
        details: `Situação: ${sit}`,
        status: statusFromScore(s),
      });
      weighted += s * 20;
      totalWeight += 20;
    }
    if (apiResults.datajud) {
      const n = apiResults.datajud.totalProcesses ?? 0;
      const s = Math.min(n * 8, 85);
      breakdown.push({
        source: "datajud",
        label: "Processos judiciais (CNJ)",
        score: s,
        weight: 15,
        details: n > 0 ? `${n} processo(s) encontrado(s)` : "Nenhum processo encontrado",
        status: statusFromScore(s),
      });
      weighted += s * 15;
      totalWeight += 15;
    }
    if (apiResults.bigdata) {
      const s = apiResults.bigdata.riskScore ?? 0;
      breakdown.push({
        source: "bigdata",
        label: "Histórico (BigDataCorp)",
        score: s,
        weight: 15,
        details: `Score de risco: ${s}`,
        status: statusFromScore(s),
      });
      weighted += s * 15;
      totalWeight += 15;
    }
    if (apiResults.sanctions) {
      const hit = (apiResults.sanctions.matches?.length ?? 0) > 0;
      const s = hit ? 95 : 0;
      breakdown.push({
        source: "opensanctions",
        label: "Sanções internacionais",
        score: s,
        weight: 10,
        details: hit ? "Encontrado em listas de sanção" : "Não encontrado em listas",
        status: hit ? "danger" : "ok",
      });
      weighted += s * 10;
      totalWeight += 10;
    }
  }

  if (searchType === "email") {
    if (apiResults.abstract) {
      const dis = apiResults.abstract.is_disposable;
      const q = (1 - (apiResults.abstract.quality_score ?? 1)) * 100;
      const s = dis ? 90 : q;
      breakdown.push({
        source: "abstract",
        label: "Validação de email",
        score: s,
        weight: 20,
        details: dis
          ? "Email descartável/temporário"
          : `Qualidade: ${Math.round((apiResults.abstract.quality_score ?? 0) * 100)}%`,
        status: statusFromScore(s),
      });
      weighted += s * 20;
      totalWeight += 20;
    }
    if (apiResults.hibp) {
      const n = apiResults.hibp.length ?? 0;
      const s = Math.min(n * 12, 80);
      breakdown.push({
        source: "hibp",
        label: "Vazamentos de dados",
        score: s,
        weight: 15,
        details: n > 0 ? `Em ${n} vazamento(s) conhecido(s)` : "Sem vazamentos conhecidos",
        status: statusFromScore(s),
      });
      weighted += s * 15;
      totalWeight += 15;
    }
  }

  if (searchType === "pix_key") {
    if (apiResults.pix) {
      breakdown.push({
        source: "pix",
        label: "Chave PIX (DICT)",
        score: apiResults.pix.valid ? 0 : 80,
        weight: 15,
        details: apiResults.pix.valid ? `Chave válida (${apiResults.pix.keyType})` : "Chave não encontrada no DICT",
        status: apiResults.pix.valid ? "ok" : "danger",
      });
      weighted += (apiResults.pix.valid ? 0 : 80) * 15;
      totalWeight += 15;
    }
    if (apiResults.sanctions) {
      const hit = (apiResults.sanctions.matches?.length ?? 0) > 0;
      breakdown.push({
        source: "opensanctions",
        label: "Sanções internacionais",
        score: hit ? 95 : 0,
        weight: 10,
        details: hit ? "Encontrado em listas de sanção" : "Não encontrado em listas",
        status: hit ? "danger" : "ok",
      });
      weighted += (hit ? 95 : 0) * 10;
      totalWeight += 10;
    }
  }

  const score = totalWeight > 0 ? Math.round(weighted / totalWeight) : 0;
  const riskLevel: RiskLevel = score >= 65 ? "danger" : score >= 35 ? "warning" : "safe";
  return { score, riskLevel, breakdown };
}
