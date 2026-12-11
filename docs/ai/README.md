# AI / ADLC documentation (load on demand)

This folder holds **deep context** for coding agents. The root [AGENTS.md](../../AGENTS.md) stays under ~200 lines; read these files only when the task needs them.

| Document | When to read |
|----------|----------------|
| [sweet-spot-stack.md](./sweet-spot-stack.md) | How this repo implements the editor-agnostic Sweet Spot stack |
| [module-boundaries.md](./module-boundaries.md) | Client vs server modules, import rules, data flow |
| [guardrails.md](./guardrails.md) | Running and extending executable checks (dep-cruiser, Semgrep, verify script) |
| [mcp-lsp.md](./mcp-lsp.md) | MCP + language server setup for blast-radius / navigation |
| [scaling-cross-repo.md](./scaling-cross-repo.md) | When to add a code graph or service catalog (not needed yet) |

Human-facing architecture (diagrams, hosting): [../architecture.md](../architecture.md).

Workflows with steps: [../../skills/](../../skills/) (each subfolder has `SKILL.md`).