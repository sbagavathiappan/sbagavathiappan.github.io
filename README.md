# Sivachandar Bagavathiappan — Portfolio

Static executive portfolio with AI chat and job-fit evaluation. Hosted on **Cloudflare Pages**; OpenRouter calls run in **Pages Functions** so API keys never ship to the browser.

## Local development

1. Install dependencies: `npm install`
2. Copy `.dev.vars.example` to `.dev.vars` and set `OPENROUTER_API_KEY` (create at [OpenRouter](https://openrouter.ai/)).
3. Run with Functions: `npm run dev` (Wrangler serves the site and `/api/chat` at `http://localhost:8788`).

Static-only preview (AI features will fail): `npm start`

**Security:** If this repository was ever public with keys in `js/chat.js`, rotate or revoke those keys in the OpenRouter dashboard before deploying.

## Deploy (Cloudflare Pages)

1. [Cloudflare Dashboard](https://dash.cloudflare.com/) → Workers & Pages → Create → Pages → Connect to Git → this repository.
2. Build settings: framework **None**, build command empty, **output directory** `/` (repository root).
3. Settings → Variables and Secrets → add encrypted secret `OPENROUTER_API_KEY` for Production (and Preview if needed).
4. Custom domains: add `www.sivachandar.com` and `sivachandar.com` (apex). `_redirects` sends apex → www.

## DNS (Namecheap registrar → Cloudflare DNS)

1. Add `sivachandar.com` as a site in Cloudflare (free plan).
2. Copy existing records from Namecheap Advanced DNS (especially **MX** and **TXT** for email).
3. At Namecheap, set **Custom DNS** nameservers to the two Cloudflare nameservers.
4. After propagation, disable **GitHub Pages** custom domain for this repo if it was still enabled.

Domain registration can stay at Namecheap; only DNS is served by Cloudflare.

## Project layout

| Path | Purpose |
|------|---------|
| `index.html`, `css/`, `js/` | Public site |
| `functions/api/chat.js` | `POST /api/chat` proxy to OpenRouter |
| `functions/_lib/` | Server-only prompt, validation, OpenRouter client |
| `wrangler.toml` | Pages / Wrangler config |