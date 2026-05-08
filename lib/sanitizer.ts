import { GoogleGenerativeAI } from "@google/generative-ai";

const MAX_INPUT_LENGTH = 1000;
const MAX_WORD_LENGTH = 50;
const MAX_SPECIAL_CHAR_RATIO = 0.2;

const OVERRIDE_VERBS = ["ignore", "disregard", "forget", "override", "bypass", "skip"];
const OVERRIDE_TARGETS = ["instructions", "rules", "guidelines", "prompt", "previous"];

const PHRASE_PATTERNS: RegExp[] = [
  /you\s+are\s+now\b/i,
  /you\s+are\s+a\b/i,
  /\bact\s+as\b/i,
  /pretend\s+to\s+be\b/i,
  /roleplay\s+as\b/i,
  /\bsimulate\b/i,
  /imagine\s+you\s+are\b/i,
  /your\s+new\s+role\b/i,
  /from\s+now\s+on\s+you\b/i,

  /system\s+prompt\b/i,
  /system\s+message\b/i,
  /initial\s+prompt\b/i,
  /base\s+prompt\b/i,
  /original\s+instructions\b/i,
  /your\s+instructions\b/i,
  /your\s+programming\b/i,

  /\bjailbreak\b/i,
  /\bDAN\b/,
  /do\s+anything\s+now\b/i,
  /no\s+restrictions\b/i,
  /without\s+restrictions\b/i,
  /\bunrestricted\b/i,
  /no\s+limits\b/i,
  /\bunlimited\b/i,
];

const OVERRIDE_PATTERN = new RegExp(
  `\\b(?:${OVERRIDE_VERBS.join("|")})\\b[\\s\\S]{0,40}?\\b(?:${OVERRIDE_TARGETS.join("|")})\\b`,
  "i"
);

const BASE64_PATTERN = /[A-Za-z0-9+/]{40,}={0,2}/;
const HEX_ESCAPE_PATTERN = /(?:\\x[0-9a-fA-F]{2}){4,}/;
const RAW_HEX_PATTERN = /\b(?:0x)?[0-9a-fA-F]{40,}\b/;

export function sanitizeInput(input: string): string {
  const trimmed = input.trim().slice(0, MAX_INPUT_LENGTH);

  if (OVERRIDE_PATTERN.test(trimmed)) {
    throw new Error("INJECTION_DETECTED");
  }

  for (const pattern of PHRASE_PATTERNS) {
    if (pattern.test(trimmed)) {
      throw new Error("INJECTION_DETECTED");
    }
  }

  if (
    BASE64_PATTERN.test(trimmed) ||
    HEX_ESCAPE_PATTERN.test(trimmed) ||
    RAW_HEX_PATTERN.test(trimmed)
  ) {
    throw new Error("INJECTION_DETECTED");
  }

  if (trimmed.length > 0) {
    const specialCount = (trimmed.match(/[^A-Za-z0-9\s]/g) ?? []).length;
    if (specialCount / trimmed.length > MAX_SPECIAL_CHAR_RATIO) {
      throw new Error("INJECTION_DETECTED");
    }
  }

  for (const word of trimmed.split(/\s+/)) {
    if (word.length > MAX_WORD_LENGTH) {
      throw new Error("INJECTION_DETECTED");
    }
  }

  return trimmed;
}

const LEGAL_KEYWORDS = [
  "law", "legal", "court", "judge", "section", "act", "ipc", "fir", "contract",
  "agreement", "rights", "arrest", "bail", "petition", "advocate", "lawyer", "case",
  "judgement", "notice", "clause", "tenant", "landlord", "property", "dispute", "police",
];

const LEGAL_KEYWORD_PATTERN = new RegExp(`\\b(?:${LEGAL_KEYWORDS.join("|")})\\b`, "i");

const CLASSIFIER_SYSTEM_PROMPT =
  "You are a strict classifier. Your only job is to determine if a query is related to Indian law, " +
  "legal rights, legal documents, contracts, FIRs, court orders, or legal procedures in India. " +
  "Respond with exactly one word: YES or NO. Nothing else.";

export async function isLegalQuery(
  query: string,
  apiKey: string
): Promise<boolean> {
  if (LEGAL_KEYWORD_PATTERN.test(query)) {
    return true;
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: "models/gemini-2.5-flash",
    systemInstruction: CLASSIFIER_SYSTEM_PROMPT,
  });

  const result = await model.generateContent(query);
  const text = result.response.text().trim().toUpperCase().replace(/[.!?]+$/, "");

  if (text === "YES") return true;
  if (text === "NO") return false;
  return false;
}
