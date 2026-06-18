import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { FRAUD_TYPES } from "@/lib/fraud-utils";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { submitReport } from "@/lib/search.functions";
import { toast } from "sonner";
import { Loader2, Flag } from "lucide-react";

interface ReportModalProps {
  open: boolean;
  onClose: () => void;
  /** Valor cru (apenas quando denunciando fora de uma consulta) */
  value?: string;
  /** Versão mascarada apenas para exibição */
  masked: string;
  /** ID da consulta — preferido; evita ter que enviar valor mascarado */
  searchId?: string;
}

export function ReportModal({ open, onClose, value, masked, searchId }: ReportModalProps) {
  const [fraudType, setFraudType] = useState<string>(FRAUD_TYPES[0].value);
  const [description, setDescription] = useState("");
  const submit = useServerFn(submitReport);

  const mutation = useMutation({
    mutationFn: () =>
      submit({
        data: searchId
          ? { searchId, fraudType, description }
          : { value: value ?? "", fraudType, description },
      }),
    onSuccess: () => {
      toast.success("Denúncia registrada. Obrigado por proteger a comunidade!");
      onClose();
      setDescription("");
    },
    onError: (e) => toast.error((e as Error).message),
  });

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Flag className="size-5 text-danger" />
            Denunciar como golpe
          </DialogTitle>
          <DialogDescription>
            Você está denunciando <strong>{masked}</strong>. Sua denúncia ajuda a proteger outros usuários.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          <div>
            <label className="text-sm font-medium mb-2 block">Tipo de golpe</label>
            <div className="grid grid-cols-2 gap-2">
              {FRAUD_TYPES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setFraudType(t.value)}
                  className={`px-3 py-2 rounded-lg border text-sm text-left transition-colors ${
                    fraudType === t.value
                      ? "border-primary bg-accent text-accent-foreground font-medium"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">
              Descrição (opcional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={500}
              rows={3}
              placeholder="Conte brevemente o que aconteceu..."
              className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm outline-none focus:border-primary"
            />
            <p className="text-xs text-muted-foreground mt-1">{description.length}/500</p>
          </div>
          <button
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-danger text-danger-foreground font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            {mutation.isPending ? <Loader2 className="size-5 animate-spin" /> : "Enviar denúncia"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
