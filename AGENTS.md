# AGENTS.md — Portfolio repo (editor-agnostic)

Canonical instructions for humans and AI agents (Cursor, Claude Code, Antigravity, etc.).  
**Deep context:** load on demand from [docs/ai/](docs/ai/README.md).  
**Repeatable workflows:** [skills/](skills/) (`SKILL.md` per workflow).

## Project

Static executive portfolio (`index.html`, `css/`, `js/`) + Cloudflare Pages Function `POST /api/chat` (OpenRouter proxy).  
Production: `https://www.sivachandar.com`. Source of truth for resume copy: `docs/sivachandar_bagavathiappan_master_resume_profile.md`.

## Commands

| Task | Command |
|------|---------|
| Install | `npm install` |
| Local dev (static + `/api/chat`) | `npm run dev` → `http://localhost:8788` |
| Static only (AI broken) | `npm run start:static` |
| AI / boundary guardrails | `npm run verify` |
| Dependency boundaries | `npm run verify:deps` |
| All guardrails | `npm run verify:all` |
| Optional security scan | `npm run verify:semgrep` |

Local secrets: copy `.dev.vars.example` → `.dev.vars` and set `OPENROUTER_API_KEY` (never commit).

## Layout (where to edit)

| Path | Role |
|------|------|
| `index.html`, `css/styles.css` | Public UI, SEO, JSON-LD |
| `js/main.js` | Non-AI UI (nav, carousel, reveal) |
| `js/chat.js` | Chat modal, evaluate UI → `fetch('/api/chat')` |
| `js/resume-*.js` | Client PDF resume (data from `resume-linkedin-profile.js`) |
| `functions/api/chat.js` | Pages Function entry |
| `functions/_lib/*` | Server-only: prompt, OpenRouter, validation |
| `docs/` | Human architecture and ops |
| `docs/ai/` | AI-oriented architecture, MCP, guardrails |
| `skills/*/SKILL.md` | Shared workflows for all editors |

## Never do

1. **No API secrets in the browser** — no `OPENROUTER_API_KEY`, provider URLs with keys, or system prompts in `js/`, `index.html`, or client bundles.
2. **No `innerHTML` for model output** — chat/evaluate rendering uses `textContent` or safe DOM construction only.
3. **No committing** `.dev.vars`, API keys, or tokens (including in docs/examples).
4. **No client-side OpenRouter** — all LLM calls go through `functions/api/chat.js`.
5. **No force-push to `main`** unless the user explicitly requests it.
6. **No large stale monolith** — do not paste entire architecture into this file; update `docs/ai/` instead.
7. **No cross-layer imports** — `js/` must not import `functions/`; `functions/` must not import `js/` (enforced by `npm run verify:deps`).

## Always do

1. **Smallest correct diff** — match existing vanilla JS and docs style ([maintainer-principles.md](docs/maintainer-principles.md)).
2. **Same PR as behavior change** — update `docs/architecture.md`, `docs/api.md`, or `docs/ai/` when AI, API, or hosting changes.
3. **Run `npm run verify:all`** before proposing merges that touch `js/`, `functions/`, or prompts.
4. **Resume accuracy** — PDF and site copy must align with `docs/sivachandar_bagavathiappan_master_resume_profile.md`; do not invent metrics or titles.
5. **Use skills** for deploy, AI chat changes, and PDF resume work ([skills/](skills/)).

## Deterministic feedback loops (Sweet Spot)

| Layer | Artifact |
|-------|----------|
| Policy (this file) | Build commands + hard rules |
| Deep docs | `docs/ai/*` |
| Workflows | `skills/*/SKILL.md` |
| Executable rules | `scripts/verify-ai-guardrails.mjs`, `.dependency-cruiser.cjs`, `semgrep/` |
| Live structure | `.mcp.json.example` + [docs/ai/mcp-lsp.md](docs/ai/mcp-lsp.md) |

Cross-repo service graphs are **out of scope** until 5+ microservices — see [docs/ai/scaling-cross-repo.md](docs/ai/scaling-cross-repo.md).

## Prompt / persona changes

Edit only `functions/_lib/prompt.js` for digital-twin persona and evaluate instructions. Keep resume facts consistent with the master profile markdown.

## Deploy

Push to `main` triggers [.github/workflows/deploy-cloudflare-pages.yml](.github/workflows/deploy-cloudflare-pages.yml). Secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, Pages secret `OPENROUTER_API_KEY`. Details: [docs/deployment.md](docs/deployment.md) and skill [skills/portfolio-deploy/SKILL.md](skills/portfolio-deploy/SKILL.md).