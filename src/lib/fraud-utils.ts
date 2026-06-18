// Client/server-safe helpers (no secrets in here)

export type SearchType = "phone" | "cpf" | "email" | "pix_key" | "unknown";

// DDDs válidos no Brasil (resumido — todos os atualmente em uso)
const VALID_DDDS = new Set([
  11,12,13,14,15,16,17,18,19,21,22,24,27,28,31,32,33,34,35,37,38,41,42,43,44,45,46,
  47,48,49,51,53,54,55,61,62,63,64,65,66,67,68,69,71,73,74,75,77,79,81,82,83,84,85,
  86,87,88,89,91,92,93,94,95,96,97,98,99,
]);

export function detectSearchType(value: string): SearchType {
  const v = value.trim();
  if (!v) return "unknown";

  // Email
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "email";

  // PIX random key (uuid)
  if (/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(v)) return "pix_key";

  // Valores mascarados: detecta pela forma da máscara
  if (v.includes("*")) {
    if (v.includes("@")) return "email";
    // CPF mascarado: 123.***.***-09
    if (/^\d{2,3}\.?\*+\.?\*+[-./]?\d{2}$/.test(v.replace(/\s/g, ""))) return "cpf";
    // CNPJ mascarado: 12.***.***/****-90
    if (/\*+\/?\*+/.test(v) && /\d{2}$/.test(v) && v.includes("/")) return "cpf";
    // Telefone mascarado: (11) 9****-1234
    if (/^\(?\d{2}\)?\s?9?\*+-?\d{4}$/.test(v.replace(/\s/g, ""))) return "phone";
    return "pix_key";
  }

  let cleaned = v.replace(/\D/g, "");
  // Remove DDI Brasil
  if ((cleaned.length === 12 || cleaned.length === 13) && cleaned.startsWith("55")) {
    cleaned = cleaned.slice(2);
  }

  // CNPJ
  if (cleaned.length === 14) return "cpf";

  // 11 dígitos: pode ser CPF ou celular. Decidir por máscara + DDD + nono dígito.
  if (cleaned.length === 11) {
    const ddd = parseInt(cleaned.slice(0, 2), 10);
    const third = cleaned.charAt(2);
    const hasPhoneMask = /[()\s-]/.test(v) && !/[./]/.test(v);
    const hasCpfMask = /\d{3}\.\d{3}\.\d{3}-?\d{2}/.test(v);
    if (hasCpfMask) return "cpf";
    if (hasPhoneMask && VALID_DDDS.has(ddd)) return "phone";
    // Sem máscara: celular começa com DDD válido + 9
    if (VALID_DDDS.has(ddd) && third === "9") return "phone";
    return "cpf";
  }

  // 10 dígitos: fixo com DDD
  if (cleaned.length === 10) {
    const ddd = parseInt(cleaned.slice(0, 2), 10);
    if (VALID_DDDS.has(ddd)) return "phone";
  }

  // 8-9 dígitos: telefone local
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
