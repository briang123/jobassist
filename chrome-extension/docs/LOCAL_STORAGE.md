# Local and Extension Storage Design for Dev Inspector

## Current (Legacy) Local Storage Behavior

- **Selector Mappings:** Currently, selector-to-data-path mappings (`__selectorMappings`) are stored in the local storage of each individual website. This means mappings are not shared across sites, and users must re-map fields on every new domain.
- **JSON Data:** Uploaded JSON data (`devInspectorJsonData`) may be stored in both the extension's local storage and the site's local storage, leading to possible confusion and duplication. The extension typically reads from its own storage, but legacy code may have written to site storage as well.
- **User Control:** There is no user-facing option to choose where mappings are stored, and users cannot see or manage both global and site-specific mappings at once.
- **Autocomplete:** Autocomplete/search does not distinguish between data sources or JSON profiles.

## Planned/Future Local Storage Behavior

- **Selector Mappings:** Users can choose to store mappings either globally (for all websites) or site-specifically (for the current website only). Mappings are never duplicated for the same selector. Users can see and manage both types at once, with clear labels.
- **JSON Data:** All uploaded JSON files are stored as an array of named objects in extension (global) storage only. No JSON data is stored in site local storage. Users can upload multiple JSON files (e.g., different resume profiles), and the extension will search across all of them.
- **User Control:** Users can choose the storage location for each mapping individually, and can import/export all mappings for either global or site-specific storage. The UI uses layman terms ("For all websites" vs. "For this website only").
- **Autocomplete:** Autocomplete/search results clearly indicate which JSON file/object the data comes from, supporting multiple profiles with the same property name.
- **Migration:** When a mapping is moved from global to site-specific (or vice versa), it is removed from the old location and added to the new one.

## Manual Value Entry for Selector Mappings

- Users can manually enter a value for a selector mapping, without having to select data from the uploaded JSON files stored in global extension storage.
- This manually entered value is saved and mapped to the selector, just like a value selected from JSON data.
- The user can choose whether this mapping (and its value) is stored for all websites (global) or for the current website only (site-specific), using the same UI controls as for other mappings.
- When autofilling, the extension will use the manually entered value for the selector if present, regardless of the JSON data.

---

## Implementation Plan

- [ ] **Refactor JSON Data Storage**

  - [ ] Remove all code that writes `devInspectorJsonData` to site local storage.
  - [ ] Ensure all JSON uploads are appended as named objects in an array in extension (global) storage only.
  - [ ] Update the Reload button to always load from extension storage.

- [ ] **Refactor Selector Mappings Storage**

  - [ ] Update mapping logic to default to saving new mappings in extension (global) storage.
  - [ ] Add UI controls (toggle/dropdown) for each mapping to allow user to choose between "For all websites" and "For this website only."
  - [ ] Implement logic to move a mapping between global and site-specific storage, ensuring no duplication.
  - [ ] Update import/export logic to allow user to choose storage location for all mappings at once.

- [ ] **UI/UX Enhancements**

  - [ ] Display both global and site-specific mappings in the mapping UI, with clear labels for each.
  - [ ] Use layman terms ("For all websites", "For this website only") throughout the UI.
  - [ ] In autocomplete/search, display the JSON file/object name for each data suggestion.
  - [ ] Allow users to view, select, and remove uploaded JSON files by name.

- [ ] **Autocomplete/Search Improvements**

  - [ ] Update autocomplete logic to search across all uploaded JSON objects.
  - [ ] Ensure results show both the property name and the JSON file/object name for clarity.
  - [ ] Support mapping to the same property name from different JSON profiles.

- [ ] **Migration and Cleanup**

  - [ ] On extension update, migrate any existing site-specific `devInspectorJsonData` to extension storage (if needed).
  - [ ] Remove any legacy or duplicate data from site local storage.
  - [ ] Ensure that for each selector, a mapping exists in only one place (global or site-specific).

- [ ] **Support Manual Value Entry for Selector Mappings**

  - [ ] Add UI to allow users to manually enter a value for a selector mapping (not just select from JSON data).
  - [ ] Allow user to choose whether the manual value is stored for all websites (global) or for this website only (site-specific).
  - [ ] Store the manual value in the appropriate storage location, following the same rules as other mappings.
  - [ ] Update autofill logic to use the manual value for the selector if present, regardless of JSON data.

- [ ] **Documentation and Testing**
  - [ ] Update all relevant documentation to reflect the new storage model and UI.
  - [ ] Add onboarding tips or help text in the extension to explain the new behavior.
  - [ ] Thoroughly test all storage, migration, and UI features across multiple sites and user scenarios.

---

## Overview

This document describes how dev-inspector manages data and mappings in browser storage, including the distinction between global (extension) and site-specific (local) storage, user-facing terminology, migration logic, and UI/UX requirements.

---

## 1. Storage Types and User Terminology

- **For all websites** (Global): Data is stored in the extension's own local storage and is available on any website.
- **For this website only** (Site-specific): Data is stored in the website's local storage and is only available when using dev-inspector on that site.
- The UI always uses layman terms (above) instead of technical terms like "local storage" or "extension storage."

---

## 2. Selector Mappings

- **Default:** New selector mappings are saved globally (for all websites).
- **User Choice:** User can choose to make a mapping site-specific (for the current website only) or global (all websites).
- **Migration:** If a mapping is moved from global to site-specific (or vice versa), it is removed from the old location and added to the new one. There is never duplication for the same selector.
- **Visibility:** The UI displays both global and site-specific mappings, with a clear label for each.
- **Individual Control:** User can set the storage location for each mapping individually.

---

## 3. JSON Data Management

- **Multiple JSON Files:** Uploaded JSON files are stored as an array of named objects (using the file name) in extension (global) storage only.
- **Autocomplete/Search:** When mapping or autofilling, autocomplete/search results show which JSON file/object the data comes from, supporting multiple profiles with the same property name.
- **Reload Button:** Always loads JSON data from extension storage.

---

## 4. Import/Export of Data Mappings

- **Toolbar Buttons:** Import and Export allow the user to choose whether to import/export all mappings for "this website only" or "all websites."
- **Bulk Actions:** User can perform import/export for all mappings at once, with clear options for storage location.

---

## 5. UI/UX Requirements

- **Mapping UI:**
  - Toggle or dropdown for each mapping to choose between "For this website only" and "For all websites."
  - Show both local and global mappings, with a label for each (e.g., "Stored for this website" or "Stored for all websites").
- **Autocomplete:**
  - Show the JSON file/object name in the autocomplete dropdown for each data suggestion.
  - Make it easy to distinguish between data from different profiles/files.
- **Layman Terms:**
  - Use user-friendly language throughout the UI.

---

## 6. Storage Behavior Summary Table

| Feature              | For All Websites (Global)        | For This Website Only (Site) | User Control |
| -------------------- | -------------------------------- | ---------------------------- | ------------ |
| Selector Mappings    | Yes (default)                    | Yes (user can choose)        | Per mapping  |
| JSON Data (Uploaded) | Yes (array of objects)           | No                           | —            |
| Import/Export        | Yes                              | Yes                          | Toolbar      |
| Autocomplete         | Yes, with file/object name shown | —                            | —            |

---

_This document should be updated as storage and data management features evolve._
