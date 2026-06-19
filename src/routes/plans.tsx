import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Check, Zap, Infinity as InfinityIcon, Sparkles, Loader2 } from "lucide-react";
import { purchasePack } from "@/lib/search.functions";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { CheckoutConfirmDialog } from "@/components/checkout-confirm-dialog";

export const Route = createFileRoute("/plans")({
  head: () => ({
    meta: [
      { title: "Planos — VerificaJá" },
      { name: "description", content: "Plano Ilimitado por R$145/mês ou pacotes avulsos a partir de R$9,90." },
    ],
  }),
  component: Plans,
});

const PLANS = [
  {
    name: "Grátis",
    price: "R$0",
    period: "/mês",
    tagline: "Para experimentar",
    cta: "Começar grátis",
    href: "/auth",
    features: ["3 consultas mensais", "Acesso a todas as fontes", "Denúncias da comunidade"],
  },
  {
    name: "Starter",
    price: "R$47",
    period: "/mês",
    tagline: "Uso pessoal regular",
    cta: "Assinar Starter",
    href: "/auth",
    features: ["50 consultas mensais", "Histórico ilimitado", "Suporte por email"],
  },
  {
    name: "Pro",
    price: "R$97",
    period: "/mês",
    tagline: "Para profissionais",
    cta: "Assinar Pro",
    href: "/auth",
    features: ["200 consultas mensais", "Exportar relatórios em PDF", "Suporte prioritário", "API (em breve)"],
  },
  {
    name: "Ilimitado",
    price: "R$145",
    period: "/mês",
    tagline: "Sem limite de consultas",
    cta: "Assinar Ilimitado",
    href: "/auth",
    featured: true,
    features: [
      "Consultas ilimitadas",
      "Exportar relatórios em PDF",
      "Acesso à API",
      "Suporte dedicado",
      "Sem cobrança por uso",
    ],
  },
];

const PACKS: { uses: 10 | 20 | 35; price: string; per: string; popular?: boolean }[] = [
  { uses: 10, price: "R$9,90", per: "R$0,99 / consulta" },
  { uses: 20, price: "R$19,90", per: "R$1,00 / consulta", popular: true },
  { uses: 35, price: "R$35,90", per: "R$1,03 / consulta" },
];

function Plans() {
  const router = useRouter();
  const buyFn = useServerFn(purchasePack);
  const [pending, setPending] = useState<typeof PACKS[number] | null>(null);

  const { data: currentCredits } = useQuery({
    queryKey: ["plans", "current-credits"],
    queryFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return null;
      const { data } = await supabase.from("profiles").select("credits").eq("id", session.user.id).single();
      return data?.credits ?? 0;
    },
  });

  const buy = useMutation({
    mutationFn: async (packSize: 10 | 20 | 35) => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.navigate({ to: "/auth" });
        throw new Error("Faça login para comprar.");
      }
      return buyFn({ data: { packSize } });
    },
    onSuccess: (res) => {
      toast.success(`+${res.creditsAdded} créditos adicionados! Saldo: ${res.newBalance}`);
      setPending(null);
      router.navigate({ to: "/dashboard" });
    },
    onError: (e) => {
      const msg = (e as Error).message;
      if (!msg.includes("Faça login")) toast.error(msg);
    },
  });

  const openCheckout = async (pk: typeof PACKS[number]) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      router.navigate({ to: "/auth" });
      return;
    }
    setPending(pk);
  };
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 w-full">
        {/* HERO */}
        <section className="relative bg-hero-grain border-b border-border">
          <div className="max-w-6xl mx-auto px-4 py-16 sm:py-24 text-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-border bg-surface/50 text-xs text-muted-foreground mb-6">
              <Sparkles className="size-3 text-primary" />
              Planos transparentes, sem fidelidade
            </div>
            <h1 className="font-display text-5xl sm:text-7xl leading-[0.95] mb-4">
              Escolha como <em className="text-primary">verificar</em>.
            </h1>
            <p className="text-muted-foreground max-w-xl mx-auto text-base">
              Assine um plano mensal ou compre pacotes avulsos. Pague apenas pelo que precisa.
            </p>
          </div>
        </section>

        {/* MONTHLY PLANS */}
        <section className="max-w-6xl mx-auto px-4 py-14 w-full">
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl">Assinaturas mensais</h2>
              <p className="text-sm text-muted-foreground mt-1">Renovação automática. Cancele quando quiser.</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PLANS.map((p) => (
              <div
                key={p.name}
                className={`relative p-6 rounded-2xl border bg-surface flex flex-col transition-all hover:-translate-y-0.5 ${
                  p.featured
                    ? "border-primary/60 shadow-glow bg-gradient-to-b from-surface to-accent/20"
                    : "border-border hover:border-primary/30"
                }`}
              >
                {p.featured && (
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-gradient-primary text-primary-foreground uppercase tracking-wider flex items-center gap-1">
                    <InfinityIcon className="size-3" />
                    Recomendado
                  </span>
                )}
                <h3 className="font-semibold text-base">{p.name}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">{p.tagline}</p>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className={`text-4xl font-bold ${p.featured ? "bg-gradient-primary bg-clip-text text-transparent" : ""}`}>
                    {p.price}
                  </span>
                  <span className="text-muted-foreground text-xs">{p.period}</span>
                </div>
                <ul className="mt-5 space-y-2 text-sm flex-1">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="size-3.5 text-primary mt-0.5 shrink-0" />
                      <span className="text-muted-foreground">{f}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  to={p.href}
                  className={`mt-6 inline-flex items-center justify-center px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    p.featured
                      ? "bg-gradient-primary text-primary-foreground hover:shadow-glow"
                      : "border border-border hover:border-primary/50 hover:bg-accent/30"
                  }`}
                >
                  {p.cta}
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* USAGE PACKS */}
        <section className="border-t border-border bg-surface/30">
          <div className="max-w-6xl mx-auto px-4 py-14 w-full">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs text-primary font-medium mb-2">
                  <Zap className="size-3.5" />
                  Pague pelo uso
                </div>
                <h2 className="font-display text-3xl sm:text-4xl">Pacotes avulsos</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Sem mensalidade. Créditos não expiram em 12 meses.
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              {PACKS.map((pk) => (
                <div
                  key={pk.uses}
                  className={`relative p-6 rounded-2xl border bg-background flex flex-col transition-all hover:-translate-y-0.5 ${
                    pk.popular ? "border-primary/50 shadow-glow" : "border-border hover:border-primary/30"
                  }`}
                >
                  {pk.popular && (
                    <span className="absolute -top-2.5 left-4 px-2 py-0.5 rounded text-[10px] font-semibold bg-primary text-primary-foreground uppercase tracking-wider">
                      Mais vendido
                    </span>
                  )}
                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-5xl">{pk.uses}</span>
                    <span className="text-sm text-muted-foreground">consultas</span>
                  </div>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-2xl font-bold">{pk.price}</span>
                    <span className="text-xs text-muted-foreground">à vista</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{pk.per}</p>
                  <div className="mt-4 p-2.5 rounded-lg bg-accent/20 border border-border text-[11px] text-muted-foreground flex items-center justify-between">
                    <span className="flex items-center gap-1.5"><Zap className="size-3 text-primary" /> 1 crédito / consulta</span>
                    <span className="text-foreground font-medium">{pk.uses} consultas</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openCheckout(pk)}
                    disabled={buy.isPending}
                    className={`mt-3 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all disabled:opacity-60 ${
                      pk.popular
                        ? "bg-gradient-primary text-primary-foreground hover:shadow-glow"
                        : "border border-border hover:border-primary/50 hover:bg-accent/30"
                    }`}
                  >
                    {buy.isPending && buy.variables === pk.uses ? (
                      <><Loader2 className="size-4 animate-spin" /> Processando…</>
                    ) : (
                      "Revisar compra"
                    )}
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-8 p-4 rounded-xl border border-primary/20 bg-accent/20 flex items-start gap-3">
              <InfinityIcon className="size-4 text-primary mt-0.5 shrink-0" />
              <p className="text-sm text-muted-foreground">
                <span className="text-foreground font-medium">Dica:</span> no plano <span className="text-primary font-medium">Ilimitado (R$145/mês)</span> você não precisa comprar pacotes — todas as consultas estão liberadas sem cobrança adicional.
              </p>
            </div>

            <p className="text-center text-xs text-muted-foreground mt-10">
              Pagamento via Stripe e PIX em breve. Comece grátis com 3 consultas.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
      <CheckoutConfirmDialog
        open={!!pending}
        onOpenChange={(o) => !o && !buy.isPending && setPending(null)}
        pack={pending}
        currentCredits={currentCredits}
        isPending={buy.isPending}
        onConfirm={() => pending && buy.mutate(pending.uses)}
      />
    </div>
  );
}
