# Frontend Documentation

This directory contains the frontend application for the Job Application Assistant. The frontend is built with vanilla JavaScript using a modular architecture with manager classes for different features.

## 📁 File Structure

```
frontend/
├── index.html              # Main application page
├── favicon.ico            # Application icon
├── css/
│   └── styles.css         # Application styles
└── js/
    ├── app.js             # Main application class
    ├── index.js           # Module exports
    ├── appInitializer.js  # Application initialization
    ├── managers/          # Feature managers
    ├── sections/          # Tab-specific functionality
    └── utils/             # Utility functions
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

### API Endpoints

The frontend communicates with the backend through these endpoints:

#### Data Persistence

```javascript
// Save data to server
POST /api/save-data
Content-Type: application/json

// Load data from server
GET /api/load-data
```

#### File Upload

```javascript
// Upload resume files
POST /api/upload-resume
Content-Type: multipart/form-data

// Download files
GET /api/download-file/<filename>
```

#### Export Generation

```javascript
// Generate PDF resume
POST /api/export-resume-pdf
Content-Type: application/json

// Generate Word document
POST /api/export-resume-docx
Content-Type: application/json

// Generate Markdown
POST /api/export-resume-md
Content-Type: application/json
```

### Data Flow

1. **Client-Side Storage**: All data is stored in localStorage for privacy
2. **Server Communication**: Optional server-side persistence via API calls
3. **File Processing**: Resume files uploaded to server for parsing
4. **Export Generation**: Server generates formatted documents
5. **Data Export**: JSON export for Chrome Extension compatibility

### Integration Points

#### Resume Import

```javascript
// Frontend uploads file
const formData = new FormData();
formData.append('resume', file);

// Backend processes and returns extracted data
const response = await fetch('/api/upload-resume', {
  method: 'POST',
  body: formData,
});
```

#### Data Export

```javascript
// Frontend sends data for export
const exportData = {
  personal: personalData,
  experience: experienceData,
  education: educationData,
  skills: skillsData,
};

// Backend generates formatted document
const response = await fetch('/api/export-resume-pdf', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(exportData),
});
```

## 🎨 UI Framework

### Bootstrap 5 Integration

- **Responsive Grid**: Mobile-first responsive design
- **Components**: Cards, modals, forms, buttons
- **Utilities**: Spacing, typography, colors
- **JavaScript**: Collapse, dropdown, tooltip components

### Custom Styling (`css/styles.css`)

- **Theme Customization**: Brand colors and typography
- **Component Overrides**: Custom styling for Bootstrap components
- **Responsive Design**: Mobile and tablet optimizations
- **Accessibility**: High contrast and reduced motion support

### Icon System

- **Font Awesome 6**: Comprehensive icon library
- **Semantic Icons**: Meaningful icons for each section
- **Interactive Icons**: Icons with hover and click states

## 🌙 Theme System

### Light/Dark Mode Support

The application includes a comprehensive theme system that supports both light and dark modes:

#### Theme Features

- **System Preference Detection**: Automatically detects user's system color scheme preference
- **User Override**: Users can manually toggle between light and dark modes
- **Persistent Settings**: Theme preference is saved in localStorage
- **Bootstrap Integration**: Full Bootstrap 5 dark mode support
- **Accessibility**: High contrast ratios maintained in both themes

#### Theme Manager (`js/managers/themeManager.js`)

The `ThemeManager` class handles all theme-related functionality:

```javascript
class ThemeManager {
  constructor() {
    this.currentTheme = 'auto'; // 'auto', 'light', 'dark'
    this.themeKey = 'jobassist-theme';
  }

  // Get effective theme (resolves 'auto' to system preference)
  getEffectiveTheme() {
    if (this.currentTheme === 'auto') {
      return this.getSystemPreference();
    }
    return this.currentTheme;
  }

  // Toggle between light and dark themes
  toggleTheme() {
    const effectiveTheme = this.getEffectiveTheme();
    const newTheme = effectiveTheme === 'light' ? 'dark' : 'light';
    this.setTheme(newTheme);
  }
}
```

#### Theme Controls

- **Mobile Header**: Theme toggle button in mobile navigation
- **Desktop Header**: Theme toggle button next to profile selector
- **Icon States**: Moon icon for light mode, sun icon for dark mode
- **Tooltips**: Clear indication of current theme and toggle action

#### CSS Implementation

Theme styles are implemented using CSS custom properties:

```css
.theme-dark {
  --bs-body-bg: #1a1a1a;
  --bs-body-color: #e9ecef;
  --bs-card-bg: #2d2d2d;
  --bs-form-bg: #2d2d2d;
  /* ... additional variables */
}
```

#### Supported Components

All UI components are themed including:

- **Navigation**: Sidebar and mobile header
- **Cards**: All card components and headers
- **Forms**: Input fields, selects, and buttons
- **Modals**: Dialog boxes and overlays
- **Tables**: Data tables and lists
- **Alerts**: Notification messages
- **Dropdowns**: Menu components
- **Scrollbars**: Custom scrollbar styling

#### Theme Switching

Users can switch themes in three ways:

1. **System Preference**: Automatically follows OS theme setting
2. **Manual Toggle**: Click theme toggle button to switch
3. **Persistent Choice**: Theme preference saved between sessions

#### Accessibility Features

- **High Contrast**: Maintains WCAG AA contrast ratios
- **Focus Indicators**: Clear focus states in both themes
- **Reduced Motion**: Respects user motion preferences
- **Print Styles**: Proper printing in both themes

## 🔧 Development

### Local Development

```bash
# Start development server
npm run dev

# Access application
http://localhost:5000
```

### Code Organization

#### Manager Pattern

Each manager follows a consistent pattern:

```javascript
class FeatureManager {
  constructor(app) {
    this.app = app;
    this.data = {};
  }

  init() {
    // Initialize manager
  }

  loadData() {
    // Load data from storage
  }

  saveData() {
    // Save data to storage
  }

  updateUI() {
    // Update UI elements
  }
}
```

#### Event Handling

Events are bound dynamically through the `EventBindingManager`:

```javascript
// Register event handlers
this.app.managers.getManager('eventBinding').bindEvents();

// Handle section-specific events
this.app.managers.getManager('uiUpdate').updateSection('experience');
```

#### Data Flow

1. **User Input** → Form fields trigger events
2. **Event Handling** → Managers process events
3. **Data Update** → Storage updated via UnifiedStorageManager
4. **UI Update** → UIUpdateManager refreshes display
5. **Validation** → Data validated before saving

### Testing

#### Manual Testing Checklist

- [ ] All tabs load correctly
- [ ] Data saves and loads properly
- [ ] Profile switching works
- [ ] Resume import functions
- [ ] Export formats generate correctly
- [ ] Mobile responsiveness
- [ ] Browser compatibility

#### Browser Testing

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 🚀 Performance Considerations

### Optimization Strategies

- **Lazy Loading**: Managers initialized on demand
- **Event Delegation**: Efficient event handling
- **Local Storage**: Fast client-side data access
- **Minimal DOM Updates**: Batch UI updates
- **Code Splitting**: Modular architecture for maintainability

### Memory Management

- **Manager Cleanup**: Proper disposal of event listeners
- **Data Cleanup**: Remove unused data from storage
- **Event Cleanup**: Unbind events when switching tabs

## 🔒 Security

### Client-Side Security

- **Input Validation**: All user input validated
- **XSS Prevention**: Sanitize user-generated content
- **CSRF Protection**: Token-based request validation
- **Content Security Policy**: Restrict script execution

### Data Privacy

- **Local Storage**: Data stays on user's device
- **No Server Storage**: Optional server persistence only
- **Export Control**: User chooses what to export
- **Address Privacy**: Street addresses excluded from exports

## 📱 Responsive Design

### Breakpoints

- **Mobile**: ≤767px
- **Tablet**: 768px-991px
- **Desktop**: ≥992px

### Mobile Optimizations

- **Touch Targets**: Minimum 44px touch areas
- **Navigation**: Collapsible sidebar
- **Forms**: Optimized for mobile input
- **Performance**: Reduced animations on mobile

## 🎯 Accessibility

### WCAG Compliance

- **Keyboard Navigation**: Full keyboard accessibility
- **Screen Reader Support**: Semantic HTML and ARIA labels
- **Color Contrast**: High contrast color scheme
- **Focus Management**: Clear focus indicators

### User Preferences

- **Reduced Motion**: Respects user motion preferences
- **High Contrast**: Supports high contrast mode
- **Font Size**: Scalable typography
- **Touch Targets**: Adequate touch target sizes

## 🔄 State Management

### Data Flow Architecture

```
User Input → Event Handler → Manager → Storage → UI Update
     ↓           ↓           ↓         ↓         ↓
  Form Field → Event → Manager → localStorage → DOM Update
```

### Manager Communication

- **Direct Communication**: Managers can call each other
- **Event System**: Custom events for loose coupling
- **Data Sharing**: Shared data through app instance
- **State Synchronization**: Coordinated state updates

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

This frontend architecture provides a robust, maintainable, and scalable foundation for the Job Application Assistant, with clear separation of concerns and comprehensive feature management.
