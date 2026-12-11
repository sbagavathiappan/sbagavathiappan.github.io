# MCP + LSP (live structure)

Before maintaining a custom code graph, expose the **language server** your editor already uses. That gives compiler-accurate go-to-definition, references, and refactors with zero sync lag.

## This repo

- Mostly **vanilla JavaScript** (ES modules in `js/resume-*.js`, classic scripts for `main.js` / `chat.js`).
- **Pages Functions** under `functions/` (Workers runtime).

Recommended: **TypeScript language server** in allowJs/checkJs mode, or the editor’s built-in JavaScript intelligence.

## Template config

Copy [.mcp.json.example](../../.mcp.json.example) to the filename your editor expects:

| Editor | Typical path |
|--------|----------------|
| Cursor | `.cursor/mcp.json` |
| VS Code (MCP extension) | `.vscode/mcp.json` or user settings |
| Other | project-root `.mcp.json` |

Adjust `cwd` to this repository root. Install the MCP server package your editor documents (versions change — prefer official LSP/MCP bridges).

## What to use MCP for

- Find all callers of `/api/chat` from `js/chat.js`
- Blast radius before changing `validatePayload` limits
- Confirm no imports from `functions/` into `js/` (cross-check with `npm run verify:deps`)

## What not to do yet

- Do not stand up KuzuDB/Neo4j for this single-repo portfolio.
- Do not duplicate `docs/architecture.md` into MCP resources — link files instead.

## Cross-repo

See [scaling-cross-repo.md](./scaling-cross-repo.md) when multiple services need shared lineage.