# FINDING_ELEMENTS.md

## How dev-inspector Finds and Associates Elements

### 1. What is an Input-like Element?

An element is considered input-like (mappable) if it passes the `isMappableInput(el)` check:

- Must not be hidden, disabled, read-only, a file input, button-like, aria-hidden, or a reCAPTCHA element.
- Must be one of:
  - `<input>`
  - `<select>`
  - `<textarea>`
  - Any element with `role="combobox"` or `role="listbox"`

### 2. What is a Label-like Element?

Label-like elements are any of:

- `<label>`, `<span>`, `<div>`, `<p>`, `<h1>`, `<h2>`, `<h3>`, `<h4>`, `<h5>`, `<h6>`

### 3. How Are Label-like Elements Associated with Input-like Elements?

**For click-to-log and auto-scan:**

- A label-like element is only selectable if it is associated with a mappable input-like element. Association is determined by:
  1. `<label for="...">` points to a mappable input.
  2. The label contains a mappable input as a descendant.
  3. The label is a parent label for a mappable input.
  4. The label has an `aria-label` or `aria-labelledby` that matches a mappable input.
  5. The label is in the same container (form, fieldset, div, section, article) as a mappable input.

If no associated input is found, the label-like element is not selectable or loggable.

**For highlighting:**

- Currently, any label-like element whose normalized direct text contains the normalized side panel text is eligible for highlighting, regardless of whether it is associated with a mappable input. (This is a known limitation and may be improved.)

### 4. How Auto-Scan, Click-to-Log, and Highlighting Work

- **Auto-Scan:**

  - Scans all mappable input-like elements.
  - For each, tries to find an associated label (using the above association logic) and logs both the selector and the label text.

- **Click-to-Log:**

  - If you click an input-like element, it is logged directly.
  - If you click a label-like element, it is only logged if it is associated with a mappable input (using the above logic).

- **Highlighting:**
  - When hovering or selecting, highlights any label-like element whose normalized direct text contains the normalized side panel text, even if not associated with an input. (This is a known limitation.)
  - Persistent highlights (after logging) use the same normalization logic as hover/click.

### 5. Known Limitations

- Highlighting may apply to label-like elements (e.g., paragraphs, headers) that are not actually associated with a form field, if their text matches the normalized side panel text.
- Only click-to-log and auto-scan strictly enforce the association between label-like and input-like elements.
- Highlighting logic may be improved in the future to enforce the same association rules as selection/mapping.
