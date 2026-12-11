# Executable guardrails

Run these locally and in CI so agents get **file-level** failures instead of silent drift.

## Quick commands

```bash
npm run verify          # Node script: secrets, prompts, DOM rules
npm run verify:deps     # dependency-cruiser layer boundaries
npm run verify:all      # both
npm run verify:semgrep  # optional; requires Semgrep CLI or npx
```

## verify-ai-guardrails.mjs

Checks include:

- No `OPENROUTER` / `sk-or-` / obvious key material under `js/` or `index.html`
- `functions/_lib/prompt.js` not referenced from client paths
- No `SIVA_SYSTEM_PROMPT` re-export into `js/`
- Flags risky `innerHTML` assignments in `js/chat.js` (manual review if flagged)

Extend the script when you add new client files or AI surfaces.

## dependency-cruiser

Config: [.dependency-cruiser.cjs](../../.dependency-cruiser.cjs)

```bash
npx depcruise --config .dependency-cruiser.cjs js functions
```

Add rules when you split `functions/` into more routes (e.g. forbid `_lib` importing `api`).

## Semgrep

Rules live in [semgrep/](../../semgrep/). Example:

```bash
npx semgrep --config semgrep/ --error .
```

Use for security patterns (hardcoded secrets, dangerous DOM). Not a substitute for dependency-cruiser layer rules.

## CI

Workflow [.github/workflows/verify-guardrails.yml](../../.github/workflows/verify-guardrails.yml) runs on pull requests and pushes to `main`.

## When an agent violates a rule

1. Read the reported path and rule name.
2. Fix the import or secret placement — do not disable the rule without maintainer approval.
3. Re-run `npm run verify:all` before commit.