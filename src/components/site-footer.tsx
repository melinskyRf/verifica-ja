import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="border-t border-border mt-16 py-8 bg-surface">
      <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} VerificaJá</p>
        <nav className="flex gap-4">
          <Link to="/privacy" className="hover:text-foreground transition-colors">Privacidade</Link>
          <Link to="/terms" className="hover:text-foreground transition-colors">Termos</Link>
          <Link to="/plans" className="hover:text-foreground transition-colors">Planos</Link>
        </nav>
      </div>
    </footer>
  );
}
