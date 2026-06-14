// Mock implementations for external anti-fraud APIs.
// Each function is plug-replaceable: when the user adds real API keys,
// swap the body for a real `fetch(...)` call to the documented endpoint.
//
// Deterministic results: same input → same fake score. This lets us
// demo realistic-looking data without storing anything externally.

function seededRandom(seed: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return ((h >>> 0) % 10000) / 10000;
  };
}

// --- Phone APIs ---
// TODO: replace with real call to https://ipqualityscore.com/api/json/phone/{KEY}/{phone}
export async function checkIPQSPhone(value: string) {
  const rng = seededRandom(`ipqs-phone:${value}`);
  const fraud_score = Math.floor(rng() * 100);
  const carriers = ["Vivo", "Claro", "TIM", "Oi"];
  return {
    fraud_score,
    line_type: rng() > 0.3 ? "Mobile" : "VoIP",
    carrier: carriers[Math.floor(rng() * carriers.length)],
    recent_abuse: fraud_score > 70,
    valid: true,
  };
}

// TODO: replace with real Truecaller API
export async function checkTruecaller(value: string) {
  const rng = seededRandom(`truecaller:${value}`);
  const spamScore = Math.floor(rng() * 10);
  const types = ["Telemarketing", "Possível golpe", "Cobrança", "Spam"];
  return {
    spamScore,
    spamType: spamScore > 5 ? types[Math.floor(rng() * types.length)] : null,
    name: rng() > 0.5 ? null : "Contato não verificado",
  };
}

// TODO: replace with real Whapi / WhatsApp business check
export async function checkWhatsApp(value: string) {
  const rng = seededRandom(`whapi:${value}`);
  return { hasWhatsApp: rng() > 0.2 };
}

// --- CPF APIs ---
// TODO: replace with Receita Federal scraping / BigDataCorp endpoint
export async function checkReceitaFederal(value: string) {
  const rng = seededRandom(`receita:${value}`);
  const r = rng();
  const situacao = r > 0.92 ? "CANCELADO" : r > 0.85 ? "SUSPENSO" : r > 0.78 ? "IRREGULAR" : "REGULAR";
  return {
    situacao,
    nome: "Titular protegido (LGPD)",
    consulta: new Date().toISOString(),
  };
}

// TODO: BigDataCorp /people endpoint
export async function checkBigDataCorp(value: string) {
  const rng = seededRandom(`bigdata:${value}`);
  return {
    found: true,
    riskScore: Math.floor(rng() * 100),
    age: 25 + Math.floor(rng() * 50),
  };
}

// TODO: DataJud CNJ /api_publica_tjsp/_search
export async function checkDataJud(value: string) {
  const rng = seededRandom(`datajud:${value}`);
  const totalProcesses = rng() > 0.7 ? Math.floor(rng() * 12) : 0;
  return { totalProcesses };
}

// TODO: api.opensanctions.org/match/default
export async function checkOpenSanctions(value: string) {
  const rng = seededRandom(`sanctions:${value}`);
  const hit = rng() > 0.97;
  return { matches: hit ? [{ name: "Lista internacional", schema: "Person" }] : [] };
}

// --- Email APIs ---
// TODO: AbstractAPI /v1/?api_key=KEY&email=
export async function checkAbstractEmail(value: string) {
  const rng = seededRandom(`abstract:${value}`);
  const disposable = ["mailinator.com", "tempmail.com", "10minutemail.com", "guerrillamail.com"];
  const domain = value.split("@")[1] ?? "";
  const is_disposable = disposable.includes(domain);
  return {
    is_disposable,
    quality_score: is_disposable ? 0.1 : 0.4 + rng() * 0.6,
    deliverable: !is_disposable,
  };
}

// TODO: haveibeenpwned.com/api/v3/breachedaccount/{email}
export async function checkHIBP(value: string) {
  const rng = seededRandom(`hibp:${value}`);
  const count = rng() > 0.4 ? Math.floor(rng() * 6) : 0;
  return Array.from({ length: count }, (_, i) => ({
    Name: ["LinkedIn", "Adobe", "Dropbox", "Canva", "MercadoLivre"][i % 5],
    BreachDate: "2021-04-12",
  }));
}

// --- PIX key ---
// TODO: Celcoin /dict/v1/keys endpoint
export async function checkPixKey(value: string) {
  const rng = seededRandom(`pix:${value}`);
  return {
    valid: rng() > 0.05,
    keyType: "EVP",
    ispb: "60746948",
  };
}
