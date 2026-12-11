---
name: portfolio-ai-chat
description: Change digital twin chat, evaluate-synergy, OpenRouter integration, or validation limits. Use when editing js/chat.js, functions/api/chat.js, or functions/_lib/*.
---

# AI chat and evaluate workflow

## Files (touch together)

| Concern | Path |
|---------|------|
| Persona / resume facts | `functions/_lib/prompt.js` |
| Request limits | `functions/_lib/validate.js` |
| OpenRouter model/headers | `functions/_lib/openrouter.js` |
| HTTP entry | `functions/api/chat.js` |
| UI + fetch | `js/chat.js` |
| Contract doc | `docs/api.md` |

## Rules

1. **Secrets** stay server-side only ([docs/ai/module-boundaries.md](../../docs/ai/module-boundaries.md)).
2. **Resume facts** in `prompt.js` must match `docs/sivachandar_bagavathiappan_master_resume_profile.md` — no invented metrics.
3. **Rendering:** model output via `textContent` / safe elements — no `innerHTML` for completions.
4. Run `npm run verify:all` after changes.

## Local test

```bash
npm run dev
```

PowerShell API smoke (from [docs/development.md](../../docs/development.md)):

```powershell
Set-Content -Path $env:TEMP\chat.json -Value '{"mode":"chat","messages":[{"role":"user","content":"hi"}]}' -NoNewline
curl.exe -s -X POST "http://localhost:8788/api/chat" -H "Content-Type: application/json" -d "@$env:TEMP\chat.json"
```

## Modes

- `chat` — multi-turn with client-held history (user + assistant only)
- `evaluate` — single job-description alignment brief

Update [docs/api.md](../../docs/api.md) if request/response shape changes.