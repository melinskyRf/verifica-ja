import { useState, type FormEvent } from "react";
import { Search, Loader2, Phone, Mail, IdCard, KeyRound, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { detectSearchType, type SearchType } from "@/lib/fraud-utils";

interface SearchBarProps {
  initialValue?: string;
  loading?: boolean;
  onSubmit: (value: string) => void;
  size?: "default" | "hero";
  className?: string;
  showExamples?: boolean;
}

const TYPE_META: Record<Exclude<SearchType, "unknown">, { label: string; Icon: typeof Phone }> = {
  phone: { label: "Telefone", Icon: Phone },
  cpf: { label: "CPF / CNPJ", Icon: IdCard },
  email: { label: "Email", Icon: Mail },
  pix_key: { label: "Chave PIX", Icon: KeyRound },
};

const EXAMPLES: { label: string; value: string }[] = [
  { label: "Telefone", value: "(11) 98765-4321" },
  { label: "CPF", value: "123.456.789-09" },
  { label: "Email", value: "suspeito@exemplo.com" },
];

export function SearchBar({
  initialValue = "",
  loading,
  onSubmit,
  size = "default",
  className,
  showExamples = false,
}: SearchBarProps) {
  const [value, setValue] = useState(initialValue);
  const type = detectSearchType(value);
  const meta = type !== "unknown" ? TYPE_META[type] : null;

  function handle(e: FormEvent) {
    e.preventDefault();
    if (!value.trim() || loading) return;
    onSubmit(value.trim());
  }

  const isHero = size === "hero";

  return (
    <div className={cn("w-full", className)}>
      <form onSubmit={handle}>
        <div
          className={cn(
            "group relative flex items-center bg-surface/80 backdrop-blur rounded-2xl border border-border transition-all",
            "shadow-card focus-within:border-primary/60 focus-within:shadow-glow",
            isHero ? "p-2" : "p-1.5",
          )}
        >
          <div
            className={cn(
              "ml-2 shrink-0 inline-flex items-center justify-center rounded-xl bg-accent text-accent-foreground transition-colors",
              isHero ? "size-11" : "size-9",
            )}
          >
            {meta ? <meta.Icon className={isHero ? "size-5" : "size-4"} /> : <Search className={isHero ? "size-5" : "size-4"} />}
          </div>
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Telefone, CPF, email ou chave PIX…"
            autoComplete="off"
            spellCheck={false}
            className={cn(
              "flex-1 bg-transparent outline-none px-3 placeholder:text-muted-foreground/70",
              isHero ? "text-lg py-3" : "text-base py-2",
            )}
          />
          {meta && (
            <span className="hidden sm:inline-flex items-center gap-1.5 mr-2 px-2.5 py-1 rounded-full bg-primary/15 text-primary text-xs font-medium uppercase tracking-wide">
              <meta.Icon className="size-3" />
              {meta.label}
            </span>
          )}
          <button
            type="submit"
            disabled={loading || !value.trim()}
            className={cn(
              "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all",
              "bg-primary text-primary-foreground hover:brightness-110 active:scale-[0.98]",
              "disabled:opacity-40 disabled:cursor-not-allowed",
              isHero ? "px-6 py-3 text-base" : "px-4 py-2 text-sm",
            )}
          >
            {loading ? (
              <Loader2 className={cn("animate-spin", isHero ? "size-5" : "size-4")} />
            ) : (
              <>
                Verificar
                <ArrowRight className={isHero ? "size-4" : "size-3.5"} />
              </>
            )}
          </button>
        </div>
      </form>

      {showExamples && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="text-muted-foreground">Exemplos:</span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex.label}
              type="button"
              onClick={() => setValue(ex.value)}
              className="px-3 py-1.5 rounded-full bg-surface border border-border text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors font-mono"
            >
              {ex.value}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
