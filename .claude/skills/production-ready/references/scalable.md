# Scalable — items 20–25

Much of this group is settled by the deployment platform. On a serverless host (Vercel and similar), items 20 and 23 are provided and should be reported as **Host**, with what remains the app's job. On self-managed servers or containers they are real work. Find the deployment target before judging.

## 20. Horizontal scaling possible

**Look for** the deploy target; anything that assumes one instance (see item 22); database connection handling.

**Pass** running a second copy of the app needs no code change, and the database can take the connections that many copies open.

**Fix** make the app stateless (22), then scale at the platform. With serverless or many instances, use a connection pooler so the database is not exhausted — this is the usual first thing to break.

## 21. Heavy work in a job queue

**Applies when** a request does slow or failure-prone work: sending email, calling slow third-party APIs, generating files, processing uploads, fan-out.

**Look for** that work awaited inside a route handler or server action; long request durations; `after()` used for work that must not be lost.

**Pass** the request records the job and returns; a worker does the work with retries, and a failed job is visible somewhere.

**Fix** `after()` suits small non-critical follow-ups (analytics, logging) but gives no retry and no durability. Work that must happen needs a real queue — a hosted one (Inngest, Trigger.dev, QStash) on serverless, or a Redis-backed one (BullMQ) with a worker process on servers. This is new infrastructure; confirm with the user. Jobs must be safe to run twice (item 25).

## 22. Stateless servers

**Look for** module-level `Map`/arrays/variables used as a cache or session store; in-memory rate-limit counters; uploads written to local disk; `setInterval` or cron logic inside the web process; WebSocket state held in one process.

**Pass** any instance can serve any request, and restarting an instance loses nothing the user would notice.

**Fix** move sessions and shared counters to the database or Redis, files to object storage, scheduled work to the platform's scheduler or the queue. Per-request memoization (`React.cache`) is fine.

## 23. Load balancing

**Status is usually Host.** Managed platforms do it. On self-managed infrastructure it is a proxy or cloud load balancer in front of two or more instances.

**Pass** traffic is spread over more than one instance, unhealthy instances are taken out automatically, and deploys do not drop requests.

**Fix** what the app owes the balancer: a cheap health endpoint (a route handler that returns 200 without touching slow dependencies), graceful shutdown, and no reliance on sticky sessions (item 22).

## 24. Circuit breakers

**Applies when** the app calls external services on the request path.

**Look for** `fetch` calls to third parties; retry loops with no limit or backoff; no fallback when a dependency is down.

**Pass** when a dependency keeps failing, the app stops calling it for a while, fails fast with a fallback or clear error, then probes before resuming. One slow dependency cannot hold every request open.

**Fix** start with timeouts (item 29) and bounded retries with backoff and jitter — a breaker without timeouts does nothing. Then wrap each dependency in a breaker (a small library such as `opossum` or `cockatiel`). Breaker state held in memory is per instance, which is acceptable on long-lived servers and close to useless on serverless; there, rely on timeouts and a shared failure flag instead.

## 25. Idempotency keys

**Applies when** an operation must not happen twice: payments, orders, sending messages, webhooks received, queued jobs.

**Look for** create/charge/send handlers with no dedupe; webhook handlers that do not record the event ID; submit buttons that can double-fire.

**Pass** repeating the same request (retry, double click, redelivered webhook) produces one effect and returns the original result.

**Fix** the client sends a unique key per intended operation; the server stores it with the outcome under a unique constraint and returns the stored outcome on a repeat. Pass the key through to providers that accept one (payment APIs do). For webhooks, store the provider's event ID and skip repeats. Disabling the button while pending helps the user but is not the protection.
