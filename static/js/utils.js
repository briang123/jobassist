// General utility functions for the app

/**
 * Get a profile title from extracted data, or use a fallback.
 * @param {object} extractedData
 * @param {string} fallbackName
 * @returns {string}
 */
export function getProfileTitleFromExtractedData(extractedData, fallbackName) {
  if (extractedData && extractedData.personal && extractedData.personal.title) {
    return extractedData.personal.title;
  }
  return fallbackName;
}

/**
 * Returns whether the given element is checked, or the fallback value if not found.
 * @param {Element|null|undefined} el - The checkbox/input element.
 * @param {boolean} [fallback=true] - The value to return if el is null/undefined.
 * @returns {boolean}
 */
export function isChecked(el, fallback = true) {
  return el?.checked ?? fallback;
}

/**
 * Returns whether the element with the given id is checked, or the fallback value if not found.
 * @param {string} id - The id of the checkbox/input element (without #).
 * @param {boolean} [fallback=true] - The value to return if the element is not found.
 * @returns {boolean}
 */
export function isCheckedById(id, fallback = true) {
  return isChecked(document.getElementById(id), fallback);
}

/**
 * Returns whether the checkbox with the given id in the array is checked, or the fallback value if not found.
 * @param {Array<Element>} checkboxes - Array of checkbox/input elements.
 * @param {string} id - The id to search for in the array.
 * @param {boolean} [fallback=false] - The value to return if not found.
 * @returns {boolean}
 */
export function isCheckedInArray(checkboxes, id, fallback = false) {
  const cb = Array.from(checkboxes).find((el) => el.id === id);
  return cb ? (cb.checked ?? fallback) : fallback;
}

/**
 * Gets the value of an input by id or selector, optionally within a context element.
 * If the selector starts with '#', uses getElementById. Otherwise, uses querySelector.
 * @param {string} selectorOrId - The id (with or without '#') or selector (e.g., '.degree').
 * @param {Element|Document} [context=document] - The context to search within (for selectors).
 * @returns {string} - The value or '' if not found.
 */
export function getFieldValue(selectorOrId, context = document) {
  if (selectorOrId.startsWith('#')) {
    // Remove '#' and use getElementById
    const el = document.getElementById(selectorOrId.slice(1));
    return el?.value || '';
  }
  // If it's a plain id (no '#'), use getElementById
  if (/^[a-zA-Z0-9_-]+$/.test(selectorOrId)) {
    const el = document.getElementById(selectorOrId);
    return el?.value || '';
  }
  // Otherwise, treat as selector
  const el = context.querySelector(selectorOrId);
  return el?.value || '';
}
