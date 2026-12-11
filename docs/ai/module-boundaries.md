# Module boundaries (client vs server)

## Layers

```text
Browser                    Cloudflare Pages
────────                   ─────────────────
index.html, css/           static CDN
js/main.js                 (no secrets)
js/chat.js  ──POST JSON──► functions/api/chat.js
js/resume-*.js             functions/_lib/prompt.js
                           functions/_lib/openrouter.js
                           functions/_lib/validate.js
                                    │
                                    ▼
                              OpenRouter (HTTPS)
```

## Import rules (enforced)

| From | Allowed to import |
|------|-------------------|
| `js/**` | Other files under `js/` only |
| `functions/api/**` | `functions/_lib/**` |
| `functions/_lib/**` | Other `_lib` modules, npm if added later — **not** `js/` |
| `functions/**` | **Never** `js/` |

`js/chat.js` is a classic script (no ES imports); it must not bundle server code.

## Secrets and prompts

| Asset | Location |
|-------|----------|
| `OPENROUTER_API_KEY` | Cloudflare Pages secret, local `.dev.vars` |
| `SIVA_SYSTEM_PROMPT` | `functions/_lib/prompt.js` only |
| Resume source of truth | `docs/sivachandar_bagavathiappan_master_resume_profile.md` |
| PDF copy module | `js/resume-linkedin-profile.js` (must track master profile) |

## AI response rendering

`js/chat.js` must treat model text as untrusted: no `innerHTML` with completion content. See [../security.md](../security.md).

## Changing the API contract

Update `functions/_lib/validate.js`, `functions/api/chat.js`, `js/chat.js`, and [../api.md](../api.md) together.