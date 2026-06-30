# AI Content Assistant — Frontend CLAUDE.md

## Project Overview
A React + TypeScript frontend for the AI Content Assistant API.
Users enter a topic, select a content idea, configure writing criteria, then watch the
draft and final article stream in token-by-token via SSE. The UI mirrors the interactive
flow supported by the backend's separate streaming endpoints.

This is a case study prototype — not production-ready.

---

## Stack
- **Language**: TypeScript (strict mode)
- **Build tool**: Vite
- **UI framework**: React 18
- **Styling**: Tailwind CSS
- **HTTP + SSE**: native `fetch` + `EventSource` / `ReadableStream` (no axios)
- **State management**: React `useState` / `useReducer` — no external store
- **Markdown rendering**: `react-markdown`

---

## Folder Structure
```
content-assistant-web/
├── src/
│   ├── api/
│   │   ├── client.ts          # Base fetch wrapper + SSE helpers
│   │   ├── ideas.ts           # POST /v1/ideas
│   │   └── content.ts         # POST /v1/draft (SSE), /v1/finalize (SSE), /v1/pipeline
│   ├── types/
│   │   └── api.ts             # TypeScript mirrors of all backend response shapes
│   ├── hooks/
│   │   ├── useIdeas.ts        # Calls api/ideas, manages loading + error state
│   │   ├── useStreamDraft.ts  # Streams /v1/draft, accumulates tokens into string
│   │   └── useStreamArticle.ts# Streams /v1/finalize, accumulates tokens into string
│   ├── components/
│   │   ├── TopicInput.tsx     # Step 1 — topic text field + Generate Ideas button
│   │   ├── IdeaSelector.tsx   # Step 2 — radio list of generated ideas
│   │   ├── CriteriaForm.tsx   # Step 3 — target audience, content type, tone inputs
│   │   ├── StreamingText.tsx  # Reusable token-by-token text renderer
│   │   ├── EvalResults.tsx    # Displays evaluation scores per round
│   │   ├── ResearchPanel.tsx  # Shows web research queries + summary
│   │   └── ArticleOutput.tsx  # Final article (markdown) + image prompt + download
│   ├── pages/
│   │   └── Home.tsx           # Top-level page — orchestrates all steps via state machine
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── .env.example               # VITE_API_BASE_URL=http://localhost:8000
├── .env.local                 # Never commit — local overrides
├── index.html
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.ts
├── package.json
└── CLAUDE.md                  # This file
```

---

## User Flow (matches backend interactive flow)

```
Step 1 — Topic Input
  └─▶ POST /v1/ideas  →  list of 3–5 ideas

Step 2 — Idea Selection
  └─▶ User picks one idea (radio)

Step 3 — Criteria
  └─▶ User sets target_audience, content_type, tone

Step 4 — Draft (SSE stream)
  └─▶ POST /v1/draft  →  token stream  →  StreamingText renders live

Step 5 — Finalize (SSE stream)
  [backend evaluate + improve + research runs server-side inside /v1/pipeline
   OR client calls /v1/finalize with the streamed draft]
  └─▶ POST /v1/finalize  →  token stream  →  StreamingText renders live

Step 6 — Final Output
  └─▶ ArticleOutput: markdown article, image prompt, download button
```

---

## API Integration

Backend base URL is read from `VITE_API_BASE_URL` (default `http://localhost:8000`).

### SSE streaming pattern

The backend SSE endpoints (`/v1/draft`, `/v1/finalize`) require a `POST` body, so
`EventSource` (GET-only) cannot be used. Use `fetch` with a `ReadableStream` reader instead:

```ts
const res = await fetch(`${BASE_URL}/v1/draft`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(payload),
});
const reader = res.body!.getReader();
const decoder = new TextDecoder();
while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  const chunk = decoder.decode(value, { stream: true });
  // each SSE line: "data: <token>\n\n"
  for (const line of chunk.split("\n")) {
    if (line.startsWith("data: ")) onToken(line.slice(6));
  }
}
```

This logic lives in `src/api/client.ts` as a reusable `streamPost(url, body, onToken)` helper.
Hooks (`useStreamDraft`, `useStreamArticle`) call it and accumulate tokens into state.

### Request / response types (`src/types/api.ts`)

```ts
export interface ContentCriteria {
  target_audience?: string;   // default: "general readers"
  content_type?: string;      // default: "Article"
  tone?: string;              // default: "Professional and informative"
}

export interface IdeasResponse {
  ideas: string[];
}

export interface KBChunk {
  content: string;
  score: number | null;
}

export interface EvalResult {
  scores: Record<string, number>; // criteria → 1–5
  average: number;
  reasoning: string;
}

export interface ResearchResult {
  queries: string[];
  summary: string;
}

export interface PipelineResponse {
  idea: string;
  kb_chunks: KBChunk[];
  draft: string;
  evaluations: EvalResult[];
  research: ResearchResult;
  article: string;
  image_prompt: string;
}
```

### Endpoint summary

| Method | Path | Body | Response | Notes |
|--------|------|------|----------|-------|
| `GET` | `/health` | — | `{ status: "ok" }` | |
| `POST` | `/v1/ideas` | `{ topic }` | `IdeasResponse` | Blocking |
| `POST` | `/v1/draft` | `{ idea, criteria? }` | SSE token stream | Use `streamPost` |
| `POST` | `/v1/finalize` | `{ idea, draft, research_summary }` | SSE token stream | Use `streamPost` |
| `POST` | `/v1/pipeline` | `{ idea, criteria? }` | `PipelineResponse` | Blocking, ~30–60 s |

---

## State Machine (`Home.tsx`)

Use a discriminated union for page state — never track step with a plain number:

```ts
type AppState =
  | { step: "topic" }
  | { step: "ideas"; ideas: string[] }
  | { step: "criteria"; idea: string }
  | { step: "drafting"; idea: string; criteria: ContentCriteria }
  | { step: "finalizing"; idea: string; draft: string }
  | { step: "done"; result: PipelineResponse };
```

Each step renders its corresponding component. Transitions happen on user action or stream completion.

---

## Key Design Decisions
- **No external state library** — the flow is linear; `useReducer` with the discriminated union above is sufficient
- **SSE via fetch + ReadableStream** — `EventSource` only supports GET; the backend endpoints need a POST body, so native streaming fetch is required
- **Token accumulation in hooks** — `useStreamDraft` / `useStreamArticle` own the accumulated string; `StreamingText` receives it as a prop and renders with `react-markdown`
- **Criteria defaults match backend** — `ContentCriteria` fields are optional; omitting them lets the backend apply its own defaults, so the form can be skipped without breaking the call
- **One `streamPost` helper** — SSE parsing logic lives only in `src/api/client.ts`; hooks and components never touch raw streams
- **`/v1/pipeline` as fallback** — if the multi-step interactive flow is too complex for a given integration, callers may use `/v1/pipeline` (blocking) and skip the streaming steps entirely

---

## Environment Variables

```
VITE_API_BASE_URL=http://localhost:8000
```

All env vars must be prefixed with `VITE_` to be exposed to the browser by Vite.
Never commit `.env.local`. Provide `.env.example` with safe placeholder values.

---

## Commands

```bash
npm install          # Install dependencies
npm run dev          # Start dev server (http://localhost:5173)
npm run build        # Production build → dist/
npm run preview      # Serve production build locally
npm run typecheck    # tsc --noEmit
```

---

## Phase Gates
Work is done phase by phase. Do not move to the next phase until the current one is verified.

### Phase 1 — Project Setup
- [x] Vite + React + TypeScript scaffold
- [x] Tailwind CSS configured
- [x] `.env.example` with `VITE_API_BASE_URL`
- [x] CLAUDE.md

### Phase 2 — API Layer
- [x] `src/types/api.ts` — all response types
- [x] `src/api/client.ts` — `streamPost` helper + base fetch wrapper
- [x] `src/api/ideas.ts` — `generateIdeas(topic)`
- [x] `src/api/content.ts` — `streamDraft`, `streamFinalize`, `runPipeline`

### Phase 3 — Hooks
- [x] `useIdeas` — calls `generateIdeas`, manages loading/error
- [x] `useStreamDraft` — calls `streamDraft`, accumulates tokens
- [x] `useStreamArticle` — calls `streamFinalize`, accumulates tokens

### Phase 4 — Components
- [x] `TopicInput`
- [x] `IdeaSelector`
- [x] `CriteriaForm`
- [x] `StreamingText`
- [x] `EvalResults`
- [x] `ResearchPanel`
- [x] `ArticleOutput` (markdown render + image prompt + download)

### Phase 5 — Page & State Machine
- [x] `Home.tsx` with discriminated union state
- [x] End-to-end flow: topic → ideas → criteria → draft stream → finalize stream → output

### Phase 6 — Polish
- [x] Loading states and error messages for each step
- [x] Disable buttons during in-flight requests
- [x] Responsive layout
- [x] Download article as `.md`

---

## Rules for Claude Code
- Always work within the current phase — do not skip ahead
- All API types in `src/types/api.ts` — no inline type definitions in components
- SSE parsing only in `src/api/client.ts` — hooks and components never read raw streams
- No external state library — `useState` / `useReducer` only
- Never hardcode the API base URL — always read from `import.meta.env.VITE_API_BASE_URL`
- Components receive data as props — hooks own fetch and state
- After each phase, update the phase gate checkboxes above
