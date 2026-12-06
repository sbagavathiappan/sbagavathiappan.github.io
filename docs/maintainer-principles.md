# Maintainer principles

Guidance for evolving this executive portfolio site.

## Priorities (in order)

1. **Performance** — fast first paint; avoid unnecessary JS and frameworks.
2. **Code maintainability** — small modules, clear client/server split.
3. **SEO and AI discoverability** — semantic HTML, JSON-LD, meaningful copy.
4. **Elegant design** — consistent brand tokens; progressive enhancement.
5. **Minimal complexity** — no framework unless it clearly pays off.

## Technical favors

- Semantic HTML
- Modular vanilla JavaScript (`js/main.js`, `js/chat.js`)
- Tailwind utility classes (CDN acceptable for this scale)
- Progressive enhancement (site readable without AI)
- **Serverless APIs for AI** — OpenRouter only from [functions/api/chat.js](../functions/api/chat.js)

## Workflow for new work

1. Update [docs/architecture.md](./architecture.md) or the relevant doc when behavior or hosting changes.
2. Implement the smallest change that matches existing conventions.
3. Verify locally with `npm run dev` when touching AI or Functions.

## Out of scope by default

- Heavy SPA frameworks
- Client-side LLM API keys
- Duplicate hosting targets (single production origin on Cloudflare Pages)