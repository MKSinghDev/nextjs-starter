# Looks good — items 8–13

UI primitives come from the registries described in `SKILLS.md` (coss first, shadcn second). Use the coss skill to find the primitive before writing one.

## 8. Skeleton loaders

**Look for** `loading.tsx` at layout boundaries; `<Suspense fallback>`; whether fallbacks are spinners, blank space, or skeletons.

**Pass** each route segment that waits on data shows a skeleton shaped like the content that replaces it.

**Fix** add `loading.tsx` at the layout boundary (per-page only when a page needs a different one) and wrap slow sections in `<Suspense>`. Build the fallback from the `skeleton` primitive, matching the real layout's dimensions so item 10 also holds.

## 9. Optimistic UI

**Applies when** there are mutations whose result the user sees (like, toggle, add, delete, reorder).

**Look for** server actions called from client components; `useOptimistic`; buttons that freeze until the server answers.

**Pass** the UI reflects the change at once, and rolls back with a visible message if the server rejects it.

**Fix** `useOptimistic` in the smallest client component that owns the interaction, with a Sonner toast on failure. Do not use it for actions where a wrong guess misleads the user — payments, anything irreversible; show a pending state there instead.

## 10. No layout shifts

**Look for** images with no `width`/`height` or `fill` container; fonts loaded outside `next/font`; content injected above existing content after load; skeletons a different size from the real content; embeds and ads with no reserved space.

**Pass** nothing visible moves after first paint. Cumulative Layout Shift under 0.1.

**Fix** size every image, load fonts through `next/font`, reserve space (`aspect-ratio`, `min-height`) for anything that arrives late. Measure with Lighthouse or the browser's performance panel on the built app, not the dev server.

## 11. Responsive layouts

**Look for** fixed pixel widths; tables and grids with no small-screen behavior; horizontal scroll at 360 px; touch targets under 44 px; hover-only interactions.

**Pass** each page is usable at 360, 768 and 1280 px wide with no horizontal scroll, and with the keyboard alone.

**Fix** mobile-first Tailwind utilities and theme tokens, per `STANDARDS.md`. Check the pages in a browser at those widths rather than judging from class names.

## 12. Proper empty states

**Applies when** there are lists, tables, search results or dashboards.

**Look for** `.map()` over data with no branch for an empty array; a bare "No data" string.

**Pass** every list has an empty state that says what belongs here and offers the next action, and "no results for this filter" is distinct from "nothing created yet".

**Fix** use the `empty` primitive. Text goes in `locales/` YAML. An error is not an empty state — failures belong in `error.tsx`.

## 13. Smooth page transitions

**Look for** `viewTransition` in `next.config.ts`; React `<ViewTransition>`; plain `<a>` tags where the locale-aware `Link` from `~/i18n/navigation` belongs; missing `loading.tsx` (which makes navigation feel stuck).

**Pass** navigation gives immediate feedback and content does not flash or jump between routes.

**Fix** first make navigation instant: `Link` everywhere, `loading.tsx` in place (`partialPrefetching` is already on). Then, if wanted, add view transitions — the API has changed between Next versions, so read the guide in `node_modules/next/dist/docs/` before enabling it. Respect `prefers-reduced-motion`.
