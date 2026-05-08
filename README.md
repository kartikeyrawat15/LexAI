<div align="center">

# ⚖️ LexAI — Indian Legal Intelligence

**Open source Harvey AI for Indian law. Ask questions in plain English, get cited answers from IPC, CrPC, and the Constitution.**

[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat&logo=next.js&logoColor=white)](https://nextjs.org/)
[![LanceDB](https://img.shields.io/badge/LanceDB-1E40AF?style=flat&logo=databricks&logoColor=white)](https://lancedb.com/)
[![Gemini AI](https://img.shields.io/badge/Gemini_AI-8E75B2?style=flat&logo=google&logoColor=white)](https://ai.google.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

</div>

---

## ✨ Features

- **Plain English queries** — Ask legal questions like you'd ask a lawyer, no jargon required.
- **Cited answers** — Every response is grounded in actual sections of Indian law with source references.
- **Local-first vector search** — Your knowledge base lives on your machine via LanceDB. No vendor lock-in.
- **Hybrid retrieval** — Combines semantic embeddings with keyword matching for high-precision results.
- **Privacy by design** — Embeddings run locally through Ollama; only your final query touches the cloud.

---

## 🛠 How It Works

| | | |
|---|---|---|
| 1️⃣ **Ingest** | Index Indian legal texts (IPC, CrPC, Constitution) into a local LanceDB vector store. |
| 2️⃣ **Retrieve** | Your question is embedded locally and matched against the most relevant statute sections. |
| 3️⃣ **Reason** | Gemini synthesizes a clear, cited answer from the retrieved legal context. |

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), React, TypeScript |
| Styling | Tailwind CSS |
| Vector DB | LanceDB (local, embedded) |
| Embeddings | Ollama + `nomic-embed-text` |
| LLM | Google Gemini |
| Runtime | Node.js |

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/lexai.git
cd lexai
```

### 2. Install dependencies

```bash
npm install
```

### 3. Get a free Gemini API key

Visit [aistudio.google.com](https://aistudio.google.com/) and create an API key. Add it to `.env.local`:

```bash
GEMINI_API_KEY=your_key_here
```

### 4. Install Ollama and pull the embedding model

Download Ollama from [ollama.com](https://ollama.com/), then:

```bash
ollama pull nomic-embed-text
```

### 5. Add legal texts

Drop your law text files (`.txt` or `.md`) into the `data/laws/` directory. Suggested structure:

```
data/laws/
├── ipc.txt
├── crpc.txt
└── constitution.txt
```

### 6. Build the index

```bash
npm run index-laws
```

### 7. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and start asking questions.

---

## 📚 Knowledge Base

LexAI ships ready to ingest the foundational pillars of Indian law:

- **Indian Penal Code (IPC), 1860** — Substantive criminal law.
- **Code of Criminal Procedure (CrPC), 1973** — Procedural criminal law.
- **Constitution of India** — Fundamental rights, directive principles, and structure of governance.

---

## 🗺 Roadmap

| Version | Focus | Status |
|---|---|---|
| **v1** | Core RAG over IPC, CrPC, Constitution with cited answers | ✅ Current |
| **v2** | Supreme Court judgements + case law retrieval | 🔜 Planned |
| **v3** | Fine-tuned domain model on Indian legal corpus | 🔮 Future |

---

## 🤝 Contributing

Contributions are welcome and appreciated. Whether it's expanding the knowledge base, improving retrieval quality, or polishing the UI:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-idea`)
3. Commit your changes
4. Open a pull request

For larger changes, please open an issue first to discuss the direction.

---

## 📄 License

Released under the [MIT License](LICENSE). Free to use, modify, and distribute.

---

<div align="center">

**Built with Claude API and Gemini**

</div>
