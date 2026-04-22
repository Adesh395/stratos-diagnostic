# StratosAI — AI Diagnostic Platform

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D22-green.svg)
![Claude](https://img.shields.io/badge/LLM-Claude%20Sonnet%204.6-orange.svg)
![Embeddings](https://img.shields.io/badge/Embeddings-OpenAI%20%7C%20Ollama-blueviolet.svg)

> **Self-hosted AI diagnostic platform.** Paste your internal process docs, get precision AI transformation roadmaps grounded in *your actual operations* — not generic internet knowledge.

---

## What Makes This Different From ChatGPT?

| | StratosAI | ChatGPT / Claude.ai |
|---|---|---|
| **Knowledge source** | Your pasted process docs (RAG-grounded) | Generic internet training data |
| **Citations** | Every recommendation cites the exact section you provided | No source traceability |
| **Output format** | Structured PDF / JSON / Markdown report | Chat thread |
| **Data privacy** | 100% local — data never leaves your server | Uploaded to cloud |
| **Industry depth** | 10 verticals × 5 departments × sub-departments | Generic prompting |
| **Iterative refinement** | Persistent chat with full diagnostic context | Starts fresh each session |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      StratosAI Platform                     │
│                                                             │
│  ┌─────────────┐    ┌──────────────┐    ┌───────────────┐  │
│  │  React SPA  │───▶│ Express API  │───▶│  JSON Vector  │  │
│  │  (Vite)     │    │  (Node.js)   │    │  Store (local)│  │
│  │  Port 5173  │    │  Port 3001   │    │  ./vectorstore│  │
│  └─────────────┘    └──────┬───────┘    └───────────────┘  │
│                            │                                │
│                    ┌───────▼────────┐                       │
│                    │  LLM Services  │                       │
│                    │                │                       │
│                    │ Claude Sonnet  │                       │
│                    │    4.6         │                       │
│                    │                │                       │
│                    │ Embeddings:    │                       │
│                    │ OpenAI ada-002 │                       │
│                    │  OR Ollama     │                       │
│                    └────────────────┘                       │
└─────────────────────────────────────────────────────────────┘
```

**RAG Pipeline:**
```
Paste text → Chunk (500 tokens, 50 overlap, max 400 chunks)
  → Embed (OpenAI / Ollama) → In-memory cache + JSON persist
  → Query: Cosine similarity → Top-10 chunks → Claude prompt
  → Structured JSON report with source citations
```

---

## Quick Start

### Prerequisites

- [Node.js 22 LTS](https://nodejs.org)
- [Anthropic API key](https://console.anthropic.com/settings/keys)
- [OpenAI API key](https://platform.openai.com/api-keys) **OR** [Ollama](https://ollama.ai) running locally

> No Docker required. The vector store is a local JSON file.

### Install & Run

```bash
# 1. Clone
git clone https://github.com/your-username/stratos-ai.git
cd stratos-ai

# 2. Configure environment
cp backend/.env.example backend/.env
# Open backend/.env and add your API keys

# 3. Install all dependencies
npm install

# 4. Start (backend + frontend together)
npm run dev
```

Open **http://localhost:5173**

### Start Scripts (Windows)

```bat
start.bat            # starts both backend and frontend
start-backend.bat    # backend only
```

---

## Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in your values.

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `ANTHROPIC_API_KEY` | ✅ | — | Claude API key from console.anthropic.com |
| `OPENAI_API_KEY` | ✅* | — | OpenAI key (*required if `EMBEDDING_PROVIDER=openai`) |
| `EMBEDDING_PROVIDER` | No | `openai` | `openai` or `ollama` |
| `OLLAMA_URL` | No | `http://localhost:11434` | Ollama endpoint (if using Ollama) |
| `OLLAMA_EMBED_MODEL` | No | `nomic-embed-text` | Ollama embedding model |
| `CLAUDE_MODEL` | No | `claude-sonnet-4-6` | Claude model ID |
| `PORT` | No | `3001` | Backend server port |
| `VECTOR_STORE_DIR` | No | `./vectorstore` | Where session vector data is stored |
| `MAX_FILE_SIZE_MB` | No | `50` | Max upload size (for future file support) |

---

## Features

### Step 1 — Industry Configuration
- 10 industry verticals with nested department → sub-department hierarchy
- Strategic goal and pain point capture for precision targeting

### Step 2 — Process Text Input
- Paste your SOPs, runbooks, process guides, or any internal documentation
- Name each entry (e.g. "Onboarding Checklist", "Support Runbook")
- Queue multiple entries and index them in one go
- Real-time ingestion progress with chunk tracking

### Step 3 — Diagnostic Report
- **Executive Summary** — 3-sentence analysis grounded in your processes
- **6 Use Cases** — prioritized (2 Quick Win / 3 Strategic / 1 Transformational)
- **Source Citations** — every recommendation traces to your pasted sections
- **Architecture Diagram** — ASCII data flow diagram for your industry
- **Model Stack** — specific tool recommendations with rationale
- **90-Day Roadmap** — 3-phase implementation plan
- **Compliance Flags** — industry-specific regulations (HIPAA, PCI-DSS, GDPR, etc.)

### Step 4 — Interactive Chat
- Streaming responses via Claude
- Answers cite your process text sections
- Suggested follow-up prompts
- Persistent conversation history per session

### Step 5 — Export
- **PDF** — formatted report via jsPDF
- **JSON** — machine-readable full report
- **Markdown** — Notion / Confluence ready
- **GitHub Brief** — condensed diagnostic brief

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite 5, TailwindCSS 3 |
| Backend | Node.js 22, Express 4 |
| Vector Store | Custom in-memory + JSON persistence (no external DB) |
| LLM | Anthropic Claude Sonnet 4.6 |
| Embeddings | OpenAI text-embedding-ada-002 (1536 dims) or Ollama |
| File Parsing | pdf-parse, mammoth |
| Export | jsPDF, html2canvas |

---

## Project Structure

```
stratos-ai/
├── backend/
│   ├── .env.example           ← copy to .env and add your keys
│   ├── server.js              ← Express entry point
│   ├── routes/
│   │   ├── upload.js          ← Text ingestion + SSE progress streaming
│   │   ├── analyze.js         ← Diagnostic report generation
│   │   ├── chat.js            ← Streaming chat endpoint
│   │   └── session.js         ← Session management
│   ├── services/
│   │   ├── ragService.js      ← Embedding + retrieval pipeline
│   │   ├── vectorStore.js     ← In-memory cache + JSON persistence
│   │   ├── llmService.js      ← Claude API wrapper (streaming + JSON mode)
│   │   └── analysisService.js ← Multi-stage diagnostic prompt pipeline
│   └── utils/
│       ├── chunker.js         ← Text chunking (500 tok, 50 overlap, 400 max)
│       └── fileParser.js      ← PDF / DOCX / TXT extraction
├── frontend/
│   └── src/
│       ├── steps/             ← 5-step wizard (Industry → Text → Analysis → Chat → Export)
│       ├── components/        ← Layout, Stepper, Sidebar, Skeleton, Badges
│       ├── api/client.js      ← Typed API client with SSE reader
│       ├── context/           ← Global session state (AppContext)
│       └── utils/export.js    ← PDF / JSON / Markdown export
├── uploads/                   ← (gitignored) uploaded file storage
├── vectorstore/               ← (gitignored) session vector data
├── .github/
│   ├── ISSUE_TEMPLATE/        ← Bug report + Feature request templates
│   └── PULL_REQUEST_TEMPLATE.md
├── package.json               ← Root: runs both backend + frontend via concurrently
├── .gitignore
└── .env.example               ← Root-level copy for reference
```

---

## Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Commit your changes: `git commit -m "feat: add your feature"`
4. Push and open a PR

See [CONTRIBUTING.md](CONTRIBUTING.md) for full guidelines.

---

## Security

**Never commit your `.env` file.** It is listed in `.gitignore`.

If you accidentally expose an API key:
1. Immediately revoke it in the provider's dashboard
2. Generate a new key
3. Update your local `.env`

See [SECURITY.md](SECURITY.md) for the full security policy.

---

## License

[MIT](LICENSE) — free to use, modify, and deploy commercially.

---

*Built with [Claude Sonnet 4.6](https://anthropic.com) · [React](https://react.dev) · [Node.js](https://nodejs.org)*
