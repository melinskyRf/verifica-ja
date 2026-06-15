// Client/server-safe helpers (no secrets in here)

export type SearchType = "phone" | "cpf" | "email" | "pix_key" | "unknown";

export function detectSearchType(value: string): SearchType {
  const v = value.trim();
  if (!v) return "unknown";
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "email";

  // PIX random key (uuid)
  if (/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(v)) return "pix_key";

  let cleaned = v.replace(/\D/g, "");
  // Strip Brazil country code if present
  if ((cleaned.length === 12 || cleaned.length === 13) && cleaned.startsWith("55")) {
    cleaned = cleaned.slice(2);
  }
  // CNPJ
  if (cleaned.length === 14) return "cpf";
  // 11 digits: mobile (DDD + 9xxxxxxxx) vs CPF
  if (cleaned.length === 11) {
    const ddd = parseInt(cleaned.substring(0, 2), 10);
    const third = cleaned.charAt(2);
    if (ddd >= 11 && ddd <= 99 && third === "9") return "phone";
    return "cpf";
  }
  if (cleaned.length === 10) {
    const ddd = parseInt(cleaned.substring(0, 2), 10);
    if (ddd >= 11 && ddd <= 99) return "phone";
  }
  // 8-9 digit local phone without DDD
  if (cleaned.length === 8 || cleaned.length === 9) return "phone";
  return "unknown";
}

export function maskValue(value: string, type: SearchType): string {
  const v = value.trim();
  if (type === "email") {
    const [user, domain] = v.split("@");
    if (!user || !domain) return v;
    const visible = user.slice(0, 2);
    return `${visible}${"*".repeat(Math.max(user.length - 2, 1))}@${domain}`;
  }
  const digits = v.replace(/\D/g, "");
  if (type === "phone" && digits.length >= 10) {
    const ddd = digits.slice(0, 2);
    const last = digits.slice(-4);
    return `(${ddd}) 9****-${last}`;
  }
  if (type === "cpf" && digits.length === 11) {
    return `${digits.slice(0, 3)}.***.***-${digits.slice(-2)}`;
  }
  if (type === "cpf" && digits.length === 14) {
    return `${digits.slice(0, 2)}.***.***/****-${digits.slice(-2)}`;
  }
  if (type === "pix_key") {
    return `${v.slice(0, 8)}…${v.slice(-4)}`;
  }
  return v;
}

export function normalizeValue(value: string, type: SearchType): string {
  const v = value.trim().toLowerCase();
  if (type === "email") return v;
  return v.replace(/\D/g, "");
}

export type RiskLevel = "safe" | "warning" | "danger";

export function riskFromScore(score: number): RiskLevel {
  if (score >= 65) return "danger";
  if (score >= 35) return "warning";
  return "safe";
}

export function riskLabel(level: RiskLevel): string {
  return level === "safe" ? "Seguro" : level === "warning" ? "Atenção" : "Alto risco";
}

export const FRAUD_TYPES = [
  { value: "pix_scam", label: "Golpe do PIX" },
  { value: "whatsapp_scam", label: "Golpe no WhatsApp" },
  { value: "marketplace", label: "Golpe em marketplace" },
  { value: "fake_sale", label: "Venda falsa" },
  { value: "romance", label: "Golpe do amor" },
  { value: "phishing", label: "Phishing / link falso" },
  { value: "other", label: "Outro" },
] as const;
