import { useState, type FormEvent } from "react";
import { Search, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { detectSearchType } from "@/lib/fraud-utils";

interface SearchBarProps {
  initialValue?: string;
  loading?: boolean;
  onSubmit: (value: string) => void;
  size?: "default" | "hero";
  className?: string;
}

export function SearchBar({ initialValue = "", loading, onSubmit, size = "default", className }: SearchBarProps) {
  const [value, setValue] = useState(initialValue);
  const type = detectSearchType(value);

  function handle(e: FormEvent) {
    e.preventDefault();
    if (!value.trim() || loading) return;
    onSubmit(value.trim());
  }

  const isHero = size === "hero";

  return (
    <form onSubmit={handle} className={cn("w-full", className)}>
      <div
        className={cn(
          "group flex items-center bg-surface rounded-2xl shadow-card border border-border transition-all",
          "focus-within:border-primary focus-within:shadow-glow",
          isHero ? "p-2" : "p-1.5",
        )}
      >
        <Search className={cn("text-muted-foreground ml-3 shrink-0", isHero ? "size-6" : "size-5")} />
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Digite telefone, CPF, email ou chave PIX..."
          autoComplete="off"
          spellCheck={false}
          className={cn(
            "flex-1 bg-transparent outline-none px-3 placeholder:text-muted-foreground",
            isHero ? "text-lg py-3" : "text-base py-2",
          )}
        />
        {value && type !== "unknown" && (
          <span className="hidden sm:inline-block text-xs font-medium text-muted-foreground mr-2 uppercase tracking-wide">
            {type === "phone" ? "📱 telefone" : type === "cpf" ? "🆔 cpf" : type === "email" ? "✉️ email" : "🔑 pix"}
          </span>
        )}
        <button
          type="submit"
          disabled={loading || !value.trim()}
          className={cn(
            "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all",
            "bg-primary text-primary-foreground hover:opacity-90",
            "disabled:opacity-40 disabled:cursor-not-allowed",
            isHero ? "px-6 py-3 text-base" : "px-4 py-2 text-sm",
          )}
        >
          {loading ? <Loader2 className="size-5 animate-spin" /> : <>Verificar</>}
        </button>
      </div>
    </form>
  );
}
