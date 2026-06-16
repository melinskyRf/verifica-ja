import { Link, useRouter } from "@tanstack/react-router";
import { LogOut, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";

export function SiteHeader() {
  const router = useRouter();
  const [user, setUser] = useState<{ email?: string } | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ? { email: data.session.user.email } : null);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        setUser(session?.user ? { email: session.user.email } : null);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function logout() {
    await supabase.auth.signOut();
    router.navigate({ to: "/" });
  }

  return (
    <header className="sticky top-0 z-40 bg-background border-b border-border">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2 font-semibold text-base tracking-tight">
          <span className="inline-flex items-center justify-center size-7 rounded-md bg-primary/15 text-primary">
            <ShieldCheck className="size-4" />
          </span>
          Verifica<span className="font-display text-primary italic text-lg leading-none -ml-0.5">Já</span>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-3">
          <Link
            to="/plans"
            className="px-2 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Planos
          </Link>
          {user ? (
            <>
              <Link
                to="/dashboard"
                className="px-2 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Painel
              </Link>
              <button
                onClick={logout}
                className="px-2 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
                aria-label="Sair"
              >
                <LogOut className="size-4" />
                <span className="hidden sm:inline">Sair</span>
              </button>
            </>
          ) : (
            <Link
              to="/auth"
              className="ml-1 px-4 py-2 rounded-md border border-border text-sm font-medium hover:border-primary/50 hover:text-primary transition-colors"
            >
              Entrar
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
