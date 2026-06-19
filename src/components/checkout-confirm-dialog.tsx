import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Check, Zap, Loader2, Info } from "lucide-react";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pack: { uses: number; price: string; per: string } | null;
  currentCredits?: number | null;
  isPending: boolean;
  onConfirm: () => void;
};

export function CheckoutConfirmDialog({ open, onOpenChange, pack, currentCredits, isPending, onConfirm }: Props) {
  if (!pack) return null;
  const newBalance = (currentCredits ?? 0) + pack.uses;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Confirmar compra</DialogTitle>
          <DialogDescription>
            Revise os detalhes antes de finalizar.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 my-2">
          <div className="p-4 rounded-xl border border-primary/30 bg-accent/20">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-muted-foreground">Pacote</span>
              <span className="font-semibold">{pack.uses} consultas</span>
            </div>
            <div className="flex items-baseline justify-between mt-2">
              <span className="text-sm text-muted-foreground">Valor</span>
              <span className="font-bold text-xl">{pack.price}</span>
            </div>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-xs text-muted-foreground">Custo por consulta</span>
              <span className="text-xs text-muted-foreground">{pack.per}</span>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-surface/50 divide-y divide-border">
            <div className="flex items-center justify-between p-3">
              <span className="text-sm flex items-center gap-2">
                <Zap className="size-3.5 text-primary" /> Consumo por consulta
              </span>
              <span className="text-sm font-medium">1 crédito</span>
            </div>
            <div className="flex items-center justify-between p-3">
              <span className="text-sm text-muted-foreground">Saldo atual</span>
              <span className="text-sm">{currentCredits ?? 0} créditos</span>
            </div>
            <div className="flex items-center justify-between p-3">
              <span className="text-sm text-muted-foreground">Você receberá</span>
              <span className="text-sm font-medium text-primary">+{pack.uses} créditos</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-accent/10 rounded-b-xl">
              <span className="text-sm font-medium flex items-center gap-2">
                <Check className="size-3.5 text-primary" /> Novo saldo
              </span>
              <span className="text-base font-bold">{newBalance} créditos</span>
            </div>
          </div>

          <div className="flex items-start gap-2 text-xs text-muted-foreground p-2">
            <Info className="size-3.5 mt-0.5 shrink-0" />
            <span>Cada consulta (telefone, CPF, email ou PIX) deduz <span className="text-foreground font-medium">1 crédito</span>. Créditos não expiram em 12 meses.</span>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
            className="px-4 py-2.5 rounded-lg text-sm font-medium border border-border hover:bg-accent/30 transition-all disabled:opacity-60"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className="px-4 py-2.5 rounded-lg text-sm font-medium bg-gradient-primary text-primary-foreground hover:shadow-glow transition-all inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {isPending ? (<><Loader2 className="size-4 animate-spin" /> Processando…</>) : (<>Confirmar e pagar {pack.price}</>)}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
