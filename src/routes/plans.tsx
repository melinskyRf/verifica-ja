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
  { name: "Grátis", price: "R$0", period: "/mês", searches: "3 consultas / mês", featured: false, cta: "Começar", features: ["3 consultas mensais", "Acesso a todas as fontes", "Denúncias da comunidade"] },
  { name: "Starter", price: "R$47", period: "/mês", searches: "50 consultas / mês", featured: false, cta: "Assinar", features: ["50 consultas mensais", "Histórico ilimitado", "Suporte por email"] },
  { name: "Pro", price: "R$97", period: "/mês", searches: "200 consultas / mês", featured: true, cta: "Assinar Pro", features: ["200 consultas mensais", "Exportar relatórios", "Suporte prioritário", "API (em breve)"] },
  { name: "Ilimitado", price: "R$197", period: "/mês", searches: "Sem limite", featured: false, cta: "Assinar", features: ["Consultas ilimitadas", "Acesso à API", "Suporte dedicado"] },
];

function Plans() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 max-w-6xl mx-auto px-4 py-10 sm:py-14 w-full">
        <div className="text-center max-w-xl mx-auto mb-10">
          <h1 className="font-display text-5xl sm:text-6xl mb-3">Planos <em className="text-primary">simples</em>.</h1>
          <p className="text-muted-foreground text-sm">Comece grátis. Faça upgrade conforme cresce o volume.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PLANS.map((p) => (
            <div
              key={p.name}
              className={`relative p-5 rounded-xl border bg-surface flex flex-col ${
                p.featured ? "border-primary/60" : "border-border"
              }`}
            >
              {p.featured && (
                <span className="absolute -top-2.5 left-4 px-2 py-0.5 rounded text-[10px] font-medium bg-primary text-primary-foreground uppercase tracking-wider">
                  Popular
                </span>
              )}
              <h2 className="font-semibold text-base">{p.name}</h2>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-3xl font-bold">{p.price}</span>
                <span className="text-muted-foreground text-xs">{p.period}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">{p.searches}</p>
              <ul className="mt-4 space-y-1.5 text-sm flex-1">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="size-3.5 text-primary mt-0.5 shrink-0" />
                    <span className="text-muted-foreground">{f}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/auth"
                className={`mt-5 inline-flex items-center justify-center px-4 py-2 rounded-md text-sm font-medium transition-opacity hover:opacity-90 ${
                  p.featured ? "bg-primary text-primary-foreground" : "border border-border hover:border-primary/50"
                }`}
              >
                {p.cta}
              </Link>
            </div>
          ))}
        </div>
        <p className="text-center text-xs text-muted-foreground mt-8">
          Pagamento via Stripe e PIX em breve. Por enquanto, todos podem testar com 3 consultas grátis.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
