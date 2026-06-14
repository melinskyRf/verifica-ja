import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { getSearchById } from "@/lib/search.functions";
import { SiteHeader } from "@/components/site-header";
import { ScoreGauge } from "@/components/score-gauge";
import { RiskBadge } from "@/components/risk-badge";
import { ReportModal } from "@/components/report-modal";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Flag, Share2, ArrowLeft, CheckCircle2, AlertTriangle, XCircle, Users } from "lucide-react";
import { toast } from "sonner";
import { riskLabel, type RiskLevel } from "@/lib/fraud-utils";

export const Route = createFileRoute("/_authenticated/search/$id")({
  component: SearchResult,
});

const StatusIcon = {
  ok: <CheckCircle2 className="size-5 text-safe" />,
  warning: <AlertTriangle className="size-5 text-warning" />,
  danger: <XCircle className="size-5 text-danger" />,
  unknown: <span className="size-5 inline-block rounded-full bg-muted" />,
} as const;

function SearchResult() {
  const { id } = Route.useParams();
  const fetch = useServerFn(getSearchById);
  const { data, isLoading, error } = useQuery({
    queryKey: ["search", id],
    queryFn: () => fetch({ data: { id } }),
  });
  const [reportOpen, setReportOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <SiteHeader />
        <div className="flex-1 flex items-center justify-center text-muted-foreground">Carregando resultado...</div>
      </div>
    );
  }
  if (error || !data) {
    return (
      <div className="min-h-screen flex flex-col">
        <SiteHeader />
        <div className="flex-1 flex items-center justify-center text-muted-foreground">Não foi possível carregar.</div>
      </div>
    );
  }

  const result = data.result_data as any;
  const level: RiskLevel = data.risk_level as RiskLevel;
  const breakdown: any[] = result.breakdown ?? [];
  const community = result.communityReports;

  const summary =
    level === "safe"
      ? "Baixo risco de fraude detectado. Ainda assim, sempre confirme a identidade pessoalmente."
      : level === "warning"
        ? "Encontramos sinais de alerta. Tome cuidado extra antes de prosseguir."
        : "Atenção máxima. Esta entrada apresenta múltiplos indícios de fraude.";

  function share() {
    if (!data) return;
    const text = `Verifiquei *${data.search_value_masked}* no VerificaJá: ${riskLabel(level)} (score ${data.score}/100). Confira: ${window.location.href}`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  }

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-8">
        <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="size-4" /> Voltar ao painel
        </Link>

        <div className="bg-surface rounded-3xl border border-border p-6 sm:p-8 shadow-card">
          <div className="flex flex-col sm:flex-row gap-8 items-center sm:items-start">
            <ScoreGauge score={data.score} riskLevel={level} />
            <div className="flex-1 text-center sm:text-left">
              <RiskBadge level={level} size="lg" />
              <h1 className="text-2xl sm:text-3xl font-bold mt-4">{data.search_value_masked}</h1>
              <p className="text-muted-foreground mt-1 text-sm">
                {data.search_type === "phone" ? "Telefone" : data.search_type === "cpf" ? "CPF/CNPJ" : data.search_type === "email" ? "Email" : "Chave PIX"}
                {" · "}{new Date(data.created_at).toLocaleString("pt-BR")}
              </p>
              <p className="mt-4">{summary}</p>
            </div>
          </div>

          {community && (
            <div className="mt-6 p-4 rounded-2xl border-2 border-danger/30 bg-danger/5 flex items-start gap-3">
              <Users className="size-5 text-danger shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-danger">Denúncias da comunidade</p>
                <p className="text-sm mt-0.5">
                  Reportado <strong>{community.report_count}x</strong> como{" "}
                  <strong>{community.fraud_type}</strong>.
                </p>
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-col sm:flex-row gap-2">
            <button
              onClick={() => setReportOpen(true)}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-danger/30 text-danger font-semibold hover:bg-danger/10 transition-colors"
            >
              <Flag className="size-5" /> Denunciar como golpe
            </button>
            <button
              onClick={share}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-input font-semibold hover:bg-muted transition-colors"
            >
              <Share2 className="size-5" /> Compartilhar no WhatsApp
            </button>
          </div>
        </div>

        {/* Breakdown */}
        <section className="mt-8">
          <h2 className="font-semibold mb-3">Detalhes por fonte</h2>
          <div className="bg-surface rounded-2xl border border-border overflow-hidden">
            <Accordion type="multiple" className="w-full">
              {breakdown.map((b, i) => (
                <AccordionItem key={b.source ?? i} value={`item-${i}`} className="border-b last:border-b-0 px-4">
                  <AccordionTrigger className="hover:no-underline py-4">
                    <div className="flex items-center gap-3 flex-1 text-left">
                      {StatusIcon[b.status as keyof typeof StatusIcon] ?? StatusIcon.unknown}
                      <div className="flex-1">
                        <div className="font-medium">{b.label}</div>
                        <div className="text-xs text-muted-foreground">peso {b.weight}%</div>
                      </div>
                      <div className="text-sm font-semibold tabular-nums mr-2">{b.score}</div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground pb-4 pl-8">
                    {b.details}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      </main>

      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        value={data.search_value_masked}
        masked={data.search_value_masked}
      />
    </div>
  );
}
