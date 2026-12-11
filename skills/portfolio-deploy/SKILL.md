---
name: portfolio-deploy
description: Deploy the portfolio to Cloudflare Pages, configure secrets, and smoke-test /api/chat. Use when changing hosting, wrangler.toml, GitHub Actions deploy, or DNS.
---

# Deploy portfolio (Cloudflare Pages)

## Preconditions

- Cloudflare account with Pages project `sivachandar-portfolio` (workflow can create if missing)
- GitHub secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`
- Pages secret: `OPENROUTER_API_KEY`

## Local verification

```bash
npm install
cp .dev.vars.example .dev.vars   # Windows: copy
npm run verify:all
npm run dev
```

Smoke-test chat at `http://localhost:8788`.

## Production deploy

1. Merge to `main` — [.github/workflows/deploy-cloudflare-pages.yml](../../.github/workflows/deploy-cloudflare-pages.yml) runs `wrangler pages deploy`.
2. Confirm preview/production URLs in Cloudflare dashboard.
3. Run chat + evaluate on production; check OpenRouter usage.

## DNS / domain

Follow [docs/deployment.md](../../docs/deployment.md) (Namecheap registration, Cloudflare DNS, apex → www).

## Rollback

Redeploy previous successful commit from Cloudflare Pages deployment history or revert on `main`.

## Never

- Put `OPENROUTER_API_KEY` in wrangler.toml committed to git
- Deploy from unverified branches to production without user approval