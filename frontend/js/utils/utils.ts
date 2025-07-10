// General utility functions for the app

import type { PersonalInfo, ExtractedData } from '../../types/data';
import type { ElementSelector, QueryResult } from '../../types/dom';

/**
 * Get a profile title from extracted data, or use a fallback.
 * @param extractedData - The extracted data object
 * @param fallbackName - The fallback name to use if no title is found
 * @returns The profile title or fallback name
 */
export function getProfileTitleFromExtractedData(
  extractedData: ExtractedData | null,
  fallbackName: string,
): string {
  if (extractedData?.personal?.firstName && extractedData.personal.lastName) {
    return `${extractedData.personal.firstName} ${extractedData.personal.lastName}`;
  }
  if (extractedData?.personal?.firstName) {
    return extractedData.personal.firstName;
  }
  return fallbackName;
}

/**
 * Returns whether the given element is checked, or the fallback value if not found.
 * @param el - The checkbox/input element
 * @param fallback - The value to return if el is null/undefined
 * @returns Whether the element is checked
 */
export function isChecked(
  el: HTMLInputElement | null | undefined,
  fallback: boolean = true,
): boolean {
  return el?.checked ?? fallback;
}

/**
 * Returns whether the element with the given id is checked, or the fallback value if not found.
 * @param id - The id of the checkbox/input element (without #)
 * @param fallback - The value to return if the element is not found
 * @returns Whether the element is checked
 */
export function isCheckedById(id: string, fallback: boolean = true): boolean {
  return isChecked(document.getElementById(id) as HTMLInputElement, fallback);
}

/**
 * Returns whether the checkbox with the given id in the array is checked, or the fallback value if not found.
 * @param checkboxes - Array of checkbox/input elements
 * @param id - The id to search for in the array
 * @param fallback - The value to return if not found
 * @returns Whether the element is checked
 */
export function isCheckedInArray(
  checkboxes: NodeListOf<Element> | HTMLCollectionOf<Element>,
  id: string,
  fallback: boolean = false,
): boolean {
  const cb = Array.from(checkboxes).find((el) => el.id === id) as HTMLInputElement | undefined;
  return cb ? (cb.checked ?? fallback) : fallback;
}

/**
 * Gets the value of an input by id or selector, optionally within a context element.
 * If the selector starts with '#', uses getElementById. Otherwise, uses querySelector.
 * @param selectorOrId - The id (with or without '#') or selector (e.g., '.degree')
 * @param context - The context to search within (for selectors)
 * @returns The value or '' if not found
 */
export function getFieldValue(
  selectorOrId: string,
  context: Document | Element = document,
): string {
  if (selectorOrId.startsWith('#')) {
    // Remove '#' and use getElementById
    const el = document.getElementById(selectorOrId.slice(1)) as
      | HTMLInputElement
      | HTMLTextAreaElement
      | HTMLSelectElement
      | null;
    return el?.value || '';
  }
  // If it's a plain id (no '#'), use getElementById
  if (/^[a-zA-Z0-9_-]+$/.test(selectorOrId)) {
    const el = document.getElementById(selectorOrId) as
      | HTMLInputElement
      | HTMLTextAreaElement
      | HTMLSelectElement
      | null;
    return el?.value || '';
  }
  // Otherwise, treat as selector
  const el = context.querySelector(selectorOrId) as
    | HTMLInputElement
    | HTMLTextAreaElement
    | HTMLSelectElement
    | null;
  return el?.value || '';
}

/**
 * Safely get a value from an object by key, returning an empty string if the value is undefined.
 * @param obj - The object to retrieve the value from
 * @param key - The key to look up in the object
 * @returns The value at the given key, or an empty string if undefined
 */
export function getFieldOrEmpty<T extends Record<string, any>>(
  obj: T | null | undefined,
  key: keyof T,
): string {
  return obj && obj[key] !== undefined ? String(obj[key]) : '';
}

/**
 * Get the current date and time as an ISO string.
 * @returns The current date/time in ISO 8601 format
 */
export function getCurrentIsoTimestamp(): string {
  return new Date().toISOString();
}

/**
 * Populate input fields from an object by setting element values by key.
 * @param obj - The source object
 * @param prefix - Optional prefix for element IDs
 */
export function populateFieldsFromObject(
  obj: Record<string, any> | null | undefined,
  prefix: string = '',
): void {
  if (!obj) return;
  Object.keys(obj).forEach((key) => {
    const element = document.getElementById(`${prefix}${key}`) as
      | HTMLInputElement
      | HTMLTextAreaElement
      | HTMLSelectElement
      | null;
    if (element) {
      element.value = obj[key] || '';
    }
  });
}

/**
 * Safely call a method on a manager if it exists and is a function.
 * @param manager - The manager object
 * @param prop - The method name
 * @param args - Arguments to pass to the method
 * @returns The result of the method call, or undefined if not found
 */
export function callManagerMethod(manager: any, prop: string, args: any[]): any {
  if (manager && typeof manager[prop] === 'function') {
    return manager[prop].apply(manager, args);
  }
  // Optionally, return undefined or throw an error if not found
  return undefined;
}
