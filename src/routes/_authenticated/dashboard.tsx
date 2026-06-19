import { createFileRoute, useRouter, useSearch, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { runSearch, getDashboardData } from "@/lib/search.functions";
import { SearchBar } from "@/components/search-bar";
import { SiteHeader } from "@/components/site-header";
import { RiskBadge } from "@/components/risk-badge";
import { NoCreditsDialog } from "@/components/no-credits-dialog";
import { Zap, History, AlertTriangle, ArrowUpRight, Infinity as InfinityIcon } from "lucide-react";
import { toast } from "sonner";

const search = z.object({ q: z.string().optional() });

export const Route = createFileRoute("/_authenticated/dashboard")({
  validateSearch: (s) => search.parse(s),
  component: Dashboard,
});

function Dashboard() {
  const router = useRouter();
  const { q } = useSearch({ from: "/_authenticated/dashboard" });
  const fetchDashboard = useServerFn(getDashboardData);
  const submit = useServerFn(runSearch);
  const [autoRan, setAutoRan] = useState(false);
  const [blockDialog, setBlockDialog] = useState<{ open: boolean; reason: "no_credits" | "rate_limit"; msg?: string }>({
    open: false,
    reason: "no_credits",
  });

  const { data, refetch } = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => fetchDashboard(),
  });

  const mutation = useMutation({
    mutationFn: (value: string) => submit({ data: { value } }),
    onSuccess: (res) => {
      refetch();
      router.navigate({ to: "/search/$id", params: { id: res.searchId } });
    },
    onError: (e) => {
      const msg = (e as Error).message ?? "";
      if (msg.includes("NO_CREDITS")) {
        setBlockDialog({ open: true, reason: "no_credits", msg: msg.replace("NO_CREDITS:", "").trim() });
      } else if (msg.includes("RATE_LIMIT")) {
        setBlockDialog({ open: true, reason: "rate_limit", msg: msg.replace("RATE_LIMIT:", "").trim() });
      } else {
        toast.error(msg);
      }
    },
  });

  useEffect(() => {
    if (q && !autoRan && !mutation.isPending) {
      setAutoRan(true);
      mutation.mutate(q);
    }
  }, [q, autoRan, mutation]);

  const profile = data?.profile;
  const searches = data?.searches ?? [];
  const stats = data?.stats ?? { total: 0, alerts: 0 };

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-8 sm:py-10">
        <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
          <div>
            <h1 className="font-display text-4xl sm:text-5xl tracking-tight">
              Olá, <em className="text-primary">{profile?.full_name?.split(" ")[0] ?? "amigo(a)"}</em>
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">Verifique qualquer contato antes de fazer negócio.</p>
          </div>
          <Link
            to="/plans"
            className="inline-flex items-center gap-1 px-3 py-2 rounded-md border border-border text-sm font-medium hover:border-primary/50 transition-colors"
          >
            Ver planos <ArrowUpRight className="size-4" />
          </Link>
        </div>

        {profile && profile.plan !== "unlimited" && profile.credits <= 0 && (
          <div className="mb-4 p-4 rounded-xl border border-warning/30 bg-warning/5 flex items-start gap-3">
            <AlertTriangle className="size-5 text-warning shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-warning">Você ficou sem créditos</p>
              <p className="text-xs text-muted-foreground mt-0.5">Compre um pacote ou assine o plano Ilimitado.</p>
            </div>
            <Link to="/plans" className="px-3 py-1.5 rounded-md bg-warning text-warning-foreground text-xs font-medium hover:opacity-90 shrink-0">
              Ver planos
            </Link>
          </div>
        )}

        <SearchBar size="hero" loading={mutation.isPending} onSubmit={(v) => mutation.mutate(v)} showExamples />

        <div className="grid sm:grid-cols-3 gap-4 mt-8">
          <StatCard
            icon={profile?.plan === "unlimited" ? <InfinityIcon className="size-4 text-primary" /> : <Zap className="size-4" />}
            label="Créditos restantes"
            value={profile?.plan === "unlimited" ? "∞" : (profile?.credits ?? 0)}
            sub={`Plano ${profile?.plan ?? "free"}`}
          />
          <StatCard icon={<History className="size-4" />} label="Consultas feitas" value={stats.total} sub="No total" />
          <StatCard icon={<AlertTriangle className="size-4" />} label="Alertas" value={stats.alerts} sub="Atenção ou risco" />
        </div>


        <section className="mt-10">
          <h2 className="text-sm font-semibold mb-3 flex items-center gap-2 text-muted-foreground uppercase tracking-wider">
            <History className="size-4" /> Histórico
          </h2>
          {searches.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-8 text-center text-muted-foreground text-sm">
              Nenhuma consulta ainda. Faça sua primeira verificação acima.
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-surface overflow-hidden">
              <table className="w-full text-sm">
                <thead className="text-muted-foreground text-xs uppercase tracking-wider border-b border-border">
                  <tr>
                    <th className="text-left px-4 py-2.5 font-medium">Valor</th>
                    <th className="text-left px-4 py-2.5 font-medium hidden sm:table-cell">Tipo</th>
                    <th className="text-left px-4 py-2.5 font-medium">Risco</th>
                    <th className="text-left px-4 py-2.5 font-medium hidden md:table-cell">Data</th>
                    <th className="px-4 py-2.5" />
                  </tr>
                </thead>
                <tbody>
                  {searches.map((s) => (
                    <tr key={s.id} className="border-b last:border-b-0 border-border hover:bg-muted/20">
                      <td className="px-4 py-2.5 font-mono text-xs">{s.search_value_masked}</td>
                      <td className="px-4 py-2.5 hidden sm:table-cell text-muted-foreground">{s.search_type}</td>
                      <td className="px-4 py-2.5">
                        <RiskBadge level={s.risk_level as any} size="sm" />
                      </td>
                      <td className="px-4 py-2.5 hidden md:table-cell text-muted-foreground text-xs">
                        {new Date(s.created_at).toLocaleString("pt-BR")}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <Link to="/search/$id" params={{ id: s.id }} className="text-primary text-sm font-medium hover:underline">
                          Ver
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
      <NoCreditsDialog
        open={blockDialog.open}
        onClose={() => setBlockDialog((s) => ({ ...s, open: false }))}
        reason={blockDialog.reason}
        message={blockDialog.msg}
      />
    </div>
  );
}

function StatCard({
  icon, label, value, sub,
}: { icon: React.ReactNode; label: string; value: number | string; sub: string }) {
  return (
    <div className="p-4 rounded-xl border border-border bg-surface">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        {icon} {label}
      </div>
      <div className="text-2xl font-bold mt-1 tabular-nums">{value}</div>
      <div className="text-xs text-muted-foreground mt-0.5">{sub}</div>
    </div>
  );
}
