import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { sanitizeInput } from "@/lib/sanitizer";
import { embedQuery } from "@/lib/gemini";
import { initVectorStore, searchChunks } from "@/lib/vectorstore";
import type { EmbeddedChunk } from "@/lib/embeddings";

const KEY_CLAIMS_QUERY =
  "key clauses, obligations, rights, terms, conditions, definitions, and binding claims";
const SEARCH_POOL_SIZE = 100;
const PER_DOC_EXCERPTS = 5;

const SYSTEM_PROMPT =
  "You are a legal document analyst. Compare the provided document excerpts and identify " +
  "any contradictions, inconsistencies, or conflicting claims between them. " +
  "For each contradiction found, specify: which documents conflict, what each says, " +
  "and why it is legally significant. If no contradictions found, say so clearly.";

function fail(message: string, status: number) {
  return NextResponse.json({ success: false, error: message }, { status });
}

function bucketBySource(
  chunks: EmbeddedChunk[],
  sources: string[]
): Map<string, EmbeddedChunk[]> {
  const buckets = new Map<string, EmbeddedChunk[]>();
  for (const src of sources) buckets.set(src, []);
  for (const c of chunks) {
    const bucket = buckets.get(c.source);
    if (bucket && bucket.length < PER_DOC_EXCERPTS) {
      bucket.push(c);
    }
  }
  return buckets;
}

function buildPrompt(buckets: Map<string, EmbeddedChunk[]>): string {
  const blocks: string[] = [];
  for (const [source, chunks] of Array.from(buckets.entries())) {
    if (chunks.length === 0) {
      blocks.push(`Document: ${source}\n(No indexed excerpts found for this document.)`);
      continue;
    }
    const body = chunks
      .map(
        (c: EmbeddedChunk) =>
          `Section ${c.sectionNumber} - ${c.sectionTitle}:\n${c.text}`
      )
      .join("\n\n");
    blocks.push(`Document: ${source}\n${body}`);
  }
  return `Analyze the following document excerpts for contradictions.\n\n${blocks.join("\n\n===\n\n")}`;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("Invalid JSON body", 400);
  }

  const { documents, apiKey } = (body ?? {}) as {
    documents?: unknown;
    apiKey?: unknown;
  };

  if (!Array.isArray(documents) || documents.length < 2) {
    return fail("Provide at least 2 documents to compare", 400);
  }
  if (typeof apiKey !== "string" || apiKey.trim() === "") {
    return fail("Missing apiKey", 400);
  }
  if (!documents.every((d) => typeof d === "string" && d.trim() !== "")) {
    return fail("Each document must be a non-empty string", 400);
  }

  let cleanSources: string[];
  try {
    cleanSources = (documents as string[]).map((d) => sanitizeInput(d));
  } catch {
    return fail("Invalid document name", 400);
  }

  try {
    await initVectorStore();
    const queryVector = await embedQuery(KEY_CLAIMS_QUERY, apiKey);
    const pool = await searchChunks(queryVector, SEARCH_POOL_SIZE);
    const buckets = bucketBySource(pool, cleanSources);

    const totalExcerpts = Array.from(buckets.values()).reduce(
      (sum, c) => sum + c.length,
      0
    );
    if (totalExcerpts === 0) {
      return fail("No indexed content found for the provided documents", 400);
    }

    const prompt = buildPrompt(buckets);

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      systemInstruction: SYSTEM_PROMPT,
      generationConfig: { temperature: 0.0 },
    });

    const result = await model.generateContent(prompt);
    const contradictions = result.response.text();

    return NextResponse.json({
      success: true,
      contradictions,
      documentsAnalyzed: cleanSources.length,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return fail(message, 500);
  }
}
