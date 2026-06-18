import { useState, type FormEvent } from "react";
import { Search, Loader2, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { detectSearchType } from "@/lib/fraud-utils";

interface SearchBarProps {
  initialValue?: string;
  loading?: boolean;
  onSubmit: (value: string) => void;
  size?: "default" | "hero";
  className?: string;
  showExamples?: boolean;
}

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
            "group relative flex items-center bg-surface rounded-xl border border-border transition-all",
            "focus-within:border-primary/60 focus-within:shadow-glow",
            isHero ? "p-1.5" : "p-1",
          )}
        >
          <Search className={cn("ml-3 shrink-0 text-muted-foreground", isHero ? "size-5" : "size-4")} />
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Telefone, CPF, email ou chave PIX…"
            autoComplete="off"
            spellCheck={false}
            className={cn(
              "flex-1 bg-transparent outline-none px-3 placeholder:text-muted-foreground/60",
              isHero ? "text-base py-2.5" : "text-sm py-2",
            )}
          />
          {type !== "unknown" && (
            <span className="hidden sm:inline mr-2 text-[10px] uppercase tracking-wider text-primary/80 font-semibold px-2 py-0.5 rounded-md bg-primary/10 border border-primary/20">
              {type === "phone" ? "Tel." : type === "cpf" ? "CPF" : type === "email" ? "Email" : "PIX"}
            </span>
          )}
          <button
            type="submit"
            disabled={loading || !value.trim()}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-all",
              "bg-gradient-primary text-primary-foreground hover:shadow-glow",
              "disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none",
              isHero ? "px-5 py-2.5 text-sm" : "px-4 py-2 text-sm",
            )}
          >
            {loading ? (
              <Loader2 className={cn("animate-spin", isHero ? "size-4" : "size-3.5")} />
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
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-muted-foreground">Ex.:</span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex.label}
              type="button"
              onClick={() => setValue(ex.value)}
              className="px-2.5 py-1 rounded-md border border-border text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors font-mono text-[11px]"
            >
              {ex.value}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
