import { NextResponse } from "next/server";
import { PDFParse } from "pdf-parse";
import { chunkLegalText } from "@/lib/chunker";
import { embedChunks } from "@/lib/embeddings";
import { initVectorStore, storeChunks } from "@/lib/vectorstore";

const MAX_FILE_BYTES = 10 * 1024 * 1024;

function fail(message: string, status: number) {
  return NextResponse.json({ success: false, error: message }, { status });
}

export async function POST(request: Request) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return fail("Invalid multipart form data", 400);
  }

  const file = formData.get("file");
  const apiKey = formData.get("apiKey");
  const source = formData.get("source");

  if (!(file instanceof File)) {
    return fail("Missing file", 400);
  }
  if (typeof apiKey !== "string" || apiKey.trim() === "") {
    return fail("Missing apiKey", 400);
  }
  if (typeof source !== "string" || source.trim() === "") {
    return fail("Missing source", 400);
  }

  const isPdfMime = file.type === "application/pdf";
  const isPdfExt = file.name.toLowerCase().endsWith(".pdf");
  if (!isPdfMime && !isPdfExt) {
    return fail("File must be a PDF", 400);
  }

  if (file.size > MAX_FILE_BYTES) {
    return fail("File exceeds 10MB limit", 400);
  }

  try {
    const buffer = new Uint8Array(await file.arrayBuffer());
    const parser = new PDFParse({ data: buffer });
    const parsed = await parser.getText();
    await parser.destroy();

    const text = parsed.text ?? "";
    if (text.trim() === "") {
      return fail("PDF contains no extractable text", 400);
    }

    const chunks = chunkLegalText(text, source);
    if (chunks.length === 0) {
      return fail("No legal sections detected in document", 400);
    }

    const embedded = await embedChunks(chunks);
    await initVectorStore();
    await storeChunks(embedded);

    return NextResponse.json({
      success: true,
      chunksIndexed: embedded.length,
      source,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return fail(message, 500);
  }
}
