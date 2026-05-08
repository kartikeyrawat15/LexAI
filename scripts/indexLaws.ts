import fs from "fs";
import path from "path";
import { chunkLegalText } from "../lib/chunker";
import { embedChunks } from "../lib/embeddings";
import {
  checkSourceIndexed,
  initVectorStore,
  storeChunks,
} from "../lib/vectorstore";

type LawFile = { file: string; source: string };

const LAW_FILES: LawFile[] = [
  { file: "data/laws/ipc.txt", source: "IPC" },
  { file: "data/laws/crpc.txt", source: "CrPC" },
  { file: "data/laws/constitution.txt", source: "Constitution" },
];

async function main() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY environment variable is required");
  }

  console.log("Initializing vector store...");
  await initVectorStore();

  let totalChunks = 0;
  let processed = 0;

  for (const law of LAW_FILES) {
    const absolute = path.resolve(process.cwd(), law.file);

    if (!fs.existsSync(absolute)) {
      console.log(`Skipping ${law.source}: file not found at ${law.file}`);
      continue;
    }

    if (await checkSourceIndexed(law.source)) {
      console.log(`Skipping ${law.source}: already indexed`);
      continue;
    }

    console.log(`\nProcessing ${law.source} (${law.file})...`);
    const text = fs.readFileSync(absolute, "utf8");

    const chunks = chunkLegalText(text, law.source);
    console.log(`  Found ${chunks.length} chunks`);

    if (chunks.length === 0) {
      console.log(`  Skipping ${law.source}: no sections detected`);
      continue;
    }

    console.log(`  Embedding ${chunks.length} chunks...`);
    const embedded = await embedChunks(chunks);

    console.log(`  Storing ${embedded.length} chunks...`);
    await storeChunks(embedded);

    console.log(`  Done: indexed ${embedded.length} chunks for ${law.source}`);
    totalChunks += embedded.length;
    processed += 1;
  }

  console.log(
    `\nCompleted. Indexed ${totalChunks} chunks across ${processed} document(s).`
  );
}

main().catch((err) => {
  console.error("Indexing failed:", err);
  process.exit(1);
});
