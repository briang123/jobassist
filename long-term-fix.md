# Long-Term Fix: Robust Import and UI Sync for Government & Unemployment Data

## Problem Summary

- Previously, importing government and unemployment data from JSON would write the correct data to local storage, but subsequent app events (like form saves) could overwrite this data with empty/default values.
- The UI sometimes loaded from stale in-memory state (`this.app.data`) instead of the true source of truth (unified storage), causing forms to display empty or incorrect data after import.

## Correct Data Flow for Import

1. **Import Handler:**
   - On import, write government and unemployment data from the JSON directly to unified storage using `setGovernmentData` and `setUnemploymentData`.
   - Do not merge with or overwrite by in-memory defaults.
2. **In-Memory State Sync:**
   - After import, update `this.app.data.government` and `this.app.data.unemployment` from unified storage to keep in-memory state in sync.
3. **Manager State Sync:**
   - If managers (e.g., `GovernmentQuestionsManager`, `UnemploymentQuestionsManager`) maintain their own internal state, call their `loadFromLocalStorage()` methods after import to sync them with unified storage.

## UI Data Loading

- **Always load government and unemployment data for forms/pages from unified storage, not from in-memory or manager state.**
- On tab switch or page load, call:
  ```js
  const govData = this.app.managers.unifiedStorage.getGovernmentData();
  this.app.managers.government.populateFields(govData);
  const unempData = this.app.managers.unifiedStorage.getUnemploymentData();
  this.app.managers.unemployment.populateFields(unempData);
  ```
- Avoid using `this.app.data.government` or `this.app.data.unemployment` as the primary source unless you have just synced them from unified storage.

## Architectural Recommendations

- **Single Source of Truth:**
  - Treat unified storage as the canonical source for all persistent data, including government and unemployment sections.
- **State Sync Discipline:**
  - After any import, restore, or major data event, always sync in-memory and manager state from unified storage before allowing any UI or save events.
- **Prevent Unintentional Overwrites:**
  - Ensure that save operations (e.g., `saveToLocalStorage`) do not overwrite unified storage with empty/default data unless the user has actually cleared the form.
- **Testing:**
  - Add tests to verify that after import, local storage and the UI both reflect the imported data, and that no subsequent app event can overwrite this data unless explicitly intended by the user.

## Summary

- The long-term fix is to always treat unified storage as the source of truth, keep all app and manager state in sync with it after import, and ensure the UI loads from unified storage. This prevents data loss and guarantees the correct data is shown to the user after import and on all subsequent app events.

## Short-Term Fix (Context)

- To immediately resolve the issue of imported government and unemployment data being overwritten after import, a guard was added in `DataCollectionManager.saveToLocalStorage()`.
- This guard checks if government and unemployment data already exist in unified storage before overwriting them:
  ```js
  const currentGov = this.app.managers.unifiedStorage.getGovernmentData();
  if (!currentGov || Object.keys(currentGov).length === 0) {
    this.app.managers.unifiedStorage.setGovernmentData(this.app.data.government);
  }
  const currentUnemp = this.app.managers.unifiedStorage.getUnemploymentData();
  if (!currentUnemp || Object.keys(currentUnemp).length === 0) {
    this.app.managers.unifiedStorage.setUnemploymentData(this.app.data.unemployment);
  }
  ```
- This ensures that, after import, the correct data is preserved in local storage and not immediately overwritten by empty/default values from in-memory state.
- This is a stopgap measure to allow merging and deployment, and should be replaced by the long-term fix described above for robust, future-proof handling.
