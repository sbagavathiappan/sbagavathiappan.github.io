# Cross-repo lineage (future)

**Current state:** one GitHub repo, one Cloudflare Pages project, one API (`/api/chat`). Embedded graph databases and service-catalog graphs are **not required**.

## When to add lineage

Consider KuzuDB, Backstage, Port, or similar when **all** are true:

- 5+ independently deployed microservices
- Shared events/APIs you cannot grep from one clone
- Frequent cross-repo breaking changes

## Until then

1. Keep architecture in [../architecture.md](../architecture.md) and `docs/ai/`.
2. Use **dependency-cruiser** inside this repo.
3. Use **LSP via MCP** ([mcp-lsp.md](./mcp-lsp.md)) for accurate navigation.
4. Document external dependencies (OpenRouter, Cloudflare) in [../deployment.md](../deployment.md) — not in a graph DB.

## If you add a graph later

- Ingest: OpenAPI specs, async schema (if any), ADRs in `docs/adr/`
- Expose read-only queries via MCP — never make the graph the only source of build commands (keep [AGENTS.md](../../AGENTS.md) canonical).