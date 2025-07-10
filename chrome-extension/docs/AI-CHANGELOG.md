# AI Changelog

This file documents all changes made by the AI pair programmer.

## June 23, 2025

### UI/UX

- Suppressed the 'Selection not allowed' warning when clicking on elements inside the side panel. Users will no longer see this message when interacting with the panel UI.
- Added a global guard in showNotification to prevent any notifications from appearing when the active element or event target is inside the side panel (#bat-panel). This ensures no warnings or info messages are shown for any side panel interaction.
- Suppressed notifications when deleting a log entry using the side panel delete (trash) button. No warning or info message will appear for this action.
- Fixed: Prevented the 'Selection not allowed' warning notification from appearing when the autofill or other panel header buttons are clicked. Updated the global click handler to ignore clicks on the panel header area.
- Fixed: Autofill button now stops event propagation, preventing the selection warning notification from appearing when clicked. Updated event handler to match other panel buttons.

## 2025-06-23

### Bugfix: Fixed autofill race conditions and incorrect key creation

- Fixed a race condition where the autofill logic for custom select/dropdown menus would fail. Increased the delay after clicking a dropdown trigger from 100ms to 300ms to give the UI sufficient time to render the options before the script attempts to select one. This resolves `"No matching option found"` errors.
- Fixed a bug where creating a mapping from a long label text would store a truncated or incomplete key. Implemented a new helper function (`getCleanLabelText`) to robustly extract the full, clean text from a label, ensuring mapping keys are always correct. This resolves `"No mappable element found"` errors.

### Bugfix: Fixed maximized JSON preview layout (Final)

- Fixed issue where maximized JSON preview was not full height due to a conflicting `max-height` property on the base element.
- Correctly positioned the restore button in the top-right corner as specified.

### Bugfix: Fixed JSON upload and display issues

- Fixed scope issue where `updateJsonPreview()` function was not accessible from file upload event listener
- Moved JSON management functions (`updateJsonPreview`, `saveJsonData`, `clearJsonData`) to global scope for proper accessibility
- Simplified file upload logic to use the global `saveJsonData` function instead of duplicating storage logic
- Ensured JSON data is properly saved to both chrome.storage and localStorage when uploaded
- Fixed issue where uploaded JSON content was not showing up in the preview textarea
- Added proper error handling and null checks for JSON preview element

### Feature: Enhanced JSON data querying with dot notation and value search

- Added advanced JSON search functionality that supports both dot notation path queries and value-based searches
- Implemented debounced search (300ms delay) to prevent janky UX during typing
- Added search suggestions dropdown that shows up to 10 matching results with path, value, and match type
- Created search mode toggle button (Path/Value/Both) with visual indicators for current mode
- Enhanced mapping inputs to automatically detect dot notation vs search queries
- Added comprehensive JSON data persistence using both chrome.storage and localStorage for redundancy
- Improved file upload functionality to save to both storage types
- Added smart input handling that shows suggestions for search queries but not for dot notation paths
- Implemented recursive JSON search that traverses nested objects and arrays
- Added visual feedback for search results with color-coded path and value display
- Enhanced CSS styling for search toggle button, suggestions dropdown, and improved mapping input layout
- Search suggestions are clickable and automatically populate the mapping input with the selected path
- Added proper event handling to close suggestions when clicking outside the mapping area

### Feature: Added dismissible notification messages with X button

- Added an "X" button to all notification messages that allows users to manually dismiss them
- Notifications still auto-dismiss after 3 seconds as before
- The X button is positioned on the right side of the notification with proper styling
- Added hover and focus states for better accessibility and user experience
- Notification layout now uses flexbox to properly position content and dismiss button
- Maintains all existing notification types (info, success, warning, error) with their respective colors

### Bugfix: Fixed mapping UI not showing input and save buttons after mode changes

- Replaced setTimeout with Promise-based timing for better control over mapping UI enhancement
- Added proper re-enhancement of mapping UI after mode changes to ensure new log entries get mapping inputs
- Created ensureMappingUI function that properly handles both enhancement and visibility state
- Fixed race condition where new entries were added before mapping enhancement could run
- Added multiple timing approaches (immediate, delayed, and multiple retries) to ensure mapping inputs are created
- Enhanced showInlineMappingInputs to also create mapping inputs for entries that don't have them yet
- Made ensureMappingUI globally accessible and called it from addEntry function for immediate enhancement
- Mapping inputs and save buttons now properly appear when tapping "Map Data" button after changing modes

### Feature: Restrict element selection and instructional notifications

- Users can now only select valid elements based on the current mode (text or selector).
- In text mode, only label-like elements with a sibling or child input-like element are selectable.
- In selector mode, only input, select, or textarea elements are selectable.
- Invalid selections show an instructional notification explaining what is allowed.

### Feature: More user-friendly instructional notifications for invalid selections

- Notification messages for invalid selections are now written in layman's terms, avoiding technical tag names and providing clearer instructions for non-technical users.

### Feature: Dynamic mode and instruction messaging in the panel

- The message area above the selectors now clearly shows the current mode and provides layman's instructions for what to do, updating automatically when the mode changes.

### Feature: Prevent selection or highlighting of reCAPTCHA elements

- The extension now detects and blocks attempts to select or highlight reCAPTCHA widgets, showing a notification to the user instead.

### Bugfix: Mode instruction message now updates when toggling modes via the UI

- The message area above the selectors now updates immediately when the user changes modes using the toggle button, ensuring the instructions always match the current mode.

### Bugfix: Extended reCAPTCHA protection to hover/highlight logic

- The extension now also prevents hover and highlight effects on reCAPTCHA elements, not just selection, for a more robust user experience.

### Bugfix: Prevented auto-scan from adding reCAPTCHA elements to the log

- The auto-scan logic now skips reCAPTCHA elements, ensuring they are never added to the log even during batch scanning.

### Bugfix: Prevented errors from null panel and duplicate useTextMode declaration

- Added a null check for panel before calling panel.contains in the click handler to prevent TypeError.
- Ensured useTextMode is only declared once at the top level to prevent SyntaxError.

### Bugfix: Restored IIFE wrapper for extension encapsulation and re-initialization

- Wrapped the entire dev-inspector.js file in an IIFE (Immediately Invoked Function Expression) and ensured init() is called at the end.
- This prevents global scope pollution and allows the extension to reopen the side panel after closing it.

### Feature: Selector Mode Hover Highlight Fix

- Fixed an issue where, in selector mode, hovering over a log entry did not highlight the corresponding main page element(s), and hovering over a main page element did not highlight the corresponding log entry. Now, highlights are shown in both directions, matching the behavior of text mode.

### Feature: Improved light mode theming for the dev-inspector panel

- Fixed top button row to use a lighter background and border in light mode.
- Updated all icon buttons for better contrast and lighter backgrounds in light mode.
- Enhanced the message area (bat-callout) with a more contrasting background and text color in light mode.
- Improved button contrast in the JSON data area.
- Ensured all button text and icons have sufficient contrast in light mode.
- No changes to dark mode theming.

### Bugfix: Fixed invalid selection message when clicking mode switcher button

- Added event.preventDefault() and event.stopPropagation() to all panel button click handlers
- Added additional protection in main click handler to exclude button-like elements
- Fixed race condition where panel button clicks were being processed by the element selection logic
- This prevents the "Invalid selection" notification from appearing when clicking panel buttons

### Bugfix: Fixed dismiss button not working due to click handler exclusion

- The main click handler was excluding all clicks on `.bat-notification` elements, preventing the dismiss button from working
- Modified the exclusion logic to allow clicks on `.bat-notification-dismiss` buttons while still preventing clicks on other parts of notifications
- This was the root cause of the dismiss button not responding to clicks
- Added notification cleanup to dispose() function to ensure clean state when reopening panel
- Added debug logging to showNotification function to help troubleshoot dismiss button issues

### Feature: Enhanced the input-finding logic in dev-inspector.js to robustly support autofill for custom select components (e.g., those using <input role="combobox">) and other input-like elements by label text. The update improves mapping and autofill reliability for modern web forms.

### Expanded the GOV_SYNONYMS table in dev-inspector.js to include a comprehensive set of government/compliance dropdown options and their possible synonyms for robust autofill and matching.

### Removed all logic and styles related to the `.bat-active` class from dev-inspector.js and dev-inspector-styles.css to simplify highlight management and prevent main page/side panel sync issues.

### Improved the warning notification for invalid text selection in dev-inspector.js. The message now clearly instructs users to select a form field or a label associated with an input field, making the UI more user-friendly and reducing confusion.

### Updated the dispose function to remove all .bat-highlight, .bat-hover, and .bat-notification elements from the main page when the side panel is closed. This prevents extension overlays from blocking user interaction after the panel is closed. (Closes PRD task)

### Fixed log entry ordering: log entries are now inserted into the side panel in the order they appear in the DOM, restoring the expected behavior. (Closes PRD task)

### Fixed regression: label-like and input-like elements can now be added to the side panel if they have an associated input, using robust association logic. (Closes PRD task)

### Improved getSelector to generate unique selectors for input-like fields by including the closest parent with an ID and/or :nth-of-type. This prevents multiple elements from being selected/highlighted and resolves the issue with ambiguous selectors for custom fields.

### Clarified getSelector logic: input-like fields now always use #id if present, and only fall back to a unique path if no ID exists. Class names are no longer used for selector generation for input-like fields, preventing accidental selection of multiple elements.

### Fixed label-like highlight logic: now normalizes and uses a contains/includes match between the side panel log-entry and main page element text, making highlighting robust to whitespace and formatting differences. Input-like fields still use exact selector match.

### Improved label-like highlight debug logging: now only logs mainTextNormalized, sidePanelTextNormalized, and isMatched for the first match, reducing console noise and making matching logic easier to debug.

### Updated normalization for label-like matching: now strips question marks (?), in addition to \* and :, so main page and side panel text normalization are consistent and matching is reliable for labels with punctuation.

### Explicitly called showInlineMappingInputs() after auto-scan in dev-inspector.js to ensure mapping fields (inputs with autocomplete) are always visible for all selectors after scanning.

### Exposed showInlineMappingInputs on window and updated autoScanPage to call window.showInlineMappingInputs() to ensure mapping fields are always visible after auto-scan.

## 2025-06-22

### Bugfix: Fixed autofill race conditions and incorrect key creation

- Fixed a race condition where the autofill logic for custom select/dropdown menus would fail. Increased the delay after clicking a dropdown trigger from 100ms to 300ms to give the UI sufficient time to render the options before the script attempts to select one. This resolves `"No matching option found"` errors.
- Fixed a bug where creating a mapping from a long label text would store a truncated or incomplete key. Implemented a new helper function (`getCleanLabelText`) to robustly extract the full, clean text from a label, ensuring mapping keys are always correct. This resolves `"No mappable element found"` errors.

### Bugfix: Fixed maximized JSON preview layout (Final)

- Fixed issue where maximized JSON preview was not full height due to a conflicting `max-height` property on the base element.
- Correctly positioned the restore button in the top-right corner as specified.

### Bugfix: Fixed JSON upload and display issues

- Fixed scope issue where `updateJsonPreview()` function was not accessible from file upload event listener
- Moved JSON management functions (`updateJsonPreview`, `saveJsonData`, `clearJsonData`) to global scope for proper accessibility
- Simplified file upload logic to use the global `saveJsonData` function instead of duplicating storage logic
- Ensured JSON data is properly saved to both chrome.storage and localStorage when uploaded
- Fixed issue where uploaded JSON content was not showing up in the preview textarea
- Added proper error handling and null checks for JSON preview element

### Feature: Enhanced JSON data querying with dot notation and value search

- Added advanced JSON search functionality that supports both dot notation path queries and value-based searches
- Implemented debounced search (300ms delay) to prevent janky UX during typing
- Added search suggestions dropdown that shows up to 10 matching results with path, value, and match type
- Created search mode toggle button (Path/Value/Both) with visual indicators for current mode
- Enhanced mapping inputs to automatically detect dot notation vs search queries
- Added comprehensive JSON data persistence using both chrome.storage and localStorage for redundancy
- Improved file upload functionality to save to both storage types
- Added smart input handling that shows suggestions for search queries but not for dot notation paths
- Implemented recursive JSON search that traverses nested objects and arrays
- Added visual feedback for search results with color-coded path and value display
- Enhanced CSS styling for search toggle button, suggestions dropdown, and improved mapping input layout
- Search suggestions are clickable and automatically populate the mapping input with the selected path
- Added proper event handling to close suggestions when clicking outside the mapping area

### Feature: Added dismissible notification messages with X button

- Added an "X" button to all notification messages that allows users to manually dismiss them
- Notifications still auto-dismiss after 3 seconds as before
- The X button is positioned on the right side of the notification with proper styling
- Added hover and focus states for better accessibility and user experience
- Notification layout now uses flexbox to properly position content and dismiss button
- Maintains all existing notification types (info, success, warning, error) with their respective colors

### Bugfix: Fixed mapping UI not showing input and save buttons after mode changes

- Replaced setTimeout with Promise-based timing for better control over mapping UI enhancement
- Added proper re-enhancement of mapping UI after mode changes to ensure new log entries get mapping inputs
- Created ensureMappingUI function that properly handles both enhancement and visibility state
- Fixed race condition where new entries were added before mapping enhancement could run
- Added multiple timing approaches (immediate, delayed, and multiple retries) to ensure mapping inputs are created
- Enhanced showInlineMappingInputs to also create mapping inputs for entries that don't have them yet
- Made ensureMappingUI globally accessible and called it from addEntry function for immediate enhancement
- Mapping inputs and save buttons now properly appear when tapping "Map Data" button after changing modes

### Feature: Restrict element selection and instructional notifications

- Users can now only select valid elements based on the current mode (text or selector).
- In text mode, only label-like elements with a sibling or child input-like element are selectable.
- In selector mode, only input, select, or textarea elements are selectable.
- Invalid selections show an instructional notification explaining what is allowed.

### Feature: More user-friendly instructional notifications for invalid selections

- Notification messages for invalid selections are now written in layman's terms, avoiding technical tag names and providing clearer instructions for non-technical users.

### Feature: Dynamic mode and instruction messaging in the panel

- The message area above the selectors now clearly shows the current mode and provides layman's instructions for what to do, updating automatically when the mode changes.

### Feature: Prevent selection or highlighting of reCAPTCHA elements

- The extension now detects and blocks attempts to select or highlight reCAPTCHA widgets, showing a notification to the user instead.

### Bugfix: Mode instruction message now updates when toggling modes via the UI

- The message area above the selectors now updates immediately when the user changes modes using the toggle button, ensuring the instructions always match the current mode.

### Bugfix: Extended reCAPTCHA protection to hover/highlight logic

- The extension now also prevents hover and highlight effects on reCAPTCHA elements, not just selection, for a more robust user experience.

### Bugfix: Prevented auto-scan from adding reCAPTCHA elements to the log

- The auto-scan logic now skips reCAPTCHA elements, ensuring they are never added to the log even during batch scanning.

### Bugfix: Prevented errors from null panel and duplicate useTextMode declaration

- Added a null check for panel before calling panel.contains in the click handler to prevent TypeError.
- Ensured useTextMode is only declared once at the top level to prevent SyntaxError.

### Bugfix: Restored IIFE wrapper for extension encapsulation and re-initialization

- Wrapped the entire dev-inspector.js file in an IIFE (Immediately Invoked Function Expression) and ensured init() is called at the end.
- This prevents global scope pollution and allows the extension to reopen the side panel after closing it.

### Feature: Selector Mode Hover Highlight Fix

- Fixed an issue where, in selector mode, hovering over a log entry did not highlight the corresponding main page element(s), and hovering over a main page element did not highlight the corresponding log entry. Now, highlights are shown in both directions, matching the behavior of text mode.

### Feature: Improved light mode theming for the dev-inspector panel

- Fixed top button row to use a lighter background and border in light mode.
- Updated all icon buttons for better contrast and lighter backgrounds in light mode.
- Enhanced the message area (bat-callout) with a more contrasting background and text color in light mode.
- Improved button contrast in the JSON data area.
- Ensured all button text and icons have sufficient contrast in light mode.
- No changes to dark mode theming.

### Bugfix: Fixed invalid selection message when clicking mode switcher button

- Added event.preventDefault() and event.stopPropagation() to all panel button click handlers
- Added additional protection in main click handler to exclude button-like elements
- Fixed race condition where panel button clicks were being processed by the element selection logic
- This prevents the "Invalid selection" notification from appearing when clicking panel buttons

### Bugfix: Fixed dismiss button not working due to click handler exclusion

- The main click handler was excluding all clicks on `.bat-notification` elements, preventing the dismiss button from working
- Modified the exclusion logic to allow clicks on `.bat-notification-dismiss` buttons while still preventing clicks on other parts of notifications
- This was the root cause of the dismiss button not responding to clicks
- Added notification cleanup to dispose() function to ensure clean state when reopening panel
- Added debug logging to showNotification function to help troubleshoot dismiss button issues

### Feature: Enhanced the input-finding logic in dev-inspector.js to robustly support autofill for custom select components (e.g., those using <input role="combobox">) and other input-like elements by label text. The update improves mapping and autofill reliability for modern web forms.

### Expanded the GOV_SYNONYMS table in dev-inspector.js to include a comprehensive set of government/compliance dropdown options and their possible synonyms for robust autofill and matching.

### Removed all logic and styles related to the `.bat-active` class from dev-inspector.js and dev-inspector-styles.css to simplify highlight management and prevent main page/side panel sync issues.

### Improved the warning notification for invalid text selection in dev-inspector.js. The message now clearly instructs users to select a form field or a label associated with an input field, making the UI more user-friendly and reducing confusion.
