# Development Mode, Storage Method, and API Key Selection

This document explains how **development mode** works in the Job Application Assistant, how it interacts with the **storage method** (sessionStorage vs memory), and how the **API key** is selected and used by the frontend and backend.

---

## 1. Development Mode Overview

- **Development mode** is enabled when the environment variable `FLASK_ENV=development` is set in the backend `.env` file.
- In development mode, the app enables extra debugging, UI indicators, and special API key handling for easier local testing.
- The UI displays a "Dev Mode" badge when active.

---

## 1a. FORCE_MODE Environment Variable

- `FORCE_MODE` is an override switch that lets you force the backend to behave as if it’s in development or normal (production-like) mode, regardless of the value of `FLASK_ENV`.
- **FORCE_MODE=development**: Forces the backend to act as if it’s in development mode, even if `FLASK_ENV` is not set to `development`.
- **FORCE_MODE=normal**: Forces the backend to act as if it’s in normal/production mode, even if `FLASK_ENV` is set to `development`.
- If `FORCE_MODE` is unset, the backend uses the value of `FLASK_ENV` to determine mode.
- This is checked in backend route logic (e.g., `/api/chat/development-key`) and API key selection logic.

---

## 2. API Key Storage Methods (Frontend)

The frontend allows users to choose how their API key is stored:

- **Session Storage**: The API key is encrypted and saved in the browser's `sessionStorage`.
- **Memory**: The API key is only kept in memory (JavaScript variable) and is lost on page reload.

**Note:** The storage method only affects how the key is stored on the client. It does **not** affect which key the backend uses for requests.

---

## 3. API Key Flow: Frontend to Backend

1. **User enters API key** in the settings panel.
2. The key is **encrypted** in the browser using the backend's public key (see [ENCRYPTION_TESTING.md](../backend/ENCRYPTION_TESTING.md)).
3. When sending a message, the frontend sends the **encrypted API key** to the backend in the request body:
   ```json
   {
     "message": "...",
     "encrypted_api_key": "..."
   }
   ```

---

## 4. API Key Selection Logic (Backend)

### **A. Environment Variables**

- `FLASK_ENV=development` enables development mode.
- `GEMINI_API_KEY_DEV` (optional) can be set in `.env` for a default dev key.
- `FORCE_MODE` can override the above for testing or simulation.

### **B. Backend Key Selection Logic**

When a chat request is received, the backend selects the API key as follows:

#### **If backend is in development mode** (`FLASK_ENV=development` and `FORCE_MODE` is not `normal`, or `FORCE_MODE=development`):

- If `GEMINI_API_KEY_DEV` is set and non-empty:
  - The backend **always uses** this key for all requests in development mode, regardless of what the frontend sends.
  - The user-provided key (from the UI) is ignored.
- If `GEMINI_API_KEY_DEV` is NOT set or is empty:
  - The backend will **decrypt and use the API key sent from the frontend** (the user's key).
  - If no key is provided, the request will fail.

#### **If backend is in normal/production mode** (`FLASK_ENV != development` or `FORCE_MODE=normal`):

- The backend **always requires** an encrypted API key from the frontend.
- The `.env` dev key is ignored.

---

## 5. Practical Scenarios

| Scenario                               | Key Used by Backend            | User Experience   |
| -------------------------------------- | ------------------------------ | ----------------- |
| Dev mode, `GEMINI_API_KEY_DEV` set     | Always uses `.env` dev key     | UI key ignored    |
| Dev mode, `GEMINI_API_KEY_DEV` not set | Uses user-provided key from UI | UI key required   |
| Production mode                        | Uses user-provided key from UI | UI key required   |
| FORCE_MODE=normal                      | Uses user-provided key from UI | UI key required   |
| FORCE_MODE=development                 | Behaves as dev mode above      | See dev mode rows |

---

## 6. Session Caching and Encryption

- The backend uses session-based caching to only send the system prompt to the AI once per session, reducing token usage. See [SESSION_CACHING_IMPLEMENTATION.md](../backend/SESSION_CACHING_IMPLEMENTATION.md).
- In production, encrypted API keys are required for all chat endpoints. See [ENCRYPTION_TESTING.md](../backend/ENCRYPTION_TESTING.md) and [docs/encryption-implementation.md](encryption-implementation.md).

---

## 7. Recommendations for Developers

- **For local testing:**
  - Set `FLASK_ENV=development` in `.env`.
  - Optionally set `GEMINI_API_KEY_DEV` for a default key (useful for demos or shared dev environments).
  - If you want to test user-provided keys, leave `GEMINI_API_KEY_DEV` empty or unset.
  - Use `FORCE_MODE` to override mode for special testing.
- **For production:**
  - Do **not** set `GEMINI_API_KEY_DEV`.
  - Require users to enter their own API key in the UI.

---

## 8. Troubleshooting

- **UI key is being ignored in dev mode:** Check if `GEMINI_API_KEY_DEV` is set in `.env`.
- **Session prompt is sent on every request:** Ensure browser cookies are enabled and Flask session is configured correctly. See [SESSION_CACHING_IMPLEMENTATION.md](../backend/SESSION_CACHING_IMPLEMENTATION.md).
- **Encrypted key not accepted in production:** Ensure `ENCRYPTION_SECRET` is set and matches frontend encryption. See [ENCRYPTION_TESTING.md](../backend/ENCRYPTION_TESTING.md).
- **To test different keys:** Comment out or remove `GEMINI_API_KEY_DEV` and restart the backend.
- **Always restart the backend after changing `.env` files.**
- Use browser DevTools to inspect sessionStorage and network requests.
- Backend logs will show which key is being used if debug prints are enabled.
- Use `FORCE_MODE` to simulate production or development mode as needed.

---

## 9. Example `.env` for Development

```env
FLASK_ENV=development
GEMINI_API_KEY_DEV=AIza...your_dev_key...
ENCRYPTION_SECRET=...your_secret...
# Optional: FORCE_MODE=normal or FORCE_MODE=development
```

---

## 10. Example `.env` for Production

```env
FLASK_ENV=production
ENCRYPTION_SECRET=...your_secret...
```

---

## 11. Summary Table

| Mode        | `.env` Dev Key Present | FORCE_MODE  | Key Used by Backend    |
| ----------- | ---------------------- | ----------- | ---------------------- |
| Development | Yes                    | (unset/dev) | `.env` dev key         |
| Development | No                     | (unset/dev) | User-provided (UI) key |
| Production  | N/A                    | (any)       | User-provided (UI) key |
| Any         | N/A                    | normal      | User-provided (UI) key |

---

**In summary:**

- The storage method (sessionStorage vs memory) only affects the frontend.
- The backend will use the `.env` dev key in development mode if present, otherwise it uses the user-provided key.
- In production, or if `FORCE_MODE=normal`, the backend always uses the user-provided key.

---

## 12. Frontend Settings UI Behavior and Testing Scenarios

### Behavior Based on `.env` Configuration

- **If `GEMINI_API_KEY_DEV` is set and non-empty:**

  - The storage method section (sessionStorage/memory) is **not shown** in the chat settings.
  - The API key input field displays a **read-only, masked value** (e.g., `••••••••••••••••`), representing the dev key.
  - The user cannot change or view the actual dev key from the UI.
  - The eye icon for unmasking is not available.
  - All chat requests use the dev key from `.env`, regardless of any key in sessionStorage or memory.

- **If `GEMINI_API_KEY_DEV` is not set or is empty:**
  - The storage method section is **visible**, allowing the user to choose between sessionStorage and memory.
  - The API key input field is **editable**, showing the masked value if a key is present.
  - The eye icon is available to unmask the key.
  - The backend uses the user-provided key from the frontend.

### Use Case Table

| Scenario                        | `.env` Dev Key | Storage Method UI |   API Key Input   |  Backend Key Used  |
| ------------------------------- | :------------: | :---------------: | :---------------: | :----------------: |
| Dev mode, dev key set           |      Yes       |      Hidden       | Read-only, masked |   `.env` dev key   |
| Dev mode, dev key not set/empty |       No       |      Visible      | Editable, masked  | User-provided (UI) |
| Production mode                 |      N/A       |      Visible      | Editable, masked  | User-provided (UI) |

### Step-by-Step Testing Instructions

#### A. Testing with Dev Key (`GEMINI_API_KEY_DEV` set)

1. In your `.env`:
   ```
   FLASK_ENV=development
   GEMINI_API_KEY_DEV=AIza...your_dev_key...
   ```
2. Restart the backend server.
3. Reload the frontend.
4. **Expected UI:**
   - Storage method section is hidden.
   - API key input is read-only and masked.
   - All requests use the dev key from `.env`.
   - User cannot change the key in the UI.

#### B. Testing with User-Provided Key (No Dev Key)

1. In your `.env`:
   ```
   FLASK_ENV=development
   # GEMINI_API_KEY_DEV is commented out or empty
   ```
2. Restart the backend server.
3. Reload the frontend.
4. **Expected UI:**
   - Storage method section is visible.
   - API key input is editable, masked if a key is present.
   - Eye icon is available to unmask.
   - User can enter, view, and change their API key.
   - All requests use the user-provided key.

#### C. Switching Between Modes

- To switch between dev key and user-provided key modes, simply add or remove the `GEMINI_API_KEY_DEV` value in `.env` and restart the backend.
- The frontend UI will update accordingly.
