# Dev-Inspector Browser Extension

## Project Context

🔍 **Project Summary: Dev Inspector Chrome Extension**

You're building a Chrome Extension for inspecting and mapping form-related elements on a web page, primarily to help create custom bookmarklets that autofill job application fields or other dynamic forms.

### ✅ Core Goals & Functionality

#### Interactive Inspection Panel

- Opens a floating panel (`dev-inspector-panel`) with controls to inspect, clear, import/export mappings, and view collected selectors
- The panel is dynamically injected and styled with custom CSS

#### Label & Input Mapping

- Automatically detects elements like `label`, `div`, `span`, `p`, or `h1–h6` that look like labels, and pairs them with adjacent `input`, `select`, or `textarea` elements
- Captures these pairs for mapping form data

#### Selector Strategy

- Uses a custom `getSelector()` function to generate selectors
- Prefers `tag:contains("text")` format for readability and flexibility over ID- or class-based selectors
- Cleans text by stripping special characters like `*` and `?`, and supports case-insensitive matching

#### Side Panel Logging

- Displays each label/input mapping in a draggable `log-entry` container with:
  - A key name (sanitized version of the label text)
  - The text-based selector
  - Options to remove or copy
- Duplicate selectors are flagged visually
- Log entries are hoverable and clickable to highlight corresponding elements on the main page and vice versa

#### Export/Import

- Mappings can be exported to JSON and re-imported later
- You want mappings to preserve order via drag-and-drop sorting
- Duplicate keys are handled by auto-appending a `_1`, `_2`, etc.

#### Highlighting System

- Different border styles for:
  - Hovered elements (orange dashed)
  - Selected elements (solid yellow)
  - Auto-detected/inspected elements (cyan outline)

#### Exclusions

- All elements inside the `dev-inspector-panel` are ignored during inspection
- Clicking "Remove" on a log entry removes the mapping instead of inspecting

#### Future Plans

- Use the label-to-input mappings to auto-generate bookmarklets that can map local storage values to dynamic job application fields using approximate text-based selectors

---

## Overview

Dev-Inspector is a browser extension that helps developers inspect and map web page elements for automation and testing purposes. It provides two modes of operation: **Selector Mode** and **Text Mode**, allowing users to capture CSS selectors or text labels for web elements.

**Primary Use Case**: Creating bookmarklets for autofilling job application forms by mapping form labels to input fields using text-based selectors.

## Features

### Core Functionality

- **Dual Mode Operation**: Switch between selector-based and text-based element detection
- **Real-time Element Highlighting**: Visual feedback when hovering over elements
- **Element Mapping**: Create key-value pairs mapping element identifiers to selectors/text
- **Export/Import**: Save and load element mappings as JSON files
- **Drag & Drop**: Reorder log entries using Sortable.js
- **Auto-scanning**: Automatically detect and log common form elements
- **Bookmarklet Preparation**: Optimized for generating autofill scripts

### Visual Features

- **Floating Panel**: Fixed position sidebar with dark theme
- **Element Highlighting**: Color-coded outlines for different states
- **Tooltips**: Temporary labels showing element information
- **Hover Effects**: Interactive feedback when hovering over log entries

## Architecture

### File Structure

```
my-extensions/
├── dev-inspector.js    # Main extension code
├── background.js       # Extension background script
├── manifest.json       # Extension manifest
└── Sortable.min.js     # Drag & drop library
```

### Code Organization

The main code is organized into functional sections within `dev-inspector.js`:

#### 1. Selector Utilities (`selector-utils.js` section)

```javascript
function getSelector(el)
```

- Generates CSS selectors for DOM elements
- Handles both selector and text modes
- Creates unique selectors using ID, class, or path-based approaches
- **Special Feature**: Prefers `tag:contains("text")` format for readability

#### 2. Panel UI (`panel-ui.js` section)

```javascript
function createInspectorPanel()
function injectInspectorStyles()
```

- Creates the floating inspector panel
- Injects CSS styles for highlighting and UI elements
- Manages panel positioning and styling

#### 3. Inspector Logic (`inspector-logic.js` section)

```javascript
function setupInspectorLogic(panel)
```

- Handles log entry creation and management
- Manages localStorage persistence
- Implements drag & drop functionality
- **Key Feature**: Sanitizes label text to create clean key names

#### 4. Main Application (`main.js` section)

- Initializes the extension
- Sets up event listeners
- Manages mode switching and global state

## Technical Implementation

### Mode System

#### Selector Mode

- **Activation**: Click on elements
- **Output**: CSS selectors (e.g., `#username`, `input.email-field`)
- **Use Case**: Traditional element selection for automation

#### Text Mode

- **Activation**: Focus on form elements (tab navigation)
- **Output**: Text labels (e.g., "Username", "Email Address")
- **Use Case**: Label-based element identification for bookmarklet generation

### Element Detection

#### Auto-scanning Algorithm

```javascript
function autoScanLabels(addEntry)
```

1. Queries common label elements: `label, div, span, p, h1-h6`
2. Filters by text content length (2-200 characters)
3. In text mode: checks for nearby input elements
4. Creates log entries for valid elements
5. **Special Logic**: Pairs labels with adjacent form inputs

#### Manual Selection

```javascript
function handler(ev)
```

- **Selector Mode**: Listens for `click` events
- **Text Mode**: Listens for `focusin` events
- Prevents processing when clicking on the inspector panel
- Generates appropriate selectors/text based on mode

### Highlighting System

#### Visual States

- **`.dev-inspector-highlight`**: Selected elements (solid cyan outline)
- **`.dev-inspector-hover`**: Hovered elements (orange dashed outline)
- **`.dev-inspector-active`**: Active log entries (solid yellow outline)

#### Performance Optimizations

```javascript
function highlightElementsByLabelText(labelText)
```

- Uses `TreeWalker` for efficient text node traversal
- Debounced execution (100ms delay)
- Prevents multiple simultaneous executions
- Excludes inspector panel elements

### Data Management

#### Log Entry Structure

```javascript
{
  key: "username_1",           // Sanitized label text with counter
  selector: "#username",       // CSS selector or text label
  element: HTMLElement         // Reference to DOM element
}
```

#### Key Generation Strategy

```javascript
function cleanKey(text)
```

- Strips special characters (`*`, `?`, etc.)
- Converts to lowercase
- Replaces spaces with underscores
- Auto-appends `_1`, `_2`, etc. for duplicates

#### Persistence

- **localStorage**: Saves mappings as `__selectorMap`
- **Export**: Downloads JSON file with all mappings
- **Import**: Loads mappings from JSON file
- **Order Preservation**: Drag & drop maintains mapping order

### Event Handling

#### Global Events

```javascript
document.addEventListener('click', handler, true);
document.addEventListener('focusin', handler, true);
```

- Uses event capturing (`true` parameter)
- Handles both selector and text modes
- Prevents event bubbling when needed
- **Exclusion**: Ignores all elements inside `dev-inspector-panel`

#### Panel Events

```javascript
logContainer.addEventListener('mouseover', ...);
logContainer.addEventListener('mouseout', ...);
```

- Manages hover highlighting
- Implements debouncing for performance
- Handles log entry interactions

## Performance Considerations

### Optimizations Implemented

1. **Debouncing**: Prevents excessive function calls during hover
2. **TreeWalker**: Efficient DOM traversal for text search
3. **Event Filtering**: Excludes inspector panel from global events
4. **Batch Operations**: Groups DOM manipulations
5. **Caching**: Avoids redundant queries

### Memory Management

- Clears timeouts and flags on mouse out
- Removes event listeners on panel close
- Uses `Set` for unique element collections
- Proper cleanup of temporary elements

## Usage Workflow

### Basic Usage for Job Application Forms

1. **Load Extension**: Navigate to job application page
2. **Select Text Mode**: Choose text mode for label-based detection
3. **Auto-scan**: Let the extension detect form labels automatically
4. **Manual Inspection**: Click or tab through form elements as needed
5. **Review Mappings**: Check captured label-to-input mappings in the panel
6. **Export Data**: Save mappings for bookmarklet generation

### Advanced Features

- **Edit Keys**: Click on key names to edit identifiers
- **Reorder Entries**: Drag and drop to organize mappings
- **Copy Selectors**: Use copy button for individual selectors
- **Bulk Operations**: Export/import entire mapping sets
- **Duplicate Detection**: Visual indicators for duplicate selectors

## Browser Compatibility

### Supported Features

- **ES6+**: Arrow functions, template literals, destructuring
- **DOM APIs**: TreeWalker, querySelector, classList
- **Web APIs**: localStorage, FileReader, Blob
- **CSS**: Flexbox, CSS Grid, custom properties

### Extension Requirements

- **Manifest V3**: Modern extension format
- **Content Scripts**: DOM manipulation capabilities
- **Permissions**: Active tab access for element inspection

## Troubleshooting

### Common Issues

1. **Flickering**: Usually caused by excessive DOM queries (fixed with debouncing)
2. **Missing Elements**: Check if elements are in shadow DOM or iframes
3. **Selector Conflicts**: Use more specific selectors or text mode
4. **Performance**: Reduce number of auto-scanned elements
5. **Form Detection**: Ensure form elements are properly paired with labels

### Debug Features

```javascript
window.__devInspector.toggleTextMode();
```

- Exposes debug functions to console
- Allows manual mode switching
- Useful for testing and development

## Future Enhancements

### Bookmarklet Integration

1. **Auto-generation**: Create bookmarklets from exported mappings
2. **Local Storage Mapping**: Map form fields to stored values
3. **Dynamic Form Support**: Handle dynamically loaded forms
4. **Validation**: Verify form field types and constraints

### Potential Improvements

1. **Shadow DOM Support**: Handle elements in shadow roots
2. **Iframe Detection**: Cross-frame element selection
3. **Selector Validation**: Verify selector uniqueness
4. **Bulk Selection**: Multi-element selection modes
5. **Integration APIs**: Direct integration with testing frameworks

### Code Maintainability

- Modular structure for easy feature addition
- Clear separation of concerns
- Comprehensive error handling
- Performance monitoring capabilities

## Documentation

- **AI-CHANGELOG.md**: This file documents all changes made by the AI pair programmer. It's organized by date and provides a summary of feature updates and bug fixes.
- **AI-TROUBLESHOOTING.md**: This file logs the troubleshooting steps taken by the AI. It's a reference for understanding what solutions have been attempted for various issues.
- **DESIGN_SYSTEM.md**: Contains the design principles, color palette, and styling guidelines for the extension's UI.

## Conclusion

Dev-Inspector provides a powerful, user-friendly interface for web element inspection and mapping, specifically optimized for creating bookmarklets that can autofill job application forms. Its dual-mode approach accommodates different automation strategies, while its performance optimizations ensure smooth operation even on complex web pages. The extension's modular architecture makes it easy to extend and maintain for future development needs, particularly for the goal of generating intelligent autofill bookmarklets.
