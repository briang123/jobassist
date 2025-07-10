# AI Troubleshooting Log

This file documents troubleshooting steps taken by the AI pair programmer.

## June 23, 2025

### UI/UX

- Issue: 'Selection not allowed' message appeared when clicking inside the side panel.
  - Solution: Updated the main click handler to fully exclude side panel elements from triggering the warning notification.
- Issue: Notifications were still appearing for some side panel actions.
  - Solution: Added a global guard in showNotification to block notifications if the active element or event target is inside the side panel (#bat-panel).
- Issue: Notifications were still shown when deleting a log entry via the side panel delete button.
  - Solution: Removed the showNotification call from the delete button handler so no notification is shown for this action.
- Issue: Selection warning notification appears after clicking autofill button
  - Cause: The global click handler did not properly exclude clicks on the panel header (toolbar buttons), so clicking autofill triggered the selection warning.
  - Solution: Updated the handler to ignore clicks on any element inside the .panel-header, preventing the warning from showing on autofill or other toolbar button clicks.
- Issue: Autofill button click still triggered selection warning notification
  - Cause: The autofill button did not stop event propagation, so the global click handler still saw the event and showed the warning.
  - Solution: Updated the autofill button event handler to call e.preventDefault() and e.stopPropagation(), matching the pattern used for other panel buttons.

## 2025-06-23

### Issue: User confusion when selecting invalid main page elements

- Updated the invalid selection notification in dev-inspector.js to be more user-friendly. The new message explains why the selection was rejected and instructs the user to select a form field or a label associated with an input field. This should reduce confusion and improve UX.

### Issue: Main page blocked by extension overlays after closing side panel

- Updated the dispose function to remove all .bat-highlight, .bat-hover, and .bat-notification elements from the main page when the side panel is closed. This ensures the user can interact with the main page without interference from the extension after closing the panel. (Resolved PRD issue)

### Issue: Log entries not ordered by DOM position in side panel

- Fixed log entry ordering so that new entries are inserted into the side panel in the order they appear in the DOM, matching user expectations and resolving the regression noted in the PRD.

### Issue: Unable to add label-like or input-like elements to side panel

- Fixed regression by updating the main click handler to use robust association logic (matching findInputByLabelText), so any label/input pair that is truly mappable can be added to the side panel. This resolves the PRD issue.

### Issue: Ambiguous selectors for input-like fields caused multiple elements to be selected/highlighted

- Fixed by updating getSelector to generate unique selectors using the closest parent with an ID and/or :nth-of-type, ensuring only the intended element is mapped and highlighted. This resolves the user experience issue for custom fields.

### Issue: Class-based selectors for input-like fields caused multiple elements to be selected

- Clarified getSelector logic so input-like fields always use #id if present, and only fall back to a unique path if no ID exists. This prevents accidental selection of multiple elements due to class-based selectors for input-like fields.

### Issue: Label-like highlight failed due to whitespace/formatting differences

- Fixed by normalizing and using a contains/includes match for label-like highlight logic, so highlighting works even if there are extra spaces or minor formatting differences. Input-like fields still use exact selector match.

### Issue: Label highlight normalization and punctuation

- Fixed: Label-like highlights now strip question marks (?) during normalization, so side panel and main page text match even if one contains ? and the other does not. This resolves mismatches due to punctuation.

### Issue: Mapping fields not visible after auto-scan

- Problem: After running auto-scan, the data mapping fields (inputs with autocomplete) were not always visible for selectors.
- Solution: Exposed showInlineMappingInputs on window and called it after auto-scan to guarantee mapping fields are shown for all selectors.

## 2025-06-22

### Issue: Mapping UI input and save buttons not appearing after mode changes

**Attempted Solutions:**

- **Step 1:** Identified that the mapping enhancement function was using setTimeout with race conditions, causing new entries to be added before mapping UI could be enhanced.

  - **Result:** Mapping inputs and save buttons were missing when users changed modes and then tapped "Map Data".
  - **Reasoning:** The timing issue prevented proper enhancement of new log entries.

- **Step 2:** Replaced setTimeout with Promise-based timing and created ensureMappingUI function for better control.

  - **Result:** Better control over when mapping enhancement occurs, reducing race conditions.
  - **Reasoning:** Promises provide more reliable timing than setTimeout for async operations.

- **Step 3:** Added proper re-enhancement of mapping UI after mode changes in the toggle button handler.

  - **Result:** New log entries created after mode changes now properly get mapping inputs.
  - **Reasoning:** Mode changes clear the log and add new entries, so mapping UI needs to be re-enhanced.

- **Step 4:** Exposed ensureMappingUI function globally for external use and ensured it handles both enhancement and visibility state.

  - **Result:** Mapping inputs and save buttons now properly appear when tapping "Map Data" button after changing modes.
  - **Reasoning:** Centralized function ensures consistent behavior and proper state management.

- **Step 5:** Added multiple timing approaches and enhanced showInlineMappingInputs to create mapping inputs for entries that don't have them yet.

  - **Result:** More robust solution that handles edge cases and ensures all entries get mapping inputs.
  - **Reasoning:** Multiple approaches provide redundancy and handle different timing scenarios.

- **Step 6:** Made ensureMappingUI globally accessible and called it from addEntry function for immediate enhancement.
  - **Result:** New entries get mapping inputs immediately when added, not just during batch operations.
  - **Reasoning:** Immediate enhancement prevents timing issues and ensures consistent behavior.

### Issue: Users could select elements that do not make sense for the current mode

**Attempted Solutions:**

- **Step 1:** Added logic to restrict selection to valid elements per mode (label-like with input for text mode, input-like for selector mode).

  - **Result:** Invalid selections are blocked and an instructional notification is shown.
  - **Reasoning:** Prevents user confusion and ensures only meaningful elements are logged/highlighted.

- **Step 2:** [Description of what was tried]
  - **Result:** [Outcome of the step]
  - **Reasoning:** [Why this step was taken]

### Issue: Notification messages were too technical for non-technical users

**Attempted Solutions:**

- **Step 1:** Updated instructional notification messages to use layman's terms and avoid technical tag names.
  - **Result:** Users now receive clearer, more accessible instructions when making invalid selections.
  - **Reasoning:** Improves usability for non-technical users and reduces confusion.

### Issue: Users could not easily tell what mode they were in or what to do next

**Attempted Solutions:**

- **Step 1:** Added a dynamic message area above the selectors that shows the current mode and provides clear, layman's instructions, updating automatically when the mode changes.
  - **Result:** Users now always know what mode they're in and what action to take.
  - **Reasoning:** Improves clarity and usability for all users, especially non-technical ones.

### Issue: Mode instruction message did not update when toggling modes via the UI

**Attempted Solutions:**

- **Step 1:** Called setCalloutMessage() in the toggle mode button's onclick handler so the message updates immediately when the user changes modes.
  - **Result:** The instruction message now always matches the current mode.
  - **Reasoning:** Prevents user confusion and ensures clear guidance at all times.

### Issue: Users could select or highlight reCAPTCHA elements, which are not mappable

**Attempted Solutions:**

- **Step 1:** Added detection for common reCAPTCHA patterns (class, id, iframe src) and blocked selection/highlighting, showing a notification instead.
  - **Result:** Users are now prevented from selecting or mapping reCAPTCHA widgets, reducing confusion and errors.
  - **Reasoning:** reCAPTCHA elements are not automatable and should not be included in mappings.

### Issue: reCAPTCHA elements could still be hovered or highlighted

**Attempted Solutions:**

- **Step 1:** Extended reCAPTCHA detection to the hover and highlight logic, so these elements are never visually affected by the extension.
  - **Result:** reCAPTCHA widgets are now fully ignored by all selection and highlight features.
  - **Reasoning:** Ensures a seamless and error-free experience for users on pages with reCAPTCHA.

### Issue: Auto-scan was adding reCAPTCHA elements to the log

**Attempted Solutions:**

- **Step 1:** Added a check in autoScanLabels to skip any candidate that matches reCAPTCHA patterns.
  - **Result:** reCAPTCHA elements are now fully excluded from the log, even during batch scanning.
  - **Reasoning:** Ensures the log only contains mappable, automatable fields.

### Issue: Errors from null panel and duplicate useTextMode declaration

**Attempted Solutions:**

- **Step 1:** Added a null check for panel before calling panel.contains in the click handler.
  - **Result:** Prevented TypeError when panel is null.
  - **Reasoning:** Ensures robust event handling even if panel is not initialized.
- **Step 2:** Ensured useTextMode is only declared once at the top level.
  - **Result:** Prevented SyntaxError from duplicate variable declaration.
  - **Reasoning:** Maintains proper variable scoping and prevents script errors.

### Issue: Extension could not reopen side panel after closing due to missing IIFE

**Attempted Solutions:**

- **Step 1:** Wrapped the entire dev-inspector.js file in an IIFE and ensured init() is called at the end.
  - **Result:** Extension now properly encapsulates variables and can reopen the side panel after closing.
  - **Reasoning:** IIFE prevents global scope pollution and allows clean re-initialization.

### Issue: Selector Mode Hover Highlight Not Working

- Investigated why hovering over log entries or main page elements in selector mode did not trigger highlights as expected.
- Identified that the event listeners for hover were not properly clearing and applying highlights in selector mode.
- Updated the logic in setupMainPageHoverToLog and setupLogEntryHoverHighlight to ensure highlights are applied and cleared correctly in both directions.
- Verified that the fix matches the behavior seen in text mode.

### Theming/Contrast Issues (Light Mode)

- **Issue:** Top button row, icon buttons, message area, JSON data area buttons, and button text/icons were too dark or lacked contrast in light mode.
- **What was tried:**
  - Updated the @media (prefers-color-scheme: light) section in styles.css to use lighter backgrounds and more contrasting text/icon colors for all relevant UI elements.
  - Ensured all button and icon styles in light mode provide sufficient contrast and visual clarity.
  - Left dark mode styles unchanged.
- **Result:** Light mode is now visually clear and accessible; all UI elements have proper contrast.

### Issue: Autofill not working for custom selects (e.g., <input role="combobox">) when mapping by label text

- **Symptoms:** Fields rendered as custom selects (not native <select>) were not being filled when using label text mapping.
- **What was tried:** Inspected the DOM structure and found that these fields use <input> with role="combobox" and are associated with labels via the for attribute.
- **Solution:** Updated the input-finding logic to recognize and map these custom input-like elements, using role attributes and improved fallback strategies. Now autofill works for these fields as well.

### Issue: Dropdown autofill not matching government/compliance options

- Expanded the GOV_SYNONYMS table in dev-inspector.js to include a wide range of synonyms for government and compliance dropdowns, improving autofill reliability for real-world forms.

### Issue: Main page and side panel highlight sync issues due to .bat-active

- Removed all .bat-active logic and styles. The complexity of removing .bat-active on log deletion led to out-of-sync highlights, so the feature was dropped for better UX and maintainability.

## Highlight/label matching debug output

- Updated debug log to only show mainTextNormalized, sidePanelTextNormalized, and isMatched for the first match, making it much easier to see why a highlight did or did not occur. No more full element dumps.
