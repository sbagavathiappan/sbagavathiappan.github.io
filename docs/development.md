# Development

## Prerequisites

- Node.js and npm (for Wrangler and optional static serve)
- OpenRouter account and API key

## Setup

```bash
npm install   # creates package-lock.json; commit lockfile when dependencies change
cp .dev.vars.example .dev.vars   # Windows: copy .dev.vars.example .dev.vars
```

Edit `.dev.vars`:

```
OPENROUTER_API_KEY=your_key_here
```

## Scripts

| Command | Use |
|---------|-----|
| `npm run dev` | `wrangler pages dev .` — static site + `/api/chat` (default `http://localhost:8788`) |
| `npm run start:static` | `npx serve .` — static only; AI endpoints will fail |
| `npm run build` | No-op placeholder for CI/Pages |
| `npm run verify` | AI guardrails (secrets, client/server boundaries) |
| `npm run verify:deps` | dependency-cruiser layer rules |
| `npm run verify:all` | Both verify scripts |
| `npm run verify:semgrep` | Optional Semgrep (`semgrep/`) |

## Repository layout

```
.
├── index.html              # Production SPA
├── css/styles.css
├── js/main.js              # Non-AI UI behavior
├── js/chat.js              # AI UI → /api/chat
├── js/resume-*.js          # Lazy-loaded executive PDF (content in resume-linkedin-profile.js, sourced from master resume profile)
├── functions/
│   ├── api/chat.js         # Pages Function entry
│   └── _lib/               # Server-only helpers
├── wrangler.toml
├── _redirects / _headers
├── sitemap.xml / robots.txt
└── docs/                   # Architecture & ops (this folder)
```

## Changing AI behavior

1. **Persona / resume context** — edit [functions/_lib/prompt.js](../functions/_lib/prompt.js) only.
2. **Model or OpenRouter headers** — edit [functions/_lib/openrouter.js](../functions/_lib/openrouter.js).
3. **Limits** — edit [functions/_lib/validate.js](../functions/_lib/validate.js) and [api.md](./api.md).
4. **UI copy** — [index.html](../index.html); keep labels aligned with actual stack (OpenRouter-backed, not “Gemini” unless you switch providers).

## Adding features

Per [maintainer-principles.md](./maintainer-principles.md): propose architecture updates in `docs/` first, then implement.

## Assets

Infographics load from `images/info1.png` … `info7.png`. Ensure files exist before release or carousel slides 404.

## Troubleshooting: chat or `/api/chat` errors

Smoke-test the API (bash):

```bash
curl -s -w "\nHTTP:%{http_code}" -X POST "https://sivachandar-portfolio.pages.dev/api/chat" \
  -H "Content-Type: application/json" \
  -d '{"mode":"chat","messages":[{"role":"user","content":"hi"}]}'
```

On **Windows PowerShell**, inline JSON in `curl -d` often yields `400 Invalid JSON body`. Use a file instead:

```powershell
Set-Content -Path $env:TEMP\chat.json -Value '{"mode":"chat","messages":[{"role":"user","content":"hi"}]}' -NoNewline
curl.exe -s -w "`nHTTP:%{http_code}" -X POST "https://sivachandar-portfolio.pages.dev/api/chat" `
  -H "Content-Type: application/json" -d "@$env:TEMP\chat.json"
```

| Response `error` | What to do |
|------------------|------------|
| `API not configured` | Set `OPENROUTER_API_KEY` in Cloudflare Pages (Production) or in local `.dev.vars`, then redeploy |
| `AI provider rejected credentials` | Key revoked or typo — create a new OpenRouter key, update the Pages secret, redeploy |
| `AI provider credits required` | Add credits at [openrouter.ai](https://openrouter.ai) or change model in `functions/_lib/openrouter.js` |
| `AI model unavailable` | `FREE_MODEL` in `functions/_lib/openrouter.js` should stay `openrouter/free` |
| `AI provider unavailable` / `unreachable` | Check [OpenRouter status](https://status.openrouter.ai); read **Real-time logs** on the Pages project for `OpenRouter error` lines |

Local loop: `npm run dev`, then POST to `http://localhost:8788/api/chat` with the same JSON body.

## Related

- [architecture.md](./architecture.md)
- [api.md](./api.md)
- [deployment.md](./deployment.md)