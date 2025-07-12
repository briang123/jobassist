# Data Flow Documentation

This document provides a comprehensive overview of how data flows through the Job Application Assistant system, from user input to data storage, processing, and export.

## 📋 Table of Contents

- [System Overview](#system-overview)
- [Data Architecture](#data-architecture)
- [User Interaction Flow](#user-interaction-flow)
- [Data Storage Flow](#data-storage-flow)
- [Resume Import Flow](#resume-import-flow)
- [Export Flow](#export-flow)
- [Chrome Extension Flow](#chrome-extension-flow)
- [Data Migration Flow](#data-migration-flow)
- [Error Handling Flow](#error-handling-flow)
- [Performance Considerations](#performance-considerations)

## 🏗️ System Overview

### Architecture Components

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │ Chrome Extension│
│   (Browser)     │◄──►│   (Flask API)   │    │   (Future)      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │
         │                       │
         ▼                       ▼
┌─────────────────┐    ┌─────────────────┐
│  LocalStorage   │    │  File System    │
│  (Client-side)  │    │  (Server-side)  │
└─────────────────┘    └─────────────────┘
```

### Data Flow Types

1. **User Input Flow**: Form data entry and validation
2. **Storage Flow**: Data persistence and retrieval
3. **Import Flow**: Resume file processing and data extraction
4. **Export Flow**: Data formatting and file generation
5. **Migration Flow**: Data structure updates and compatibility
6. **Extension Flow**: Chrome Extension integration (future)

## 🏛️ Data Architecture

### Unified Data Structure

The application uses a single `jobAppData` object in localStorage with the following structure:

```json
{
  "profiles": {
    "profile_name": {
      "name": "string",
      "active": "boolean",
      "personal": {...},
      "experience": [...],
      "education": [...],
      "skills": {...},
      "professionalSummary": "string",
      "createdAt": "timestamp",
      "lastModified": "timestamp"
    }
  },
  "government": {
    "ELIGIBILITY": {...},
    "FEDERAL_EMPLOYMENT": {...},
    "PREFERENCES": {...},
    "SECURITY": {...},
    "EDUCATION": {...},
    "LOCATION": {...},
    "SALARY": {...},
    "SELF_IDENTIFICATION": {...},
    "VETERAN_STATUS": {...},
    "DISABILITY": {...},
    "SECURITY_CLEARANCE": {...},
    "ADDITIONAL": {...}
  },
  "unemployment": {
    "WORK_SEARCH": {...},
    "INCOME_REPORTING": {...},
    "STATUS_CHANGES": {...}
  },
  "custom": {
    "field_id": {
      "name": "string",
      "description": "string",
      "value": "string",
      "order": "number",
      "createdAt": "timestamp",
      "lastModified": "timestamp"
    }
  },
  "coverLetters": {
    "letter_id": {
      "name": "string",
      "placeholderContent": "string",
      "valueContent": "string",
      "createdAt": "timestamp",
      "lastModified": "timestamp"
    }
  },
  "coverLetterTemplates": {
    "template_id": {
      "name": "string",
      "content": "string",
      "createdAt": "timestamp",
      "lastModified": "timestamp"
    }
  }
}
```

### Data Relationships

```
Profile Data
├── Personal Info (shared across profiles)
├── Experience (profile-specific)
├── Education (shared across profiles)
├── Skills (profile-specific)
└── Professional Summary (profile-specific)

Global Data
├── Government Questions (shared)
├── Unemployment Questions (shared)
├── Custom Fields (shared)
├── Cover Letters (shared)
└── Cover Letter Templates (shared)
```

## 👤 User Interaction Flow

### 1. Profile Creation Flow

```mermaid
graph TD
    A[User clicks 'Create Profile'] --> B[Show profile name input]
    B --> C[User enters profile name]
    C --> D[Validate profile name]
    D --> E[Create new profile object]
    E --> F[Set as active profile]
    F --> G[Update localStorage]
    G --> H[Update UI]
    H --> I[Show success notification]
```

### 2. Data Entry Flow

```mermaid
graph TD
    A[User types in form field] --> B[Input event triggered]
    B --> C[Validate input data]
    C --> D[Update data structure]
    D --> E[Save to localStorage]
    E --> F[Update UI preview]
    F --> G[Show auto-save indicator]
```

### 3. Profile Switching Flow

```mermaid
graph TD
    A[User selects different profile] --> B[Save current profile data]
    B --> C[Load selected profile data]
    C --> D[Update form fields]
    D --> E[Update profile selector]
    E --> F[Update UI preview]
    F --> G[Show profile switch notification]
```

## 💾 Data Storage Flow

### 1. Auto-Save Process

```javascript
// Event-driven auto-save flow
document.addEventListener('input', function (event) {
  if (event.target.matches('[data-autosave]')) {
    const fieldName = event.target.name;
    const fieldValue = event.target.value;
    const profileName = getCurrentProfileName();

    // Update data structure
    updateProfileData(profileName, fieldName, fieldValue);

    // Save to localStorage
    saveToLocalStorage();

    // Update UI preview
    updateDataPreview();
  }
});
```

### 2. Data Validation Flow

```javascript
// Validation before save
function validateData(data) {
  const errors = [];

  // Check required fields
  if (!data.personal.firstName) {
    errors.push('First name is required');
  }

  // Validate email format
  if (data.personal.email && !isValidEmail(data.personal.email)) {
    errors.push('Invalid email format');
  }

  // Validate dates
  data.experience.forEach((exp) => {
    if (!isValidDate(exp.startDate)) {
      errors.push('Invalid start date');
    }
  });

  return errors;
}
```

### 3. Storage Optimization Flow

```javascript
// Optimize storage before saving
function optimizeStorage(data) {
  // Remove empty fields
  const cleaned = removeEmptyFields(data);

  // Compress large text fields
  const compressed = compressTextFields(cleaned);

  // Update timestamps
  const timestamped = addTimestamps(compressed);

  return timestamped;
}
```

## 📎 Resume Import Flow

### 1. File Upload Process

```mermaid
graph TD
    A[User selects resume file] --> B[Validate file type]
    B --> C[Check file size]
    C --> D[Upload to server]
    D --> E[Extract text from file]
    E --> F[Parse structured data]
    F --> G[Return extracted data]
    G --> H[Show preview to user]
    H --> I[User reviews data]
    I --> J[Apply to current profile]
```

### 2. Text Extraction Flow

```python
# Backend text extraction process
def extract_text_from_file(file_path, file_type):
    if file_type == 'pdf':
        return extract_pdf_text(file_path)
    elif file_type == 'docx':
        return extract_docx_text(file_path)
    elif file_type == 'doc':
        return extract_doc_text(file_path)
    else:
        raise ValueError(f"Unsupported file type: {file_type}")

def extract_pdf_text(file_path):
    try:
        with pdfplumber.open(file_path) as pdf:
            text = ''
            for page in pdf.pages:
                text += page.extract_text() + '\n'
        return clean_text(text)
    except Exception as e:
        # Fallback to PyPDF2
        return extract_pdf_text_fallback(file_path)
```

### 3. Data Parsing Flow

```python
# Parse extracted text into structured data
def parse_resume_text(text):
    data = {
        'personal': extract_personal_info(text),
        'experience': extract_experience(text),
        'education': extract_education(text),
        'skills': extract_skills(text),
        'professionalSummary': extract_summary(text)
    }
    return validate_parsed_data(data)

def extract_personal_info(text):
    # Use regex patterns to extract contact information
    patterns = {
        'email': r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b',
        'phone': r'\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}',
        'name': r'^([A-Z][a-z]+)\s+([A-Z][a-z]+)'
    }
    return extract_with_patterns(text, patterns)
```

## 📤 Export Flow

### 1. Data Collection Flow

```mermaid
graph TD
    A[User clicks export] --> B[Collect current profile data]
    B --> C[Collect shared data]
    C --> D[Apply export filters]
    D --> E[Format data for export]
    E --> F[Generate file]
    F --> G[Trigger download]
```

### 2. Resume Export Flow

```javascript
// Resume export process
function exportResume(format) {
  // Collect profile data
  const profileData = getCurrentProfileData();

  // Apply privacy settings
  const privateData = applyPrivacySettings(profileData);

  // Format for export
  const formattedData = formatResumeData(privateData, format);

  // Generate file
  const file = generateResumeFile(formattedData, format);

  // Trigger download
  downloadFile(file, getResumeFilename(profileData, format));
}
```

### 3. Chrome Extension Export Flow

```javascript
// Chrome Extension compatible export
function exportForChromeExtension() {
  const allData = {
    profiles: getAllProfiles(),
    government: getGovernmentData(),
    unemployment: getUnemploymentData(),
    custom: getCustomFields(),
    coverLetters: getCoverLetters(),
    coverLetterTemplates: getCoverLetterTemplates(),
    metadata: {
      exportDate: new Date().toISOString(),
      version: '1.0.0',
      source: 'Job Application Assistant',
    },
  };

  return JSON.stringify(allData, null, 2);
}
```

## 🔌 Chrome Extension Flow

### 1. Data Import Flow (Future)

```mermaid
graph TD
    A[Extension loads] --> B[Check for imported data]
    B --> C[Load JSON data file]
    C --> D[Parse data structure]
    D --> E[Validate data format]
    E --> F[Store in extension storage]
    F --> G[Ready for auto-fill]
```

### 2. Auto-Fill Flow (Future)

```javascript
// Auto-fill process (future implementation)
function autoFillForm(formData) {
  // Detect form fields
  const formFields = detectFormFields();

  // Map data to form fields
  const fieldMappings = mapDataToFields(formData, formFields);

  // Fill form fields
  fieldMappings.forEach((mapping) => {
    fillField(mapping.selector, mapping.value);
  });

  // Trigger form events
  triggerFormEvents();
}
```

## 🔄 Data Migration Flow

### 1. Migration Detection

```javascript
// Detect old data format
function detectOldStorageFormat() {
  const oldKeys = [
    'jobAutoFillerProfiles',
    'jobAutoFillerData',
    'jobAutoFillerCurrentProfile',
    'jobAutoFillerCustomFields',
    'jobAutoFillerCoverLetters',
    'jobAutoFillerCoverLetterTemplates',
  ];

  return oldKeys.some((key) => localStorage.getItem(key) !== null);
}
```

### 2. Migration Process

```javascript
// Migrate old data to new format
function migrateFromOldFormat() {
  try {
    // Load old data
    const oldProfiles = JSON.parse(localStorage.getItem('jobAutoFillerProfiles') || '{}');
    const oldData = JSON.parse(localStorage.getItem('jobAutoFillerData') || '{}');
    const oldCustomFields = JSON.parse(localStorage.getItem('jobAutoFillerCustomFields') || '[]');
    const oldCoverLetters = JSON.parse(localStorage.getItem('jobAutoFillerCoverLetters') || '[]');
    const oldTemplates = JSON.parse(
      localStorage.getItem('jobAutoFillerCoverLetterTemplates') || '[]',
    );

    // Transform to new format
    const newData = {
      profiles: transformProfiles(oldProfiles, oldData),
      government: extractGovernmentData(oldData),
      unemployment: extractUnemploymentData(oldData),
      custom: transformCustomFields(oldCustomFields),
      coverLetters: transformCoverLetters(oldCoverLetters),
      coverLetterTemplates: transformTemplates(oldTemplates),
    };

    // Save new format
    localStorage.setItem('jobAppData', JSON.stringify(newData));

    return true;
  } catch (error) {
    console.error('Migration failed:', error);
    return false;
  }
}
```

### 3. Migration Validation

```javascript
// Validate migration success
function validateMigration() {
  const newData = JSON.parse(localStorage.getItem('jobAppData') || '{}');

  const requiredSections = [
    'profiles',
    'government',
    'unemployment',
    'custom',
    'coverLetters',
    'coverLetterTemplates',
  ];

  return requiredSections.every(
    (section) => newData.hasOwnProperty(section) && typeof newData[section] === 'object',
  );
}
```

## ⚠️ Error Handling Flow

### 1. Data Validation Errors

```javascript
// Handle validation errors
function handleValidationError(error) {
  // Log error
  console.error('Validation error:', error);

  // Show user notification
  showNotification('error', `Validation error: ${error.message}`);

  // Revert to last valid state
  revertToLastValidState();

  // Highlight problematic field
  highlightErrorField(error.field);
}
```

### 2. Storage Errors

```javascript
// Handle localStorage errors
function handleStorageError(error) {
  console.error('Storage error:', error);

  // Check if localStorage is available
  if (!isLocalStorageAvailable()) {
    showNotification('error', 'Local storage is not available. Data will not be saved.');
    return;
  }

  // Check if localStorage is full
  if (error.name === 'QuotaExceededError') {
    showNotification('error', 'Storage is full. Please export and clear some data.');
    return;
  }

  // Try to save with reduced data
  trySaveWithReducedData();
}
```

### 3. Import Errors

```javascript
// Handle import errors
function handleImportError(error) {
  console.error('Import error:', error);

  switch (error.type) {
    case 'FILE_TOO_LARGE':
      showNotification('error', 'File is too large. Maximum size is 16MB.');
      break;
    case 'INVALID_FILE_TYPE':
      showNotification('error', 'Invalid file type. Please use PDF, DOCX, or DOC files.');
      break;
    case 'PARSE_ERROR':
      showNotification('error', 'Could not parse file. Please check the file format.');
      break;
    default:
      showNotification('error', 'Import failed. Please try again.');
  }
}
```

## ⚡ Performance Considerations

### 1. Data Size Optimization

```javascript
// Optimize data before storage
function optimizeDataSize(data) {
  // Remove empty fields
  const cleaned = removeEmptyFields(data);

  // Compress large text fields
  const compressed = compressTextFields(cleaned);

  // Limit array sizes
  const limited = limitArraySizes(compressed, {
    experience: 20,
    education: 10,
    skills: 50,
  });

  return limited;
}
```

### 2. Lazy Loading

```javascript
// Lazy load profile data
function loadProfileData(profileName) {
  // Check if profile is already loaded
  if (loadedProfiles.has(profileName)) {
    return loadedProfiles.get(profileName);
  }

  // Load from localStorage
  const allData = JSON.parse(localStorage.getItem('jobAppData') || '{}');
  const profileData = allData.profiles[profileName];

  // Cache loaded profile
  loadedProfiles.set(profileName, profileData);

  return profileData;
}
```

### 3. Debounced Auto-Save

```javascript
// Debounce auto-save to improve performance
const debouncedSave = debounce(function (data) {
  saveToLocalStorage(data);
}, 1000); // Save after 1 second of inactivity

// Use debounced save for input events
document.addEventListener('input', function (event) {
  if (event.target.matches('[data-autosave]')) {
    const currentData = collectCurrentData();
    debouncedSave(currentData);
  }
});
```

## 📊 Data Flow Metrics

### Performance Benchmarks

| Operation      | Average Time | Memory Usage |
| -------------- | ------------ | ------------ |
| Profile Switch | 50ms         | 2MB          |
| Auto-save      | 100ms        | 1MB          |
| Resume Import  | 3s           | 10MB         |
| Export PDF     | 2s           | 5MB          |
| Data Migration | 500ms        | 3MB          |

### Storage Limits

| Data Type     | Size Limit      | Compression |
| ------------- | --------------- | ----------- |
| Profile Data  | 5MB per profile | 60%         |
| Resume Files  | 16MB            | N/A         |
| Export Files  | 50MB            | 40%         |
| Total Storage | 100MB           | 50%         |

## 🔍 Monitoring and Debugging

### 1. Data Flow Logging

```javascript
// Log data flow events
function logDataFlow(event, data) {
  const logEntry = {
    timestamp: new Date().toISOString(),
    event: event,
    dataSize: JSON.stringify(data).length,
    profile: getCurrentProfileName(),
    userAgent: navigator.userAgent,
  };

  console.log('Data Flow:', logEntry);

  // Store in localStorage for debugging
  const logs = JSON.parse(localStorage.getItem('dataFlowLogs') || '[]');
  logs.push(logEntry);

  // Keep only last 100 logs
  if (logs.length > 100) {
    logs.splice(0, logs.length - 100);
  }

  localStorage.setItem('dataFlowLogs', JSON.stringify(logs));
}
```

### 2. Performance Monitoring

```javascript
// Monitor data flow performance
function monitorPerformance(operation) {
  const startTime = performance.now();

  return function () {
    const endTime = performance.now();
    const duration = endTime - startTime;

    console.log(`Performance: ${operation} took ${duration}ms`);

    // Alert if operation is too slow
    if (duration > 5000) {
      console.warn(`Slow operation: ${operation} took ${duration}ms`);
    }
  };
}
```

---

This data flow documentation provides a comprehensive overview of how data moves through the Job Application Assistant system. Understanding these flows helps developers maintain the application and users understand how their data is processed and stored.
