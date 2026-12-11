# Sweet Spot stack (this repository)

Goal: **deterministic feedback loops + live structural truth**, not a giant static prompt or premature graph database.

## 1. Shared policy and workflows

| Piece | Location |
|-------|----------|
| Canonical policy | [AGENTS.md](../../AGENTS.md) — commands, never/always rules |
| Deep architecture | `docs/ai/` (this folder) |
| Repeatable workflows | [skills/\*/SKILL.md](../../skills/) — same instructions for every editor |

**Cursor:** copy or symlink `skills/` into `.cursor/skills/` if you want automatic skill discovery.  
**Claude Code / others:** point project instructions at `AGENTS.md` and skill paths.

Do not duplicate long architecture prose in `AGENTS.md` or editor-specific rule files.

## 2. Executable guardrails

Passive markdown is easy to ignore. This repo encodes boundaries as CLI checks:

- `npm run verify` — [scripts/verify-ai-guardrails.mjs](../../scripts/verify-ai-guardrails.mjs) (secrets, prompts, risky DOM patterns)
- `npm run verify:deps` — [dependency-cruiser](https://github.com/sjoerdtdg/dependency-cruiser) via [.dependency-cruiser.cjs](../../.dependency-cruiser.cjs)
- `npm run verify:semgrep` — optional [Semgrep](../../semgrep/) rules (security / XSS)

See [guardrails.md](./guardrails.md). Java **ArchUnit** does not apply (no JVM app); dependency-cruiser is the JavaScript equivalent for module edges.

CI: [.github/workflows/verify-guardrails.yml](../../.github/workflows/verify-guardrails.yml).

## 3. Real-time navigation (LSP via MCP)

The compiler/LSP already knows the codebase. Prefer exposing **tsserver** or **typescript-language-server** (works well for JS in this repo) through MCP before building a custom code graph.

Template: [.mcp.json.example](../../.mcp.json.example). Setup: [mcp-lsp.md](./mcp-lsp.md).

## 4. Cross-repo lineage (defer)

Single-origin portfolio + one API route — no embedded graph DB. When you operate **5+ microservices**, see [scaling-cross-repo.md](./scaling-cross-repo.md).

## Related

Interactive ADLC diagram (reference HTML, not production): `adlc_sweetspot.html` at repo root if present locally.