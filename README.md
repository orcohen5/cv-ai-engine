# CV AI Engine

Full-stack application that **tailors a CV to a job description** and **ranks multiple CVs** against a role, powered by Anthropic Claude.

**Author:** Or Cohen

---

## Quick start

### Prerequisites

- **Node.js** 20+
- **npm** 9+ (workspaces)
- **Anthropic API key** ([console.anthropic.com](https://console.anthropic.com))

### Local development

1. **Clone** the repository and install dependencies from the **monorepo root**:

   ```bash
   git clone <your-repo-url>
   cd cv-ai-engine
   npm install
   ```

2. **Configure the backend** — copy env example and set your key:

   ```bash
   cp backend/.env.example backend/.env
   ```

   Edit `backend/.env`:

   ```env
   ANTHROPIC_API_KEY=sk-ant-...
   ```

3. **Run both apps** (two terminals, or background one):

   ```bash
   npm run dev:backend    # http://localhost:3001
   npm run dev:frontend     # http://localhost:5173
   ```

4. **Open the UI** at [http://localhost:5173](http://localhost:5173). The Vite dev server proxies `/api` to the backend (no CORS setup needed on your machine).

**Sanity checks**

- Health: [http://localhost:3001/api/health](http://localhost:3001/api/health) → `{ "status": "ok", "service": "cv-ai-engine" }`
- UI: [http://localhost:5173](http://localhost:5173)

### Docker

From the repo root:

```bash
set ANTHROPIC_API_KEY=sk-ant-...   # PowerShell; use `export` on macOS/Linux
docker compose up --build
```

- Backend: [http://localhost:3001](http://localhost:3001)
- Frontend: [http://localhost:5173](http://localhost:5173)

Compose sets `VITE_DEV_PROXY_TARGET=http://backend:3001` so the frontend container’s Vite proxy reaches the **backend service** (not `localhost` inside the container).

---

## What it does

| Feature | Description |
|--------|-------------|
| **AI CV tailoring** | Paste a job description and a CV (plain text). The API returns a structured, tailored CV plus match score and change notes. |
| **AI CV ranking** | Paste a job description and **2–20** CVs. The API returns an ordered ranking, per-candidate summaries, strengths/weaknesses, and pool-level analysis. |
| **Batch “random CVs” (UI)** | Generate several **fictional** tailored CVs from the same JD (sequential calls for progressive UI). |
| **Send to ranking (UI)** | From batch results, send all generated CVs to the **Rank** tab with fields pre-filled (structured output is converted to plain text for the ranking API). |
| **CV export (UI)** | Download tailored CVs as ATS-friendly Word documents (`.docx`) or plain text (`.txt`). |

---

## Project structure

```
cv-ai-engine/
├── backend/src/
│   ├── index.ts                 # Express app, CORS, JSON 2mb limit, routes, global error handler
│   ├── llm/                     # Claude client (singleton), messages, JSON helpers, markdown fence strip
│   ├── prompts/                 # System prompts + user message builders (XML-tagged)
│   ├── cv-tailoring/            # tailorCv, types, guards, normalization, validate pipeline
│   ├── cv-ranking/              # rankCvs, constants (min/max CVs), guards, payload + rank normalization
│   ├── routes/                  # health, tailor, rank + request validators (discriminated unions)
│   ├── lib/errors.ts            # Safe error message from unknown
│   └── playground*.ts           # Optional CLI scripts for quick API experiments
├── frontend/src/
│   ├── api/                     # Typed fetch client, shared response types
│   ├── pages/                   # Generate (two modes), Rank (dynamic CV list + results)
│   ├── components/              # CvCard, ScoreBadge, forms, layout, loading/error UI
│   └── utils/                   # formatTailoredCvPlainText (structured → text for /rank)
├── docker-compose.yml
└── KEY_DECISIONS.md             # Detailed rationale (read before interviews)
```

---

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/health` | Liveness check |
| `POST` | `/api/tailor` | Tailor one CV to a job description |
| `POST` | `/api/rank` | Rank 2–20 CVs against a job description |

### `POST /api/tailor`

**Body**

```json
{
  "jobDescription": "string (required, non-empty)",
  "cvText": "string (required, non-empty)"
}
```

**Success `200`** — `TailorCvResult`: `tailored_cv` (contact, summary, `technical_skills`, `experience`, `education`, `additional`) and `tailoring_notes` (`changes_made`, `match_score`, `match_explanation`).

**Errors** — `400` validation; `500` `{ "error": "message" }` (e.g. API/model failures).

### `POST /api/rank`

**Body**

```json
{
  "jobDescription": "string (required, non-empty)",
  "cvs": [
    { "id": "string (required, non-empty)", "content": "string (required, non-empty)" }
  ]
}
```

`cvs` length: **2–20**.

**Success `200`** — `RankCvsResult`: `rankings[]` (`rank`, `candidate_name`, `score`, `strengths`, `weaknesses`, `summary`) sorted best-first, plus `analysis` (`total_candidates`, `average_score`, `job_description_summary`, `key_requirements`, `recommendation`).

**Errors** — `400` validation; `500` `{ "error": "message" }`.

---

## Approach & key decisions (summary)

- **Layered LLM handling** — Normalize messy model output, then strict type guards, then orchestration. Reduces brittle failures when JSON isn’t perfect.
- **Prompts as first-class files** — Easier to review, version, and tune without touching service code.
- **HTTP validation without Zod** — Discriminated unions and explicit messages; zero extra validation dependencies for this scope.
- **Shared min/max CV counts** — Same constants in routes and `rankCvs` so API and service stay aligned.
- **Singleton Anthropic client** — One client instance per process.

For the full narrative (tradeoffs, interview Q&A), see **[KEY_DECISIONS.md](./KEY_DECISIONS.md)**.

---

## What I’d improve with more time

- **File upload** — PDF/Word ingestion (`pdf-parse`, `mammoth`, etc.)
- **Streaming** — Claude streaming for perceived latency on long generations
- **Tests** — Unit tests for normalizers/guards; integration tests for `/api/tailor` and `/api/rank`
- **Export** — Download tailored CV as PDF
- **Persistence** — DB for history, users, and audit trails
- **Rate limiting & queues** — Protect the AI API and smooth spikes
- **Dedicated batch endpoint** — One server call instead of N× `/tailor` for fictional batch generation
- **Shared types package** — One source of truth for DTOs between frontend and backend

---

## Tech stack

- Node.js, TypeScript, Express  
- React, TypeScript, Vite, Tailwind CSS  
- Anthropic Claude API (`@anthropic-ai/sdk`, `claude-sonnet-4-20250514`)  
- Docker & Docker Compose  

---

## AI tools used in development

This project was built and iterated primarily in **Cursor** with **Claude** as the main development assistant for scaffolding, refactors, UI work, Docker/proxy debugging, and documentation. **Claude.ai** was also used for architectural planning, prompt engineering, and iterative code review; final implementation decisions were validated and adjusted manually to keep the codebase consistent and explainable in review.
