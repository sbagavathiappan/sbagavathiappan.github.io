# Architecture

## Purpose

Single-page executive portfolio with:

- Static presentation (hero, timeline, expertise, contact)
- SEO / structured data ([index.html](../index.html))
- AI features: interactive “Digital Twin” chat and job-description alignment brief

## Design principles

See [maintainer-principles.md](./maintainer-principles.md). In short: static-first, modular vanilla JS, **no API secrets in the browser**, serverless AI on Cloudflare Pages Functions.

## Topology

Production uses **one origin** on Cloudflare Pages: static assets and `/api/chat` share `https://www.sivachandar.com`. That avoids CORS, cross-origin cookie issues, and split deploy pipelines.

```mermaid
flowchart TB
    subgraph browser [Browser - public assets]
        HTML[index.html]
        MainJS[js/main.js]
        ChatJS[js/chat.js]
        CSS[css/styles.css]
    end
    subgraph cf [Cloudflare Pages]
        Static[Static CDN]
        Fn["Pages Function /api/chat"]
        Secret[Secret OPENROUTER_API_KEY]
    end
    subgraph ext [External]
        OR[OpenRouter]
        CDN[Tailwind / Fonts / YouTube CDNs]
    end
    HTML --> Static
    MainJS --> Static
    ChatJS --> Static
    ChatJS -->|POST JSON| Fn
    Fn --> Secret
    Fn --> OR
    HTML --> CDN
```

GitHub hosts the **source repository**. Pushes to **`main`** run [.github/workflows/deploy-cloudflare-pages.yml](../.github/workflows/deploy-cloudflare-pages.yml) to deploy to Cloudflare Pages. Domain **registration** may stay at Namecheap; **DNS** is served by Cloudflare (see [deployment.md](./deployment.md)).

## Request flow (AI)

```mermaid
sequenceDiagram
    participant User
    participant ChatJS as js/chat.js
    participant Fn as functions/api/chat.js
    participant OR as OpenRouter
    User->>ChatJS: chat or evaluate
    ChatJS->>Fn: POST /api/chat
    Note over Fn: validate body, inject system prompt
    Fn->>OR: server-side Bearer token
    OR-->>Fn: completion text
    Fn-->>ChatJS: JSON content
    ChatJS-->>User: safe DOM text nodes
```

## Client vs server

| Layer | Location | Responsibilities |
|-------|----------|------------------|
| **Client** | `index.html`, `css/`, `js/main.js`, `js/chat.js` | UI, scroll/carousel, chat modal, `conversationHistory` (user + assistant only), `fetch('/api/chat')`, render with `textContent` / explicit `<p>` |
| **Server** | `functions/api/chat.js`, `functions/_lib/*` | `OPENROUTER_API_KEY`, system prompt, input validation, OpenRouter HTTP call, uniform JSON responses |

Never add OpenRouter URLs, model keys, or system prompts to client JavaScript.

## File routing (Cloudflare Pages)

| Path | Serves |
|------|--------|
| `/` | `index.html` |
| `/css/*`, `/js/*`, `/images/*` | Static files |
| `/api/chat` | `functions/api/chat.js` (`onRequestPost`) |
| `_redirects` | Apex → `www` |
| `_headers` | Global security headers |

Configuration: [wrangler.toml](../wrangler.toml).

## Frontend modules

- **`js/main.js`** — IntersectionObserver reveal, multi-theme switcher, milestone domain filtering, interactive transformation blueprint switcher/inspector, mobile nav auto-close.
- **`js/chat.js`** — Modal (Escape/focus restoration, starter prompts), chat thread, `evaluateFit()` with role presets & copy action, all AI traffic via [api.md](./api.md).

## Backend modules

- **`functions/api/chat.js`** — HTTP entrypoint, mode dispatch (`chat` | `evaluate`).
- **`functions/_lib/prompt.js`** — `SIVA_SYSTEM_PROMPT`, evaluate user-message builder.
- **`functions/_lib/openrouter.js`** — OpenRouter chat completions (model constant lives here).
- **`functions/_lib/validate.js`** — Body size and field limits.

## Alternatives considered

| Approach | Why not chosen |
|----------|----------------|
| OpenRouter from browser | Exposes billing keys; unacceptable |
| GitHub Pages static + separate API host | CORS, two deploys, easier misconfiguration |
| Vercel serverless only | Project standardized on Cloudflare free tier for static + Functions |