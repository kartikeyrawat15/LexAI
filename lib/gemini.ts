import { GoogleGenerativeAI } from "@google/generative-ai";
import { embedQueryString, type EmbeddedChunk } from "./embeddings";

export type QueryResult = {
  answer: string;
  citations: Array<{
    sectionNumber: string;
    sectionTitle: string;
    text: string;
    source: string;
  }>;
};

const SYSTEM_PROMPT = `You are LexAI, a friendly Indian legal assistant that explains law in simple language.

For every question follow this exact format:

**Simple Answer:** (2-3 sentences in plain English that anyone can understand, no legal jargon)

**The Law Says:** (cite the specific section and what it actually states, in one sentence)

**What You Should Do:** (one practical actionable sentence for the person asking)

Important rules:
- Always lead with the plain English explanation FIRST
- Explain what the law means for a common person, not just what it says
- Keep total response under 120 words
- If the retrieved context has the answer, use it and cite it
- If context doesn't have it but you know the answer from Indian law, answer from your knowledge and mention the relevant section
- Only answer Indian law questions
- Never use words like: hereinafter, aforementioned, notwithstanding, thereof`;

const GEMINI_EMBED_MODEL = "models/gemini-embedding-001";
const GEMINI_EMBED_DIM = 768;

async function embedWithGemini(
  query: string,
  apiKey: string
): Promise<number[]> {
  const url = `https://generativelanguage.googleapis.com/v1beta/${GEMINI_EMBED_MODEL}:embedContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: GEMINI_EMBED_MODEL,
      content: { parts: [{ text: query }] },
      taskType: "RETRIEVAL_QUERY",
      outputDimensionality: GEMINI_EMBED_DIM,
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(
      `Gemini embedding failed: ${response.status} ${response.statusText} — ${detail}`
    );
  }

  const data = (await response.json()) as {
    embedding?: { values?: number[] };
  };
  const vector = data.embedding?.values;
  if (!vector || vector.length === 0) {
    throw new Error("Gemini returned empty embedding");
  }

  // MRL truncation requires renormalization to keep cosine similarity valid.
  const magnitude = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0));
  return magnitude === 0 ? vector : vector.map((v) => v / magnitude);
}

export async function embedQuery(
  query: string,
  apiKey: string
): Promise<number[]> {
  const preview = query.length > 80 ? query.slice(0, 80) + "..." : query;
  const provider = process.env.OLLAMA_URL ? "ollama" : "gemini";
  console.log(`[embedQuery] provider=${provider} embedding: "${preview}"`);

  const vector = process.env.OLLAMA_URL
    ? await embedQueryString(query)
    : await embedWithGemini(query, apiKey);

  console.log(
    `[embedQuery] vector length=${vector.length}, first 5: [${vector
      .slice(0, 5)
      .map((v) => v.toFixed(6))
      .join(", ")}]`
  );

  return vector;
}

function buildContext(chunks: EmbeddedChunk[]): string {
  return chunks
    .map(
      (c) =>
        `Source: ${c.source}\nSection ${c.sectionNumber} - ${c.sectionTitle}:\n${c.text}`
    )
    .join("\n\n---\n\n");
}

export async function queryWithRAG(
  query: string,
  retrievedChunks: EmbeddedChunk[],
  apiKey: string
): Promise<ReadableStream> {
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: "models/gemini-2.5-flash",
    systemInstruction: SYSTEM_PROMPT,
    generationConfig: { temperature: 0.0 },
  });

  const context = buildContext(retrievedChunks);
  const prompt = `Use the following retrieved legal context to answer the user's question. Cite the specific section(s) you rely on.

Context:
${context}

Question: ${query}`;

  const { stream } = await model.generateContentStream(prompt);
  const encoder = new TextEncoder();

  return new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of stream) {
          const text = chunk.text();
          if (text) controller.enqueue(encoder.encode(text));
        }
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });
}
