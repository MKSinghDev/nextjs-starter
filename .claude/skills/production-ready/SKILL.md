---

name: production-ready
description: Audit this app against a 32-point production-readiness checklist (fast, looks good, secure, scalable, reliable), report what passes, fails, or does not apply, then implement the fixes the user picks. Use whenever the user asks if the app is production ready, wants a pre-launch or pre-deploy check, a performance, security, scalability or reliability review, a "what am I missing" audit, or asks to harden, speed up or polish the app as a whole. Also use when the user asks for one checklist item in passing (Redis caching, debounce, lazy-loading, WebP, pagination, N+1 queries, Brotli, skeleton loaders, optimistic UI, layout shift, responsive layout, empty states, page transitions, Argon2id, API key exposure, RBAC/ABAC, SQL injection, rate limiting, secure cookies, horizontal scaling, job queues, stateless servers, load balancing, circuit breakers, idempotency keys, backups, structured logging, OpenTelemetry, timeouts, integration tests, rollbacks, p95 latency) so the fix follows this project's conventions.
---

# Production-ready audit and fix

Check the app against 32 items in five groups, report the result as a table, then fix what the user chooses.

The checklist is generic; this project is not. It is a Next.js starter with no database, auth or backend services until the user adds them. So the first job is to work out which items apply. An item about SQL injection means nothing in an app with no database, and reporting it as a failure makes the whole report noise.

## The checklist

| #   | Group      | Item                             |
| --- | ---------- | -------------------------------- |
| 1   | Fast       | Server-side caching (Redis)      |
| 2   | Fast       | Debounced search inputs          |
| 3   | Fast       | Lazy-loaded images               |
| 4   | Fast       | Modern image formats (WebP/AVIF) |
| 5   | Fast       | Paginated API results            |
| 6   | Fast       | No N+1 queries                   |
| 7   | Fast       | Brotli compression               |
| 8   | Looks good | Skeleton loaders                 |
| 9   | Looks good | Optimistic UI                    |
| 10  | Looks good | No layout shifts                 |
| 11  | Looks good | Responsive layouts               |
| 12  | Looks good | Proper empty states              |
| 13  | Looks good | Smooth page transitions          |
| 14  | Secure     | Passwords hashed with Argon2id   |
| 15  | Secure     | API keys stay on the server      |
| 16  | Secure     | Access control (RBAC/ABAC)       |
| 17  | Secure     | SQL injection prevented          |
| 18  | Secure     | Rate limiting                    |
| 19  | Secure     | Secure cookies                   |
| 20  | Scalable   | Horizontal scaling possible      |
| 21  | Scalable   | Heavy work in a job queue        |
| 22  | Scalable   | Stateless servers                |
| 23  | Scalable   | Load balancing                   |
| 24  | Scalable   | Circuit breakers                 |
| 25  | Scalable   | Idempotency keys                 |
| 26  | Reliable   | Automated backups                |
| 27  | Reliable   | Structured logging               |
| 28  | Reliable   | OpenTelemetry tracing            |
| 29  | Reliable   | API timeouts                     |
| 30  | Reliable   | Integration tests                |
| 31  | Reliable   | Automated rollbacks              |
| 32  | Reliable   | p95 API latency monitored        |

Each group has a reference file with what to look for, what counts as a pass, and how to fix it in this stack. Read only the files for the groups in scope:

- `references/fast.md` — items 1–7
- `references/looks-good.md` — items 8–13
- `references/secure.md` — items 14–19
- `references/scalable.md` — items 20–25
- `references/reliable.md` — items 26–32

## Step 1 — Scope

If the user named a group or a single item, audit only that. If they asked for one fix ("add rate limiting"), skip the report and go to step 4 for that item. Otherwise audit all 32.

## Step 2 — Learn what the app has

Before judging any item, find out what exists, because that decides applicability:

- `package.json` dependencies: database client or ORM, auth library, Redis client, queue, logger, telemetry SDK.
- `src/app/**/route.ts` and `*-actions.ts`: the server surface (route handlers and server actions).
- Environment variable usage (`process.env`, `NEXT_PUBLIC_`).
- Deployment target: `vercel.json`, `Dockerfile`, `.github/workflows/`, or ask the user if nothing shows it. Several scalability and reliability items are settled by the host, not by code in this repo.

## Step 3 — Audit and report

Give every item in scope one status:

- **Pass** — done; cite the file that shows it.
- **Fail** — applies and is missing or wrong; cite where.
- **Partial** — done in some places, not others; say which.
- **N/A** — the thing it protects does not exist here yet (no database, no auth, no search box). Say what would make it apply.
- **Host** — decided by the deployment platform, cannot be confirmed from the repo. Say what to check there.

Base every status on something read or searched in the repo. A status with no evidence is a guess, and a guessed "Pass" on a security item is worse than no audit.

Report in this shape, grouped, with one table per group:

```markdown
## Production readiness — <n> pass · <n> fail · <n> partial · <n> N/A · <n> host

### Fast

| #   | Item | Status | Evidence | Fix |
| --- | ---- | ------ | -------- | --- |

### Top fixes

1. <highest-impact fail, one line on why it comes first>
```

Keep evidence and fix cells to one short line each. Order "Top fixes" by harm if left alone: security failures first, then data loss, then user-visible performance, then polish.

Then ask which items to fix with the `AskUserQuestion` tool (multi-select). Do not start changing code off the back of an audit request alone; the user asked what is wrong, and some fixes add dependencies or infrastructure they may not want.

## Step 4 — Fix

For each chosen item, follow its entry in the reference file, within the project's own rules:

- `STANDARDS.md` for structure: server-first components, `'use client'` at the deepest leaf, `_local/` folders, theme tokens, no hand-written files in `src/components/ui/`.
- `SKILLS.md` for UI primitives: check the coss registry first, shadcn second. A skeleton, empty state or spinner should be an installed primitive, not a new hand-rolled one.
- `TESTING.md`: every new `.tsx` under `src/components/**` or a `_local/` folder needs a mirror test in `tests/`, or the commit is blocked.
- `AGENTS.md`: this Next.js version differs from older ones. Read the matching guide under `node_modules/next/dist/docs/` before using a Next API, rather than writing it from habit.
- User-facing text goes in `locales/` YAML, never inline.

A new dependency or an external service (Redis, a queue, a telemetry backend) is the user's call: name the package and what it costs to run before adding it.

Some items cannot be fixed in code (backups, load balancing, rollbacks on a managed host). For those, say what to switch on and where, and do not invent config files that the host will ignore.

## Step 5 — Verify

Run `bun run test-all` (format, lint, types, test governance, coverage, build). Report the real result, including failures. Then restate the table rows that changed, with their new status.
