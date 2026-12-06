# API: `POST /api/chat`

Server implementation: [functions/api/chat.js](../functions/api/chat.js).

Only **`POST`** is supported. Same-origin from the portfolio site; no CORS configuration required on the current architecture.

## Authentication

None for site visitors. OpenRouter credentials are **server-only** (`OPENROUTER_API_KEY`).

## Request

`Content-Type: application/json`

### Mode: `chat` (multi-turn digital twin)

```json
{
  "mode": "chat",
  "messages": [
    { "role": "user", "content": "..." },
    { "role": "assistant", "content": "..." }
  ]
}
```

- Roles allowed on the client payload: `user`, `assistant` only.
- Server prepends the system message from `functions/_lib/prompt.js`; clients must not send `system`.

### Mode: `evaluate` (job alignment brief)

```json
{
  "mode": "evaluate",
  "jobDescription": "Paste role or initiative text here..."
}
```

Server builds the user message from `buildEvaluateUserPrompt()`; response is plain text split into paragraphs on the client.

## Response

**Success (200):**

```json
{
  "content": "Model-generated text"
}
```

**Error (4xx / 5xx):**

```json
{
  "error": "Human-readable message"
}
```

| Status | Typical cause |
|--------|----------------|
| 400 | Invalid JSON, wrong `mode`, validation failure |
| 413 | Body larger than 16 KB |
| 429 | OpenRouter rate limit (`Rate limited; try again shortly`) |
| 500 | Missing `OPENROUTER_API_KEY` (`API not configured`) |
| 502 | OpenRouter rejected credentials, bad model, empty completion, or other upstream error |
| 503 | OpenRouter credits / billing required (`AI provider credits required`) |

## Validation limits

Defined in [functions/_lib/validate.js](../functions/_lib/validate.js):

| Limit | Value |
|-------|--------|
| Max request body | 16,384 bytes |
| Max messages (`chat`) | 24 |
| Max message content | 4,000 characters |
| Max job description | 12,000 characters |

Adjust limits in one file and document changes here.

## Upstream (OpenRouter)

- URL: `https://openrouter.ai/api/v1/chat/completions`
- Model: set in [functions/_lib/openrouter.js](../functions/_lib/openrouter.js) (currently `openai/gpt-3.5-turbo`)
- Headers: `Authorization`, `HTTP-Referer` (`https://www.sivachandar.com`), `X-Title`

## Client usage

See [js/chat.js](../js/chat.js): `postChat({ mode, ... })` → `/api/chat`.