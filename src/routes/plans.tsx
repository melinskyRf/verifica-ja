import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Check } from "lucide-react";

export const Route = createFileRoute("/plans")({
  head: () => ({
    meta: [
      { title: "Planos — VerificaJá" },
      { name: "description", content: "Escolha o plano ideal: gratuito, Starter, Pro ou Ilimitado." },
    ],
  }),
  component: Plans,
});

const PLANS = [
  { name: "Grátis", price: "R$0", period: "/mês", searches: "3 consultas / mês", featured: false, cta: "Começar grátis", features: ["3 consultas mensais", "Acesso a todas as fontes", "Denúncias da comunidade"] },
  { name: "Starter", price: "R$47", period: "/mês", searches: "50 consultas / mês", featured: false, cta: "Assinar", features: ["50 consultas mensais", "Histórico ilimitado", "Suporte por email"] },
  { name: "Pro", price: "R$97", period: "/mês", searches: "200 consultas / mês", featured: true, cta: "Assinar Pro", features: ["200 consultas mensais", "Exportar relatórios", "Suporte prioritário", "API (em breve)"] },
  { name: "Ilimitado", price: "R$197", period: "/mês", searches: "Sem limite", featured: false, cta: "Assinar", features: ["Consultas ilimitadas", "Acesso à API", "Suporte dedicado"] },
];

function Plans() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 max-w-6xl mx-auto px-4 py-12 sm:py-16 w-full">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold mb-3">Planos para todos os casos</h1>
          <p className="text-muted-foreground">Comece grátis. Faça upgrade conforme cresce o volume.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PLANS.map((p) => (
            <div
              key={p.name}
              className={`relative p-6 rounded-2xl border bg-surface flex flex-col ${
                p.featured ? "border-primary shadow-glow ring-1 ring-primary" : "border-border"
              }`}
            >
              {p.featured && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-semibold">
                  Mais popular
                </span>
              )}
              <h2 className="font-bold text-lg">{p.name}</h2>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-4xl font-bold">{p.price}</span>
                <span className="text-muted-foreground text-sm">{p.period}</span>
              </div>
              <p className="text-sm text-muted-foreground mt-1">{p.searches}</p>
              <ul className="mt-5 space-y-2 text-sm flex-1">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="size-4 text-primary mt-0.5 shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/auth"
                className={`mt-6 inline-flex items-center justify-center px-4 py-2.5 rounded-lg font-semibold transition-opacity hover:opacity-90 ${
                  p.featured ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"
                }`}
              >
                {p.cta}
              </Link>
            </div>
          ))}
        </div>
        <p className="text-center text-xs text-muted-foreground mt-10">
          💳 Pagamento via Stripe e PIX em breve. Por enquanto, todos podem testar com 3 consultas grátis.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
