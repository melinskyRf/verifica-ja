import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { ShieldCheck, Search, Users, Sparkles, Lock, Database, Scale } from "lucide-react";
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

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 -z-10"
          style={{ background: "var(--gradient-hero)" }}
        />
        <div className="absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
        <div className="max-w-5xl mx-auto px-4 pt-20 pb-24 sm:pt-28 sm:pb-32 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface/60 backdrop-blur border border-border text-xs font-medium text-muted-foreground mb-6">
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-primary" />
            </span>
            16 fontes oficiais + comunidade
          </div>
          <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight max-w-3xl mx-auto leading-[1.05]">
            Verifique antes de{" "}
            <span className="bg-clip-text text-transparent" style={{ backgroundImage: "var(--gradient-primary)" }}>
              pagar
            </span>
            .
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
            Descubra em segundos se um número, CPF, email ou chave PIX está associado a golpes — antes de fechar qualquer negócio.
          </p>

          <div className="mt-10 max-w-2xl mx-auto">
            <SearchBar size="hero" loading={loading} onSubmit={handleSearch} showExamples />
            <p className="mt-5 inline-flex items-center gap-2 text-xs text-muted-foreground">
              <Lock className="size-3.5" /> Dados criptografados · LGPD · 3 consultas grátis ao cadastrar
            </p>
          </div>
        </div>
      </section>


      {/* How it works */}
      <section className="max-w-5xl mx-auto px-4 py-16 w-full">
        <h2 className="text-3xl font-bold text-center mb-12">Como funciona</h2>
        <div className="grid sm:grid-cols-3 gap-6">
          {[
            { Icon: Search, title: "1. Digite", desc: "Cole o telefone, CPF, email ou chave PIX que quer verificar." },
            { Icon: Database, title: "2. Cruzamos 16 fontes", desc: "Receita Federal, CNJ, listas de sanções, denúncias da comunidade e mais." },
            { Icon: ShieldCheck, title: "3. Resultado claro", desc: "Score de 0 a 100 com badge Seguro · Atenção · Alto risco." },
          ].map(({ Icon, title, desc }) => (
            <div key={title} className="p-6 rounded-2xl bg-surface border border-border">
              <div className="size-11 rounded-xl bg-accent text-accent-foreground inline-flex items-center justify-center mb-4">
                <Icon className="size-5" />
              </div>
              <h3 className="font-semibold mb-1.5">{title}</h3>
              <p className="text-sm text-muted-foreground">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sources */}
      <section className="bg-surface border-y border-border py-16">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground text-center mb-8">
            Fontes que consultamos
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            {["Receita Federal", "CNJ / DataJud", "OpenSanctions", "IPQualityScore", "Truecaller", "HaveIBeenPwned", "BigDataCorp", "Comunidade"].map(
              (s) => (
                <div key={s} className="px-4 py-3 rounded-xl bg-background border border-border text-sm font-medium">
                  {s}
                </div>
              ),
            )}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="inline-flex items-center gap-2 mb-4 text-primary font-semibold">
          <Users className="size-5" /> Comunidade que protege
        </div>
        <h2 className="text-3xl sm:text-4xl font-bold mb-4">
          Uma denúncia sua pode salvar a próxima vítima.
        </h2>
        <p className="text-muted-foreground mb-8">
          Caiu num golpe ou foi abordado por um? Reporte o telefone, CPF ou PIX. Quanto mais gente verifica, mais seguro fica.
        </p>
        <button
          onClick={() => router.navigate({ to: "/auth" })}
          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity"
        >
          <Scale className="size-5" /> Começar grátis
        </button>
      </section>

      <SiteFooter />
    </div>
  );
}
