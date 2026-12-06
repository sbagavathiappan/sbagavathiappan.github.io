# Security

## Threat model (AI features)

| Risk | Mitigation |
|------|------------|
| API key theft from client bundle | Keys only in `OPENROUTER_API_KEY` (Pages secret); client calls `/api/chat` |
| Unbounded OpenRouter spend | Rotate compromised keys; optional future KV rate limits per IP |
| XSS via model output | Client uses `textContent` / constructed `<p>` nodes, not raw `innerHTML` for model text |
| Oversized / abusive payloads | Server validation in [functions/_lib/validate.js](../functions/_lib/validate.js) |
| Repo history leak | Revoke keys that ever appeared in git; never commit `.dev.vars` |

## Secrets handling

| Store | Allowed |
|-------|---------|
| Cloudflare Pages encrypted secret | `OPENROUTER_API_KEY` |
| Local `.dev.vars` | Same key for `wrangler pages dev` (gitignored) |
| Client `js/`, `index.html` | **Never** API keys or provider tokens |

If the repository was public with keys in historical commits, assume keys are compromised: **rotate in OpenRouter** even after removal from HEAD.

## HTTP headers

[_headers](../_headers) on Pages sets:

- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `X-Frame-Options: SAMEORIGIN`

Consider tightening `Content-Security-Policy` when third-party scripts (Tailwind CDN, Font Awesome, YouTube) are cataloged.

## Operational checklist

Before each production deploy:

1. Confirm no secrets in `git diff`.
2. Confirm preview/production secrets set in Cloudflare.
3. Smoke-test chat and evaluate on preview URL.
4. Spot-check OpenRouter usage after launch.

## Incident response

1. Revoke exposed OpenRouter key; issue new key; update Cloudflare secret.
2. Review OpenRouter usage logs for anomaly window.
3. If abuse continues, add rate limiting (Workers KV) or temporary Workers route block.

## Prompt injection

The digital twin system prompt lives server-side but user content is still passed to the model. Treat outputs as untrusted for HTML rendering (current client behavior). Do not return HTML from the API for chat bubbles.