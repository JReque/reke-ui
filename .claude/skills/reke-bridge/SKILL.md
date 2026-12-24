---
name: reke-bridge
description: "Trigger: add framework wrapper, React bridge, Vue bridge, render prop component, expandedRowRender, optionRender. Build framework bridges for reke-ui."
license: Apache-2.0
metadata:
  author: jrequedev
  version: "1.1"
---

# reke-bridge

How to wrap reke-ui web components for framework-native APIs (React, Vue, Svelte). Use this when the raw `createComponent` from `@lit/react` (or equivalent) is not enough.

## When to use

- A reke-ui component accepts a render function (`expandedRowRender`, `columns[].render`, `optionRender`, custom item renderers).
- You are adding a new framework subpath (`reke-ui/vue`, `reke-ui/svelte`).
- A consumer reported having to import `html` from lit in their app code (smell — needs a bridge).

## Decision: bridge or not

| Component shape | Bridge needed? | Why |
|---|---|---|
| Props are serializable (string, number, boolean, plain object) | NO — `createComponent` raw is enough | No framework runtime needed |
| Slots only (`<reke-card><div slot="header">…`) | NO | Native HTML slots work in every framework |
| Event-only callbacks (`onRekeChange={...}`) | NO | `@lit/react` maps events |
| Accepts render function returning UI per item/row/cell | **YES** | Lit expects `TemplateResult \| string \| Node`; consumer wants framework-native UI |
| Internal Lit reactivity drives complex consumer state | YES (rare) | Bridge translates Lit signals to framework state |

## Required guarantees of any bridge

A bridge MUST:

1. **Hide Lit from consumer code.** No `import { html } from "lit"` in app code. Ever.
2. **Accept framework-native render output** (`ReactNode`, `VNode`, snippet, etc.).
3. **Cache hosts by stable key** to survive re-renders, sort, filter. Default key = row index; expose `getRowKey` for domain ids.
4. **Garbage-collect orphan roots.** When a key is no longer used in the current render, unmount its root.
5. **Backward-compat passthrough.** If consumer returns the native Lit type (`TemplateResult`), a raw DOM `Node`, or a `string`, pass it through untouched. Migration is then incremental.
6. **Cleanup on unmount.** All cached roots unmount when the component unmounts.

## React bridge — reference implementation

Live at `src/react-bridge/table.ts` (cells + expanded rows) and `src/react-bridge/combobox.ts` (`optionRender`). Pattern:

```ts
// 1. Wrap raw web component (private to module)
const RawTable = createComponent({ tagName: 'reke-table', elementClass: RekeTable, react: React, events: {...} });

// 2. Lit-native output passes through; everything else mounts via a React root
function passThroughNonReact(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string' || typeof value === 'number') return true;
  if (value instanceof Node) return true;
  return false;
}

// 3. Per-key host map + flushSync render
function renderIntoRoot(root: Root, element: React.ReactNode) {
  try { flushSync(() => root.render(element)); }
  catch { root.render(element); } // guard: flushSync throws if called during React render
}

// 4. Wrap cell renders before passing them to the web component
const wrappedRender = (value, row, i) => {
  const out = userRender(value, row, i);
  if (passThroughNonReact(out)) return out ?? ''; // passthrough
  const entry = getOrCreateCellHost(`${rowKey(row, i)}::cell::${col.key}`);
  renderIntoRoot(entry.root, out);
  return entry.host; // Lit accepts raw DOM nodes
};

// 5. Expanded rows: the core component owns the host and calls
//    expandedRowElement(host, row, key); mount a root there and return a cleanup.
const expandedRowElement = (host, row, key) => {
  const root = createRoot(host);
  renderIntoRoot(root, expandedRowRender(row, key));
  return () => root.unmount();
};

// 6. GC unused keys after every render (useEffect)
// 7. Unmount all roots on component unmount (useEffect cleanup)
```

## Adding a new framework bridge

For Vue, Svelte, Solid, etc., follow the same six guarantees with the framework's mount API:

| Step | React | Vue 3 | Svelte 5 |
|---|---|---|---|
| Create host | `document.createElement('div')` | same | same |
| Mount runtime | `createRoot(host)` | `createApp(component).mount(host)` | `mount(component, { target: host })` |
| Render sync | `flushSync(() => root.render(...))` | `await nextTick()` | `flushSync()` / `tick()` |
| Unmount | `root.unmount()` | `app.unmount()` | `unmount(component)` |
| Detect framework output | anything not passed through (string, number, `Node`, `TemplateResult`) | `isVNode` from `vue` | `typeof === 'function'` (snippet) |
| Pass to web component | return the host `Node` | same | same |

## Anti-patterns

```tsx
// ❌ Bridge that re-exports the raw wrapper without translation
export const Table = createComponent({ tagName: 'reke-table', ... });
// → consumers forced to write TemplateResult

// ❌ Bridge that requires consumers to manage hosts
expandedRowRender={(host, row) => createRoot(host).render(<Panel />)}
// → host management leaks into app code

// ❌ Bridge that keys by row index without exposing getRowKey
// → React remounts on every sort, breaks animations and focus

// ❌ Bridge that does not GC roots
// → memory leak on long-lived tables with changing data

// ❌ Bridge that drops backward compat with TemplateResult
// → no incremental migration path; breaks Lit-native consumers
```

## Registration checklist

After adding a bridge for a new framework:

1. Create `src/{framework}-bridge/{component}.ts` (or `.tsx` if framework needs it).
2. Re-export from `src/{framework}.ts` (or `src/react.ts` for React).
3. Add subpath export in `package.json`: `"./{framework}": { "types": "...", "default": "..." }`.
4. Externalize framework runtime in `vite.config.ts`: `external: ['vue', '@vue/runtime-core', ...]`.
5. Add framework runtime to `peerDependencies` (optional via `peerDependenciesMeta`).
6. Update `reke-ui-consumer` skill §8-equivalent with the framework's bridge contract.
7. Verify: `npm run lint` (typecheck) + `npm run build`.

## References

- `reke-ui-consumer` skill §8 — consumer-facing React bridge contract.
- `lit-expert` skill (reke-ui maintainers only, not published) — Lit patterns for the underlying web components.
- `src/react-bridge/table.ts`, `src/react-bridge/combobox.ts` — canonical React bridge implementations.
