import fs from "node:fs";
import path from "node:path";
import { PDFParse } from "pdf-parse";

const FILES = [
  { pdf: "data/laws/ipc.pdf", out: "data/laws/ipc.txt" },
  { pdf: "data/laws/crpc.pdf", out: "data/laws/crpc.txt" },
  { pdf: "data/laws/Indian_Constitution.pdf", out: "data/laws/constitution.txt" },
];

function clean(raw) {
  let text = raw.replace(/\r\n?/g, "\n");
  // Normalize non-breaking spaces and other unicode whitespace to plain spaces
  text = text.replace(/[  -​  　]/g, " ");
  // Strip page boundary markers emitted by pdf-parse default joiner
  text = text.replace(/^\s*-- \d+ of \d+ --\s*$/gm, "");
  // Drop standalone "Page N" / "N of M" headers that often appear on each page
  text = text.replace(/^\s*Page\s+\d+\s*(of\s+\d+)?\s*$/gim, "");
  text = text.replace(/^\s*\d+\s*\/\s*\d+\s*$/gm, "");
  // Collapse 3+ consecutive blank lines into a single blank line
  text = text.replace(/\n{3,}/g, "\n\n");
  // Trim trailing spaces on each line
  text = text.replace(/[ \t]+$/gm, "");
  // Collapse runs of internal spaces/tabs to a single space
  text = text.replace(/[ \t]{2,}/g, " ");
  // Drop lines that are mostly garbled high-bit Latin chars
  // (artifact of Indic-font extraction without a ToUnicode map)
  text = text
    .split("\n")
    .filter((line) => {
      const trimmed = line.trim();
      if (trimmed.length < 4) return true;
      const garbled = (trimmed.match(/[À-ÿ]/g) ?? []).length;
      return garbled / trimmed.length < 0.3;
    })
    .join("\n");
  // Re-collapse blank-line runs introduced by filtering
  text = text.replace(/\n{3,}/g, "\n\n");
  return text.trim() + "\n";
}

async function extract({ pdf, out }) {
  const absIn = path.resolve(process.cwd(), pdf);
  const absOut = path.resolve(process.cwd(), out);
  if (!fs.existsSync(absIn)) {
    console.log(`Skipping ${pdf}: not found`);
    return;
  }
  console.log(`Extracting ${pdf}...`);
  const data = new Uint8Array(fs.readFileSync(absIn));
  const parser = new PDFParse({ data });
  const result = await parser.getText();
  await parser.destroy();
  const cleaned = clean(result.text ?? "");
  fs.writeFileSync(absOut, cleaned, "utf8");
  console.log(`  Wrote ${absOut} (${cleaned.length} chars)`);
}

for (const f of FILES) {
  try {
    await extract(f);
  } catch (err) {
    console.error(`Failed on ${f.pdf}:`, err);
    process.exitCode = 1;
  }
}
