import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="border-t border-border mt-20 py-10 bg-surface">
      <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} VerificaJá. Construído com ❤️ no Brasil.</p>
        <nav className="flex gap-5">
          <Link to="/privacy" className="hover:text-foreground transition-colors">Privacidade</Link>
          <Link to="/terms" className="hover:text-foreground transition-colors">Termos</Link>
          <Link to="/plans" className="hover:text-foreground transition-colors">Planos</Link>
        </nav>
      </div>
    </footer>
  );
}
