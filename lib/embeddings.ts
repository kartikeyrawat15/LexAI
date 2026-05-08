import type { LegalChunk } from "./chunker";

export type EmbeddedChunk = LegalChunk & {
  vector: number[];
};

const OLLAMA_BASE = process.env.OLLAMA_URL || "http://localhost:11434";
const OLLAMA_MODEL = "nomic-embed-text";
const EXPECTED_DIM = 768;
const PROGRESS_INTERVAL = 10;
const REQUEST_DELAY_MS = 50;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function normalizeVector(vector: number[]): number[] {
  const magnitude = Math.sqrt(
    vector.reduce((sum, val) => sum + val * val, 0)
  );
  return magnitude === 0 ? vector : vector.map((val) => val / magnitude);
}

type EndpointKind = "embeddings" | "embed";
let cachedEndpoint: EndpointKind | null = null;

async function tryEmbeddingsEndpoint(text: string): Promise<number[] | null> {
  const response = await fetch(`${OLLAMA_BASE}/api/embeddings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: OLLAMA_MODEL, prompt: text }),
  });
  if (!response.ok) return null;
  const data = (await response.json()) as { embedding?: number[] };
  return data.embedding && data.embedding.length > 0 ? data.embedding : null;
}

async function tryEmbedEndpoint(text: string): Promise<number[] | null> {
  const response = await fetch(`${OLLAMA_BASE}/api/embed`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: OLLAMA_MODEL, input: text }),
  });
  if (!response.ok) return null;
  const data = (await response.json()) as { embeddings?: number[][] };
  const first = data.embeddings?.[0];
  return first && first.length > 0 ? first : null;
}

async function fetchEmbedding(text: string): Promise<number[]> {
  if (cachedEndpoint === "embeddings") {
    const v = await tryEmbeddingsEndpoint(text);
    if (v) return v;
  } else if (cachedEndpoint === "embed") {
    const v = await tryEmbedEndpoint(text);
    if (v) return v;
  }

  const a = await tryEmbeddingsEndpoint(text);
  if (a) {
    cachedEndpoint = "embeddings";
    return a;
  }
  const b = await tryEmbedEndpoint(text);
  if (b) {
    cachedEndpoint = "embed";
    return b;
  }
  throw new Error(
    "Ollama returned no embedding from /api/embeddings or /api/embed — is the daemon running and the model pulled?"
  );
}

export async function embedText(text: string): Promise<number[]> {
  const vector = await fetchEmbedding(text);

  if (vector.length !== EXPECTED_DIM) {
    throw new Error(
      `Ollama embedding has wrong dimensions: got ${vector.length}, expected ${EXPECTED_DIM}`
    );
  }
  if (vector.every((v) => v === 0)) {
    throw new Error("Ollama returned a zero vector");
  }

  return normalizeVector(vector);
}

export async function embedDocument(
  text: string,
  source: string
): Promise<number[]> {
  return embedText(`search_document: [${source}] ${text}`);
}

export async function embedQueryString(text: string): Promise<number[]> {
  return embedText(`search_query: ${text}`);
}

export async function embedChunks(
  chunks: LegalChunk[]
): Promise<EmbeddedChunk[]> {
  const embedded: EmbeddedChunk[] = [];
  const total = chunks.length;

  for (let i = 0; i < total; i++) {
    try {
      const vector = await embedDocument(chunks[i].text, chunks[i].source);
      embedded.push({ ...chunks[i], vector });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.warn(`Warning: skipping chunk ${i} - ${message}`);
    }

    const processed = i + 1;
    if (processed % PROGRESS_INTERVAL === 0 || processed === total) {
      console.log(`Embedded ${embedded.length}/${total} chunks...`);
    }

    if (i < total - 1) {
      await sleep(REQUEST_DELAY_MS);
    }
  }

  return embedded;
}
