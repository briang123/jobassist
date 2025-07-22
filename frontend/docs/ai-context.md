---
**Original User Request:**

I would like to add the ability for a user to let the AI know what they have context to within the app and what's stored in localstorage. The user should be able to select multiple items for AI to have context to.

I would like a new section for this and for it be formatted as a 2 column grid formatted like the models section (height of the cards could fit to the content), The selection styling to be the same (i don't want to visually see a checkbox). All should be deselected by default. As user selects context items, they'll be added to session storage in a new key (can be the name of the object stored here). By selecting these local storage items, it gives AI the ability to look at this information stored in jobAppData local storage and provide meaningful replies to the information that is shared with it.

I would like you to set this up and enable AI to acquire more context based on user selection. 
---

# AI Context Sharing Feature

## Overview

This feature allows users to selectively share specific context from their app data (stored in `jobAppData` in localStorage) with the AI assistant. By choosing which information to share, users enable the AI to provide more relevant and meaningful responses based on the selected context.

---

## User Experience

- **Settings Panel Section:**
  - The context sharing UI is a **tree view** of `jobAppData`.
  - Users can expand/collapse any object or array to drill down into nested data.
  - **Multi-select:** Any combination of nodes (at any depth) can be selected.
  - **Parent selection:** Selecting a parent node (e.g., a top-level object) selects all its children; deselecting a parent deselects all children.
  - **Child selection:** Selecting a child node auto-creates the path in the resulting context object.
  - **No visible checkboxes:** Selection is indicated by highlight, not checkboxes.
  - **Live Preview:** A formatted JSON preview of the resulting context object is shown below the tree, updating as selections change.

---

## Data Flow

1. **Context Discovery:**

   - The app reads the `jobAppData` object from localStorage and displays it as a tree.

2. **User Selection:**

   - Users select/deselect any node in the tree. The UI updates the selection state and syncs the selected paths to sessionStorage.
   - The resulting context object (`jobAppDataAIContext`) is built from the selected paths, preserving the structure.

3. **Message Sending:**
   - When the user sends a message, the app checks for selected paths in sessionStorage.
   - If any are selected, the corresponding data from `jobAppData` is included in the request payload as a `shared_context` field.
   - The backend and AI can then use this context to provide more meaningful replies.
   - **Note:** If API key encryption is enabled, the context is sent alongside the encrypted API key. See [ENCRYPTION_TEST_README.md](../ENCRYPTION_TEST_README.md).

---

## Implementation Details

- **UI:**

  - The context sharing section is implemented as a tree view, allowing expand/collapse and multi-select at any depth (including arrays of objects).
  - Selection is managed via highlight, not checkboxes.
  - A live preview of the resulting context object is shown below the tree.

- **State Management:**

  - Selected context paths are stored in sessionStorage (e.g., `["experience[2].company", "personalInfo.address"]`).
  - The app reads and updates this key as the user interacts with the tree.

- **Context Sharing:**
  - On message send, the app reads the selected paths and builds the resulting context object from `jobAppData`.
  - The selected context is sent to the backend as part of the chat request payload as `shared_context`.

---

## Example

Suppose `jobAppData` contains:

```json
{
  "personalInfo": { "name": "Alice", "address": "123 Main St" },
  "experience": [{ "company": "A" }, { "company": "B" }],
  "skills": ["JavaScript", "Python"]
}
```

If the user selects:

- `personalInfo.address`
- `experience[1].company`
- `skills`

The app will store:

```json
["personalInfo.address", "experience[1].company", "skills"]
```

And the resulting context object will be:

```json
{
  "personalInfo": { "address": "123 Main St" },
  "experience": [null, { "company": "B" }],
  "skills": ["JavaScript", "Python"]
}
```

---

## Benefits

- **User Control:** Users decide what information the AI can access, enhancing privacy and relevance.
- **Better Responses:** The AI can provide more tailored and meaningful replies using the shared context.
- **Flexible:** Users can update their selections at any time.
- **Granular:** Users can select as much or as little as they want, at any depth.
- **Live Feedback:** Users see a live preview of what will be shared.

---

## Self-Containment and Minimal Impact

This feature is designed to be self-contained and have minimal impact on other areas of the app. The following strategies are used to ensure this:

- **Encapsulation:** All logic, UI, and state management for the context sharing feature are grouped together in a dedicated section within `ai-chat.js`, following the file's organization conventions.
- **No Side Effects:** The feature does not alter or interfere with existing chat, model selection, or storage logic. It only reads from `jobAppData` in localStorage and writes the selected paths to a new sessionStorage key.
- **UI Isolation:** The new section is added to the settings panel only, with its own event listeners and styles, and does not affect other UI components.
- **Payload Extension Only:** When sending a chat message, the feature only adds a `shared_context` field to the request payload if context items are selected. No changes are made to the core message sending logic or backend API structure.
- **No Global State Pollution:** No global variables or functions are introduced outside the context sharing feature’s scope.
- **Easy Removal:** The feature can be removed cleanly by deleting its section from `ai-chat.js` and the related UI markup, with no impact on the rest of the app.

This approach ensures the feature is modular, easy to maintain, and does not introduce regressions or side effects elsewhere in the application.

---

## Troubleshooting

### Common Issues

- **Context not shared with AI:**

  - Ensure you have selected context items in the settings panel
  - Ensure sessionStorage is enabled and not cleared between messages
  - Check that the context preview matches your intended selection
  - If using encryption, ensure the API key is valid (see [../ENCRYPTION_TEST_README.md](../ENCRYPTION_TEST_README.md))

- **Context tree not loading:**

  - Check that `jobAppData` exists in localStorage
  - Refresh the page or clear browser cache if the tree view is empty

- **Context selection not saving:**

  - Ensure sessionStorage is available and not blocked by browser settings
  - Try a different browser or disable privacy extensions

- **Other UI issues:**
  - For drag-and-drop or selection issues, see [DRAG_AND_DROP.md](DRAG_AND_DROP.md)

---

For encryption and storage troubleshooting, see [../ENCRYPTION_TEST_README.md](../ENCRYPTION_TEST_README.md).
