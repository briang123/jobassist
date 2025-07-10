# Dev Inspector Design System

## Overview

This project uses a modern, scalable CSS variable system for all UI styling. The system is based on two levels:

1. **Palette Variables**: The raw color values (e.g., `--color-blue`, `--color-grey-900`).
2. **Semantic/Role Variables**: Variables that describe the *purpose* of a color, size, or spacing in the UI (e.g., `--color-bg`, `--color-primary`, `--padding`, `--radius`).

All UI and component styles must use only the semantic/role variables. Palette variables are only referenced by semantic variables.

---

## Palette Variables (Base Colors)

```
:root {
  --color-blue: #1976d2;
  --color-blue-light: #2196f3;
  --color-green: #4caf50;
  --color-red: #f44336;
  --color-yellow: #ffeb3b;
  --color-orange: #ff9800;
  --color-grey-900: #1e1e1e;
  --color-grey-800: #232b3a;
  --color-grey-700: #333;
  --color-grey-600: #555;
  --color-grey-100: #f5f5f5;
  --color-white: #fff;
  --color-black: #000;
}
```

## Semantic/Role Variables (Theme/Component Usage)

```
:root {
  --color-bg: var(--color-grey-900);
  --color-fg: var(--color-white);
  --color-header-bg: var(--color-grey-700);
  --color-header-fg: var(--color-white);
  --color-primary: var(--color-blue-light);
  --color-success: var(--color-green);
  --color-danger: var(--color-red);
  --color-warning: var(--color-orange);
  --color-info: var(--color-blue-light);
  --color-border: var(--color-grey-600);
  --color-highlight: var(--color-blue);
  --color-active: var(--color-yellow);
  --color-callout-bg: var(--color-grey-800);
  --color-callout-fg: var(--color-blue-light);
  --color-tooltip-bg: var(--color-grey-700);
  --color-tooltip-fg: var(--color-white);
  --color-entry-bg: var(--color-grey-800);
  --color-duplicate-bg: var(--color-red);
  --color-preview-bg: var(--color-grey-900);
  --color-preview-fg: var(--color-blue-light);
  --color-btn-header: var(--color-grey-600);
  --color-btn-header-fg: var(--color-white);
  --color-btn-copy: var(--color-blue-light);
  --color-btn-remove: var(--color-red);
  --color-btn-success: var(--color-green);
  --color-textarea-bg: var(--color-grey-700);
  --color-textarea-fg: var(--color-white);
  --color-notification-fg: var(--color-white);
  --color-notification-error: var(--color-red);
  --color-notification-success: var(--color-green);
  --color-notification-warning: var(--color-orange);
  --color-notification-info: var(--color-blue-light);
  --color-notification-shadow: 0 2px 8px rgba(0,0,0,0.3);
}
```

## Sizing, Spacing, and Box Shadows

```
:root {
  --radius: 3px;
  --radius-lg: 4px;
  --gap: 6px;
  --gap-lg: 8px;
  --padding: 6px 12px;
  --padding-sm: 2px 4px;
  --padding-md: 2px 6px;
  --padding-lg: 8px 40px 8px 8px;
  --padding-notification: 12px 16px;
  --margin-bottom: 4px;
  --margin-bottom-lg: 14px;
  --margin-top: 4px;
  --margin-top-lg: 12px;
  --font-size-xs: 12px;
  --font-size-sm: 13px;
  --font-size-md: 18px;
  --font-size-lg: 20px;
  --font-size-xl: 64px;
  --width-btn: 32px;
  --height-btn: 32px;
  --width-input: 120px;
  --height-input: 32px;
  --width-full: 100%;
  --min-height-log: 32px;
  --max-height-log: 80px;
  --max-width-preview: 120px;
  --min-height-preview: 100px;
  --min-height-log-container: 120px;
  --shadow-panel: -3px 0 7px rgba(0,0,0,0.5);
  --shadow-light: 0 2px 8px rgba(0,0,0,0.15);
  --shadow-notification: 0 2px 8px rgba(0,0,0,0.3);
}
```

---

## How to Use Variables in CSS and JS

- **Injected CSS:** Use only semantic/role variables for all color, spacing, sizing, and shadow properties.
- **Inline Styles in JS:** Use the same variables via `element.style.property = 'var(--variable-name)'`.
- **Never use palette variables directly in UI code.**

---

## Example: Updating Hardcoded Values

**Before:**
```css
.log-entry {
  background: var(--color-entry-bg); padding:6px;
  margin-bottom:4px; border-radius:3px;
  display:flex; flex-wrap:nowrap; align-items:flex-start; gap:6px;
  cursor: grab;
}
```
**After:**
```css
.log-entry {
  background: var(--color-entry-bg);
  padding: var(--size-sm);
  margin-bottom: var(--size-sm);
  border-radius: var(--radius);
  display: flex;
  flex-wrap: nowrap;
  align-items: flex-start;
  gap: var(--gap);
  cursor: grab;
}
```

---

## Mapping Table: Hardcoded Values → Variables

| Hardcoded Value      | Variable                |
|---------------------|-------------------------|
| 6px                 | --size-sm               |
| 8px                 | --size-md               |
| 12px                | --size-lg               |
| 16px                | --size-xl               |
| 20px                | --size-2xl              |
| 32px                | --size-3xl, --width-btn, --height-btn |
| 64px                | --size-5xl, --font-size-xl |
| 120px               | --width-input, --max-width-preview |
| 100px               | --min-height-preview    |
| 80px                | --max-height-log        |
| 3px                 | --radius                |
| 4px                 | --radius-lg             |
| 13px                | --font-size-sm          |
| 18px                | --font-size-md          |
| 20px                | --font-size-lg          |
| 0 2px 8px rgba(0,0,0,0.3) | --shadow-notification |
| -3px 0 7px rgba(0,0,0,0.5) | --shadow-panel      |

---

## Best Practices

- **Always use semantic/role variables in UI code.**
- **Add new variables to the scale if a new value is needed more than once.**
- **Update this document when adding or changing variables.**
- **Keep the palette minimal and only reference it in semantic variables.**
- **For new themes, override only the palette and semantic variables in the theme block.**

---

## For Contributors

- When adding new UI, check this document for existing variables before introducing new values.
- If you must add a new value, add it to the scale and document it here.
- Consistency is key for maintainability and theming. 