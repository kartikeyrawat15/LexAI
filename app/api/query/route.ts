import { NextResponse } from "next/server";
import { sanitizeInput, isLegalQuery } from "@/lib/sanitizer";
import { embedQuery, queryWithRAG } from "@/lib/gemini";
import { initVectorStore, searchChunks } from "@/lib/vectorstore";
import { expandQuery } from "@/lib/legalKeywords";

function fail(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("Invalid JSON body", 400);
  }

  const { query, apiKey } = (body ?? {}) as {
    query?: unknown;
    apiKey?: unknown;
  };

  if (typeof query !== "string" || query.trim() === "") {
    return fail("Missing query", 400);
  }
  if (typeof apiKey !== "string" || apiKey.trim() === "") {
    return fail("Missing apiKey", 400);
  }

  let cleanQuery: string;
  try {
    cleanQuery = sanitizeInput(query);
  } catch (err) {
    if (err instanceof Error && err.message === "INJECTION_DETECTED") {
      return fail("Invalid input", 400);
    }
    return fail("Invalid input", 400);
  }

  try {
    const allowed = await isLegalQuery(cleanQuery, apiKey);
    if (!allowed) {
      return fail(
        "I can only assist with Indian legal questions and document analysis.",
        400
      );
    }

    await initVectorStore();
    const expandedQuery = expandQuery(cleanQuery);
    const queryVector = await embedQuery(expandedQuery, apiKey);
    const retrieved = await searchChunks(queryVector, 8, cleanQuery);

    const stream = await queryWithRAG(cleanQuery, retrieved, apiKey);

    const citations = retrieved.map((c) => ({
      sectionNumber: c.sectionNumber,
      sectionTitle: c.sectionTitle,
      text: c.text,
      source: c.source,
    }));

    const citationsHeader = Buffer.from(
      JSON.stringify(citations),
      "utf8"
    ).toString("base64");

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Citations": citationsHeader,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return fail(message, 500);
  }
}
