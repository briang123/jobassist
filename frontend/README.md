# Frontend Documentation

This directory contains the frontend application for the Job Application Assistant. The frontend is built with vanilla JavaScript using a modular architecture with manager classes for different features.

## 📁 File Structure

```
frontend/
├── index.html              # Main application page
├── favicon.ico             # Application icon
├── css/
│   └── styles.css          # Application styles
├── js/
│   ├── app.js              # Main application class
│   ├── index.js            # Module exports
│   ├── appInitializer.js   # Application initialization
│   ├── managers/           # Feature managers
│   ├── sections/           # Tab-specific functionality
│   └── utils/              # Utility functions
├── docs/
│   ├── ai-context.md       # AI context sharing documentation
│   └── DRAG_AND_DROP.md    # Drag-and-drop documentation
├── ENCRYPTION_TEST_README.md # Encryption test documentation
└── README.md               # This file
```

## 🏗️ Architecture Overview

### Core Application Class

The main application is built around the `JobAutoFiller` class in `app.js`, which uses a manager-based architecture:

- **Manager Registry**: Central registry for all feature managers
- **Proxy Pattern**: Method delegation to appropriate managers
- **Unified Storage**: Centralized data management
- **Event Binding**: Dynamic event handling

### Manager System

Each feature has its own manager class that handles:

- Data management for that feature
- UI updates and interactions
- Event handling
- Integration with other managers

## 📦 Module Organization

### Core Files

#### `app.js`

Main application class that orchestrates all functionality:

- **Manager Registry**: Central management of all feature managers
- **Proxy Handler**: Delegates method calls to appropriate managers
- **Data Structure**: Centralized data storage
- **Initialization**: Sets up all managers and loads initial data

#### `index.js`

Module export hub that provides access to all managers, sections, and utilities:

- **Manager Exports**: All manager classes
- **Section Exports**: Tab-specific functionality
- **Utility Exports**: Common utility functions
- **Core Exports**: Main application components

#### `appInitializer.js`

Application initialization and global handler setup:

- **DOM Ready**: Ensures DOM is loaded before initialization
- **Global Handlers**: Sets up window-level functions
- **Section Handlers**: Attaches tab-specific functionality

### Managers (`js/managers/`)

#### Data Management

- **`unifiedStorageManager.js`**: Centralized localStorage management
- **`dataCollectionManager.js`**: Data collection and validation
- **`dataImportExportManager.js`**: Import/export functionality
- **`serverDataManager.js`**: Backend API communication

#### Feature Managers

- **`profileManager.js`**: Multi-profile system management
- **`coverLetterManager.js`**: Cover letter creation and templates
- **`customFieldsManager.js`**: Custom field management
- **`importManager.js`**: Resume import and processing
- **`exportManager.js`**: Data export in various formats

#### UI Management

- **`uiUpdateManager.js`**: UI updates and field population
- **`uiUpdateCoordinator.js`**: Coordinates UI updates across managers
- **`eventBindingManager.js`**: Dynamic event handling
- **`managerRegistry.js`**: Manager registration and access

#### Utility Managers

- **`migrationManager.js`**: Data migration between versions
- **`exampleDataManager.js`**: Example data loading
- **`customPlaceholderManager.js`**: Placeholder management
- **`profileOperations.js`**: Profile CRUD operations

### Sections (`js/sections/`)

Tab-specific functionality for each application section:

- **`personal.js`**: Personal information management
- **`experience.js`**: Work experience management
- **`education.js`**: Education history management
- **`skills.js`**: Skills and categories management
- **`governmentQuestions.js`**: Government compliance questions
- **`unemploymentQuestions.js`**: Unemployment benefits questions

### Utils (`js/utils/`)

Common utility functions:

- **`utils.js`**: General utility functions
- **`ui.js`**: UI-specific utilities
- **`constants.js`**: Application constants
- **`autocomplete.js`**: Autocomplete functionality
- **`sectionHandlers.js`**: Section-specific event handlers
- **`jsonview.js`**: JSON visualization utilities

## 🔄 Backend Integration

The frontend communicates with the backend via a set of RESTful API endpoints for all major features, including data persistence, file upload, export, chat, and encryption. Below is a summary of the key endpoints and their usage patterns.

### API Endpoints

#### Data Persistence

- **Save data to server**
  ```http
  POST /api/save-data
  Content-Type: application/json
  {
    ... // profile and app data
  }
  ```
- **Load data from server**
  ```http
  GET /api/load-data
  ```

#### File Upload and Resume Import

- **Upload resume file**
  ```http
  POST /api/upload-data
  Content-Type: multipart/form-data
  file=<resume.pdf|docx|json>
  ```
  - Returns extracted data and preview for user review.

#### Export Generation

- **Export resume or cover letter**
  ```http
  POST /api/export/<format>
  Content-Type: application/json
  {
    ... // profile data
  }
  ```
  - `<format>` can be `pdf`, `docx`, or `md` for resumes, or `export-cover-letter/<format>` for cover letters.

#### AI Chat and Context

- **Send chat message**

  ```http
  POST /api/chat/send
  Content-Type: application/json
  {
    "message": "...",
    "encrypted_api_key": "...", // or "api_key" in dev mode
    "shared_context": { ... }    // optional, see ai-context.md
  }
  ```

  - Returns AI response and metadata.

- **Send chat message with file**

  ```http
  POST /api/chat/send-with-file
  Content-Type: multipart/form-data
  message=...&file=<file>&encrypted_api_key=...
  ```

- **Validate API key**

  ```http
  POST /api/chat/validate-key
  Content-Type: application/json
  { "encrypted_api_key": "..." }
  ```

- **Get encryption public key**
  ```http
  GET /api/chat/encryption-key
  ```

#### Other Endpoints

- **Health check**
  ```http
  GET /api/health
  ```

### Request/Response Patterns

- All endpoints return JSON responses with `success`, `error`, or data fields.
- Encrypted API keys are required in production; see [ENCRYPTION_TEST_README.md](ENCRYPTION_TEST_README.md).
- Context data is sent as `shared_context` in chat requests; see [docs/ai-context.md](docs/ai-context.md).

### Notes

- The frontend adapts to backend mode (development/production) and `.env` configuration.
- For full API details, see backend [api.md](../docs/api.md) and backend README.
- For encryption and context payloads, see [ENCRYPTION_TEST_README.md](ENCRYPTION_TEST_README.md) and [docs/ai-context.md](docs/ai-context.md).

---

## 🤖 AI Context Sharing

The frontend allows users to selectively share specific context from their app data (stored in `jobAppData` in localStorage) with the AI assistant. This is managed via a tree view in the settings panel, enabling granular control over what data is sent to the AI. See [docs/ai-context.md](docs/ai-context.md) for full details.

- **Multi-select tree view** for context selection
- **Live preview** of shared context
- **Session storage** for selected paths
- **No impact on other app features**

## 🔑 API Key Encryption & Storage

- API keys are encrypted in the browser before being sent to the backend.
- Encryption is handled by `frontend/js/encryption.js` and tested via `encryption-test.html`.
- See [ENCRYPTION_TEST_README.md](ENCRYPTION_TEST_README.md) for test instructions and troubleshooting.
- Storage options: sessionStorage (default, more secure) or memory (for privacy-conscious users)
- The UI adapts based on backend mode and `.env` configuration

## 🖱️ Drag-and-Drop Reordering

- Drag-and-drop is supported for reordering experience, education, skills, custom fields, cover letters, and templates.
- Visual feedback and keyboard accessibility are provided.
- See [docs/DRAG_AND_DROP.md](docs/DRAG_AND_DROP.md) for usage, tips, and troubleshooting.

## 🌙 Theme System

- Light and dark mode support with system preference detection
- User override and persistent settings
- All UI components are themed
- See Theme Manager (`js/managers/themeManager.js`)

## ♿ Accessibility & Responsive Design

- Full keyboard navigation and screen reader support
- High contrast and reduced motion options
- Responsive layout for mobile, tablet, and desktop
- Touch targets and mobile navigation optimizations

## 🧪 Testing & Troubleshooting

- Use `encryption-test.html` for encryption troubleshooting
- Use `test-context-toggle.html` and `test-session-storage.html` for context and storage testing
- See [ENCRYPTION_TEST_README.md](ENCRYPTION_TEST_README.md) and [docs/ai-context.md](docs/ai-context.md) for troubleshooting tips
- For drag-and-drop issues, see [docs/DRAG_AND_DROP.md](docs/DRAG_AND_DROP.md)

### Common Issues

- **Context not shared with AI:** Ensure you have selected context items in the settings panel and that sessionStorage is enabled
- **API key not accepted:** Check encryption status, backend mode, and `.env` configuration
- **Drag-and-drop not working:** Ensure JavaScript is enabled and use the grip handle; see troubleshooting in [docs/DRAG_AND_DROP.md](docs/DRAG_AND_DROP.md)
- **Theme not switching:** Check browser support for CSS variables and localStorage
- **Data not saving:** Ensure localStorage is available and not full

## 📊 Data Structures

### Profile Data

```javascript
{
  personal: {
    name: string,
    email: string,
    phone: string,
    address: object
  },
  experience: [
    {
      title: string,
      company: string,
      startDate: string,
      endDate: string,
      description: string
    }
  ],
  education: [
    {
      degree: string,
      school: string,
      graduationDate: string,
      gpa: string
    }
  ],
  skills: {
    [category]: [skill1, skill2, ...]
  },
  government: {
    // Government compliance data
  },
  unemployment: {
    // Unemployment benefits data
  },
  custom: {
    // Custom fields data
  }
}
```

### Storage Format

```javascript
{
  profiles: {
    [profileName]: profileData
  },
  currentProfile: string,
  customFields: object,
  coverLetters: object,
  templates: object
}
```

---

For more details, see:

- [docs/ai-context.md](docs/ai-context.md) — AI context sharing
- [docs/DRAG_AND_DROP.md](docs/DRAG_AND_DROP.md) — Drag-and-drop reordering
- [ENCRYPTION_TEST_README.md](ENCRYPTION_TEST_README.md) — Encryption testing and troubleshooting

This frontend architecture provides a robust, maintainable, and scalable foundation for the Job Application Assistant, with clear separation of concerns and comprehensive feature management.
