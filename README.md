# Sivachandar Bagavathiappan — Portfolio

Static executive portfolio with AI chat and job-fit evaluation.

**Hosting:** [Cloudflare Pages](https://pages.cloudflare.com/) (static site + `POST /api/chat` via Pages Functions).  
**Domain:** `www.sivachandar.com` — registration at Namecheap, DNS on Cloudflare.

## Quick start

```bash
npm install
copy .dev.vars.example .dev.vars   # set OPENROUTER_API_KEY
npm run dev
```

Open `http://localhost:8788` (Wrangler serves static assets and Functions).

## Documentation

Full **architecture**, API contract, deployment (Namecheap + Cloudflare), security, and development guides:

**[docs/README.md](./docs/README.md)**

## Layout (summary)

| Path | Role |
|------|------|
| `index.html`, `css/`, `js/` | Public site |
| `functions/` | Server-side OpenRouter proxy |
| `docs/` | Architecture and operations |
| `wrangler.toml` | Pages / Wrangler configuration |