---
name: reke-ui-consumer
description: "Trigger: using reke-ui, import reke-ui, reke component, table with expand, design system. Consume reke-ui in any app."
license: Apache-2.0
metadata:
  author: jrequedev
  version: "1.2"
---

# reke-ui Consumer Guide

How to use the reke-ui component library in any project.

## When to use

- Integrating reke-ui components into a Vue, React, or vanilla project
- Setting up theming and design tokens for reke-ui
- Looking up component APIs (props, slots, events)
- Troubleshooting Shadow DOM or slot issues

---

## 1. Installation & Setup

```bash
npm install reke-ui
```

### CSS tokens (required)

Import the token stylesheet in your main CSS file:

```css
@import "reke-ui/tokens/css";
```

This registers all `--reke-*` custom properties for theming.

### JS — import what you need

```typescript
// Full library (registers all <reke-*> tags)
import "reke-ui";

// Single component (tree-shakable)
import "reke-ui/button";
import "reke-ui/card";
import "reke-ui/dialog";

// Class + types (for TypeScript, extending, or instanceof checks)
import { RekeButton, type ButtonVariant } from "reke-ui";
```

---

## 2. Framework Integration

### Vue 3

Tell the Vue compiler to skip `reke-*` tags:

```typescript
// vite.config.ts
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  plugins: [
    vue({
      template: {
        compilerOptions: {
          isCustomElement: (tag) => tag.startsWith("reke-"),
        },
      },
    }),
  ],
});
```

Usage in templates — use native `slot` attribute, NOT `v-slot` / `#`:

```html
<reke-card variant="elevated">
  <div slot="header">Title</div>
  <p>Body content (default slot)</p>
  <div slot="footer">Footer</div>
</reke-card>

<reke-button @reke-click="handleClick">Save</reke-button>
<reke-input :value="name" @reke-change="name = $event.detail.value" />
```

### React

Use the React wrappers (built with `@lit/react`):

```tsx
import { Button, Input, Card, Dialog } from "reke-ui/react";

function App() {
  return (
    <Card variant="outlined">
      <div slot="header">Title</div>
      <Input placeholder="Name" onRekeChange={(e) => setName(e.detail.value)} />
      <Button onRekeClick={handleSave}>Save</Button>
    </Card>
  );
}
```

React wrapper event props follow the pattern `onReke{EventName}`.

### Vanilla / Other frameworks

Just import and use — web components work everywhere:

```html
<script type="module">
  import "reke-ui";
</script>

<reke-button variant="primary">Click me</reke-button>
```

Listen to events with `addEventListener`:

```javascript
document.querySelector("reke-button").addEventListener("reke-click", (e) => {
  console.log("clicked");
});
```

---

## 3. Theming

### Theme modes

```html
<html>                          <!-- Dark (default) -->
<html data-reke-theme="dark">   <!-- Dark (explicit) -->
<html data-reke-theme="light">  <!-- Light -->
<html data-reke-theme="auto">   <!-- Follows OS preference -->
```

### Customize via CSS custom properties (Layer 2)

Override tokens to change all components at once:

```css
:root {
  --reke-color-primary: #6366F1;  /* change accent from green to indigo */
  --reke-radius: 8px;              /* rounder corners */
  --reke-font-mono: "Fira Code", monospace;
}
```

> **Microfrontend note:** If your app runs embedded in a host alongside other micros, scope the override to your container class instead of `:root` to prevent cross-contamination. See Layer 2 scoping in reke-design-system.

### Available tokens for override

**Accent colors** (theme-independent):
| Token | Default | Purpose |
|-------|---------|---------|
| `--reke-color-primary` | `#22C55E` | Accent / primary color |
| `--reke-color-secondary` | `#3B82F6` | Secondary actions |
| `--reke-color-danger` | `#EF4444` | Errors, destructive |
| `--reke-color-warning` | `#F59E0B` | Warnings |

**Typography** (theme-independent):
| Token | Default |
|-------|---------|
| `--reke-font-mono` | `'JetBrains Mono', ui-monospace, monospace` |
| `--reke-font-size-2xs` | `11px` |
| `--reke-font-size-xs` | `12px` |
| `--reke-font-size-sm` | `13px` |
| `--reke-font-size-md` | `14px` |
| `--reke-font-size-lg` | `18px` |

**Spacing** (theme-independent):
| Token | Default |
|-------|---------|
| `--reke-space-2xs` .. `--reke-space-5xl` | `6px` .. `80px` |
| `--reke-radius` | `4px` |

**Surface & text colors** (theme-dependent — dark defaults shown):
| Token | Dark | Light |
|-------|------|-------|
| `--reke-color-bg` | `#0A0A0B` | `#FFFFFF` |
| `--reke-color-surface` | `#1A1A1A` | `#FFFFFF` |
| `--reke-color-surface-elevated` | `#151515` | `#F0F0F0` |
| `--reke-color-border` | `#252525` | `#E0E0E0` |
| `--reke-color-text` | `#E5E5E5` | `#1A1A1A` |
| `--reke-color-text-muted` | `#525252` | `#8A8A8A` |
| `--reke-color-text-label` | `#8A8A8A` | `#666666` |
| `--reke-color-on-primary` | `#0A0A0B` | `#FFFFFF` |

---

## 4. 3-Layer Token Architecture (Tailwind CSS v4 projects)

If your project uses Tailwind CSS v4, adopt the full 3-layer token system (`@import` reke-ui tokens → brand override scoped to micro container → `@theme inline` with `app-*` semantic classes). See the **`reke-design-system` skill** for the authoritative architecture, token catalog, anti-patterns, and microfrontend scoping rules.

Never reference `--reke-*` directly in templates — always use the `app-*` Tailwind classes from Layer 3.

---

## 5. Component Reference

### Layout

| Component | Tag | Props | Slots | Events |
|-----------|-----|-------|-------|--------|
| **Card** | `reke-card` | variant: `default` \| `elevated` \| `outlined`, padding: `none` \| `sm` \| `md` \| `lg`, interactive, accent: `none` \| `primary` \| `secondary` \| `danger` \| `warning` | `header`, default, `footer` | — |
| **Dialog** | `reke-dialog` | open, heading, variant: `modal` \| `drawer`, position: `right` \| `left` | default, `footer` | `reke-close` |
| **Tooltip** | `reke-tooltip` | `text` (tooltip content), position: `top` \| `bottom` \| `left` \| `right`, `delay` (ms, default 200) | default (the trigger element) | — |
| **Menu** | `reke-menu` | open, `x`, `y`, `anchor?: HTMLElement`, label | default (`reke-menu-item`s) | `reke-close` |
| **Menu Item** | `reke-menu-item` | variant: `default` \| `danger`, disabled | default, `prefix` | `reke-select` |

### Form

| Component | Tag | Props | Slots | Events |
|-----------|-----|-------|-------|--------|
| **Button** | `reke-button` | variant: `primary` \| `secondary` \| `ghost` \| `danger` \| `danger-outline` \| `icon-only`, size: `xs` \| `sm` \| `md` \| `lg`, disabled, loading, `aria-label` (forwarded to the inner button) | default, `prefix`, `suffix` | `reke-click` |
| **Input** | `reke-input` | value, placeholder, disabled, error, label, type: `text` \| `password` \| `email` \| `number` \| `search` \| `url`, name, inputmode, min, max, step, maxlength, autocomplete, required, size: `xs` \| `sm` \| `md` \| `lg` | `prefix`, `suffix` (inside the field) | `reke-input`, `reke-change` |
| **Textarea** | `reke-textarea` | value, placeholder, disabled, error, label, rows (default 4), size: `sm` \| `md` \| `lg` | — | `reke-input`, `reke-change` |
| **Select** | `reke-select` | `options: SelectOption[]` (`{ value, label }`), value, placeholder, disabled, error, label, size: `sm` \| `md` \| `lg` | — | `reke-change` |
| **Combobox** | `reke-combobox` | `options: ComboboxOption[]` (`{ value, label, image? }`), value, placeholder, emptyText, disabled, error, label, size: `sm` \| `md` \| `lg`, multiple, tags (chips; only with `multiple`), `values: string[]` (with `multiple`), `optionRender?: (option, index) => TemplateResult \| string \| Node` (custom dropdown option content; `label` still drives filtering/input value) | — | `reke-change`, `reke-search` |
| **Checkbox** | `reke-checkbox` | checked, indeterminate, disabled, label | — | `reke-change` |
| **Toggle** | `reke-toggle` | checked, disabled, label, labelHidden (attr `label-hidden`: keeps `label` as accessible name without rendering it) | — | `reke-change` |
| **Date Range** | `reke-date-range` | mode: `range` \| `single`, from, to (range), value (single), label, placeholder, min, max, disabled, error | — | `reke-change` |
| **File Upload** | `reke-file-upload` | accept, hint, disabled, error, errorMessage (attr `error-message`), compact | — | `reke-file-select`, `reke-file-clear` |

### Feedback

| Component | Tag | Props | Slots | Events |
|-----------|-----|-------|-------|--------|
| **Badge** | `reke-badge` | variant: `default` \| `primary` \| `secondary` \| `danger` \| `warning` \| `success` \| `outline`, size: `sm` \| `md` \| `lg`, shape: `pill` \| `square` | default | — |
| **Chip** | `reke-chip` | color: `primary` \| `secondary` \| `danger` \| `warning`, active, dismissible, dismissLabel (attr `dismiss-label`, default `Dismiss`), disabled | default, `prefix` | `reke-click`, `reke-dismiss` |
| **Alert** | `reke-alert` | variant: `success` \| `error` \| `warning` \| `info`, dismissible | default | `reke-close` |
| **Toast** | `reke-toast` | variant: `success` \| `error` \| `warning` \| `info`, message, action (action button label), duration (ms auto-dismiss, `0` = never) | — | `reke-close`, `reke-action` |
| **Progress** | `reke-progress` | value (0-100), color, `segments: RekeProgressSegment[]` (`{ value, color }`, max 3), indeterminate, `aria-label` (forwarded to the progressbar) | — | — |

### Data

| Component | Tag | Props | Slots | Events |
|-----------|-----|-------|-------|--------|
| **Table** | `reke-table` | `columns: TableColumn[]`, `rows: TableRow[]`, `sortKey?`, `sortDirection?: 'asc'\|'desc'`, `expandable?`, `expandOnRowClick?`, `expandedRowElement?: (host, row, key) => Cleanup \| void`, `getRowKey?`, `expandedRows?: Set<RowKey>`, `striped`, `dense`, `hoverable`, `bordered`, `borderless`, `virtualized`, `rowHeight`, `maxHeight`, `overscan` | `toolbar`, `footer`, `empty` | `reke-row-click`, `reke-sort`, `reke-row-expand` |
| **Bar Chart** | `reke-bar-chart` | `categories: string[]`, `series: BarChartSeries[]` (`{ name, data: number[], color?, type?: 'bar' \| 'line' }`), label, stacked, showLegend, loading, `palette?: string[]`, animationDuration, maxVisible (`0` = show all) | — | `reke-bar-chart-select` |
| **Pie Chart** | `reke-pie-chart` | `data: PieChartDatum[]` (`{ name, value, color? }`), variant: `pie` \| `donut` (default), label, size (px), showLegend, loading, `palette?: string[]`, centerLabel, hideCenter, animationDuration | — | `reke-pie-chart-select` |

### Behavior notes (since 0.5.5)

- **Dialog**: header (`heading` + close) and footer stay fixed; only the body scrolls when the content is taller than the panel (modal max 80vh). Do NOT add your own `max-height`/`overflow` wrapper inside the body. The footer strip is hidden while nothing is slotted into `footer`.
- **Checkbox**: long labels may wrap; the box aligns with the first line.
- **Button**: an `aria-label` on `<reke-button>` (or the `aria-label` prop of `Button` in `reke-ui/react`) becomes the inner `<button>`'s accessible name, so tests should query `getByRole("button", { name: <aria-label> })`. To restyle the inner button (e.g. full width) use `reke-button::part(button)`.

> **React consumers**: import `Table` and `Combobox` from `"reke-ui/react"`, NOT from the core. The React wrappers expose a React-native API for `expandedRowRender`, `columns[].render` and `optionRender` (the core `reke-table` takes `expandedRowElement` instead) — see §8 "React bridge contract for render props" below.

---

## 6. Event Details (TypeScript)

All events are `CustomEvent` with typed `detail`:

```typescript
// reke-change on input/textarea/select
{ value: string }

// reke-change on checkbox/toggle
{ checked: boolean }

// reke-change on combobox
{ value: string }      // single
{ values: string[] }   // with `multiple`

// reke-search on combobox (for remote filtering)
{ query: string }

// reke-change on date-range
{ from: string; to: string }  // mode="range"
{ value: string }             // mode="single"

// reke-file-select
{ file: File }

// reke-row-click
{ row: unknown; index: number }

// reke-sort
{ key: string; direction: 'asc' | 'desc' }

// reke-row-expand
{ row: unknown; index: number; key: RowKey; expanded: boolean }

// reke-bar-chart-select
{ category: string; series: string; value: number; index: number }

// reke-pie-chart-select
{ name: string; value: number; percent: number }
```

`reke-click`, `reke-close`, `reke-action`, `reke-dismiss`, `reke-select` (menu item) and `reke-file-clear` carry no detail.

### React event prop mapping

| Web Component Event | React Prop |
|---------------------|------------|
| `reke-click` | `onRekeClick` |
| `reke-change` | `onRekeChange` |
| `reke-input` | `onRekeInput` |
| `reke-close` | `onRekeClose` |
| `reke-action` | `onRekeAction` |
| `reke-file-select` | `onRekeFileSelect` |
| `reke-file-clear` | `onRekeFileClear` |
| `reke-row-click` | `onRekeRowClick` |
| `reke-sort` | `onRekeSort` |
| `reke-row-expand` | `onRekeRowExpand` |
| `reke-dismiss` | `onRekeDismiss` |
| `reke-select` | `onRekeSelect` |
| `reke-search` | `onRekeSearch` |
| `reke-bar-chart-select` | `onRekeBarChartSelect` |
| `reke-pie-chart-select` | `onRekePieChartSelect` |

> `DateRange` in `reke-ui/react` also types an `onRekePreset` prop, but `reke-date-range` never fires `reke-preset`. Do not rely on it; listen to `onRekeChange`.

---

## 7. Rules

1. **Import tokens CSS** — always `@import "reke-ui/tokens/css"` in your main stylesheet
2. **Never style reke-ui internals** — Tailwind/CSS classes on `<reke-*>` affect the host (layout), NOT the Shadow DOM interior. Use `--reke-*` overrides for internal theming.
3. **Use native `slot` attribute** — `<div slot="header">`, never `v-slot:header` or `#header`
4. **Boolean attributes** — `disabled`, `:disabled="true"`, both work
5. **Prefix events with `reke-`** — all events follow this convention
6. **Composed events** — all reke-ui events bubble through Shadow DOM boundaries (`composed: true`)

---

## Gotchas

- **Vue `v-slot` does NOT work** with web components. Always use `slot="name"`.
- **CSS `:host` styling** — to add layout to a reke component, use classes on the element: `<reke-card class="w-full">`, not a wrapping div.
- **Form submission** — reke-ui inputs are not native form elements. Use event handlers to sync values, or build a form adapter.
- **SSR** — Web components require the DOM. If using SSR (Nuxt, Next), import reke-ui only on the client side.
- **Never re-draw a box the component already draws.** Inputs, selects and textareas render their own bordered field (border, background, radius, padding, focus ring) inside the Shadow DOM. Putting `border` / `background` / `padding` on the host class stacks a SECOND box around it — a visible double border, doubled on focus because the shadow field adds its own `outline`. To place a unit or symbol inside an input use the `prefix` / `suffix` slots of `reke-input`; for size use the `size` prop; for invalid state use the `error` prop. Never a wrapper div.
- **A dead selector looks exactly like a working one.** Light-DOM CSS cannot cross the Shadow boundary, and `:has()` cannot pierce it either — so `.my-field input { … }` and `.my-field:has(input:disabled) { … }` silently match nothing while reading as a fix. The only supported hooks are the documented `::part()` names and `--reke-*` custom properties, which DO cross. When a rule targeting a reke-ui internal appears to do nothing, it is not a specificity problem.
- **Verify the component before wrapping it.** This table has been wrong before (`reke-input`'s `prefix` slot was once documented as non-existent, which led to a hand-rolled wrapper). The source of truth is `node_modules/reke-ui/custom-elements.json` or the component source, not this page.

---

## 8. React bridge contract for render props (MANDATORY for React)

Some reke-ui components (currently `Table` and `Combobox`) accept **render functions** that produce UI per row/cell/option. The underlying Lit component expects `TemplateResult | string | Node`. To keep React apps idiomatic, `reke-ui/react` exposes a wrapper that bridges React→Lit internally.

### Rules for React consumers

1. **Always import from `"reke-ui/react"`** — never import the raw web component class when you need render props.
2. **Return `ReactNode`** from `expandedRowRender(row, key)`, `columns[].render(value, row, index)` and `optionRender(option, index)` — JSX, fragments, strings, or numbers. The wrapper handles mounting React into a Lit-compatible host.
3. **NEVER `import { html } from "lit"`** in app code. If you find yourself doing this, you are bypassing the bridge.
4. **NEVER `createRoot` / `flushSync` manually** for table cells or expanded rows. The wrapper already does this with GC, host caching, and stable keys.
5. **Pass `getRowKey: (row, i) => string | number`** when you have a stable domain id (e.g., `row.id`, `row.sku`). Without it the wrapper falls back to row index, which causes React remounts on sort.
6. **Imperative methods go through `ref`.** `Table` and `Combobox` are `forwardRef` wrappers: `ref` gives you the underlying element (`RekeTable`, `RekeCombobox`), e.g. `tableRef.current?.toggleExpand(key)` or `isRowExpanded(key)` on the table.

### Correct usage

```tsx
import { Table, type ReactTableColumn } from "reke-ui/react";

interface OrderRow {
  id: string;
  total: number;
  details: OrderDetails;
}

const columns: ReactTableColumn<OrderRow>[] = [
  { key: "id", header: "Order" },
  {
    key: "total",
    header: "Total",
    render: (_v, row) => <MoneyCell value={row.total} />, // ReactNode, NOT TemplateResult
  },
];

<Table<OrderRow>
  columns={columns}
  rows={rows}
  expandable // opt-in chevron column with a11y + keyboard activation
  getRowKey={(r) => r.id} // stable key — no remount on sort
  expandedRowRender={(row) => <OrderDetailsPanel data={row.details} />}
  onRekeRowClick={(e) => console.log(e.detail.row)}
/>
```

### Combobox `optionRender`

`Combobox` from `"reke-ui/react"` is a bridge too — return JSX from `optionRender`:

```tsx
import { Combobox } from "reke-ui/react";

<Combobox
  options={coins}
  onRekeChange={(e) => setValue(e.detail.value!)}
  optionRender={(opt) => <CoinRow image={opt.image} label={opt.label} sub={opt.value} />}
/>
```

Display only: `label` still drives filtering, the input value and the multi-select summary. Roots are keyed by `option.value`, so typing in the search box never remounts them.

### Wrong (anti-patterns)

```tsx
// ❌ Importing Lit's html in app code
import { html } from "lit";
expandedRowRender={(row) => html`<div>${row.id}</div>`}

// ❌ Manual createRoot/flushSync bridge in your component
const rootsRef = useRef(new Map());
expandedRowRender={(host, row) => {
  const root = createRoot(host);
  flushSync(() => root.render(<Panel />));
  return () => root.unmount();
}}

// ❌ Keying by row index (causes remounts on sort)
<Table columns={cols} rows={rows} expandedRowRender={...} />
// ✅ Pass getRowKey
<Table columns={cols} rows={rows} getRowKey={(r) => r.id} expandedRowRender={...} />
```

### Why this exists

The web components (`reke-table`, `reke-combobox`) are Lit, framework-agnostic. The React bridges live in `reke-ui/react` (`src/react-bridge/table.ts`, `src/react-bridge/combobox.ts` in the lib) so React consumers never touch Lit. Other framework bridges (Vue, Svelte) follow the same pattern in their own subpaths.

### Backward compat

If you return a `TemplateResult`, a raw DOM `Node`, or a plain `string` instead of `ReactNode`, the wrapper passes it through untouched. This means partial migration is safe: convert renders to React one at a time.
