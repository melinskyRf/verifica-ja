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
import {
  Flag,
  Share2,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Users,
  Phone,
  Mail,
  IdCard,
  KeyRound,
  Clock,
  Database,
  ShieldCheck,
  Eye,
  Copy,
  Info,
} from "lucide-react";
import { toast } from "sonner";
import { riskLabel, type RiskLevel } from "@/lib/fraud-utils";

export const Route = createFileRoute("/_authenticated/search/$id")({
  component: SearchResult,
});

const STATUS_META = {
  ok: { icon: <CheckCircle2 className="size-5 text-safe" />, color: "var(--safe)", text: "Seguro" },
  warning: { icon: <AlertTriangle className="size-5 text-warning" />, color: "var(--warning)", text: "Atenção" },
  danger: { icon: <XCircle className="size-5 text-danger" />, color: "var(--danger)", text: "Risco" },
  unknown: { icon: <Info className="size-5 text-muted-foreground" />, color: "var(--muted-foreground)", text: "—" },
} as const;

const TYPE_LABEL: Record<string, { label: string; Icon: typeof Phone }> = {
  phone: { label: "Telefone", Icon: Phone },
  cpf: { label: "CPF / CNPJ", Icon: IdCard },
  email: { label: "Email", Icon: Mail },
  pix_key: { label: "Chave PIX", Icon: KeyRound },
};

function SearchResult() {
  const { id } = Route.useParams();
  const fetchFn = useServerFn(getSearchById);
  const { data, isLoading, error } = useQuery({
    queryKey: ["search", id],
    queryFn: () => fetchFn({ data: { id } }),
  });
  const [reportOpen, setReportOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <SiteHeader />
        <div className="flex-1 flex items-center justify-center text-muted-foreground">Carregando resultado…</div>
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
  const breakdown: any[] = result?.breakdown ?? [];
  const community = result?.communityReports;
  const typeMeta = TYPE_LABEL[data.search_type] ?? { label: data.search_type, Icon: Info };

  const counts = breakdown.reduce(
    (acc, b) => {
      const k = (b.status as keyof typeof STATUS_META) ?? "unknown";
      acc[k] = (acc[k] ?? 0) + 1;
      return acc;
    },
    { ok: 0, warning: 0, danger: 0, unknown: 0 } as Record<string, number>,
  );

  const summary =
    level === "safe"
      ? "Baixo risco detectado. Ainda assim, sempre confirme a identidade pessoalmente antes de transferir dinheiro."
      : level === "warning"
        ? "Encontramos sinais de alerta. Recomendamos cautela: peça mais informações e prefira métodos rastreáveis."
        : "Atenção máxima. Esta entrada apresenta múltiplos indícios de fraude. Evite qualquer transação.";

  const recommendations =
    level === "safe"
      ? [
          "Confirme a identidade por videochamada antes de fechar negócio.",
          "Prefira pagamentos com proteção (cartão ou PIX com nota fiscal).",
          "Salve o histórico da conversa.",
        ]
      : level === "warning"
        ? [
            "Peça documento com foto e prova de vida em vídeo.",
            "Não faça pagamento antecipado integral.",
            "Pesquise o nome em redes sociais e marketplaces.",
          ]
        : [
            "Não transfira nenhum valor.",
            "Bloqueie o contato e denuncie em https://www.gov.br/anatel/.",
            "Se já pagou, registre BO online e contate seu banco em até 80 minutos.",
          ];

  function share() {
    if (!data) return;
    const text = `Verifiquei *${data.search_value_masked}* no VerificaJá: ${riskLabel(level)} (score ${data.score}/100). Confira: ${window.location.href}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  }

  function copyLink() {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Link copiado");
  }

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="size-4" /> Voltar ao painel
        </Link>

        {/* Hero result card */}
        <div
          className="relative overflow-hidden rounded-3xl border border-border bg-surface p-6 sm:p-10 shadow-card"
          style={{
            backgroundImage: `radial-gradient(ellipse 60% 40% at 50% 0%, color-mix(in oklab, ${STATUS_META[level === "safe" ? "ok" : level === "warning" ? "warning" : "danger"].color} 18%, transparent), transparent 70%)`,
          }}
        >
          <div className="flex flex-col sm:flex-row gap-8 items-center sm:items-start">
            <ScoreGauge score={data.score} riskLevel={level} />
            <div className="flex-1 text-center sm:text-left min-w-0">
              <RiskBadge level={level} size="lg" />
              <div className="mt-4 flex items-center gap-2 sm:justify-start justify-center text-xs text-muted-foreground">
                <typeMeta.Icon className="size-3.5" />
                {typeMeta.label}
                <span className="opacity-50">·</span>
                <Clock className="size-3.5" />
                {new Date(data.created_at).toLocaleString("pt-BR")}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold mt-1.5 font-mono tracking-tight break-all">
                {data.search_value_masked}
              </h1>
              <p className="mt-3 text-muted-foreground">{summary}</p>
            </div>
          </div>

          {/* Quick signal grid */}
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <SignalCard icon={<Database className="size-4" />} label="Fontes" value={breakdown.length} />
            <SignalCard icon={<CheckCircle2 className="size-4 text-safe" />} label="OK" value={counts.ok} />
            <SignalCard icon={<AlertTriangle className="size-4 text-warning" />} label="Alertas" value={counts.warning} />
            <SignalCard icon={<XCircle className="size-4 text-danger" />} label="Críticos" value={counts.danger} />
          </div>

          {community && (
            <div className="mt-6 p-4 rounded-2xl border-2 border-danger/30 bg-danger/5 flex items-start gap-3">
              <Users className="size-5 text-danger shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-danger">Denúncias da comunidade</p>
                <p className="text-sm mt-0.5">
                  Reportado <strong>{community.report_count}x</strong> como <strong>{community.fraud_type}</strong>
                  {community.last_reported_at && (
                    <> · última em {new Date(community.last_reported_at).toLocaleDateString("pt-BR")}</>
                  )}.
                </p>
              </div>
            </div>
          )}

          <div className="mt-6 grid sm:grid-cols-3 gap-2">
            <button
              onClick={() => setReportOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-danger/40 text-danger font-semibold hover:bg-danger/10 transition-colors"
            >
              <Flag className="size-4" /> Denunciar
            </button>
            <button
              onClick={share}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:brightness-110 transition-all"
            >
              <Share2 className="size-4" /> Compartilhar
            </button>
            <button
              onClick={copyLink}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-border font-semibold hover:bg-muted transition-colors"
            >
              <Copy className="size-4" /> Copiar link
            </button>
          </div>
        </div>

        {/* Recommendations */}
        <section className="mt-8 rounded-2xl border border-border bg-surface p-6">
          <h2 className="font-semibold flex items-center gap-2 mb-4">
            <ShieldCheck className="size-4 text-primary" /> O que fazer agora
          </h2>
          <ul className="space-y-2.5">
            {recommendations.map((r, i) => (
              <li key={i} className="flex items-start gap-3 text-sm">
                <span className="mt-0.5 inline-flex items-center justify-center size-5 rounded-full bg-primary/15 text-primary text-xs font-bold shrink-0">
                  {i + 1}
                </span>
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Breakdown */}
        <section className="mt-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold flex items-center gap-2">
              <Database className="size-4" /> Detalhes por fonte
            </h2>
            <span className="text-xs text-muted-foreground">{breakdown.length} fontes consultadas</span>
          </div>
          <div className="bg-surface rounded-2xl border border-border overflow-hidden">
            <Accordion type="multiple" className="w-full" defaultValue={breakdown.filter((b) => b.status === "danger").map((_, i) => `item-${i}`)}>
              {breakdown.map((b, i) => {
                const meta = STATUS_META[(b.status as keyof typeof STATUS_META) ?? "unknown"];
                return (
                  <AccordionItem key={b.source ?? i} value={`item-${i}`} className="border-b last:border-b-0 px-4">
                    <AccordionTrigger className="hover:no-underline py-4">
                      <div className="flex items-center gap-3 flex-1 text-left">
                        {meta.icon}
                        <div className="flex-1 min-w-0">
                          <div className="font-medium truncate">{b.label}</div>
                          <div className="text-xs text-muted-foreground">peso {b.weight}% no score final</div>
                        </div>
                        <div className="hidden sm:flex items-center gap-2 mr-2 w-32">
                          <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{ width: `${Math.min(b.score, 100)}%`, background: meta.color }}
                            />
                          </div>
                          <span className="text-sm font-semibold tabular-nums w-8 text-right" style={{ color: meta.color }}>
                            {b.score}
                          </span>
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="text-sm pb-4 pl-8 pr-2">
                      <div className="flex items-start gap-2 text-muted-foreground">
                        <Eye className="size-4 mt-0.5 shrink-0" />
                        <span>{b.details}</span>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          </div>
          <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1.5">
            <Info className="size-3" /> Score calculado pela média ponderada das fontes. 0 = seguro · 100 = alto risco.
          </p>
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

function SignalCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="rounded-xl border border-border bg-background/40 backdrop-blur p-3">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {icon} {label}
      </div>
      <div className="text-2xl font-bold tabular-nums mt-1">{value}</div>
    </div>
  );
}
