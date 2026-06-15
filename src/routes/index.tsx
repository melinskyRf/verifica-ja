import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Search, Lock } from "lucide-react";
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

function HomePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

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

      <section className="max-w-3xl mx-auto px-4 pt-16 pb-20 sm:pt-24 sm:pb-28 text-center">
        <h1 className="text-4xl sm:text-5xl font-bold max-w-2xl mx-auto leading-snug">
          Verifique antes de pagar
        </h1>
        <p className="mt-4 text-base sm:text-lg text-muted-foreground max-w-xl mx-auto">
          Descubra se um número, CPF, email ou chave PIX tem histórico de golpe — antes de fechar negócio.
        </p>

        <div className="mt-8 max-w-xl mx-auto">
          <SearchBar size="hero" loading={loading} onSubmit={handleSearch} showExamples />
          <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Lock className="size-3" /> Dados criptografados · LGPD · 3 consultas grátis
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 pb-16 w-full border-t border-border pt-12">
        <div className="grid sm:grid-cols-3 gap-8">
          {[
            { title: "1. Digite", desc: "Cole o telefone, CPF, email ou chave PIX que quer checar." },
            { title: "2. Cruzamos dados", desc: "Consultamos Receita Federal, CNJ, listas de sanções e denúncias da comunidade." },
            { title: "3. Veja o resultado", desc: "Score de 0 a 100 com indicação clara: seguro, atenção ou alto risco." },
          ].map(({ title, desc }) => (
            <div key={title}>
              <h3 className="font-semibold mb-1">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-border py-10">
        <div className="max-w-5xl mx-auto px-4">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-6">Fontes consultadas</p>
          <div className="flex flex-wrap gap-3">
            {["Receita Federal", "CNJ / DataJud", "OpenSanctions", "IPQualityScore", "Truecaller", "HaveIBeenPwned", "BigDataCorp", "Comunidade"].map(
              (s) => (
                <span key={s} className="px-3 py-1.5 rounded-md border border-border text-sm text-muted-foreground">
                  {s}
                </span>
              ),
            )}
          </div>
        </div>
      </section>

      <section className="max-w-2xl mx-auto px-4 py-16 text-center border-t border-border">
        <h2 className="text-2xl sm:text-3xl font-bold mb-3">
          Uma denúncia sua pode salvar a próxima vítima.
        </h2>
        <p className="text-muted-foreground mb-6 text-sm sm:text-base">
          Caiu num golpe ou foi abordado? Reporte o telefone, CPF ou PIX. Quanto mais gente verifica, mais seguro fica.
        </p>
        <button
          onClick={() => router.navigate({ to: "/auth" })}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
        >
          Começar grátis
        </button>
      </section>

      <SiteFooter />
    </div>
  );
}
