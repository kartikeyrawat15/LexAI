export type LegalSource = "IPC" | "CrPC" | "Constitution";

type KeywordRule = {
  pattern: RegExp;
  source: LegalSource;
  expansion?: string;
};

const RULES: KeywordRule[] = [
  // ====== CrPC: criminal procedure, police, arrest, bail ======
  { pattern: /\bf\.?\s*i\.?\s*r\.?\b/i, source: "CrPC", expansion: "first information report cognizable case Section 154 CrPC police" },
  { pattern: /\bfirst\s+information\s+report\b/i, source: "CrPC", expansion: "FIR Section 154 CrPC cognizable offence" },
  { pattern: /\bpolice\s+complaint\b/i, source: "CrPC", expansion: "FIR first information report Section 154 CrPC" },
  { pattern: /\b(?:lodge|file|register)\s+(?:a[n]?\s+)?(?:complaint|case|fir|f\.i\.r|petition|report)\b/i, source: "CrPC", expansion: "FIR Section 154 CrPC complaint" },
  { pattern: /\bpolice\s+(?:officer|station)\b/i, source: "CrPC", expansion: "Section 154 156 CrPC police" },
  { pattern: /\barrest(?:ed|ing)?\b/i, source: "CrPC", expansion: "Section 41 CrPC arrest without warrant cognizable police" },
  { pattern: /\bwarrant\b/i, source: "CrPC", expansion: "Section 41 70 CrPC arrest warrant" },
  { pattern: /\bsearch\s+warrant\b/i, source: "CrPC", expansion: "Section 93 94 CrPC search seizure" },
  { pattern: /\bwithout\s+warrant\b/i, source: "CrPC", expansion: "Section 41 CrPC police arrest cognizable" },
  { pattern: /\bbail\b/i, source: "CrPC", expansion: "bailable non-bailable Section 436 437 438 439 CrPC release" },
  { pattern: /\banticipatory\s+bail\b/i, source: "CrPC", expansion: "Section 438 CrPC pre-arrest" },
  { pattern: /\bcustody\b/i, source: "CrPC", expansion: "police custody judicial custody Section 167 CrPC remand" },
  { pattern: /\bremand\b/i, source: "CrPC", expansion: "Section 167 CrPC custody magistrate" },
  { pattern: /\bmagistrate\b/i, source: "CrPC", expansion: "judicial magistrate metropolitan magistrate CrPC" },
  { pattern: /\bcharge[\s-]?sheet\b/i, source: "CrPC", expansion: "Section 173 CrPC investigation report" },
  { pattern: /\bsummons?\b/i, source: "CrPC", expansion: "Section 61 62 CrPC service" },
  { pattern: /\binvestigat(?:e|ion|ing)\b/i, source: "CrPC", expansion: "Section 156 157 173 CrPC police" },
  { pattern: /\bcognizable\b/i, source: "CrPC", expansion: "Section 154 156 CrPC offence" },
  { pattern: /\bnon[\s-]?cognizable\b/i, source: "CrPC", expansion: "Section 155 CrPC offence" },
  { pattern: /\btrial\b/i, source: "CrPC", expansion: "session trial warrant trial summons trial CrPC" },
  { pattern: /\baccused\b/i, source: "CrPC", expansion: "Section 313 CrPC examination" },
  { pattern: /\bquash(?:ing|ed)?\b/i, source: "CrPC", expansion: "Section 482 CrPC inherent powers High Court" },
  { pattern: /\bcompound(?:ing|able)\b/i, source: "CrPC", expansion: "Section 320 CrPC compoundable offence" },
  { pattern: /\bcognisable\b/i, source: "CrPC", expansion: "Section 154 156 CrPC cognizable" },

  // ====== IPC: substantive crimes ======
  { pattern: /\bmurder(?:ed|ing)?\b/i, source: "IPC", expansion: "Section 300 302 IPC punishment for murder" },
  { pattern: /\bculpable\s+homicide\b/i, source: "IPC", expansion: "Section 299 304 IPC" },
  { pattern: /\battempt\s+to\s+murder\b/i, source: "IPC", expansion: "Section 307 IPC" },
  { pattern: /\bsuicide\b/i, source: "IPC", expansion: "Section 306 309 IPC abetment of suicide" },
  { pattern: /\b(?:rape|raped|raping)\b/i, source: "IPC", expansion: "Section 375 376 IPC sexual offence" },
  { pattern: /\bsexual\s+(?:assault|harassment|offence)\b/i, source: "IPC", expansion: "Section 354 375 376 IPC" },
  { pattern: /\bmolest(?:ed|ing|ation)?\b/i, source: "IPC", expansion: "Section 354 IPC outrage modesty" },
  { pattern: /\boutrage\s+(?:her\s+)?modesty\b/i, source: "IPC", expansion: "Section 354 IPC assault woman" },
  { pattern: /\beve[\s-]?teasing\b/i, source: "IPC", expansion: "Section 354 509 IPC" },
  { pattern: /\bstalk(?:ing|ed)\b/i, source: "IPC", expansion: "Section 354D IPC" },
  { pattern: /\bdowry\b/i, source: "IPC", expansion: "Section 304B 498A IPC dowry death cruelty" },
  { pattern: /\bcruelty\b/i, source: "IPC", expansion: "Section 498A IPC husband relative cruelty" },
  { pattern: /\bdomestic\s+violence\b/i, source: "IPC", expansion: "Section 498A IPC cruelty husband" },
  { pattern: /\bharass(?:ment|ing|ed|er)?\b/i, source: "IPC", expansion: "criminal intimidation Section 503 506 509 IPC threatening" },
  { pattern: /\bintimidat(?:e|ion|ing|ed)\b/i, source: "IPC", expansion: "Section 503 506 IPC criminal intimidation threat" },
  { pattern: /\bthreaten(?:ed|ing)?\b/i, source: "IPC", expansion: "Section 503 506 IPC criminal intimidation" },
  { pattern: /\btheft\b/i, source: "IPC", expansion: "Section 378 379 IPC stealing" },
  { pattern: /\bsteal(?:ing|s)?\b/i, source: "IPC", expansion: "Section 378 379 IPC theft" },
  { pattern: /\brobber(?:y|ies)\b/i, source: "IPC", expansion: "Section 390 392 IPC" },
  { pattern: /\bdacoit(?:y|ies)\b/i, source: "IPC", expansion: "Section 391 395 IPC" },
  { pattern: /\bcheat(?:ing|ed|s)?\b/i, source: "IPC", expansion: "Section 415 417 420 IPC" },
  { pattern: /\bfraud(?:ulent)?\b/i, source: "IPC", expansion: "Section 415 420 IPC cheating" },
  { pattern: /\bforger(?:y|ies)\b/i, source: "IPC", expansion: "Section 463 465 IPC false document" },
  { pattern: /\bdefam(?:ation|atory|e|ed|ing)\b/i, source: "IPC", expansion: "Section 499 500 IPC reputation" },
  { pattern: /\bkidnap(?:ping|ped)?\b/i, source: "IPC", expansion: "Section 359 363 IPC" },
  { pattern: /\babduct(?:ion|ed)?\b/i, source: "IPC", expansion: "Section 362 IPC" },
  { pattern: /\bextortion\b/i, source: "IPC", expansion: "Section 383 384 IPC" },
  { pattern: /\bcriminal\s+breach\s+of\s+trust\b/i, source: "IPC", expansion: "Section 405 406 IPC" },
  { pattern: /\bgrievous\s+hurt\b/i, source: "IPC", expansion: "Section 320 325 IPC" },
  { pattern: /\bhurt\b/i, source: "IPC", expansion: "Section 319 323 IPC" },
  { pattern: /\bassault(?:ed|ing)?\b/i, source: "IPC", expansion: "Section 351 352 IPC" },
  { pattern: /\briot(?:ing|s)?\b/i, source: "IPC", expansion: "Section 146 147 IPC unlawful assembly" },
  { pattern: /\bunlawful\s+assembl(?:y|ies)\b/i, source: "IPC", expansion: "Section 141 IPC" },
  { pattern: /\b(?:criminal\s+)?trespass(?:ing|ed)?\b/i, source: "IPC", expansion: "Section 441 IPC criminal trespass" },
  { pattern: /\bcriminal\s+conspiracy\b/i, source: "IPC", expansion: "Section 120A 120B IPC" },
  { pattern: /\bsedition\b/i, source: "IPC", expansion: "Section 124A IPC" },
  { pattern: /\bmischief\b/i, source: "IPC", expansion: "Section 425 IPC" },
  { pattern: /\babetment\b/i, source: "IPC", expansion: "Section 107 IPC" },
  { pattern: /\battempt\s+to\s+commit\b/i, source: "IPC", expansion: "Section 511 IPC attempt offence" },
  { pattern: /\b(?:bribery|bribe)\b/i, source: "IPC", expansion: "Section 171B 171E IPC" },
  { pattern: /\bcounterfeit(?:ing)?\b/i, source: "IPC", expansion: "Section 230 489A IPC" },
  { pattern: /\bobscen(?:e|ity)\b/i, source: "IPC", expansion: "Section 292 293 IPC" },
  { pattern: /\bdishonestly\b/i, source: "IPC", expansion: "Section 24 IPC" },
  { pattern: /\bmens\s+rea\b/i, source: "IPC", expansion: "intention IPC criminal" },

  // ====== Constitution ======
  { pattern: /\bfundamental\s+right/i, source: "Constitution", expansion: "Part III Article 12 14 19 21 25 32 Constitution" },
  { pattern: /\bfundamental\s+dut/i, source: "Constitution", expansion: "Article 51A Constitution Part IVA" },
  { pattern: /\bdirective\s+principle/i, source: "Constitution", expansion: "Part IV Article 36 to 51 Constitution" },
  { pattern: /\bright\s+to\s+life\b/i, source: "Constitution", expansion: "Article 21 Constitution life personal liberty" },
  { pattern: /\bpersonal\s+liberty\b/i, source: "Constitution", expansion: "Article 21 Constitution" },
  { pattern: /\bright\s+to\s+privacy\b/i, source: "Constitution", expansion: "Article 21 Constitution" },
  { pattern: /\bright\s+to\s+equalit/i, source: "Constitution", expansion: "Article 14 Constitution equal protection" },
  { pattern: /\bequal\s+protection\b/i, source: "Constitution", expansion: "Article 14 Constitution equality" },
  { pattern: /\bright\s+to\s+education\b/i, source: "Constitution", expansion: "Article 21A Constitution" },
  { pattern: /\bright\s+to\s+(?:speech|expression)\b/i, source: "Constitution", expansion: "Article 19 Constitution" },
  { pattern: /\bfreedom\s+of\s+(?:speech|expression|press)\b/i, source: "Constitution", expansion: "Article 19 Constitution" },
  { pattern: /\bfreedom\s+of\s+(?:religion|conscience|worship)\b/i, source: "Constitution", expansion: "Article 25 Constitution" },
  { pattern: /\bfreedom\s+of\s+(?:assembly|movement|profession|trade)\b/i, source: "Constitution", expansion: "Article 19 Constitution" },
  { pattern: /\bdiscriminat(?:e|ion|ed|ing)\b/i, source: "Constitution", expansion: "Article 14 15 16 Constitution equality" },
  { pattern: /\bcitizenship\b/i, source: "Constitution", expansion: "Article 5 to 11 Part II Constitution citizen" },
  { pattern: /\bpresident\s+of\s+india\b/i, source: "Constitution", expansion: "Article 52 53 Constitution executive" },
  { pattern: /\bparliament\b/i, source: "Constitution", expansion: "Article 79 Constitution Lok Sabha Rajya Sabha" },
  { pattern: /\bsupreme\s+court\b/i, source: "Constitution", expansion: "Article 124 Constitution judiciary" },
  { pattern: /\bhigh\s+court\b/i, source: "Constitution", expansion: "Article 214 226 Constitution" },
  { pattern: /\bgovernor\b/i, source: "Constitution", expansion: "Article 153 Constitution state executive" },
  { pattern: /\bemergency\b/i, source: "Constitution", expansion: "Article 352 356 360 Constitution" },
  { pattern: /\bwrit\b/i, source: "Constitution", expansion: "Article 32 226 Constitution habeas corpus mandamus certiorari" },
  { pattern: /\bhabeas\s+corpus\b/i, source: "Constitution", expansion: "Article 32 226 Constitution writ" },
  { pattern: /\bmandamus\b/i, source: "Constitution", expansion: "Article 32 226 Constitution writ" },
  { pattern: /\bcertiorari\b/i, source: "Constitution", expansion: "Article 32 226 Constitution writ" },
  { pattern: /\bquo\s+warranto\b/i, source: "Constitution", expansion: "Article 32 226 Constitution writ" },
  { pattern: /\bschedule(?:d)?\s+(?:caste|tribe)\b/i, source: "Constitution", expansion: "Article 341 342 Constitution" },
  { pattern: /\bminorit(?:y|ies)\b/i, source: "Constitution", expansion: "Article 29 30 Constitution" },
  { pattern: /\bsecular(?:ism)?\b/i, source: "Constitution", expansion: "Article 25 to 28 Constitution" },
  { pattern: /\bpreamble\b/i, source: "Constitution", expansion: "Constitution of India preamble" },
  { pattern: /\bfederal(?:ism)?\b/i, source: "Constitution", expansion: "Constitution of India federal structure" },
  { pattern: /\bbasic\s+structure\b/i, source: "Constitution", expansion: "Constitution doctrine Kesavananda" },
  { pattern: /\bamend(?:ment|ing)\s+(?:to\s+)?(?:the\s+)?constitution\b/i, source: "Constitution", expansion: "Article 368 Constitution amendment" },
  { pattern: /\bart(?:icle)?\.?\s*\d+[A-Za-z]?\b/i, source: "Constitution", expansion: "Article Constitution of India" },
];

const EXPLICIT_SOURCE_PATTERNS: Array<{ pattern: RegExp; source: LegalSource }> = [
  { pattern: /\b(?:ipc|indian\s+penal\s+code|penal\s+code)\b/i, source: "IPC" },
  { pattern: /\b(?:crpc|cr\.?\s*p\.?\s*c\.?|code\s+of\s+criminal\s+procedure|criminal\s+procedure\s+code)\b/i, source: "CrPC" },
  { pattern: /\bconstitution(?:al)?\b/i, source: "Constitution" },
];

export function detectSourceFromQuery(query: string): LegalSource | null {
  for (const { pattern, source } of EXPLICIT_SOURCE_PATTERNS) {
    if (pattern.test(query)) return source;
  }

  const scores: Record<LegalSource, number> = { IPC: 0, CrPC: 0, Constitution: 0 };
  for (const rule of RULES) {
    if (rule.pattern.test(query)) scores[rule.source]++;
  }

  let best: LegalSource | null = null;
  let bestScore = 0;
  for (const src of ["IPC", "CrPC", "Constitution"] as LegalSource[]) {
    if (scores[src] > bestScore) {
      best = src;
      bestScore = scores[src];
    }
  }
  return best;
}

export function expandQuery(query: string): string {
  const expansions = new Set<string>();
  for (const rule of RULES) {
    if (rule.expansion && rule.pattern.test(query)) {
      expansions.add(rule.expansion);
    }
  }
  if (expansions.size === 0) return query;
  return `${query} ${Array.from(expansions).join(" ")}`;
}
