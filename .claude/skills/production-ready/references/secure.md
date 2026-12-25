# Secure — items 14–19

Security statuses need the strongest evidence. If a check could not be completed, report it as unknown with the reason; do not round up to Pass.

Auth work has its own skills in this environment (Better Auth, Clerk). When the app uses one of those libraries, use the matching skill for the fix.

## 14. Passwords hashed with Argon2id

**Applies when** the app stores passwords itself. With a hosted identity provider (Clerk, OAuth-only sign-in) it is N/A — say so.

**Look for** `bcrypt`, `scrypt`, `argon2`, `md5`, `sha1`, `sha256` or `createHash` near password code; the auth library's hashing config.

**Pass** Argon2id with at least OWASP's minimum (19 MiB memory, 2 iterations, parallelism 1), a unique salt per password, and hashes never logged or returned to the client.

**Fix** configure the auth library's hash function rather than writing password storage by hand. Libraries differ in their default (some use scrypt, which is acceptable; plain SHA or MD5 is a failure). When changing algorithm, rehash on next successful login — existing hashes cannot be converted.

## 15. API keys stay on the server

**Look for** `NEXT_PUBLIC_` variables holding secrets; `process.env` read inside a `'use client'` file; keys in source, in `.env` files tracked by git, or in git history; secrets passed as props from server to client components.

**Pass** secrets are read only in server code, no secret has a `NEXT_PUBLIC_` prefix, and `.env*` (except an example file) is gitignored.

**Fix** move the call behind a route handler or server action, and add `import 'server-only'` to modules that hold secrets so a client import fails the build. A key that was ever committed or shipped to the browser is compromised: tell the user to rotate it. Removing it from the code does not undo the exposure.

## 16. Access control (RBAC/ABAC)

**Applies when** there are signed-in users and anything not every user may see or do.

**Look for** route handlers and server actions with no session or permission check; checks done only in `proxy.ts` or only by hiding UI; IDs taken from the request and used without checking ownership.

**Pass** every server action and route handler checks who is calling and whether they may act on that specific record, on the server, close to the data access.

**Fix** server actions are public endpoints — anyone can call one directly, whatever the UI shows — so each must check for itself. Put the rules in one place (`can(user, action, resource)`) and call it everywhere. Roles (RBAC) cover most apps; add attribute rules (ABAC — owner, team, record state) where roles alone cannot express the rule.

## 17. SQL injection prevented

**Applies when** there is a SQL database.

**Look for** queries built by string concatenation or template literals with request values; raw-query escape hatches (`$queryRawUnsafe`, `sql.raw`, `.unsafe(`); dynamic column or table names and `ORDER BY` taken from input.

**Pass** every value reaches the database as a bound parameter, and any dynamic identifier is chosen from a fixed allowlist.

**Fix** use the ORM or parameterized queries. Validate input shape at the boundary with a schema. Identifiers cannot be parameterized, so map user input to known column names.

## 18. Rate limiting

**Applies when** the app has any public server surface — more so for sign-in, sign-up, password reset, and anything that sends email or costs money per call.

**Look for** a limiter in `proxy.ts`, route handlers or server actions; the auth library's rate-limit settings; limits at the CDN or WAF.

**Pass** sensitive endpoints are limited per IP and per account, respond `429` with `Retry-After`, and the counters are shared across all server instances.

**Fix** counters held in process memory do not work once there is more than one instance or on serverless — they need a shared store (Redis) or the platform's own limiter. Limit auth endpoints most tightly. Take the client IP from the header the host is documented to set; a raw `x-forwarded-for` can be forged.

## 19. Secure cookies

**Applies when** the app sets cookies that carry a session or anything sensitive.

**Look for** `cookies().set(`, `Set-Cookie`, the auth library's cookie options.

**Pass** session cookies are `HttpOnly`, `Secure`, `SameSite=Lax` or `Strict`, scoped no wider than needed, with a sensible expiry. Tokens are not kept in `localStorage`.

**Fix** set the attributes explicitly. `SameSite=None` only when cross-site use is truly needed, and then with CSRF protection. A `__Host-` name prefix pins the cookie to the exact origin. Preference cookies such as locale and theme need not be `HttpOnly`.
