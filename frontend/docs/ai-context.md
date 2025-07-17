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

  - A new section titled **"Share App Context with AI"** is added to the chat settings panel, below the model selection area.
  - The section displays available context items (keys from `jobAppData`) as cards in a 2-column grid, styled similarly to the model selection cards.
  - All cards are deselected by default. Clicking a card toggles its selection. No checkboxes are visible; selection is indicated by card styling (highlighted border/background).
  - The cards are responsive and fit their content height.

- **Selection State:**
  - As the user selects/deselects context items, the selected keys are stored in sessionStorage under a new key (e.g., `ai_shared_context_keys`).
  - The value is a JSON array of selected keys.

---

## Data Flow

1. **Context Discovery:**

   - The app reads the `jobAppData` object from localStorage and lists its top-level keys as available context items.

2. **User Selection:**

   - Users select one or more context items to share with the AI. The UI updates the selection state and syncs it to sessionStorage.

3. **Message Sending:**
   - When the user sends a message, the app checks for selected context items in sessionStorage.
   - If any are selected, the corresponding data from `jobAppData` is included in the request payload to the backend (e.g., as a `shared_context` field).
   - The backend and AI can then use this context to provide more meaningful replies.

---

## Implementation Details

- **UI:**

  - The new section is implemented as a 2-column grid of cards, styled to match the model selection area.
  - Selection is managed via card styling, not checkboxes.

- **State Management:**

  - Selected context keys are stored in sessionStorage (`ai_shared_context_keys`).
  - The app reads and updates this key as the user interacts with the context cards.

- **Context Sharing:**
  - On message send, the app reads the selected keys and fetches the corresponding values from `jobAppData` in localStorage.
  - The selected context is sent to the backend as part of the chat request payload.

---

## Example

Suppose `jobAppData` contains:

```json
{
  "personalInfo": { ... },
  "experience": [ ... ],
  "skills": [ ... ],
  "education": [ ... ]
}
```

If the user selects "experience" and "skills", the app will store:

```json
["experience", "skills"]
```

in sessionStorage under `ai_shared_context_keys`, and include the corresponding data in the next chat request.

---

## Benefits

- **User Control:** Users decide what information the AI can access, enhancing privacy and relevance.
- **Better Responses:** The AI can provide more tailored and meaningful replies using the shared context.
- **Flexible:** Users can update their selections at any time.

---

## Self-Containment and Minimal Impact

This feature is designed to be self-contained and have minimal impact on other areas of the app. The following strategies are used to ensure this:

- **Encapsulation:** All logic, UI, and state management for the context sharing feature are grouped together in a dedicated section within `ai-chat.js`, following the file's organization conventions.
- **No Side Effects:** The feature does not alter or interfere with existing chat, model selection, or storage logic. It only reads from `jobAppData` in localStorage and writes the selected keys to a new sessionStorage key (`ai_shared_context_keys`).
- **UI Isolation:** The new section is added to the settings panel only, with its own event listeners and styles, and does not affect other UI components.
- **Payload Extension Only:** When sending a chat message, the feature only adds a `shared_context` field to the request payload if context items are selected. No changes are made to the core message sending logic or backend API structure.
- **No Global State Pollution:** No global variables or functions are introduced outside the context sharing feature’s scope.
- **Easy Removal:** The feature can be removed cleanly by deleting its section from `ai-chat.js` and the related UI markup, with no impact on the rest of the app.

This approach ensures the feature is modular, easy to maintain, and does not introduce regressions or side effects elsewhere in the application.
