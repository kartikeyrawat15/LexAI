export type LegalChunk = {
  sectionNumber: string;
  sectionTitle: string;
  text: string;
  source: string;
};

export function chunkLegalText(text: string, source: string): LegalChunk[] {
  const headerRegex = /^[ \t]*(?:Section[ \t]+)?(\d+[A-Za-z]?)\.[ \t]*(.*)$/gm;

  type Match = { index: number; headerEnd: number; number: string; title: string };
  const matches: Match[] = [];

  let m: RegExpExecArray | null;
  while ((m = headerRegex.exec(text)) !== null) {
    matches.push({
      index: m.index,
      headerEnd: m.index + m[0].length,
      number: m[1],
      title: m[2].trim(),
    });
  }

  const chunks: LegalChunk[] = [];
  for (let i = 0; i < matches.length; i++) {
    const current = matches[i];
    const next = matches[i + 1];
    const end = next ? next.index : text.length;
    const sectionText = text.slice(current.index, end).trim();

    if (sectionText.length < 50) continue;

    chunks.push({
      sectionNumber: current.number,
      sectionTitle: current.title,
      text: sectionText,
      source,
    });
  }

  return chunks;
}
