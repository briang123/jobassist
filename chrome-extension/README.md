# Job Application Assistant Chrome Extension

A powerful Chrome extension designed to streamline job application processes by automatically detecting, mapping, and autofilling web forms. This extension works in conjunction with the Job Application Assistant web application to provide seamless form automation.

## 🎯 Overview

The Chrome Extension is a **Work in Progress** that will provide advanced form inspection and autofill capabilities for job applications. It's designed to work with the data exported from the main Job Application Assistant web application.

### Key Features (Planned)

- **Form Element Detection**: Automatically identify input fields, labels, and form controls
- **Data Mapping**: Map your job application data to form fields
- **Smart Autofill**: Automatically fill forms using your stored data
- **Government Form Support**: Specialized handling for government and compliance forms
- **Privacy-First**: All data stays on your device, no external servers

## 📋 Current Status

**⚠️ Work in Progress**

This Chrome Extension is currently under development. The core infrastructure is in place, but the full autofill functionality is still being implemented.

### What's Available Now

- **Form Inspection**: Detect and highlight form elements
- **Element Mapping**: Create mappings between form fields and data
- **Export/Import**: Save and load element mappings
- **Development Tools**: Advanced inspection panel for developers

### What's Coming Soon

- **Autofill Functionality**: Automatic form filling with your data
- **Data Integration**: Seamless connection with the web application
- **Government Form Support**: Specialized handling for compliance forms
- **User-Friendly Interface**: Simplified UI for end users

## 🚀 Installation

### Development Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd jobassist/chrome-extension
   ```

2. **Load in Chrome**

   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked"
   - Select the `chrome-extension` folder

3. **Verify Installation**
   - The extension icon should appear in your Chrome toolbar
   - Click the icon to activate the inspector panel

### Production Installation

_Coming soon - the extension will be available on the Chrome Web Store_

## 🎮 Usage

### Basic Operation

1. **Navigate to a job application form**

   - Go to any job application website
   - Look for forms with input fields

2. **Activate the Extension**

   - Click the extension icon in your Chrome toolbar
   - The inspector panel will appear on the right side

3. **Inspect Form Elements**

   - Click on form fields to add them to the inspector
   - Use "Auto-scan page" to detect all form elements automatically
   - Elements will be highlighted and added to the side panel

4. **Map Your Data**
   - In the inspector panel, map your job application data to form fields
   - Use the JSON preview to see your available data
   - Create mappings between form selectors and your data fields

### Advanced Features

#### Element Detection Modes

**Selector Mode** (Default)

- Click on elements to capture CSS selectors
- Useful for precise element targeting
- Generates selectors like `#email`, `input[name="phone"]`

**Text Mode**

- Focus on form elements to capture text labels
- Better for label-based form identification
- Captures text like "Email Address", "Phone Number"

#### Data Mapping

1. **Import Your Data**

   - Export data from the main Job Application Assistant
   - Import JSON data into the extension
   - Preview and edit your data in the inspector panel

2. **Create Mappings**

   - Select form elements on the page
   - Map them to your data fields
   - Use the synonym table for government forms

3. **Auto-fill Forms**
   - Click "Auto-fill" to populate forms with your data
   - Review and edit mappings as needed
   - Save mappings for future use

## 🏗️ Architecture

### File Structure

```
chrome-extension/
├── manifest.json              # Extension manifest
├── background.js              # Background service worker
├── dev-inspector.js           # Main extension logic
├── dev-inspector-styles.css   # Extension styles
├── Sortable.min.js            # Drag & drop library
├── fontawesome/               # Icon library
│   ├── all.min.css
│   └── webfonts/
└── docs/                      # Documentation
    ├── README.md
    ├── PRD.md
    ├── DESIGN_SYSTEM.md
    └── ...
```

### Core Components

#### Background Script (`background.js`)

- Handles extension activation
- Manages script injection
- Coordinates between extension and web pages

#### Inspector Script (`dev-inspector.js`)

- **Element Detection**: Identifies form elements and labels
- **Selector Generation**: Creates unique CSS selectors
- **Data Mapping**: Maps form fields to user data
- **UI Management**: Handles the inspector panel interface

#### Styling (`dev-inspector-styles.css`)

- **Panel Styling**: Dark theme inspector panel
- **Element Highlighting**: Color-coded element states
- **Responsive Design**: Adapts to different screen sizes

### Data Flow

```
User Data (JSON) → Extension → Form Detection → Mapping → Autofill
     ↓              ↓              ↓              ↓         ↓
Web App Export → Local Storage → Element Scan → Selectors → Form Fields
```

## 🔧 Development

### Prerequisites

- **Chrome Browser**: Latest version for development
- **JavaScript Knowledge**: ES6+ features
- **Chrome Extension APIs**: Familiarity with Manifest V3

### Development Setup

1. **Load Extension**

   ```bash
   # Navigate to chrome://extensions/
   # Enable Developer mode
   # Load unpacked → Select chrome-extension folder
   ```

2. **Make Changes**

   - Edit files in the `chrome-extension` directory
   - Reload the extension in Chrome
   - Test changes on target websites

3. **Debug**
   - Open Chrome DevTools
   - Check Console for extension logs
   - Use the inspector panel for debugging

### Key Development Files

#### `manifest.json`

```json
{
  "manifest_version": 3,
  "name": "Job Application Assistant",
  "version": "1.0",
  "permissions": ["scripting", "activeTab", "storage"],
  "host_permissions": ["<all_urls>"]
}
```

#### `dev-inspector.js`

- Main extension logic
- Element detection algorithms
- Data mapping functionality
- UI event handlers

### Testing

#### Manual Testing

1. Load extension in Chrome
2. Navigate to job application forms
3. Test element detection and mapping
4. Verify data persistence

#### Automated Testing

_Coming soon - unit tests and integration tests_

## 📊 Features

### Current Features

#### Form Element Detection

- **Auto-scanning**: Automatically detect form elements
- **Manual selection**: Click to add specific elements
- **Label detection**: Find associated labels for inputs
- **Element highlighting**: Visual feedback for selected elements

#### Data Management

- **JSON import/export**: Load and save your data
- **Mapping creation**: Map form fields to your data
- **Local storage**: Persistent data storage
- **Data preview**: View and edit your data

#### UI Features

- **Floating panel**: Non-intrusive inspector interface
- **Drag & drop**: Reorder mappings easily
- **Search functionality**: Find specific mappings
- **Responsive design**: Works on different screen sizes

### Planned Features

#### Autofill Functionality

- **Smart autofill**: Automatic form population
- **Government form support**: Specialized handling
- **Error handling**: Robust error recovery
- **Progress tracking**: Visual feedback during autofill

#### Data Integration

- **Web app sync**: Seamless data import
- **Profile support**: Multiple job profiles
- **Template system**: Reusable form mappings
- **Backup/restore**: Data backup functionality

#### Advanced Features

- **Fuzzy matching**: Intelligent field matching
- **Form validation**: Ensure data accuracy
- **Accessibility**: Screen reader support
- **Performance optimization**: Fast form processing

## 🔒 Security & Privacy

### Privacy-First Design

- **Local Storage**: All data stays on your device
- **No External Servers**: No data sent to external services
- **User Control**: You control what data is used
- **Transparent Operation**: Clear indication of what the extension does

### Security Features

- **Content Security Policy**: Restricted script execution
- **Permission Minimization**: Only necessary permissions
- **Data Validation**: Input sanitization and validation
- **Secure Communication**: HTTPS-only for any external calls

## 🐛 Troubleshooting

### Common Issues

#### Extension Not Loading

```bash
# Check Chrome extensions page
chrome://extensions/

# Verify Developer mode is enabled
# Check for error messages in console
```

#### Element Detection Issues

- **Clear browser cache**: Hard refresh the page
- **Check permissions**: Ensure extension has site access
- **Reload extension**: Disable and re-enable the extension

#### Data Mapping Problems

- **Verify JSON format**: Ensure data is valid JSON
- **Check field names**: Match exact field names
- **Clear and re-import**: Start with fresh data

### Debug Commands

#### Console Logging

```javascript
// Check if extension is loaded
console.log('Dev Inspector loaded');

// View stored data
chrome.storage.local.get(null, console.log);

// Test element detection
document.querySelectorAll('input, select, textarea');
```

#### Performance Monitoring

```javascript
// Monitor memory usage
console.log(performance.memory);

// Check for memory leaks
setInterval(() => {
  console.log('Memory usage:', performance.memory);
}, 5000);
```

## 📚 Documentation

### Additional Documentation

- **`docs/PRD.md`**: Product Requirements Document
- **`docs/DESIGN_SYSTEM.md`**: UI/UX Design Guidelines
- **`docs/AI-CHANGELOG.md`**: Development Changelog
- **`docs/AI-TROUBLESHOOTING.md`**: Troubleshooting Guide

### API Reference

#### Chrome Extension APIs Used

- **`chrome.scripting`**: Script injection
- **`chrome.storage`**: Data persistence
- **`chrome.action`**: Extension UI
- **`chrome.tabs`**: Tab management

#### DOM APIs Used

- **`document.querySelector`**: Element selection
- **`Element.getBoundingClientRect`**: Position detection
- **`MutationObserver`**: DOM change detection
- **`TreeWalker`**: Efficient DOM traversal

## 🤝 Contributing

### Development Guidelines

1. **Code Style**

   - Use ES6+ features
   - Follow Chrome Extension best practices
   - Add JSDoc comments for functions
   - Maintain consistent formatting

2. **Testing**

   - Test on multiple job application sites
   - Verify data persistence
   - Check performance impact
   - Test accessibility features

3. **Documentation**
   - Update README for new features
   - Document API changes
   - Add usage examples
   - Maintain changelog

### Getting Started

1. **Fork the repository**
2. **Create a feature branch**
3. **Make your changes**
4. **Test thoroughly**
5. **Submit a pull request**

## 📄 License

This Chrome Extension is part of the Job Application Assistant project and is licensed under the MIT License.

## 🙏 Acknowledgments

- **Chrome Extension APIs**: Google Chrome team
- **Font Awesome**: Icon library
- **Sortable.js**: Drag & drop functionality
- **Job Application Assistant**: Main web application

---

**Note**: This Chrome Extension is currently in development. Features and functionality may change as development progresses. For the latest updates, check the main project repository.
