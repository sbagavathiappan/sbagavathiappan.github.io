# Documentation

Architecture and operations for the Sivachandar portfolio site (`www.sivachandar.com`).

| Document | Contents |
|----------|----------|
| [../AGENTS.md](../AGENTS.md) | Agent policy: commands, never/always rules |
| [ai/README.md](./ai/README.md) | Sweet Spot stack, guardrails, MCP, module boundaries |
| [architecture.md](./architecture.md) | System design, client vs server, hosting topology |
| [api.md](./api.md) | `POST /api/chat` contract and validation limits |
| [deployment.md](./deployment.md) | Cloudflare Pages, Namecheap DNS, cutover and rollback |
| [security.md](./security.md) | Secrets, threat model, headers, operational checklist |
| [development.md](./development.md) | Local setup, repo layout, npm scripts |
| [maintainer-principles.md](./maintainer-principles.md) | Design priorities and how to extend the site |

When you change hosting, the API, or AI behavior, update the relevant doc in the same pull request.