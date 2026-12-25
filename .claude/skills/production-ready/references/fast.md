# Fast — items 1–7

## 1. Server-side caching (Redis)

**Applies when** the app reads from a database or a slow external API.

**Look for** `'use cache'`, `cacheLife`, `cacheTag`, `revalidateTag`, `unstable_cache`, a Redis client (`ioredis`, `redis`, `@upstash/redis`) in `package.json`.

**Pass** repeated reads of slow data are cached with an explicit lifetime and a way to invalidate them after a write.

**Fix** `cacheComponents: true` is already set in `next.config.ts`, so start with Next's own cache (`'use cache'` plus tags) — read the caching guide in `node_modules/next/dist/docs/` first. Add Redis only when the built-in cache is not enough: several server instances that must share one cache, or data cached outside the render path (sessions, rate-limit counters, queues). Redis is a running service with a cost, so confirm with the user before adding it. Every cached read needs a matching invalidation on the write that changes it; a cache with no invalidation is a stale-data bug.

## 2. Debounced search inputs

**Applies when** an input triggers a request or a heavy filter on each keystroke.

**Look for** `onChange` handlers that call `fetch`, a server action, or `router.push`/`replace` with search params.

**Pass** the request fires after the user pauses (about 300 ms), and a stale response cannot overwrite a newer one.

**Fix** keep the debounce inside the small `'use client'` input component; the results list stays a server component driven by the URL search param. Use `useDeferredValue` for purely local filtering. No library is needed for a debounce.

## 3. Lazy-loaded images

**Look for** raw `<img>` tags; `next/image` with `priority`/`preload` on images below the fold.

**Pass** every image uses `next/image` (lazy by default). Only the main above-the-fold image is loaded eagerly.

**Fix** replace `<img>` with `next/image`. Heavy below-fold components load with `next/dynamic`.

## 4. Modern image formats (WebP/AVIF)

**Look for** large `.png`/`.jpg` files in `public/`; `images.formats` in `next.config.ts`; `unoptimized` props.

**Pass** raster images are served through `next/image`, which converts to WebP (and AVIF when enabled) on request. `sharp` is already installed for this.

**Fix** route images through `next/image`. Converting source files by hand is only needed for images that bypass it (CSS backgrounds, `og` images). Icons and logos stay SVG.

## 5. Paginated API results

**Applies when** a route handler, server action or query returns a list that can grow.

**Look for** list queries with no `limit`/`take`; handlers returning whole tables.

**Pass** every growing list has a hard upper limit enforced on the server, and the client cannot raise it without bound.

**Fix** cursor pagination for feeds and large tables (stable under inserts, fast at depth); offset pagination is fine for small, page-numbered admin tables. Keep page state in the URL so it survives reload.

## 6. No N+1 queries

**Applies when** there is a database.

**Look for** a query inside a loop or `.map()`; `await` inside a list render; a list component whose rows each fetch their own data.

**Pass** a list and its related data load in a fixed number of queries, whatever the row count.

**Fix** fetch related rows in one query (join, `include`, or `WHERE id IN (...)`), at the highest server boundary, and pass them down. Confirm with query logging rather than by reading code alone.

## 7. Brotli compression

**Status is usually Host.** Next's built-in `compress` option does gzip only. Brotli is applied by whatever sits in front: Vercel and most CDNs do it automatically; behind Nginx or Caddy it must be switched on there.

**Pass** a response for a JS or HTML asset in production carries `content-encoding: br`.

**Fix** check with `curl -sI -H 'Accept-Encoding: br' <url>` against the deployed site. If it is missing, enable it at the proxy or CDN, and set `compress: false` in Next only when the proxy handles all compression.
