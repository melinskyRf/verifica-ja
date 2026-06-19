import { Link } from "@tanstack/react-router";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Zap, Infinity as InfinityIcon, Package } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
  reason?: "no_credits" | "rate_limit";
  message?: string;
}

export function NoCreditsDialog({ open, onClose, reason = "no_credits", message }: Props) {
  const isRate = reason === "rate_limit";
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto mb-3 size-12 rounded-full bg-gradient-primary flex items-center justify-center shadow-glow">
            {isRate ? <Zap className="size-6 text-primary-foreground" /> : <Package className="size-6 text-primary-foreground" />}
          </div>
          <DialogTitle className="text-center text-xl">
            {isRate ? "Calma aí!" : "Você ficou sem créditos"}
          </DialogTitle>
          <DialogDescription className="text-center">
            {message ??
              (isRate
                ? "Limite de consultas por minuto atingido. Tente novamente em alguns segundos."
                : "Para continuar verificando contatos, escolha um pacote ou assine o plano Ilimitado.")}
          </DialogDescription>
        </DialogHeader>

        {!isRate && (
          <div className="space-y-3 mt-2">
            <Link
              to="/plans"
              onClick={onClose}
              className="flex items-center justify-between p-3 rounded-lg border border-primary/40 bg-gradient-to-r from-accent/30 to-transparent hover:shadow-glow transition-all group"
            >
              <div className="flex items-center gap-3">
                <InfinityIcon className="size-5 text-primary" />
                <div>
                  <div className="text-sm font-semibold">Plano Ilimitado</div>
                  <div className="text-xs text-muted-foreground">R$145/mês · consultas sem limite</div>
                </div>
              </div>
              <span className="text-xs text-primary font-medium group-hover:translate-x-0.5 transition-transform">Assinar →</span>
            </Link>
            <Link
              to="/plans"
              onClick={onClose}
              className="flex items-center justify-between p-3 rounded-lg border border-border hover:border-primary/40 transition-colors group"
            >
              <div className="flex items-center gap-3">
                <Package className="size-5 text-muted-foreground" />
                <div>
                  <div className="text-sm font-semibold">Pacotes avulsos</div>
                  <div className="text-xs text-muted-foreground">A partir de R$9,90 por 10 consultas</div>
                </div>
              </div>
              <span className="text-xs text-primary font-medium group-hover:translate-x-0.5 transition-transform">Comprar →</span>
            </Link>
          </div>
        )}

        {isRate && (
          <button
            onClick={onClose}
            className="mt-2 w-full py-2.5 rounded-lg bg-gradient-primary text-primary-foreground text-sm font-medium hover:shadow-glow transition-all"
          >
            Entendi
          </button>
        )}
      </DialogContent>
    </Dialog>
  );
}
