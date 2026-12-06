# Deployment

## Overview

| Concern | Provider |
|---------|----------|
| Domain registration | Namecheap (can remain) |
| DNS | Cloudflare (free) |
| Hosting + serverless API | Cloudflare Pages (free) |
| Source control | GitHub `sbagavathiappan/sbagavathiappan.github.io` |
| LLM | OpenRouter (API key as Pages secret) |

Canonical site URL: `https://www.sivachandar.com/` (see [_redirects](../_redirects) for apex → www).

## Cloudflare Pages project

1. [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Select this repository.
3. Build configuration:
   - **Framework preset:** None
   - **Build command:** empty (or `npm run build` no-op)
   - **Build output directory:** `/` (repository root)
4. Deploy.

### Secrets

**Settings → Variables and Secrets → Add secret** (encrypt):

| Name | Environments |
|------|----------------|
| `OPENROUTER_API_KEY` | Production, Preview (if previews should run AI) |

Never commit secrets. Local copy: [.dev.vars.example](../.dev.vars.example) → `.dev.vars` (gitignored).

### Custom domains

In the Pages project → **Custom domains**:

- `www.sivachandar.com`
- `sivachandar.com` (apex)

Cloudflare may create DNS records automatically once the zone is on Cloudflare. SSL: **Full (strict)** when active.

## Namecheap → Cloudflare DNS

1. Add `sivachandar.com` as a site in Cloudflare (free plan).
2. In Namecheap → **Advanced DNS**, export or note all records, especially **MX** and **TXT** (email, SPF, DKIM, verifications).
3. Recreate those records in Cloudflare **before** switching nameservers.
4. Namecheap → **Nameservers** → **Custom DNS** → enter Cloudflare’s two nameservers.
5. Wait until Cloudflare shows the zone as **Active**.

Typical records after Pages setup:

| Type | Name | Target |
|------|------|--------|
| CNAME | `www` | `<project>.pages.dev` |
| CNAME / flatten | `@` | Pages project (apex supported via flattening) |

## GitHub Pages cutover

After Cloudflare serves traffic correctly:

1. GitHub repo → **Settings → Pages** → disable or remove custom domain.
2. Repo no longer uses a root `CNAME` file (removed in favor of Cloudflare).
3. Confirm [index.html](../index.html) canonical and embed `origin` URLs use `https://www.sivachandar.com`.

## Free tier expectations

| Product | Free use |
|---------|----------|
| Pages static | Unlimited requests |
| Pages Functions | 100,000 Workers requests/day (shared quota) |
| Custom domains | Included |

Monitor AI usage in Cloudflare and OpenRouter dashboards.

## Rollback

If cutover fails:

1. Restore Namecheap **BasicDNS** or previous nameservers.
2. Re-enable GitHub Pages + custom domain if needed.
3. Keep using a **rotated** OpenRouter key only on the server when retrying Cloudflare.

## Verification checklist

- [ ] `https://www.sivachandar.com/` loads over HTTPS
- [ ] `https://sivachandar.com/` redirects to `www`
- [ ] Chat and evaluate work; browser Network tab shows **no** calls to `openrouter.ai`
- [ ] `sitemap.xml` and `robots.txt` reachable
- [ ] No `sk-or-v1` strings in published `js/chat.js`