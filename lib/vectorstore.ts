import * as lancedb from "@lancedb/lancedb";
import {
  Field,
  FixedSizeList,
  Float32,
  Schema,
  Utf8,
} from "apache-arrow";
import type { EmbeddedChunk } from "./embeddings";
import { detectSourceFromQuery } from "./legalKeywords";

const DB_PATH = "./data/vectordb";
const TABLE_NAME = "chunks";
const VECTOR_DIM = 768;

function buildSchema(): Schema {
  return new Schema([
    new Field("sectionNumber", new Utf8(), true),
    new Field("sectionTitle", new Utf8(), true),
    new Field("text", new Utf8(), true),
    new Field("source", new Utf8(), true),
    new Field(
      "vector",
      new FixedSizeList(VECTOR_DIM, new Field("item", new Float32(), true)),
      true
    ),
  ]);
}

async function openTable(db: lancedb.Connection) {
  return db.openTable(TABLE_NAME);
}

export async function initVectorStore(): Promise<void> {
  const db = await lancedb.connect(DB_PATH);
  const tables = await db.tableNames();
  if (!tables.includes(TABLE_NAME)) {
    await db.createEmptyTable(TABLE_NAME, buildSchema());
  }
}

export async function storeChunks(chunks: EmbeddedChunk[]): Promise<void> {
  if (chunks.length === 0) return;

  const db = await lancedb.connect(DB_PATH);
  const tables = await db.tableNames();

  const rows = chunks.map((c) => ({
    sectionNumber: c.sectionNumber,
    sectionTitle: c.sectionTitle,
    text: c.text,
    source: c.source,
    vector: c.vector,
  }));

  if (!tables.includes(TABLE_NAME)) {
    await db.createTable(TABLE_NAME, rows);
    return;
  }

  const table = await openTable(db);
  await table.add(rows);
}

export async function checkSourceIndexed(source: string): Promise<boolean> {
  const db = await lancedb.connect(DB_PATH);
  const tables = await db.tableNames();
  if (!tables.includes(TABLE_NAME)) return false;

  const table = await openTable(db);
  const escaped = source.replace(/'/g, "''");
  const results = await table
    .query()
    .where(`source = '${escaped}'`)
    .limit(1)
    .toArray();
  return results.length > 0;
}

type SampleRow = {
  sectionNumber: string;
  vector: number[];
};

async function sampleBySource(
  table: lancedb.Table,
  source: string,
  count: number
): Promise<SampleRow[]> {
  const escaped = source.replace(/'/g, "''");
  const rows = await table
    .query()
    .where(`source = '${escaped}'`)
    .limit(count)
    .toArray();
  return rows.map((r: Record<string, unknown>) => ({
    sectionNumber: String(r.sectionNumber ?? ""),
    vector: Array.from(r.vector as Iterable<number>),
  }));
}

function printSamples(source: string, rows: SampleRow[]): void {
  console.log(`\n${source} samples (${rows.length}):`);
  if (rows.length === 0) {
    console.log("  (no rows found for this source)");
    return;
  }
  rows.forEach((r, i) => {
    const head = r.vector
      .slice(0, 5)
      .map((v) => v.toFixed(6))
      .join(", ");
    console.log(`  ${i + 1}. section=${r.sectionNumber} dim=${r.vector.length} first5=[${head}]`);
  });
}

function cosineSimilarity(a: number[], b: number[]): number {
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

async function countBySource(
  table: lancedb.Table,
  source: string
): Promise<number> {
  const escaped = source.replace(/'/g, "''");
  try {
    return await table.countRows(`source = '${escaped}'`);
  } catch {
    const rows = await table
      .query()
      .where(`source = '${escaped}'`)
      .select(["source"])
      .toArray();
    return rows.length;
  }
}

const KNOWN_SOURCES = ["IPC", "CrPC", "Constitution"];

export async function diagnoseStore(): Promise<void> {
  const db = await lancedb.connect(DB_PATH);
  const tables = await db.tableNames();

  if (!tables.includes(TABLE_NAME)) {
    console.log(`No table '${TABLE_NAME}' found at ${DB_PATH}`);
    return;
  }

  const table = await openTable(db);
  const totalRows = await table.countRows();
  console.log(`Total rows in '${TABLE_NAME}': ${totalRows}`);

  console.log("\nRow counts per source:");
  let countedTotal = 0;
  for (const src of KNOWN_SOURCES) {
    const n = await countBySource(table, src);
    countedTotal += n;
    console.log(`  ${src}: ${n}`);
  }
  const other = totalRows - countedTotal;
  if (other > 0) {
    console.log(`  (other / uploaded): ${other}`);
  }

  const samples: Record<string, SampleRow[]> = {};
  for (const src of KNOWN_SOURCES) {
    samples[src] = await sampleBySource(table, src, 3);
    printSamples(src, samples[src]);
  }

  const ipc = samples["IPC"];
  const crpc = samples["CrPC"];
  const constitution = samples["Constitution"];

  console.log("\nPairwise comparison (first row of each source):");
  comparePair("IPC[0] vs Constitution[0]", ipc[0], constitution[0]);
  comparePair("IPC[0] vs CrPC[0]", ipc[0], crpc[0]);
  comparePair("CrPC[0] vs Constitution[0]", crpc[0], constitution[0]);
}

function comparePair(
  label: string,
  a: SampleRow | undefined,
  b: SampleRow | undefined
): void {
  if (!a || !b) {
    console.log(`  ${label}: skipped (missing sample)`);
    return;
  }
  const sim = cosineSimilarity(a.vector, b.vector);
  const identical =
    a.vector.length === b.vector.length &&
    a.vector.every((v, i) => v === b.vector[i]);
  console.log(
    `  ${label}: cosine_similarity=${sim.toFixed(4)}, identical=${identical}`
  );
  if (identical) {
    console.log(`    WARNING: vectors byte-identical — indexing pipeline is broken.`);
  } else if (sim > 0.99) {
    console.log(`    WARNING: vectors nearly identical — embedding not discriminating.`);
  }
}

function detectSource(query: string): string | null {
  return detectSourceFromQuery(query);
}

function detectSectionNumber(query: string): string | null {
  const m = query.match(/(?:section|sec|article|art)\.?\s+(\d+[A-Za-z]?)/i);
  return m ? m[1] : null;
}

async function lookupExact(
  table: lancedb.Table,
  source: string,
  sectionNumber: string
): Promise<Record<string, unknown> | null> {
  const escSrc = source.replace(/'/g, "''");
  const escSec = sectionNumber.replace(/'/g, "''");
  const rows = await table
    .query()
    .where(`source = '${escSrc}' AND sectionNumber = '${escSec}'`)
    .limit(1)
    .toArray();
  return rows.length > 0 ? rows[0] : null;
}

export async function searchChunks(
  queryVector: number[],
  limit: number,
  queryText?: string
): Promise<EmbeddedChunk[]> {
  const db = await lancedb.connect("./data/vectordb");
  const table = await db.openTable("chunks");

  const magnitude = Math.sqrt(
    queryVector.reduce((sum, val) => sum + val * val, 0)
  );
  const normalizedQuery =
    magnitude === 0 ? queryVector : queryVector.map((val) => val / magnitude);

  const sourceFilter = queryText ? detectSource(queryText) : null;
  const sectionHint = queryText ? detectSectionNumber(queryText) : null;
  if (sourceFilter) {
    console.log(`[searchChunks] detected source filter: ${sourceFilter}`);
  }
  if (sectionHint) {
    console.log(`[searchChunks] detected section hint: ${sectionHint}`);
  }

  let exactMatch: Record<string, unknown> | null = null;
  if (sourceFilter && sectionHint) {
    exactMatch = await lookupExact(table, sourceFilter, sectionHint);
  }

  let q = (table.search(normalizedQuery) as lancedb.VectorQuery).distanceType(
    "cosine"
  );
  if (sourceFilter) {
    q = q.where(`source = '${sourceFilter}'`);
  }
  const vectorResults = await q
    .limit(exactMatch ? limit - 1 : limit)
    .toArray();

  const results = exactMatch
    ? [
        exactMatch,
        ...vectorResults.filter(
          (r: Record<string, unknown>) =>
            String(r.sectionNumber ?? "") !== sectionHint
        ),
      ].slice(0, limit)
    : vectorResults;

  console.log(
    "[searchChunks] top 5 distances:",
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    results.slice(0, 5).map((r: any) => ({
      source: r.source,
      section: r.sectionNumber,
      distance: r._distance,
    }))
  );

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return results.map((r: any) => ({
    sectionNumber: r.sectionNumber,
    sectionTitle: r.sectionTitle,
    text: r.text,
    source: r.source,
    vector: Array.from(r.vector),
  }));
}
