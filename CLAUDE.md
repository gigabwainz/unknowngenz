@AGENTS.md

# Viral Game Studio

A web app that generates Roblox game projects and exports them as a ZIP. Next.js static export on GitHub Pages; everything runs in the browser.

## Commands
```bash
pnpm install
pnpm dev      # http://localhost:3000/unknowngenz/ (the path is required)
pnpm build    # type-checks and writes the static site to out/
pnpm lint     # had 14 errors in December 2026 (`any`, unescaped quotes); add no new ones
```
There are no tests. `pnpm build` plus a look at the page is the check.

## Map
| Path | What |
| --- | --- |
| `src/lib/generator.ts` | The product: builds the Luau scripts and project files |
| `src/lib/types.ts` | Shared types |
| `src/app/*/page.tsx` | Pages: home, generator, presets, dashboard, docs |

## Rules
- A push to `main` deploys the live site. Work on a branch.
- Static export: no API routes, server actions or anything else that needs a server.
- The site lives under `/unknowngenz`. `next/link` adds that by itself; `<a>`, `<img>`, `next/image` and `fetch` paths need it written out.

## Working rules
- Search before you read: find the symbol with Grep or Glob, then Read only that range with `offset` and `limit`. Read a whole file only when it is under 200 lines or you are rewriting it.
- Never open lockfiles, build output, logs or generated code for context. In `node_modules`, open only the Next.js guides that `AGENTS.md` names, one at a time. `.claude/settings.json` denies `.next`, `out`, `.git` and the lockfile.
- Broad work goes to a subagent: a codebase sweep, a doc search, a long log, or anything needing more than about 5 files. Ask it for at most 10 lines with `file:line` references and keep only that. Narrow work stays here.
- Subagent model: `haiku` for lookups, renames, formatting and log triage; `sonnet` for ordinary coding; `opus` for architecture, planning and bugs that survived a first attempt. If this session is on Opus and the task is routine, say so once and suggest `/model sonnet`.
- Output over about 100 lines (tests, logs, API responses, tables): send it to a scratch file, filter it with a script, print only the rows that matter.
- One task per session. You can't run `/clear` or `/compact`, so tell the user when to: `/clear` on a switch to unrelated work, `/compact <what to keep>` at a natural break in a long task.
