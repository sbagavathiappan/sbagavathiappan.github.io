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

Create a Pages project named **`sivachandar-portfolio`** (must match [wrangler.toml](../wrangler.toml) and the workflow). Either:

1. **Let CI create it** — the GitHub Actions workflow runs `wrangler pages project create sivachandar-portfolio --production-branch=main` before deploy (safe to re-run; skipped if the project already exists), or
2. **Create manually once** (dashboard): **Workers & Pages** → **Create** → **Pages** → **Direct Upload** → project name `sivachandar-portfolio`, production branch `main`.

Do **not** also enable **Connect to Git** for the same repo if you use GitHub Actions — pick one deploy path.

If you already created a Pages project under a **different name**, either rename/recreate it as `sivachandar-portfolio` or change `project-name` in [.github/workflows/deploy-cloudflare-pages.yml](../.github/workflows/deploy-cloudflare-pages.yml) and `name` in `wrangler.toml` to match.

### Runtime secret (OpenRouter)

**Settings → Variables and Secrets → Add secret** (encrypt):

| Name | Environments |
|------|----------------|
| `OPENROUTER_API_KEY` | Production, Preview (if previews should run AI) |

Never commit secrets. Local copy: [.dev.vars.example](../.dev.vars.example) → `.dev.vars` (gitignored).

## GitHub Actions deploy

Workflow: [.github/workflows/deploy-cloudflare-pages.yml](../.github/workflows/deploy-cloudflare-pages.yml)

Triggers on every push to **`main`** (this repository’s default branch; there is no `master` branch).

### Repository secrets

GitHub → **Settings → Secrets and variables → Actions → New repository secret**:

| Secret | How to obtain |
|--------|----------------|
| `CLOUDFLARE_API_TOKEN` | Cloudflare → **My Profile → API Tokens** → Create token → **Edit Cloudflare Workers** template (includes Pages deploy), or custom token with **Account → Cloudflare Pages → Edit** |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare dashboard URL: `dash.cloudflare.com/<account_id>` or **Workers & Pages** overview sidebar |

`OPENROUTER_API_KEY` is **not** stored in GitHub; set it only on the Cloudflare Pages project (above).

### What the workflow does

Runs `wrangler pages deploy . --project-name=sivachandar-portfolio`, uploading static assets and the `functions/` directory for `/api/chat`.

Check **Actions** tab after merging to `main`; production URL is shown on the Pages project in Cloudflare.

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

## OpenRouter secret and credits

After setting or rotating `OPENROUTER_API_KEY`:

1. **Name** must be exactly `OPENROUTER_API_KEY` (see [functions/api/chat.js](../functions/api/chat.js)).
2. **Environment:** Production (the `*.pages.dev` production URL uses Production secrets).
3. **Redeploy** — push to `main` or re-run the GitHub Actions workflow so bindings refresh.
4. **OpenRouter dashboard** — confirm the key is active. Chat uses free models only, so a credit balance is not required. Free-model requests are still rate-limited (20 per minute; 50 per day until the account has purchased at least 10 credits, then 1,000 per day). Usage should show requests after smoke tests.
5. **Logs** — Workers & Pages → `sivachandar-portfolio` → **Logs** / **Real-time logs**; failed upstream calls log `OpenRouter error <status>: …` (never returned to the browser).

See [development.md](./development.md#troubleshooting-chat-or-apichat-errors) for curl examples and error-message meanings.

## Verification checklist

- [ ] `https://www.sivachandar.com/` loads over HTTPS
- [ ] `https://sivachandar.com/` redirects to `www`
- [ ] Chat and evaluate work; browser Network tab shows **no** calls to `openrouter.ai`
- [ ] `sitemap.xml` and `robots.txt` reachable
- [ ] No `sk-or-v1` strings in published `js/chat.js`