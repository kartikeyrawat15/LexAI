import * as lancedb from "@lancedb/lancedb";
import { embedQueryString } from "../lib/embeddings";
import {
  detectSourceFromQuery,
  expandQuery,
  type LegalSource,
} from "../lib/legalKeywords";

const DB_PATH = "./data/vectordb";
const TABLE_NAME = "chunks";

type TestCase = {
  query: string;
  expectedSource: LegalSource;
  expectedSections?: string[];
};

const TESTS: TestCase[] = [
  {
    query: "How do I file an FIR?",
    expectedSource: "CrPC",
    expectedSections: ["154", "155", "156"],
  },
  {
    query: "Can police arrest me without warrant?",
    expectedSource: "CrPC",
    expectedSections: ["41", "42", "46"],
  },
  {
    query: "What is bail?",
    expectedSource: "CrPC",
    expectedSections: ["436", "437", "438", "439"],
  },
  {
    query: "My landlord is harassing me",
    expectedSource: "IPC",
    expectedSections: ["503", "506", "509"],
  },
];

function magnitude(v: number[]): number {
  return Math.sqrt(v.reduce((s, x) => s + x * x, 0));
}

async function runTest(table: lancedb.Table, t: TestCase) {
  console.log("=".repeat(78));
  console.log(`Query: "${t.query}"`);
  console.log(`Expected source: ${t.expectedSource}`);

  const detected = detectSourceFromQuery(t.query);
  const expanded = expandQuery(t.query);

  console.log(`Detected source: ${detected ?? "(none)"}`);
  console.log(`Expanded query : ${expanded}`);

  const queryVector = await embedQueryString(expanded);
  const mag = magnitude(queryVector);
  const normalized = mag === 0 ? queryVector : queryVector.map((v) => v / mag);

  let q = (table.search(normalized) as lancedb.VectorQuery).distanceType("cosine");
  if (detected) q = q.where(`source = '${detected}'`);

  const results = await q.limit(5).toArray();

  console.log(`\nTop 5 results (source-filtered to ${detected ?? "ALL"}):`);
  results.forEach((r: Record<string, unknown>, i: number) => {
    const section = String(r.sectionNumber ?? "");
    const title = String(r.sectionTitle ?? "").slice(0, 70);
    const source = String(r.source ?? "");
    const dist = (r._distance as number | undefined) ?? NaN;
    console.log(
      `  ${i + 1}. [${source}] sec=${section.padEnd(6)} dist=${dist.toFixed(4)} | ${title}`
    );
  });

  const sourcePass = detected === t.expectedSource;
  const sectionsFound = results.map((r: Record<string, unknown>) =>
    String(r.sectionNumber ?? "")
  );
  const sectionPass = t.expectedSections
    ? t.expectedSections.some((s) => sectionsFound.includes(s))
    : true;

  console.log(
    `\nSource match : ${sourcePass ? "PASS" : "FAIL"} (got ${detected ?? "null"}, expected ${t.expectedSource})`
  );
  if (t.expectedSections) {
    console.log(
      `Section match: ${sectionPass ? "PASS" : "FAIL"} (any of ${t.expectedSections.join(", ")} in top 5)`
    );
  }

  return { sourcePass, sectionPass };
}

async function main() {
  const db = await lancedb.connect(DB_PATH);
  const table = await db.openTable(TABLE_NAME);
  console.log(`Connected to ${DB_PATH}/${TABLE_NAME} (rows=${await table.countRows()})\n`);

  const results: Array<{ query: string; sourcePass: boolean; sectionPass: boolean }> = [];
  for (const t of TESTS) {
    const r = await runTest(table, t);
    results.push({ query: t.query, ...r });
    console.log("");
  }

  console.log("=".repeat(78));
  console.log("SUMMARY");
  console.log("=".repeat(78));
  let allPass = true;
  for (const r of results) {
    const ok = r.sourcePass && r.sectionPass;
    allPass = allPass && ok;
    console.log(
      `  [${ok ? "PASS" : "FAIL"}] src=${r.sourcePass ? "ok" : "FAIL"} sec=${r.sectionPass ? "ok" : "FAIL"} :: ${r.query}`
    );
  }
  console.log(allPass ? "\nAll queries PASS." : "\nSome queries FAILED.");
  process.exit(allPass ? 0 : 1);
}

main().catch((err) => {
  console.error("testNaturalQueries failed:", err);
  process.exit(1);
});
