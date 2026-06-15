import { createFileRoute, useRouter, useSearch, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { runSearch, getDashboardData } from "@/lib/search.functions";
import { SearchBar } from "@/components/search-bar";
import { SiteHeader } from "@/components/site-header";
import { RiskBadge } from "@/components/risk-badge";
import { Zap, History, AlertTriangle, ArrowUpRight, Sparkles } from "lucide-react";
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
    onError: (e) => toast.error((e as Error).message),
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
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8 sm:py-12">
        {/* Hero card */}
        <div
          className="relative overflow-hidden rounded-3xl border border-border bg-surface p-6 sm:p-10 mb-8"
          style={{ backgroundImage: "var(--gradient-hero)" }}
        >
          <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-primary font-semibold mb-2">Painel</p>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                Olá, {profile?.full_name?.split(" ")[0] ?? "amigo(a)"}
              </h1>
              <p className="text-muted-foreground mt-1.5">Verifique qualquer contato antes de fazer negócio.</p>
            </div>
            <Link
              to="/plans"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface border border-border text-sm font-medium hover:border-primary/50 transition-colors"
            >
              Ver planos <ArrowUpRight className="size-4" />
            </Link>
          </div>

          <SearchBar size="hero" loading={mutation.isPending} onSubmit={(v) => mutation.mutate(v)} showExamples />
        </div>

        {/* Stats grid */}
        <div className="grid sm:grid-cols-3 gap-4">
          <StatCard
            icon={<Zap className="size-5" />}
            label="Créditos restantes"
            value={profile?.credits ?? 0}
            sub={`Plano ${profile?.plan ?? "free"}`}
            accent
          />
          <StatCard icon={<History className="size-5" />} label="Consultas feitas" value={stats.total} sub="No total" />
          <StatCard icon={<AlertTriangle className="size-5" />} label="Alertas encontrados" value={stats.alerts} sub="Atenção ou risco" />
        </div>


        {/* History */}
        <section className="mt-10">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <History className="size-4" /> Histórico recente
          </h2>
          {searches.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">
              <Sparkles className="size-8 mx-auto mb-3 text-primary" />
              Nenhuma consulta ainda. Faça sua primeira verificação acima.
            </div>
          ) : (
            <div className="rounded-2xl border border-border bg-surface overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-muted-foreground text-xs uppercase tracking-wider">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium">Valor</th>
                    <th className="text-left px-4 py-3 font-medium hidden sm:table-cell">Tipo</th>
                    <th className="text-left px-4 py-3 font-medium">Risco</th>
                    <th className="text-left px-4 py-3 font-medium hidden md:table-cell">Quando</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {searches.map((s) => (
                    <tr key={s.id} className="border-t border-border hover:bg-muted/30">
                      <td className="px-4 py-3 font-mono text-xs">{s.search_value_masked}</td>
                      <td className="px-4 py-3 hidden sm:table-cell text-muted-foreground">{s.search_type}</td>
                      <td className="px-4 py-3">
                        <RiskBadge level={s.risk_level as any} size="sm" />
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">
                        {new Date(s.created_at).toLocaleString("pt-BR")}
                      </td>
                      <td className="px-4 py-3 text-right">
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
    </div>
  );
}

function StatCard({
  icon, label, value, sub, accent,
}: { icon: React.ReactNode; label: string; value: number | string; sub: string; accent?: boolean }) {
  return (
    <div className={`p-5 rounded-2xl border ${accent ? "bg-primary text-primary-foreground border-primary" : "bg-surface border-border"}`}>
      <div className={`flex items-center gap-2 text-sm ${accent ? "opacity-90" : "text-muted-foreground"}`}>
        {icon} {label}
      </div>
      <div className="text-3xl font-bold mt-2 tabular-nums">{value}</div>
      <div className={`text-xs mt-1 ${accent ? "opacity-80" : "text-muted-foreground"}`}>{sub}</div>
    </div>
  );
}
