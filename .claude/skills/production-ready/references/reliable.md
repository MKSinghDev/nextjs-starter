# Reliable — items 26–32

## 26. Automated backups

**Applies when** the app owns data (a database, uploaded files). **Status is usually Host** — it is a setting on the database provider.

**Pass** backups run on a schedule with no human step, are kept somewhere separate from the primary, cover the period the business can afford to lose, and a restore has been tried at least once.

**Fix** switch on the provider's scheduled backups and point-in-time recovery, and note the retention period. A backup that has never been restored is unproven; recommend a test restore into a scratch database. Do not write backup scripts into this repo when the provider offers it.

## 27. Structured logging

**Look for** `console.log`/`console.error` in server code; a logger (`pino`, `winston`); what gets logged.

**Pass** server logs are JSON with a level, timestamp, message and a request or trace ID, at a consistent set of levels, and contain no secrets, tokens, passwords or personal data.

**Fix** one logger module in `src/lib/` (`pino` is the usual choice), imported in server code only. Log events with fields rather than interpolated sentences, so they can be searched. Attach the request ID. `console.*` in client components is a separate matter and should mostly be removed.

## 28. OpenTelemetry tracing

**Look for** `instrumentation.ts` (in `src/` or the project root); `@vercel/otel` or `@opentelemetry/*` packages; an exporter endpoint in the environment.

**Pass** each request produces a trace covering the route, its data fetches and its outbound calls, exported to a backend someone looks at.

**Fix** Next supports this through the instrumentation file — read the OpenTelemetry guide in `node_modules/next/dist/docs/` for the current setup. Traces need a destination (a hosted or self-run backend), which is the user's decision. Put the trace ID in the logs (item 27) so the two can be joined.

## 29. API timeouts

**Look for** `fetch` to external services with no `signal`; database and HTTP clients left on default (often unlimited) timeouts; route `maxDuration`.

**Pass** every outbound call has a deadline shorter than the request's own, and a timeout produces a handled error rather than a hung page.

**Fix** `fetch(url, { signal: AbortSignal.timeout(ms) })`; set connect and query timeouts on the database client; pick each number from how long the user would reasonably wait. Catch the timeout and show the error boundary or a fallback. This is the base that item 24 builds on.

## 30. Integration tests

**Look for** `e2e/*.spec.ts` (Playwright) and what they cover; tests that exercise route handlers or server actions against a real database rather than mocks.

**Pass** the flows the business depends on (sign-in, the main create/read/update path, payment if any) are tested end to end, and run in CI on every change.

**Fix** follow `TESTING.md`: Playwright specs in `e2e/`, role and text locators, relative paths. Async server components cannot be unit-tested here, so E2E is their only coverage. Prefer a few tests of real flows over many shallow ones.

## 31. Automated rollbacks

**Status is usually Host.**

**Look for** `.github/workflows/` deploy steps; health checks after deploy; how database migrations ship.

**Pass** a bad deploy is reverted without a human rebuilding anything — either the platform refuses to promote a release that fails its health check, or one action restores the previous build.

**Fix** on managed hosts, previous builds stay available: turn on health-checked promotion and document the rollback action. On containers, use a rolling or blue-green deploy with a readiness probe (the health endpoint from item 23). Code rolls back; data does not — keep migrations backward compatible (add first, remove in a later release) so the previous build still runs against the new schema.

## 32. p95 API latency monitored

**Look for** an APM or analytics SDK, the tracing from item 28, platform observability, any alert rules.

**Pass** latency per route is recorded in production, viewed as percentiles (p95, p99) rather than an average, and an alert fires when p95 crosses an agreed threshold.

**Fix** the tracing backend from item 28 usually gives this for free; otherwise the host's metrics. Averages hide the slow tail that users actually feel, which is why the percentile matters. Pick the threshold from current real numbers, and alert on a sustained breach so it does not fire on single spikes.
