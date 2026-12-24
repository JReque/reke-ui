---
name: reke-design-system
description: "Trigger: writing styles, design tokens, app-* classes, theme override, Tailwind v4. 3-layer token system for reke-ui consumers."
license: Apache-2.0
metadata:
  author: jrequedev
  version: "1.2"
---

# reke-design-system

Design system for microfrontends using reke-ui + Tailwind CSS v4. Covers the 3-layer token architecture and reke-ui component integration.

## When to use

- Writing or reviewing styles in any component
- Adding reke-ui web components to templates
- Proposing new design tokens
- Reviewing code for hardcoded hex values or inline styles

## Mandatory First Step

**Before writing ANY styles, ALWAYS read your project's main stylesheet** (the file holding the `@theme` blocks, usually `src/styles.css`) to verify available tokens. NEVER invent token names — if it's not defined there, it doesn't exist.

---

## 1. Token Architecture — 3 Layers

```
Layer 1: @import "reke-ui/tokens/css"                 ← reke-ui defines (--reke-*), DO NOT USE IN TEMPLATES
Layer 2: .my-micro { --reke-color-primary: #39FF14 }   ← scoped overrides (NEVER :root in microfrontends)
Layer 3: @theme inline { --color-app-*: var(--reke-*) } ← Tailwind classes (USE ONLY THESE)
```

### Why 3 layers?

1. **Layer 1** — reke-ui tokens (`--reke-*`) are the primitives. They define the base design language and respond to theme changes (dark/light). Never reference directly in templates.
2. **Layer 2** — Project overrides **scoped to your micro's container class** (e.g., `.my-micro`). Override `--reke-color-primary` to change the accent color. This propagates to all `<reke-*>` web components AND to Layer 3 tokens within that scope. **NEVER use `:root`** — it contaminates sibling micros in the host.
3. **Layer 3** — Semantic tokens in `@theme` with `app-*` prefix. These generate Tailwind utility classes (`text-app-accent`, `bg-app-surface`). **Only use these in templates.**

### What to use for what

| Need | Use | Example |
|------|-----|---------|
| Colors, shadows, fonts | `app-*` tokens (Layer 3) | `text-app-accent`, `bg-app-surface`, `shadow-glow-sm` |
| Layout, spacing, sizing | Tailwind defaults | `p-4`, `gap-2`, `rounded-lg`, `grid-cols-3` |
| reke-ui component theming | Layer 2 override (scoped) | `.my-micro { --reke-radius: 8px }` |

---

## 2. Token Catalog

Reference Layer 3 catalog. reke-ui ships only Layer 1 (`--reke-*`); these `app-*` tokens live in YOUR stylesheet. Copy the ones you need and keep the names, so code stays portable across micros.

### Base colors (`@theme inline` — reference `--reke-*`)

| Tailwind class | Token | References |
|----------------|-------|------------|
| `text-app-accent` | `--color-app-accent` | `var(--reke-color-primary)` |
| `bg-app-bg` | `--color-app-bg` | `var(--reke-color-bg)` |
| `bg-app-surface` | `--color-app-surface` | `var(--reke-color-surface)` |
| `bg-app-surface-elevated` | `--color-app-surface-elevated` | `var(--reke-color-surface-elevated)` |
| `border-app-border` | `--color-app-border` | `var(--reke-color-border)` |
| `border-app-border-subtle` | `--color-app-border-subtle` | `var(--reke-color-border-subtle)` |
| `text-app-text` | `--color-app-text` | `var(--reke-color-text)` |
| `text-app-text-muted` | `--color-app-text-muted` | `var(--reke-color-text-muted)` |
| `text-app-text-secondary` | `--color-app-text-secondary` | `var(--reke-color-text-ghost)` |
| `text-app-on-primary` | `--color-app-on-primary` | `var(--reke-color-on-primary)` |
| `text-app-danger` | `--color-app-danger` | `var(--reke-color-danger)` |
| `text-app-warning` | `--color-app-warning` | `var(--reke-color-warning)` |
| `text-app-success` | `--color-app-success` | `var(--reke-color-primary)` |

### Alpha variants (`@theme inline` — derived via color-mix)

| Tailwind class | Token | Derivation |
|----------------|-------|------------|
| `text-app-accent-dim` | `--color-app-accent-dim` | `color-mix(in srgb, var(--reke-color-primary) 38%, transparent)` |
| `bg-app-accent-glow` | `--color-app-accent-glow` | `color-mix(in srgb, var(--reke-color-primary) 15%, transparent)` |
| `bg-app-accent-tint` | `--color-app-accent-tint` | `color-mix(in srgb, var(--reke-color-primary) 9%, transparent)` |
| `bg-app-accent-subtle` | `--color-app-accent-subtle` | `color-mix(in srgb, var(--reke-color-primary) 5%, transparent)` |
| `text-app-accent-text` | `--color-app-accent-text` | `color-mix(in srgb, var(--reke-color-primary) 50%, transparent)` |
| `placeholder:text-app-accent-placeholder` | `--color-app-accent-placeholder` | `color-mix(in srgb, var(--reke-color-primary) 25%, transparent)` |
| `border-app-accent-border` | `--color-app-accent-border` | `color-mix(in srgb, var(--reke-color-primary) 19%, transparent)` |
| `border-app-accent-border-strong` | `--color-app-accent-border-strong` | `color-mix(in srgb, var(--reke-color-primary) 31%, transparent)` |
| `border-app-border-disabled` | `--color-app-border-disabled` | `color-mix(in srgb, var(--reke-color-primary) 8%, transparent)` |
| `text-app-text-separator` | `--color-app-text-separator` | `#333333` (static) |
| `border-app-danger-border` | `--color-app-danger-border` | `color-mix(in srgb, var(--reke-color-danger) 19%, transparent)` |
| `border-app-warning-border` | `--color-app-warning-border` | `color-mix(in srgb, var(--reke-color-warning) 19%, transparent)` |
| `bg-app-accent-search-bg` | `--color-app-accent-search-bg` | `color-mix(in srgb, var(--reke-color-primary) 2%, transparent)` |

### Shadows

| Tailwind class | Token | Value |
|----------------|-------|-------|
| `shadow-glow-accent` | `--shadow-glow-accent` | Defined in scoped selector via `color-mix()` |
| `shadow-glow-sm` | `--shadow-glow-sm` | Defined in scoped selector via `color-mix()` |
| `shadow-glow-md` | `--shadow-glow-md` | Defined in scoped selector via `color-mix()` |

reke-ui also ships shadow primitives you can map in `@theme inline`: `--reke-shadow-sm`, `--reke-shadow-md` (theme-dependent), `--reke-shadow-lift`, `--reke-shadow-lift-sm`, `--reke-shadow-glow-primary`, `--reke-shadow-glow-secondary`, `--reke-shadow-glow-danger`.

### Typography

| Tailwind class | Token |
|----------------|-------|
| `font-mono` | `--font-mono` → `var(--reke-font-mono)` |

### Adding new tokens

1. Check if your stylesheet already has what you need
2. If the value comes from reke-ui → add to `@theme inline` with `var(--reke-*)`
3. If it's a color derived from an existing token → add to `@theme inline` with `color-mix(in srgb, var(--reke-*) XX%, transparent)`
4. If it's a truly independent value (e.g., separator color) → add to `@theme` with direct value
5. Follow naming: `--color-app-{purpose}` or `--shadow-{name}`

---

## 3. reke-ui Components

### Import

```typescript
// Vue
import "reke-ui";

// React
import { Button, Card, Badge } from "reke-ui/react";
```

### Vue config (required)

```javascript
vue({
  template: {
    compilerOptions: {
      isCustomElement: (tag) => tag.startsWith("reke-"),
    },
  },
})
```

### Slots — use native HTML `slot`, NOT Vue `v-slot`

```html
<reke-card variant="elevated">
  <div slot="header">Title</div>
  <p>Body content (default slot)</p>
  <div slot="footer">Footer</div>
</reke-card>
```

### Events

```html
<reke-button @reke-click="handleClick">Click</reke-button>
<reke-input @reke-change="handleChange" />
```

### Component API reference

See `reke-ui-consumer` skill (§5 "Component Reference") for the authoritative component table. For deep details, see `README-DOC.md` in the reke-ui repo (auto-synced by the `update-docs` skill).

### Customizing reke-ui via Layer 2

Override CSS custom properties scoped to your micro's container class:

```css
/* Scope to your micro's container class */
.my-micro {
  --reke-color-primary: #39FF14;   /* accent color */
  --reke-radius: 8px;               /* border radius */
  --reke-font-mono: 'Fira Code', monospace;  /* font */
}
```

Apply Tailwind classes on the host element for layout:

```html
<reke-card variant="outlined" class="w-full max-w-sm">
  <p>Content</p>
</reke-card>
```

### Theming

```html
<html data-reke-theme="dark">   <!-- default -->
<html data-reke-theme="light">
<html data-reke-theme="auto">   <!-- OS preference -->
```

### reke-ui base tokens (Layer 1 — reference only, dark defaults)

```
--reke-color-primary: #22C55E    --reke-color-secondary: #3B82F6
--reke-color-danger:  #EF4444    --reke-color-warning:   #F59E0B
--reke-color-text:    #E5E5E5    --reke-color-text-muted: #525252
--reke-color-text-ghost: #737373 --reke-color-bg: #0A0A0B
--reke-color-surface: #1A1A1A   --reke-color-border: #252525
--reke-font-mono: 'JetBrains Mono', ui-monospace, monospace
--reke-radius: 4px              --reke-space-xs: 8px ... --reke-space-5xl: 80px
```

---

## 4. Rules & Anti-patterns

### Rules

1. **Only use `app-*` Tailwind classes** in templates for colors/shadows/fonts
2. **Never hardcode hex values** in templates or TypeScript
3. **Never use `:style` with colors** — use `:class` with token classes
4. **Never reference `--reke-*` in templates** — only in your stylesheet's `@theme` blocks
5. **Always read your stylesheet first** before proposing new tokens
6. **Use Tailwind defaults** for layout/spacing (`p-4`, `gap-2`, `rounded-lg`)
7. **Never hardcode hex for derived colors** — use `color-mix(in srgb, var(--reke-*) XX%, transparent)` in `@theme inline`
8. **Scope Layer 2 overrides** — use a micro container class (`.my-micro`, `.my-app`), NEVER `:root`, to avoid contaminating sibling micros

### Anti-patterns

```html
<!-- ❌ Hardcoded hex -->
<span class="text-[#39FF14]">Online</span>
<!-- ✅ Token class -->
<span class="text-app-accent">Online</span>

<!-- ❌ Inline style with color -->
<div :style="{ backgroundColor: '#39FF140C' }">
<!-- ✅ Token class -->
<div class="bg-app-accent-subtle">

<!-- ❌ Referencing --reke-* directly -->
<span style="color: var(--reke-color-primary)">
<!-- ✅ Use Layer 3 -->
<span class="text-app-accent">

<!-- ❌ Creating unnecessary token for layout -->
@theme { --spacing-app-md: 16px; }
<!-- ✅ Use Tailwind default -->
class="p-4"

<!-- ❌ Hardcoded alpha hex in @theme -->
@theme { --color-app-accent-dim: #39ff1460; }
<!-- ✅ Derived via color-mix in @theme inline -->
@theme inline { --color-app-accent-dim: color-mix(in srgb, var(--reke-color-primary) 38%, transparent); }

<!-- ❌ :root override in microfrontend -->
:root { --reke-color-primary: #39ff14; }
<!-- ✅ Scoped to micro container -->
.my-micro { --reke-color-primary: #39ff14; }
```

### Status-dependent styling

Map domain states to token classes in ONE helper instead of branching on hex values in templates:

```typescript
const STATUS_CLASSES = {
  ok: { card: "bg-app-accent-subtle border border-app-accent-border", dot: "bg-app-accent" },
  error: { card: "border border-app-danger-border", dot: "bg-app-danger" },
} as const;
```

---

## 5. Portability

To adopt this system in a new microfrontend:

```css
/* 1. Import reke-ui tokens (Layer 1 — same for all) */
@import "reke-ui/tokens/css";
@import "tailwindcss";

/* 2. Override brand color (Layer 2 — scoped to micro) */
.my-micro {
  --reke-color-primary: #YOUR_COLOR;
}

/* 3. Copy the @theme blocks from this file (Layer 3 — same structure) */
@theme inline { ... }
```

Each micro scopes Layer 2 to its container class. Layer 3 structure is standardized.

---

## 6. Working INSIDE reke-ui

If you are authoring or modifying components in the reke-ui library itself (not consuming), see the `lit-expert` skill in the reke-ui repo (maintainer-only, not installed by `install-skills`) → "Token-First Rule (working INSIDE reke-ui)". The rules and Layer 3 (`app-*`) do NOT apply to component-internal `.styles.ts` files.

---

## Gotchas

- **Vue slots**: always `slot="name"`, never `v-slot:name` or `#name`
- **Boolean attributes**: `:disabled="true"` or just `disabled` — both work
- **Shadow DOM**: Tailwind classes on host element affect layout but NOT internal styling of reke-ui components. Use Layer 2 CSS custom properties for internal styling.
- **`@theme inline` vs `@theme`**: Use `inline` when the value references `var()` OR `color-mix()` — these resolve at runtime. Use `@theme` (non-inline) ONLY for truly static values that don't derive from any token (rare).
- **Tailwind overrides**: You can override Tailwind defaults in `@theme` (e.g., `--radius-lg: 12px`) for project-wide changes.
