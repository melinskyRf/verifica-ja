import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { getSearchById } from "@/lib/search.functions";
import { SiteHeader } from "@/components/site-header";
import { ScoreGauge } from "@/components/score-gauge";
import { RiskBadge } from "@/components/risk-badge";
import { ReportModal } from "@/components/report-modal";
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
  Copy,
  Info,
} from "lucide-react";
import { toast } from "sonner";
import { riskLabel, type RiskLevel } from "@/lib/fraud-utils";

export const Route = createFileRoute("/_authenticated/search/$id")({
  component: SearchResult,
});

const STATUS_META = {
  ok: { icon: <CheckCircle2 className="size-4 text-safe" />, color: "var(--safe)", text: "Seguro" },
  warning: { icon: <AlertTriangle className="size-4 text-warning" />, color: "var(--warning)", text: "Atenção" },
  danger: { icon: <XCircle className="size-4 text-danger" />, color: "var(--danger)", text: "Risco" },
  unknown: { icon: <Info className="size-4 text-muted-foreground" />, color: "var(--muted-foreground)", text: "—" },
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
        <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">Carregando…</div>
      </div>
    );
  }
  if (error || !data) {
    return (
      <div className="min-h-screen flex flex-col">
        <SiteHeader />
        <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">Não foi possível carregar.</div>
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
      ? "Baixo risco detectado. Ainda assim, confirme a identidade pessoalmente antes de transferir."
      : level === "warning"
        ? "Encontramos sinais de alerta. Recomendamos cautela: peça mais informações e prefira métodos rastreáveis."
        : "Atenção máxima. Múltiplos indícios de fraude. Evite qualquer transação.";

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
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-8">
        <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="size-4" /> Voltar ao painel
        </Link>

        <div className="rounded-xl border border-border bg-surface p-5 sm:p-8">
          <div className="flex flex-col gap-5">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <RiskBadge level={level} size="md" />
                <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                  <typeMeta.Icon className="size-3.5" />
                  {typeMeta.label}
                  <span className="opacity-40">·</span>
                  <Clock className="size-3.5" />
                  {new Date(data.created_at).toLocaleString("pt-BR")}
                </div>
                <h1 className="text-xl sm:text-2xl font-bold mt-1 font-mono tracking-tight break-all">
                  {data.search_value_masked}
                </h1>
              </div>
            </div>

            <ScoreGauge score={data.score} riskLevel={level} />

            <p className="text-sm text-muted-foreground leading-relaxed">{summary}</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <Signal label="Fontes" value={breakdown.length} />
              <Signal label="OK" value={counts.ok} color="text-safe" />
              <Signal label="Alertas" value={counts.warning} color="text-warning" />
              <Signal label="Críticos" value={counts.danger} color="text-danger" />
            </div>

            {community && (
              <div className="p-3 rounded-lg border border-danger/20 bg-danger/5 flex items-start gap-2.5">
                <Users className="size-4 text-danger shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-danger">Denúncias da comunidade</p>
                  <p className="text-xs mt-0.5 text-muted-foreground">
                    Reportado <strong className="text-foreground">{community.report_count}x</strong> como <strong className="text-foreground">{community.fraud_type}</strong>
                    {community.last_reported_at && (
                      <> · última em {new Date(community.last_reported_at).toLocaleDateString("pt-BR")}</>
                    )}
                  </p>
                </div>
              </div>
            )}

            <div className="grid sm:grid-cols-3 gap-2 pt-1">
              <button
                onClick={() => setReportOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md border border-danger/30 text-danger text-sm font-medium hover:bg-danger/10 transition-colors"
              >
                <Flag className="size-4" /> Denunciar
              </button>
              <button
                onClick={share}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
              >
                <Share2 className="size-4" /> Compartilhar
              </button>
              <button
                onClick={copyLink}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md border border-border text-sm font-medium hover:bg-muted transition-colors"
              >
                <Copy className="size-4" /> Copiar link
              </button>
            </div>
          </div>
        </div>

        <section className="mt-6 rounded-xl border border-border bg-surface p-5 sm:p-6">
          <h2 className="text-sm font-semibold flex items-center gap-2 mb-4 text-muted-foreground uppercase tracking-wider">
            <ShieldCheck className="size-4 text-primary" /> O que fazer agora
          </h2>
          <ul className="space-y-2">
            {recommendations.map((r, i) => (
              <li key={i} className="flex items-start gap-3 text-sm">
                <span className="mt-0.5 inline-flex items-center justify-center size-5 rounded-full bg-primary/10 text-primary text-[10px] font-bold shrink-0">
                  {i + 1}
                </span>
                <span className="text-muted-foreground">{r}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold flex items-center gap-2 text-muted-foreground uppercase tracking-wider">
              <Database className="size-4" /> Detalhes por fonte
            </h2>
            <span className="text-xs text-muted-foreground">{breakdown.length} fontes</span>
          </div>
          <div className="rounded-xl border border-border bg-surface overflow-hidden">
            {breakdown.map((b, i) => {
              const meta = STATUS_META[(b.status as keyof typeof STATUS_META) ?? "unknown"];
              return (
                <div key={b.source ?? i} className={`px-4 py-3 flex items-center gap-3 ${i > 0 ? "border-t border-border" : ""}`}>
                  {meta.icon}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">{b.label}</div>
                    <div className="text-xs text-muted-foreground">{b.details}</div>
                  </div>
                  <div className="text-xs text-muted-foreground shrink-0">{meta.text}</div>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
            <Info className="size-3" /> Score 0 = seguro · 100 = alto risco.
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

function Signal({ label, value, color }: { label: string; value: number; color?: string }) {
  return (
    <div className="rounded-lg border border-border p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className={`text-xl font-bold tabular-nums mt-0.5 ${color ?? ""}`}>{value}</div>
    </div>
  );
}
