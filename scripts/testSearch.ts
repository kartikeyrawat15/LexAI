import * as lancedb from "@lancedb/lancedb";
import { embedText } from "../lib/embeddings";

const DB_PATH = "./data/vectordb";
const TABLE_NAME = "chunks";
const TEST_QUERY = "What is Section 302 of the IPC?";

function cosineSim(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom === 0 ? 0 : dot / denom;
}

function magnitude(v: number[]): number {
  return Math.sqrt(v.reduce((s, x) => s + x * x, 0));
}

async function fetchSamples(
  table: lancedb.Table,
  source: string,
  count: number
) {
  const escaped = source.replace(/'/g, "''");
  // Pull a larger pool then random-pick to avoid always sampling the head
  const pool = await table
    .query()
    .where(`source = '${escaped}'`)
    .limit(count * 10)
    .toArray();

  const shuffled = pool
    .map((r) => ({ r, k: Math.random() }))
    .sort((a, b) => a.k - b.k)
    .slice(0, count)
    .map(({ r }) => r);

  return shuffled.map((r: any) => ({
    sectionNumber: String(r.sectionNumber ?? ""),
    sectionTitle: String(r.sectionTitle ?? "").slice(0, 60),
    source: String(r.source ?? ""),
    vector: Array.from(r.vector as Iterable<number>) as number[],
  }));
}

type Sample = Awaited<ReturnType<typeof fetchSamples>>[number];

function rank(samples: Sample[], query: number[]) {
  return samples
    .map((s) => ({
      section: s.sectionNumber,
      title: s.sectionTitle,
      mag: magnitude(s.vector),
      sim: cosineSim(query, s.vector),
    }))
    .sort((a, b) => b.sim - a.sim);
}

function printRanked(label: string, ranked: ReturnType<typeof rank>) {
  console.log(`\n${label}:`);
  ranked.forEach((s, i) => {
    console.log(
      `  ${i + 1}. section=${s.section.padEnd(6)} sim=${s.sim.toFixed(
        4
      )} dist=${(1 - s.sim).toFixed(4)} mag=${s.mag.toFixed(4)} | ${s.title}`
    );
  });
}

async function main() {
  console.log(`Test query: "${TEST_QUERY}"\n`);
  console.log("Embedding query via Ollama...");
  const queryVector = await embedText(TEST_QUERY);
  console.log(
    `Query vector: dim=${queryVector.length}, |v|=${magnitude(
      queryVector
    ).toFixed(6)}, first5=[${queryVector
      .slice(0, 5)
      .map((v) => v.toFixed(6))
      .join(", ")}]`
  );

  const db = await lancedb.connect(DB_PATH);
  const table = await db.openTable(TABLE_NAME);
  console.log(`\nOpened table '${TABLE_NAME}' at ${DB_PATH}`);
  console.log(`Total rows: ${await table.countRows()}`);

  const ipc = await fetchSamples(table, "IPC", 10);
  const constitution = await fetchSamples(table, "Constitution", 10);

  const ipcRanked = rank(ipc, queryVector);
  const constRanked = rank(constitution, queryVector);

  printRanked("Manual cosine sim — 10 random IPC chunks", ipcRanked);
  printRanked("Manual cosine sim — 10 random Constitution chunks", constRanked);

  console.log("\nSummary:");
  console.log(`  Best IPC manual sim:          ${ipcRanked[0].sim.toFixed(4)} (section ${ipcRanked[0].section})`);
  console.log(`  Best Constitution manual sim: ${constRanked[0].sim.toFixed(4)} (section ${constRanked[0].section})`);

  // Now run LanceDB search the same way searchChunks does
  console.log("\n--- LanceDB .search().distanceType('cosine').limit(8) ---");
  const lanceResults = await (table.search(queryVector) as lancedb.VectorQuery)
    .distanceType("cosine")
    .limit(8)
    .toArray();

  lanceResults.forEach((r: any, i: number) => {
    const v = Array.from(r.vector as Iterable<number>) as number[];
    const manualSim = cosineSim(queryVector, v);
    console.log(
      `  ${i + 1}. source=${String(r.source).padEnd(13)} section=${String(
        r.sectionNumber
      ).padEnd(6)} _distance=${(r._distance ?? NaN).toFixed(4)} manual_sim=${manualSim.toFixed(
        4
      )} mag=${magnitude(v).toFixed(4)}`
    );
  });

  // Also try L2 + Float32Array as alternative
  console.log("\n--- LanceDB .search(Float32Array).distanceType('l2') (sanity) ---");
  const l2Results = await (
    table.search(Float32Array.from(queryVector)) as lancedb.VectorQuery
  )
    .distanceType("l2")
    .limit(8)
    .toArray();

  l2Results.forEach((r: any, i: number) => {
    console.log(
      `  ${i + 1}. source=${String(r.source).padEnd(13)} section=${String(
        r.sectionNumber
      ).padEnd(6)} _distance=${(r._distance ?? NaN).toFixed(4)}`
    );
  });
}

main().catch((err) => {
  console.error("testSearch failed:", err);
  process.exit(1);
});
