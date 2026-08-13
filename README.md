# Understudy

An understudy learns a part from the script alone, never having watched the lead perform it, and goes on in their place when needed — convincingly, if not perfectly, and correctable when a line comes out wrong.

**Understudy** is a browser-native tool for reading, exercising, and standing in for an API — built directly from its OpenAPI spec. It reads better than Swagger UI, executes real requests without the tab-sprawl of Postman, and can play the part of a backend that doesn't exist yet, using nothing but the contract it was given.

---

## Why this exists

Swagger UI has looked and worked the same way for roughly a decade. It's fine for reading a spec. It's not built for the loop most people actually live in: pick an endpoint, tweak it, run it, read the response, run it again, move on — and, separately, sometimes chain several calls together by hand, copying a value out of one response into the next request. Postman handles that second workflow, at the cost of a tab for every request you've ever made, which is exactly the thing that makes long sessions unmanageable.

Understudy's reading experience borrows the pattern Stripe's docs (and Redoc) made popular: a sticky nav rail, a continuous scrollable spec with each endpoint collapsible in place, and a panel pinned beside whichever endpoint you're reading. The difference is that panel isn't a static code sample — it's alive. Expand an endpoint, and the "try it" panel for that exact endpoint sticks beside its documentation, params and all, until you scroll past it.

History is deliberately **per-endpoint**, not one global flat list — it matches how people actually work an API (iterate on one endpoint, then move to the next), and it can still be surfaced as a unified view later without changing how it's stored.

## Visual identity

Dark mode is a genuine plum, not black-with-a-tint — flat surfaces, no gradients, a sharp high-contrast accent rather than the lavender-glow look most "AI-era" dev tools default to. Light mode carries the same accent through a warm, subtly-tinted neutral rather than stark white, so both modes clearly belong to the same product.

## Dependency philosophy

The app itself depends on exactly two packages: `svelte` and `esbuild`. Where a third-party package would normally bridge a gap — TypeScript stripping for `.svelte` files, an IndexedDB wrapper, spec-driven mocking — the bridge is hand-rolled instead, as long as the surface area stays small enough to own. `svelte-preprocess` became a ~15-line esbuild plugin. `idb` became a ~100-line wrapper. This is a deliberate trade, not an aversion to dependencies in general — it costs more upfront and pays off in a codebase with no unexplained transitive behavior.

---

## The maturity ladder

The core idea: an OpenAPI spec isn't just documentation the tool happens to render — it's the **implementation** of what the tool does when there's no real backend to talk to. There are three genuinely different tiers of ambition here, each a materially different engineering problem wearing the same UI:

### 1. Echo — *built*

No interpretation. Reflects back exactly `{ method, path, query, headers, body }` for whatever was sent. Mainly useful as a sanity check that your params panel is producing the request you think it is, and as the foundation the interception layer itself is proven on.

### 2. Realistic responses — *designed, not built*

Reads each operation's declared response schema and examples and synthesizes a plausible body — a `GET /users/{id}` returns something shaped like a user, not an echo of the request. Prefers the spec's own `example`/`examples` when present; falls back to walking the JSON Schema (string formats, numeric bounds, nested objects/arrays) when it isn't.

### 3. Stateful simulation — *designed, not built*

The ambitious tier: an in-memory store shaped like the API's own resource hierarchy, where a `POST` genuinely creates a record a later `GET` will return, and a `DELETE` makes it genuinely disappear. This is lightweight **service virtualization** — simulating a dependent service's behavioral contract, not just its response shapes.

Tier 3 depends on inferring an identifier from a URL path with no declared primary key — OpenAPI has no first-class concept of "this is the key." The working heuristic: **whichever path parameter immediately follows a collection segment identifies a record in that collection**, purely by position (`/user/{id}/address/{addressId}` → `{id}` identifies a user, `{addressId}` identifies an address nested under it — the *names* don't matter, the position does). This works well against disciplined, symmetric REST APIs (`POST` creates, `PUT` replaces, `PATCH` partially updates, `GET` reads, `DELETE` removes, consistent field naming) and will degrade against APIs that aren't. The heuristic is designed to be **overridable per-endpoint** (most likely via a small vendor extension in the spec itself) rather than all-or-nothing, so a wrong guess is a one-line correction, not a dead end.

### What tier 3 does *not* attempt

- Full query semantics (sort, pagination, complex filtering) — out of scope; basic exact-match filtering is the ceiling.
- State surviving indefinitely — a Service Worker can be terminated by the browser at any time; without deliberate persistence, "reset on tab close" is the honest default.
- Perfect inference on arbitrary APIs — this is a tool for consistent, predictable REST APIs by design, not a universal reverse-engineering engine.

---

## Prior art

Spec-driven mocking isn't a new idea, and it's worth being direct about that: **Mock Service Worker (MSW)** already does browser-side request interception with OpenAPI-aware mock generation via companion tooling, and **Prism** (Stoplight) does spec-driven mocking server-side. What's different here isn't the underlying concept — it's that the simulator runs inside the same browser tab as the tool reading the spec and executing requests against it, woven directly into one live UI, rather than being a standalone mocking product wired in separately.

---

## Architecture notes

### Interception model

A single Service Worker (`sw.js`) intercepts requests **tagged with a header** (`x-understudy-echo`), not matched by URL path. An earlier version matched on a hardcoded `/echo` path prefix; it only ever worked for one built-in demo spec that happened to use that convention, and silently did nothing for any real, differently-shaped spec — which defeated the actual point of the feature. The app only adds the tag header when interception is genuinely turned on, so a real backend never sees a request shaped any differently than it would from a plain browser tab.

### State ownership

The page is the single source of truth for whether interception is on — it's the thing with a UI, and its setting lives in `localStorage`. The worker holds **no persisted copy of its own**. Since the worker only ever wakes for a `fetch` or `message` event, and both always originate from an already-open, reachable page, it doesn't need to remember anything across being idle-killed and restarted — it just asks the exact client that made the request, the moment it actually needs an answer it doesn't have yet, and caches the answer in memory for the rest of that process's life.

### Hot-swapping on spec change

The Service Worker registration itself doesn't change when you switch specs — its script identity is stable regardless of which spec is currently loaded. Switching specs is a page-side operation (re-parsing, re-rendering); the worker's job (deciding whether to echo a tagged request) is unaffected by which spec produced that request.

### Known cross-browser caveats

- **`navigator.serviceWorker.ready` resolving does not guarantee the current page is controlled.** `clients.claim()` completing and the browser actually assigning a page as controlled are separate async steps; the gap between them isn't bounded by spec and isn't consistent across engines. The fix that turned out to be reliable everywhere: if a worker has no prior controller for this session, reload once, unconditionally, rather than trying to detect success — a worker that's already active controls its *next* page load with no race at all, in every engine tested.
- **`navigator.serviceWorker.controller` being non-null is not proof that fetch interception is actually wired up.** Observed directly in Safari: `controller` can report a real `ServiceWorker` object while the browser still never invokes that worker's `fetch` handler for the page. The unconditional-reload fix above resolves this by never depending on `controller` as evidence in the first place.
- **IndexedDB reliability is uneven, not unavailable.** Firefox throws synchronously on `indexedDB.open()` in Private Browsing, with no capability-detection API — the only correct handling is a try/catch treated as "unavailable" from then on. Safari's ITP can evict an origin's IndexedDB data after roughly 7 days of no user interaction with the site.
- **`localStorage` is categorically unavailable inside a Service Worker** — it's a synchronous API and workers are barred from synchronous APIs entirely. This is *why* the interception layer is designed the way it is above, rather than a limitation being worked around.

---

## Status

**Built and tested (including real cross-browser and forced-failure testing, not just happy-path):** OpenAPI 3.0 parsing (URL / file upload / paste), the sticky per-section reading layout, request execution with path/query/header params, response viewing (Preview/Raw/Spec), per-endpoint history with live updates, light/dark theming, the Service Worker echo tier with header-based tagging, a settings panel with worker-availability detection, and a spec picker (with refresh-from-URL) reachable from settings.

**Designed, not yet built:** realistic schema-driven mock responses (tier 2), stateful CRUD simulation with positional ID inference and per-endpoint override (tier 3), request comparison/pinning across history entries.

---

## Running it locally

```bash
npm install
npm run build   # compiles to dist/
npm run dev     # serves dist/ at http://localhost:30000
```

`dev.mjs` includes a small built-in `/echo` HTTP handler, independent of the Service Worker, so the bundled demo spec works with zero setup — no backend, no interception layer required — useful as a first sanity check that the build itself is working before touching Service Worker settings at all.
