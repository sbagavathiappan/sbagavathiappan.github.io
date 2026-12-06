# Development

## Prerequisites

- Node.js and npm (for Wrangler and optional static serve)
- OpenRouter account and API key

## Setup

```bash
npm install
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
| `npm start` | `npx serve .` — static only; AI endpoints will fail |
| `npm run build` | No-op placeholder for CI/Pages |

## Repository layout

```
.
├── index.html              # Production SPA
├── index2.html             # Design experiment (optional)
├── css/styles.css
├── js/main.js              # Non-AI UI behavior
├── js/chat.js              # AI UI → /api/chat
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

## Related

- [architecture.md](./architecture.md)
- [api.md](./api.md)
- [deployment.md](./deployment.md)