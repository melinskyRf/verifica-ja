import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Lock, ShieldCheck, Search, Database, Gauge, ChevronDown } from "lucide-react";
import { SearchBar } from "@/components/search-bar";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VerificaJá — Verifique antes de pagar" },
      { name: "description", content: "Saiba em segundos se um telefone, CPF, email ou chave PIX está associado a fraudes e golpes no Brasil." },
      { property: "og:title", content: "VerificaJá — Verifique antes de pagar" },
      { property: "og:description", content: "Antifraude brasileiro: telefone, CPF, email, PIX." },
    ],
  }),
  component: HomePage,
});

const STATS = [
  { value: "2.1M+", label: "Consultas feitas" },
  { value: "87k", label: "Golpes denunciados" },
  { value: "8", label: "Fontes cruzadas" },
  { value: "<2s", label: "Tempo médio" },
];

const FAQ = [
  {
    q: "De onde vêm os dados?",
    a: "Cruzamos Receita Federal, CNJ/DataJud, OpenSanctions, IPQualityScore, Truecaller, HaveIBeenPwned, BigDataCorp e denúncias da própria comunidade.",
  },
  {
    q: "É anônimo?",
    a: "Sim. O valor consultado é criptografado (hash) antes de sair do seu dispositivo. Nenhum CPF ou telefone é armazenado em texto puro.",
  },
  {
    q: "Posso confiar 100% no resultado?",
    a: "Nenhum sistema antifraude é infalível. Use o VerificaJá como um sinal forte, mas confirme sempre a identidade pessoalmente.",
  },
  {
    q: "Quanto custa?",
    a: "Você ganha 3 consultas grátis por mês. Planos pagos começam em R$47/mês para 50 consultas.",
  },
];

function HomePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setLoggedIn(!!data.session));
  }, []);

  async function handleSearch(value: string) {
    setLoading(true);
    if (!loggedIn) {
      router.navigate({ to: "/auth", search: { q: value, redirect: "/dashboard" } as any });
      return;
    }
    router.navigate({ to: "/dashboard", search: { q: value } as any });
  }

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      {/* HERO */}
      <section className="relative bg-hero-grain border-b border-border">
        <div className="max-w-3xl mx-auto px-4 pt-16 pb-20 sm:pt-24 sm:pb-28 text-center">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border bg-surface/60 text-xs text-muted-foreground mb-6">
            <span className="size-1.5 rounded-full bg-safe animate-pulse" />
            Atualizado em tempo real
          </span>

          <h1 className="font-display text-5xl sm:text-7xl leading-[0.95] tracking-tight">
            Verifique <em className="text-primary">antes</em>
            <br />
            de pagar.
          </h1>
          <p className="mt-6 text-base sm:text-lg text-muted-foreground max-w-lg mx-auto leading-relaxed">
            Telefone, CPF, email ou chave PIX. Em segundos você sabe se há histórico de golpe — antes de fechar negócio.
          </p>

          <div className="mt-8 max-w-xl mx-auto">
            <SearchBar size="hero" loading={loading} onSubmit={handleSearch} showExamples />
            <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <Lock className="size-3" /> Dados criptografados · LGPD · 3 consultas grátis
            </p>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="border-b border-border">
        <div className="max-w-5xl mx-auto px-4 py-10 grid grid-cols-2 sm:grid-cols-4 gap-px bg-border rounded-xl overflow-hidden mt-px">
          {STATS.map((s) => (
            <div key={s.label} className="bg-background px-5 py-6 text-center sm:text-left">
              <div className="font-display text-3xl sm:text-4xl tabular-nums bg-gradient-primary bg-clip-text text-transparent">
                {s.value}
              </div>
              <div className="text-[11px] text-muted-foreground mt-1.5 uppercase tracking-[0.12em]">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="max-w-5xl mx-auto px-4 py-16 w-full">
        <h2 className="font-display text-3xl sm:text-4xl mb-10 max-w-lg">
          Como o <em className="text-primary">VerificaJá</em> funciona.
        </h2>
        <div className="grid sm:grid-cols-3 gap-8 sm:gap-6">
          {[
            { n: "01", Icon: Search, title: "Digite", desc: "Cole o telefone, CPF, email ou chave PIX que quer checar." },
            { n: "02", Icon: Database, title: "Cruzamos dados", desc: "Consultamos Receita Federal, CNJ, listas de sanções e denúncias da comunidade." },
            { n: "03", Icon: Gauge, title: "Veja o resultado", desc: "Score de 0 a 100 com indicação clara: seguro, atenção ou alto risco." },
          ].map(({ n, Icon, title, desc }) => (
            <div key={n} className="relative pl-1">
              <div className="flex items-center gap-3 mb-3">
                <span className="font-display text-2xl text-muted-foreground/60">{n}</span>
                <Icon className="size-4 text-primary" />
              </div>
              <h3 className="font-semibold mb-1.5">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SOURCES */}
      <section className="border-t border-border bg-surface/40">
        <div className="max-w-5xl mx-auto px-4 py-10">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-5">Fontes consultadas</p>
          <div className="flex flex-wrap gap-2">
            {["Receita Federal", "CNJ / DataJud", "OpenSanctions", "IPQualityScore", "Truecaller", "HaveIBeenPwned", "BigDataCorp", "Comunidade"].map((s) => (
              <span key={s} className="px-3 py-1.5 rounded-md border border-border bg-background text-sm text-muted-foreground">
                {s}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-4 py-16 w-full border-t border-border">
        <h2 className="font-display text-3xl sm:text-4xl mb-8">
          Perguntas <em className="text-primary">frequentes</em>.
        </h2>
        <div className="space-y-2">
          {FAQ.map((f, i) => {
            const open = openFaq === i;
            return (
              <div key={i} className="border border-border rounded-lg bg-surface/40 overflow-hidden">
                <button
                  onClick={() => setOpenFaq(open ? null : i)}
                  className="w-full flex items-center justify-between gap-4 px-4 py-3.5 text-left hover:bg-muted/30 transition-colors"
                >
                  <span className="font-medium text-sm">{f.q}</span>
                  <ChevronDown className={`size-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
                </button>
                {open && (
                  <div className="px-4 pb-4 text-sm text-muted-foreground leading-relaxed">{f.a}</div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-border bg-hero-grain">
        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <ShieldCheck className="size-10 text-primary mx-auto mb-4" />
          <h2 className="font-display text-3xl sm:text-4xl mb-3">
            Uma denúncia sua pode salvar a próxima vítima.
          </h2>
          <p className="text-muted-foreground mb-6 text-sm sm:text-base">
            Caiu num golpe ou foi abordado? Reporte o telefone, CPF ou PIX. Quanto mais gente verifica, mais seguro fica.
          </p>
          <button
            onClick={() => router.navigate({ to: "/auth" })}
            className="btn-primary"
          >
            Começar grátis
          </button>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
