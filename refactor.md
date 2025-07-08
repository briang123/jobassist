# Refactoring Plan for `static/js/app.js`

## Overview

The `static/js/app.js` file has grown very large and now contains logic for many different areas of the application. To improve maintainability, readability, and scalability, we propose splitting this file into focused modules, each responsible for a specific area of the app.

---

## 1. Identify Major Functional Areas

- **Profile Management** (create, duplicate, delete, switch, load, save, display, stats)
- **Experience Management** (add, remove, move, render)
- **Education Management** (add, remove, render)
- **Skills Management** (add, remove, move, render)
- **Custom Fields Management**
- **Cover Letters & Templates**
- **Resume File Management** (upload, attach, render, download, delete)
- **Import/Export Functionality**
- **UI Utilities** (toasts, navigation, tab switching, copy to clipboard, etc.)

---

## 2. Proposed File Structure

```
static/js/
  app.js                # Main entry point, initializes the app and wires modules together
  profile.js            # Profile management logic
  experience.js         # Experience section logic
  education.js          # Education section logic
  skills.js             # Skills section logic
  customFields.js       # Custom fields logic
  coverLetters.js       # Cover letter and template logic
  resumeFiles.js        # Resume file upload/management logic
  importExport.js       # Import/export logic
  ui.js                 # UI utilities (toasts, navigation, tab switching, etc.)
  utils.js              # General helpers (e.g., getProfileTitleFromExtractedData)
```

---

## 2a. Recommended Next Refactor Step

**Next module to extract:**

- **experience.js** (Experience Management)
  - **Status:** ✅ **Completed** — The experience management logic has been refactored into `experience.js` and integrated into the app.

**What should be next?**

- **skills.js** (Skills Management)
  - **Next to refactor.**
  - **Reasoning:**
    - The skills management logic is a distinct, self-contained area, similar to experience.
    - It includes methods like `addSkillCategory`, `removeSkillCategory`, `moveSkillCategoryUp/Down`, `updateSkillMoveButtons`, and `renderSkillsEntries`.
    - Extracting this next will further clarify the main app logic and reduce complexity.

**Updated Priority for next modules to extract:**

| Priority | Module       | Reason for Priority                |
| -------- | ------------ | ---------------------------------- |
| 1        | skills.js    | Similar structure, easy to extract |
| 2        | education.js | Modular, follows same pattern      |
| 3        | profile.js   | More intertwined, do after others  |

---

## 3. Refactoring Steps

### a. Convert to ES6 Modules

- Use `export`/`import` to share functions and classes between files.
- Each module should export only what's needed by others.

### b. Move Related Methods

- Move all methods related to a specific area (e.g., all experience methods) into their own file.
- For example, `addExperienceEntry`, `removeExperienceEntry`, `moveExperienceUp`, etc., go into `experience.js`.

### c. Create a Main App Class

- Keep the `JobAutoFiller` class in `app.js`, but make it mostly responsible for initialization and wiring up modules.
- The class can import and delegate to the other modules.

### d. UI Utilities

- Move generic UI helpers (toasts, copy to clipboard, navigation) into `ui.js`.

### e. Global Functions

- Move global helpers (like `getProfileTitleFromExtractedData`) into `utils.js`.

---

## 4. Example: Refactoring Experience Management

**Before (in app.js):**

```js
addExperienceEntry() { ... }
removeExperienceEntry(button) { ... }
moveExperienceUp(button) { ... }
moveExperienceDown(button) { ... }
updateMoveButtons() { ... }
renderExperienceEntries() { ... }
```

**After (in experience.js):**

```js
export function addExperienceEntry(appInstance) { ... }
export function removeExperienceEntry(appInstance, button) { ... }
// etc.
```

And in `app.js`:

```js
import * as experience from './experience.js';
// Then use: experience.addExperienceEntry(this);
```

---

## 5. Incremental Refactor Approach

1. **Start with UI utilities** (toasts, navigation, copy, etc.) – easiest to extract.
2. **Move each major section** (experience, education, skills, etc.) into its own file.
3. **Update the main class** to import and delegate to these modules.
4. **Test after each step** to ensure nothing breaks.

---

## 6. Benefits

- **Smaller, focused files** are easier to maintain and test.
- **Separation of concerns**: Each file/module handles a single area.
- **Easier collaboration**: Multiple developers can work on different modules.
- **Improved readability**: New contributors can find relevant code faster.

---

## 7. Next Steps

- Decide which section to refactor first (e.g., experience, UI utilities).
- Begin extracting methods and logic into their respective modules.
- Update imports/exports and test after each change.
- Continue until all major areas are modularized.
