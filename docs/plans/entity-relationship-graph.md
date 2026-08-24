# Entity model + relationship graph — phased plan

## Context

Understudy currently treats every OpenAPI schema as an anonymous, inline tree — `components.schemas` is parsed into the `OpenApiDocument` type but never read, and `$ref` strings are dead ends (only ever trimmed to a display label in `EndpointExamples.svelte`). The goal discussed across this session is to give named/reusable schemas real identity ("entities"), render them as collapsible node/table components, draw connectors between entities that reference each other, and eventually place that graph next to a documentation pane with cross-highlighting — building toward the mental model a developer needs when exploring an unfamiliar API, which is Understudy's own differentiating angle versus other spec browsers.

Two decisions were made up front, both driving the phase order below:
1. **Phase 1 is a data-only foundation** — resolving `$ref`s and indexing `components.schemas` — with no visible UI, because nothing entity-shaped can exist until schemas have identity.
2. **This is built as a new page, not a rework of `Understudy.svelte`** — the current nav+main+aside endpoint browser stays untouched and working throughout, reachable exactly as it is today.

Live-response-to-entity mapping (the "run a request, see real values on the graph" idea) is explicitly **out of scope** for this plan — it was raised as an unformed future idea, not something to design now.

Along the way, reviewing how `Struct.svelte` is currently invoked surfaced a likely pre-existing bug worth knowing about before Phase 2 touches the same pattern: `EndpointExamples.svelte:121` calls `<Struct data={...} />`, but `Struct.svelte`'s actual prop is `struct` (`let { struct, depth: nest = 0, index } = $props();`). `data` is simply ignored, so `struct` is `undefined` and the rendered example is likely showing `undefined` instead of real payload data today. Not part of this plan's scope, but flagged since Phase 2 uses the same component correctly and the contrast will be obvious — worth a quick separate fix.

## Phase 1 — Schema resolution & entity registry (data layer, no UI)

**Files:**
- `src/ui/quark/openapi.ts` — no breaking changes to `Endpoint`/`SchemaObject`, just consumed as-is.
- New `src/ui/quark/entity.ts` — pure resolver/registry logic (quark tier: no Svelte deps).
- `src/ui/quark/demo-spec.ts` — extend with a `components.schemas` block containing at least two schemas that reference each other, so later phases have real fixture data to build against (the demo spec currently has none).

**New types (`entity.ts`):**
- `EntityId` — the component name (e.g. `"Pet"`), derived via `refToEntityId(ref: string): EntityId` (last path segment of a local `#/components/schemas/...` ref). Only local refs are resolved for now; anything else (external file refs) is tracked as unresolved rather than silently dropped.
- `EntityProperty { name: string; schema: SchemaObject; refId: EntityId | null }` — `refId` set when the property (or an array's `items`) is itself a `$ref`.
- `Entity { id: EntityId; name: string; schema: SchemaObject; properties: EntityProperty[] }`.
- `EntityRegistry = Map<EntityId, Entity>`, built by `buildEntityRegistry(doc: OpenApiDocument): EntityRegistry`.
- `resolveRef(doc, ref): SchemaObject | null` — one-level lookup into `components.schemas` with a visited-set cycle guard (schemas can self-reference, e.g. `Node.children: Node[]`).

**Explicitly out of scope for Phase 1:** `allOf`/`oneOf`/`anyOf` composition — only direct `$ref`, `properties`, and `items` are walked.

**Not wired into `appState` yet** — deliberately isolated so this phase has no UI effect.

**Verification:** No test runner exists in the repo (`package.json` has no `test` script) — add a throwaway call in dev (e.g. a temporary `console.log` from `main.ts` or a scratch script) that runs `buildEntityRegistry` against the extended demo spec and confirms: expected entity count, a known `$ref` property resolves to the correct `refId`, and the cyclic schema doesn't stack-overflow.

## Phase 2 — Single Entity view component (static)

**Files:** New `src/ui/organism/EntityNode.svelte`.

**Shape:** `{ entity: Entity; registry: EntityRegistry }`. Collapsed: `<details><summary><h3>{entity.name}</h3></summary>`. Expanded: a bordered `<table>` of properties — name / type / value columns. Per property: if `refId` is set, render a distinct reference cell (styled link/button naming the target entity, not its contents); otherwise render the value through `Struct.svelte` (prop is `struct`, per the bug note above — don't copy the `data=` mistake), fed a placeholder generated from the schema.

**Reuse:** `EndpointExamples.svelte`'s `fromSchema` example-generation logic is needed here too — promote it out of that component into a shared quark (e.g. `src/ui/quark/example.ts`) rather than duplicating it, since both consumers now need the same schema→placeholder-value logic. Reuse `Struct.svelte`'s `--type-color-*` convention for the type column, and `EndpointDocs.svelte`'s existing table/card CSS as a starting point.

**Verification:** Mount `EntityNode` standalone against one fixture entity (temporary route swap in `main.ts`, reverted after). Confirm: collapsed shows only the title, expanded shows the property table, a `$ref` property shows as a link-styled cell (not an inlined `Struct`), and non-ref properties render identically to plain `Struct` output.

## Phase 3 — Multi-entity layout + connector/SVG-overlay infrastructure

**Files:**
- New `src/ui/gluom/ConnectorOverlay.svelte` — absolutely-positioned full-bleed SVG surface.
- New `src/ui/quark/anchors.svelte.ts` — rune-based anchor registry (singleton, same pattern as `state.svelte.ts`).
- New `src/ui/organism/EntityGraph.svelte` — lays out multiple `EntityNode`s and hosts the overlay.

**Shape:**
- `Anchor { id: string; rect: DOMRect }`, registered/unregistered via an action or `$effect` attached to each entity-node element and each reference cell.
- Anchor id scheme: `entity:{EntityId}` for a node, `ref:{sourceEntityId}.{propertyName}` for a reference cell. This dual shape is deliberate — the same registry is what Phase 5's cross-pane highlighting will reuse, so the id scheme needs to already address both graph-side and (later) doc-side elements comparably.
- `Connector { fromAnchorId: string; toAnchorId: string }` — derived from `EntityRegistry`'s `refId` links.
- `ResizeObserver` + scroll listeners keep anchor rects current; `ConnectorOverlay` derives `<line>`/`<path>` coordinates from anchor pairs whenever they change.

**Note:** this is genuinely new territory — there's no existing overlay, `getBoundingClientRect`, or `ResizeObserver` usage anywhere in the app to build on. `SVGBase.svelte` is a fixed-size icon wrapper, not a reusable base for this.

**Explicitly out of scope for Phase 3:** auto/force-directed graph layout — start with simple manual/flow layout (flex or grid), not a layout algorithm.

**Verification:** Render `EntityGraph` with 3+ interlinked fixture entities. Confirm lines connect reference cells to the correct target node, and that resizing the window or expanding/collapsing a node redraws connectors correctly.

## Phase 4 — New page shell

**Files:**
- New `src/ui/page/EntityExplorer.svelte` — hosts `EntityGraph` on the right, placeholder left pane for now.
- `src/main.ts` — minimal switcher (e.g. `location.hash === '#entities'`) so `Understudy.svelte` remains the default, unmodified.

**Verification:** Navigating to the alternate hash mounts `EntityExplorer` with the Phase 3 graph; default load is unchanged `Understudy.svelte`.

## Phase 5 — Documentation pane + click-based cross-highlighting

**Files:**
- `EntityExplorer.svelte` — add the left pane, reusing `EndpointDocs.svelte`-style rendering.
- `anchors.svelte.ts` — add `highlightedId` state, read by both the graph side (highlight in place) and the doc list (filter — intentionally asymmetric: docs have a reading order that highlighting preserves without hiding anything, entities don't, so entity→doc narrows the list like a search).

**Verification:** Clicking a doc item highlights the matching entity/connector without hiding anything else; clicking an entity or reference cell filters the doc list to related endpoints.

## Out of scope

**Phase 6+, not planned here:** mapping live response data onto entity nodes after executing a request. Flagged as a known future direction, deliberately left undesigned per the user's own "haven't thought this through yet."

## Critical files

- `src/ui/quark/openapi.ts` — existing schema/endpoint types, read-only for this plan
- `src/ui/quark/entity.ts` (new) — resolver/registry
- `src/ui/organism/Struct.svelte` — reused as-is for value rendering
- `src/ui/quark/anchors.svelte.ts` (new) — shared anchor registry
- `src/ui/organism/EndpointExamples.svelte` — source of `fromSchema` to promote out, and site of the `data=`/`struct` bug noted above
- `src/main.ts` — page switcher
