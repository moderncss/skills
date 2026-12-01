---
name: modern-css
description: Apply these opinionated rules whenever CSS is written, refactored, or reviewed, so agents and people write it consistently. They sit on top of the Modern Web Guidance skill and settle the choices it leaves open across architecture, layout, typography, colors, and motion. Use this skill when the user asks things like "set up the base styles for this project", "style this component", "make this responsive", "add dark mode", "scope these styles", "fluid type scale", or "refactor my styles to modern CSS", when they ask to build a page or component, and for any other CSS task, even when they don't say "CSS".
license: MIT
compatibility: Assumes the modern-web-guidance skill is installed
metadata:
  tags: css, modern-css, baseline, progressive-enhancement, accessibility, responsive-design, container-queries, cascade-layers, scope, oklch, logical-properties
---

# Modern CSS

> Opinionated rules for modern CSS, so agents and people write it consistently.

These rules sit on top of the [Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance) skill and assume it is installed. It explains what each feature does, when it applies, and how to fall back. It leaves choices open: which color space, whether to scope, when to nest, how to size type. These rules settle them. Retrieve its guides for everything else. Where the two disagree, the rule wins.

The [stylelint-config-modern](https://www.npmjs.com/package/stylelint-config-modern) package enforces every rule a linter can. This skill gets agents writing those from the start, and carries the rest.

Browser support policy: the one the user or project states, otherwise Modern Web Guidance's default of [Baseline](https://developer.mozilla.org/en-US/docs/Glossary/Baseline/Compatibility) Widely Available.

## Rules

### Architecture

#### Organizing styles (`@layer`)

- **Rule**: Put every style rule in a `@layer`.
- **Constraint**: Avoid unlayered element defaults and resets.
- **Rationale**: An unlayered rule outranks every layer. With everything layered, layer order alone decides conflicts.
- **References**: [`@layer` on MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/@layer).
- **Example**:

```css
@layer elements, components;

@layer elements {
  a {
    text-decoration-skip-ink: auto;
  }
}
```

#### Encapsulating styles (`@scope`)

- **Rule**: Where the browser support policy covers `@scope` (Baseline since 2026-03-24), use it for every component's styles, with a limit (`@scope (outer) to (inner)`) where the component hosts content it doesn't own: embedded components, slot content, or user content.
- **Constraint**: Avoid component styles outside a scope, and an unlimited scope over content the component doesn't own. Skip `@scope` where the styles are already encapsulated: shadow DOM, CSS Modules, or a framework's scoped styles.
- **Rationale**: Scoped selectors can't bleed into other components, and the limit stops the outer scope's styles reaching projected content. Sometimes called donut scoping.
- **References**: [`@scope` on MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@scope).
- **Example**:

```css
/* where the policy covers @scope */
@scope (.card) to (.content) {
  h2 {
    font-size: var(--large);
  }
}
```

#### Nesting rules and at-rules (`&`)

- **Rule**: Nest rules and at-rules inside their parent rule. Write `&` where the nested selector attaches to the parent (`&:hover`) and omit it for combinators (`b`, not `& b`).
- **Constraint**: Avoid unnested selectors (e.g. `a {} a:hover {}`).
- **Rationale**: Keeps a rule's states and queries beside it in one block, and stylelint-config-modern enforces the implicit `&` form.
- **References**: [`&` nesting selector on MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Nesting_selector).
- **Example**:

```css
a {
  color: var(--blue);

  &:hover {
    text-decoration: underline;
  }

  code {
    font-variant-numeric: tabular-nums;
  }
}
```

#### Ranged queries (`20em < inline-size <= 40em`)

- **Rule**: Use range syntax for size queries (e.g. `@container (20em < inline-size <= 40em)`), with ranges that don't overlap.
- **Constraint**: Avoid `min-width`/`max-width` and overlapping ranges (e.g. `inline-size <= 20em` alongside `inline-size >= 20em`, which both match at `20em`). Container queries take `inline-size` and `block-size`. Media queries have only `width` and `height`.
- **Rationale**: Each size lands in exactly one condition, so no condition has to override another.
- **References**: [Media query range syntax on MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Using_media_queries#syntax_improvements_in_level_4).
- **Example**:

```css
.card {
  @container (inline-size <= 20em) {
    grid-template-columns: 1fr;
  }

  @container (20em < inline-size <= 40em) {
    grid-template-columns: 1fr 1fr;
  }

  @container (inline-size > 40em) {
    grid-template-columns: repeat(3, 1fr);
  }
}
```

### Layout

#### Flow-relative layout (`*-inline-*`, `*-block-*`, `cqi`/`vi`, `start`/`end`)

- **Rule**: Use flow-relative properties (e.g. `padding-block-start`, `inset-inline`, `inline-size`), units (e.g. `cqi`, `cqb`, `vi`, `dvi`, `dvb`), and keywords (e.g. `text-align: start`) for layout.
- **Constraint**: Avoid physical equivalents (e.g. `padding-top`, `width`, `cqw`, `vw`, `dvh`, `text-align: left`), even where the layout would never flip. Keep a physical property only where its value is physical (e.g. `padding-left: env(safe-area-inset-left)`).
- **Rationale**: Keeps the box model on the axes flexbox and grid already use, and stylelint-config-modern enforces it.
- **References**: [Logical properties and values on MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Logical_properties_and_values).
- **Example**:

```css
.card {
  max-inline-size: 60ch;
  padding-block-start: 2cqi;
  text-align: start;
}
```

#### Two-value display (`display: block flex`)

- **Rule**: Use the two-value `display` syntax (e.g. `display: block flex`, `display: inline grid`).
- **Constraint**: Avoid the single-value keywords (e.g. `display: block`, `display: flex`, `display: inline-block`).
- **Rationale**: Separates how the box sits in its parent from how its children lay out, so `inline flex` and `inline flow-root` replace the special-case keywords `inline-flex` and `inline-block`.
- **References**: [Multi-keyword `display` syntax on MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Display/Multi-keyword_syntax).
- **Example**:

```css
nav {
  display: block flex;
}

.card {
  display: block grid;
}
```

#### Fluid spacing (`cqi`)

- **Rule**: Size spacing with container units (e.g. `padding: 2cqi`), clamped where it needs a floor or ceiling.
- **Constraint**: Avoid fixed spacing (e.g. `padding-block: 16px`, `margin-inline: 1rem`). Container units measure the nearest ancestor container, so they size a container's descendants, not the container itself.
- **Rationale**: Spacing scales with the container, so components adapt wherever they're placed, without the seams breakpoints leave.
- **References**: [Container query length units on MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries#container_query_length_units), [Responsive design: seams & edges.](https://ethanmarcotte.com/wrote/responsive-design-seams-edges/).
- **Example**:

```css
.card {
  container: card / inline-size;

  .content {
    gap: 2cqi;
    padding: clamp(1rem, 0.5rem + 2cqi, 2rem);
  }
}
```

#### Auto-growing text areas (`field-sizing: content`)

- **Rule**: Use `field-sizing: content` on every text area.
- **Constraint**: Avoid fixed block sizes (e.g. `block-size: 8rem`) and `field-sizing: content` on inputs, which shrink to their value's width.
- **Rationale**: Typed text stays in view instead of scrolling inside a fixed box.
- **References**: [`field-sizing` on MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/field-sizing).
- **Example**:

```css
textarea {
  field-sizing: content;
  inline-size: 100%;
  max-block-size: 12lh;
  min-block-size: 3lh;
}
```

### Typography

#### Fluid type sizes (`clamp()`)

- **Rule**: Use `clamp()` with container units for font sizes, on a type scale whose ratio grows with the container, e.g. Major Second (1.125) at a 320px container and Major Third (1.25) at 1240px. With sizes in px, the central value's slope is `(max - min) / (1240 - 320)` and its intercept is `min - slope * 320`, written as `intercept / 16` in `rem` plus `slope * 100` in `cqi`.
- **Constraint**: Avoid fixed font sizes (e.g. `px`, `rem`) and central values without a `rem` term (e.g. `clamp(1rem, 5cqi, 2.5rem)`). A size relative to the surrounding text stays in `em` (e.g. `0.9em` on inline code).
- **Rationale**: Sizes text to its container rather than at breakpoints, and the `rem` term keeps zoom working.
- **References**: [`clamp()` on MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/clamp), [Designing with fluid type scales](https://utopia.fyi/blog/designing-with-fluid-type-scales).
- **Example**:

```css
:root {
  --medium: clamp(1.125rem, 1.0272rem + 0.4891cqi, 1.4063rem);
  --large: clamp(1.2656rem, 1.0944rem + 0.856cqi, 1.7578rem);
}
```

#### Widow and orphan words (`text-wrap`)

- **Rule**: Use `text-wrap: pretty` on all text outside headings.
- **Constraint**: Avoid default wrapping outside of inputs and text areas.
- **Rationale**: Removes widows and orphans by default rather than where someone remembered to opt in.
- **References**: [`text-wrap` on MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/text-wrap).
- **Example**:

```css
h1,
h2,
h3 {
  text-wrap: balance;
}

body {
  text-wrap: pretty;
}
```

### Colors

#### Perceptually uniform lightness (`oklch()`)

- **Rule**: Use `oklch()` for all colors.
- **Constraint**: Avoid `hex`, `rgb()`, `hsl()`, named colors and other color formats. `transparent`, `currentcolor` and system colors (e.g. `CanvasText`) stay.
- **Rationale**: Lightness is perceptually uniform, so colors that share a lightness look equally light across hues, which `hsl()` doesn't give. Contrast still varies with hue, so check it.
- **References**: [`oklch()` on MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/oklch).
- **Example**:

```css
:root {
  --success: oklch(40% 0.1 150deg);
  --danger: oklch(40% 0.15 25deg);
}
```

#### Respecting color preferences (`light-dark()`)

- **Rule**: Use `light-dark()` for every color that differs between light and dark schemes.
- **Constraint**: Avoid `prefers-color-scheme` blocks that redeclare colors.
- **Rationale**: Each token carries both values in one place, so no scheme can be missed when a color changes.
- **References**: [`light-dark()` on MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/light-dark).
- **Example**:

```css
:root {
  color-scheme: light dark;

  --surface: light-dark(oklch(98% 0 0deg), oklch(16% 0 0deg));
  --text: light-dark(oklch(35% 0 0deg), oklch(75% 0 0deg));
}
```

#### Relative color functions (`oklch(from /* .. */)` & `color-mix()` )

- **Rule**: Derive related colors with `color-mix()` in `oklab`, or with relative color syntax (e.g. `oklch(from var(--primary) l c calc(h - 10deg))`) where the browser support policy covers it (Baseline since 2024-09-16).
- **Constraint**: Avoid hardcoding colors that relate to other colors.
- **Rationale**: Related colors follow their source when it changes.
- **References**: [relative colors on MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_colors/Relative_colors), [`color-mix()` on MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/color-mix).
- **Example**:

```css
:root {
  --primary: oklch(55% 0.2 350deg);
  --primary-tint: color-mix(in oklab, var(--primary), oklch(100% 0 0deg) 80%);

  /* where the policy covers relative color syntax */
  --primary-hover: oklch(from var(--primary) l c calc(h - 10deg));
}
```

### Motion

#### Respecting motion preferences (`prefers-reduced-motion`)

- **Rule**: Apply animations and transitions that move, scale, rotate or loop inside `prefers-reduced-motion: no-preference`.
- **Constraint**: Avoid `prefers-reduced-motion: reduce`, even to slow an animation: make the gentler version the default and apply the full one inside `no-preference`.
- **Rationale**: Motion becomes opt-in, so no animation needs a reduced-motion override. With `reduce`, every animation needs one, and it's easy to miss one.
- **References**: [`prefers-reduced-motion` on MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion).
- **Example**:

```css
.hero {
  @media (prefers-reduced-motion: no-preference) {
    animation: bounce-in 0.5s ease;
  }
}
```

## Applying these rules

When asked to author, refactor, or review CSS:

1. Retrieve the Modern Web Guidance guides for the task. If the skill isn't installed, say so and apply these rules alone.
2. Identify which rules apply to the task. Where several do, apply them all.
3. Read surrounding files and match what the rules don't decide, such as layer and token names.
4. Write new and changed CSS to the rules, and the guides within them, even where surrounding code breaks a rule. Leave code the task doesn't touch as it is, unless asked to refactor it.
5. If the project runs Stylelint with stylelint-config-modern, run it on the changed files and fix what it reports before finishing.

## Examples

This site follows the rules:

- [`src/styles.css`](https://github.com/moderncss/skills/blob/main/src/styles.css): `@layer`
- [`src/variables.css`](https://github.com/moderncss/skills/blob/main/src/variables.css): `oklch()`, `light-dark()`, `clamp()`
- [`src/elements.css`](https://github.com/moderncss/skills/blob/main/src/elements.css): `&`, `text-wrap`, `prefers-reduced-motion`, `cqi`, two-value `display`, `field-sizing`
- [`src/components/signpost/signpost.css`](https://github.com/moderncss/skills/blob/main/src/components/signpost/signpost.css): `@scope`

Fetch one only when the project has no CSS of its own to match.
