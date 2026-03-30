# Key decisions — CV AI Engine

This document explains **why** the take-home is structured the way it is. It’s written for technical review and interview follow-ups: each section states a decision, the reasoning, and the tradeoff.

---

## 1. Tech stack choices

### Node.js + TypeScript

The Innovation team’s stack includes Node.js, Python, React, and GCP. **Node + TypeScript** matches the JavaScript side of that world, gives **shared language** between backend and frontend, and catches a large class of bugs at compile time. For a small service with JSON in/out, Node is a natural fit.

**Tradeoff:** Python might be preferred for some ML-adjacent services; here the “ML” is delegated to Claude, so Node stays thin and integration-focused.

### Express (not NestJS / Fastify)

**Express** is minimal, familiar, and sufficient for three routes and middleware. A take-home doesn’t need DI containers, modules, or heavy conventions unless the employer mandates them.

**Tradeoff:** Nest gives structure at scale; Fastify can be faster. More boilerplate and learning surface for marginal benefit at this scope.

### React + Vite + Tailwind

**React** is the team’s UI direction. **Vite** keeps dev feedback fast and aligns with modern ESM tooling. **Tailwind** speeds up a polished dark UI without maintaining a large custom stylesheet.

**Tradeoff:** Tailwind class strings can get long; component extraction (e.g. `CvCard`, `ScoreBadge`) keeps pages readable.

### Claude (Sonnet) as the model

**Claude Sonnet** (here `claude-sonnet-4-20250514`) is strong at **following structured instructions** (JSON shape, “no markdown”), handles **long context** (multi-CV ranking in one call), and is **cost-competitive** for a demo that may run many iterations during development.

**Tradeoff:** Vendor lock-in and pricing change over time; swapping models would require re-validating prompts and possibly normalizers.

---

## 2. Architecture: layered LLM output processing

### Problem

LLMs **do not** reliably return perfect JSON. Common issues:

- Markdown code fences wrapping the JSON payload
- Floats where integers are required (`match_score`)
- Missing nullable keys vs `null`
- Strings where arrays are expected (e.g. one bullet as a string)
- Wrong or inconsistent `rank` ordering in ranking responses

If you only `JSON.parse` and cast, you get **runtime surprises** and vague 500 Errors.

### Solution: normalize → guard → validate

1. **Normalize** — Best-effort **repair** of known failure modes: strip fences, clamp/round scores, coerce string↔array, fill missing `additional.courses` / `languages`, re-sort rankings by score and reassign `rank` 1…n, recompute `average_score` when needed.
2. **Guard** — **Pure type predicates** (TypeScript type guards) that assert the exact contract. No coercion here—only “does this match?”
3. **Validate** — **Orchestration**: parse JSON → normalize → guard; on failure throw **clear, specific errors** (parse vs schema).

**Why it matters in production:** Prompts and models drift. A dedicated normalization layer absorbs **most** formatting variance so guards stay strict and the API contract stays stable for clients.

**Tradeoff:** More code than “parse and hope.” Duplicated concepts (tailoring vs ranking) are split into separate files to keep each pipeline readable.

---

## 3. Prompt engineering

### Prompts live in dedicated files (`prompts/`)

System instructions and user-message builders are **configuration**, not buried in services. That makes diffing, reviewing, and A/B testing prompts practical.

### System prompt content

- **Role** (CV consultant / technical recruiter)
- **Rules** (JSON-only, no markdown; schema described in prose)
- **Safety** for tailoring: **do not invent** experience or skills

### XML tags in user messages (`<job_description>`, `<current_cv>`, `<cv id="…">`)

Tags create **unambiguous boundaries** between JD and each CV. Anthropic’s models handle this pattern well; it reduces ambiguity compared to “here are two blobs separated by dashes.”

`id` attributes are escaped when embedded so malicious IDs can’t break the pseudo-structure.

### Structured JSON vs free text

JSON enables:

- Typed UI (`CvCard`, tables, badges)
- Server-side validation
- **Generate → Rank** flow: structured tailor output can be **serialized back to plain text** for the ranking endpoint, which expects CV **content** as text.

**Tradeoff:** Prompt tokens for schema description; occasional schema mismatch handled by normalization + guards.

---

## 4. Request validation pattern

### Discriminated unions

Route validators return:

`{ ok: true, data } | { ok: false, error: string }`

Handlers stay linear: early return on `!ok`, otherwise call the service. No exceptions for validation, and error strings are **explicit** (including `cvs[i]` indices).

### Why not Zod (here)

- **Zero** extra dependencies for validation at this layer
- **Full control** over error copy for API consumers
- Small number of endpoints—boilerplate is manageable

**Tradeoff:** More manual code; easier to miss an edge case. In a larger API, **Zod** (or similar) would reduce duplication and keep schemas single-sourced.

### Two levels of validation

- **HTTP layer** — Body shape, string non-empty, array length (2–20 CVs), etc.
- **Service / LLM layer** — Guards on **model output** after normalization

They address different problems; both are necessary.

---

## 5. Frontend architecture

### Two modes on Generate

- **Tailor CV** — Real assignment flow: JD + one CV → one tailored result.
- **Generate random CVs** — Uses the **same** tailor endpoint with a **synthetic** `cvText` instruction to produce diverse fictional profiles for demos and stress-testing ranking.

### Sequential batch generation

Batch mode calls `/api/tailor` **one after another**, not `Promise.all`, so the UI can **update after each** CV. **Perceived performance** improves even if total wall-clock time is longer than parallel.

**Tradeoff:** Higher total latency; could add a server-side batch endpoint or bounded concurrency later.

### Generate → Rank

`App.tsx` lifts **prefill state**; “Send all to Ranking” passes JD + CV payloads and switches tabs. **`formatTailoredCvPlainText`** turns structured `tailored_cv` into text because `/api/rank` expects **string content**, not JSON.

### CV Export — DOCX for Real-World Usability

A CV tailoring tool is not useful if the output stays on screen; users need a file they can actually send to employers.

Implemented client-side DOCX generation using the **`docx`** library. No backend endpoint is required—the structured JSON returned by the API is converted directly to a formatted Word document in the browser.

The DOCX format follows ATS best practices: no tables or text boxes (many ATS parsers skip these), simple paragraph-based layout, standard heading hierarchy, and a Calibri-first font style.

The UI also provides `.txt` download as a lightweight alternative using the existing **`formatTailoredCvPlainText`** utility.

**Tradeoff:** Client-side generation means less server-side template control, but deployment is simpler and there is no backend dependency for file generation.

### Batch Generation — Diversity by Design

Initial batch generation produced similar CVs because the prompt lacked explicit variation signals.

Added a **`DIVERSITY_HINTS`** array with 10 distinct candidate profiles (junior career-switcher, senior backend expert, bootcamp graduate, tech lead, and others).

Each batch call now receives a unique persona hint, which produces meaningfully different fictional candidates for more realistic ranking scenarios.

The prompt also explicitly asks for distinctive names and avoids common AI-generated name patterns.

### Component split

Small primitives (`ScoreBadge`, `ErrorAlert`, `LoadingButton`, `ExpandableSection`) vs mode-specific blocks (`GenerateTailorMode`, `GenerateBatchMode`) keep files under control and reuse styling patterns.

---

## 6. Error handling strategy

### Backend

- Route handlers **`try/catch`** around AI calls; respond with **`{ error: err.message }`** for those paths so operators get a useful signal (without exposing stack traces in JSON).
- **`getErrorMessage`** centralizes safe `unknown` → string for catches.
- **Global Express error middleware** returns a **generic** `{ error: "Internal server error" }` for anything that hits `next(err)`—last line of defense; logs server-side.

**Tradeoff:** Slight inconsistency (specific vs generic 500) is intentional: known AI path vs unknown failures.

### Frontend

- Per-form **error state** and **`ErrorAlert`** with dismiss.
- Fetch wrapper parses **`{ error }`** from non-OK responses and throws `Error` for the UI.

### LLM / schema failures

Parse and guard failures throw **actionable messages** (e.g. invalid JSON vs schema mismatch) so logs and API responses are easier to debug than a generic crash.

---

## 7. DevOps & configuration

### Docker Compose

One command to run backend + frontend for reviewers. **Backend** and **frontend** are separate services on a shared network.

### Vite proxy

- **Host dev:** proxy `/api` → `http://localhost:3001`
- **Docker:** `VITE_DEV_PROXY_TARGET=http://backend:3001` because **inside the frontend container `localhost` is not the backend**—the proxy must target the Compose **service name**.

### Environment variables

- **`ANTHROPIC_API_KEY`** — Required for real calls; never committed (`.env` gitignored, `.env.example` placeholder).
- **`PORT`** — Backend (default 3001).
- **`VITE_API_URL`** — Optional override for the browser fetch base (default `/api` with proxy).

### JSON body limit (**2mb**)

CVs and JDs can be large; limit prevents accidental huge payloads while staying generous for text.

### `.gitignore`

Ignores `node_modules`, `dist`, `.env`, Vite cache, and playground output files (`tailored-result.json`, `ranking-result.json`).

---

## 8. What was intentionally left out (and why)

| Omitted | Reason |
|--------|--------|
| **PDF/Word upload** | Heavy dependencies and parsing edge cases; plain text satisfies the core assignment. |
| **Database** | No persistence requirement; keeps deploy and review simple. |
| **Authentication** | Out of scope for a capability demo. |
| **Automated tests** | Time-boxing; production would add unit tests for normalizers/guards and API integration tests. |
| **Streaming** | Better UX for long generations; adds client/server complexity not required for “works end-to-end.” |
| **Rate limiting / queues** | Important for production traffic; not needed for a controlled demo. |

---

## Closing

The goal was a **clear, honest, maintainable** slice of a real product: strict contracts at the boundary, resilient handling of messy LLM output, and a UI that exercises both core features plus a sensible **cross-flow** (batch → rank). If something here conflicts with team standards, it’s easy to adjust—the layers are separated on purpose.
