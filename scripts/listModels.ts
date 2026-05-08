type ModelInfo = {
  name: string;
  displayName?: string;
  description?: string;
  supportedGenerationMethods?: string[];
  inputTokenLimit?: number;
  outputTokenLimit?: number;
};

type ListModelsResponse = {
  models?: ModelInfo[];
  nextPageToken?: string;
};

const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";

async function main() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is required");
  }

  const all: ModelInfo[] = [];
  let pageToken: string | undefined;

  do {
    const url = new URL(ENDPOINT);
    url.searchParams.set("key", apiKey);
    url.searchParams.set("pageSize", "200");
    if (pageToken) url.searchParams.set("pageToken", pageToken);

    const res = await fetch(url.toString());
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`HTTP ${res.status}: ${body}`);
    }

    const data = (await res.json()) as ListModelsResponse;
    if (data.models) all.push(...data.models);
    pageToken = data.nextPageToken;
  } while (pageToken);

  all.sort((a, b) => a.name.localeCompare(b.name));

  console.log(`Found ${all.length} model(s):\n`);
  for (const m of all) {
    console.log(`• ${m.name}`);
    if (m.displayName) console.log(`    Display name: ${m.displayName}`);
    if (m.supportedGenerationMethods?.length) {
      console.log(
        `    Supported methods: ${m.supportedGenerationMethods.join(", ")}`
      );
    }
    if (m.inputTokenLimit !== undefined) {
      console.log(
        `    Tokens: in=${m.inputTokenLimit} / out=${m.outputTokenLimit ?? "?"}`
      );
    }
    console.log("");
  }
}

main().catch((err) => {
  console.error("Failed to list models:", err);
  process.exit(1);
});
