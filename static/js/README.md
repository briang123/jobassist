# JavaScript Module Organization

This directory contains all JavaScript modules for the JobAutoFiller application, organized into logical sub-folders for better maintainability.

## Folder Structure

### `/core/` - Core Application Files

- **`app_new.js`** - Main application controller (1,787 lines)
- **`app_new_refactored.js`** - Refactored version using manager classes (555 lines)
- **`app.js`** - Legacy application file (3,887 lines)

### `/managers/` - Manager Classes

These classes handle specific functionality and follow the manager pattern:

- **`coverLetterManager.js`** - Cover letter creation and management
- **`customFieldsManager.js`** - Custom fields functionality
- **`customPlaceholderManager.js`** - Custom placeholder management
- **`dataCollectionManager.js`** - Data collection from all sections
- **`dataImportExportManager.js`** - Import/export functionality
- **`eventBindingManager.js`** - Event binding and handlers
- **`exportManager.js`** - Export functionality
- **`importManager.js`** - Import functionality
- **`profileManager.js`** - Profile management
- **`resumeFileManager.js`** - Resume file operations
- **`serverDataManager.js`** - Server data operations
- **`uiUpdateManager.js`** - UI updates and rendering

### `/sections/` - Section-Specific Modules

These modules handle specific resume sections:

- **`personal.js`** - Personal information management
- **`experience.js`** - Work experience management
- **`education.js`** - Education history management
- **`skills.js`** - Skills management
- **`governmentQuestions.js`** - Government compliance questions
- **`unemploymentQuestions.js`** - Unemployment questions

### `/utils/` - Utility Modules

Shared utility functions and constants:

- **`constants.js`** - Application constants and field definitions
- **`utils.js`** - General utility functions
- **`ui.js`** - UI utility functions
- **`autocomplete.js`** - Autocomplete functionality
- **`jsonview.js`** - JSON viewing utilities

### Root Files

- **`index.js`** - Main entry point that exports all modules

## Import Patterns

### From Managers to Utils:

```javascript
import { getCurrentIsoTimestamp, showToast } from '../utils/utils.js';
import { showToast } from '../utils/ui.js';
```

### From Managers to Sections:

```javascript
import { renderExperienceEntries } from '../sections/experience.js';
import { renderSkillsEntries } from '../sections/skills.js';
```

### From Sections to Utils:

```javascript
import { PERSONAL_FIELD_IDS } from '../utils/constants.js';
import { getFieldValue } from '../utils/utils.js';
```

### From Utils to Utils:

```javascript
import { getCurrentIsoTimestamp } from './utils.js';
```

## Benefits of This Organization

1. **Logical Grouping**: Related functionality is grouped together
2. **Clear Dependencies**: Import paths clearly show relationships
3. **Easier Maintenance**: Finding and updating code is simpler
4. **Better Scalability**: New features can be added to appropriate folders
5. **Reduced Complexity**: Each folder has a clear purpose

## Migration Notes

- All import paths have been updated to reflect the new structure
- The `index.js` file serves as the main entry point
- Manager classes follow a consistent pattern for better maintainability
- Section modules are focused on specific resume sections
- Utility modules provide shared functionality across the application
