# Product Requirements Document (PRD)

## Product: Dev Inspector Chrome Extension

---

## 1. Overview

Dev Inspector is a Chrome extension designed to help users inspect, map, and autofill web forms—especially government and compliance forms—by identifying, highlighting, and managing input fields and their associated labels. It streamlines the application process for job seekers and assists developers and compliance teams in ensuring form compatibility and accessibility.

---

## 2. Goals

- Accelerate and simplify the process of filling out complex web forms, especially those with government/compliance requirements.
- Improve accuracy and reduce errors in form completion.
- Provide transparency and control over how data is mapped and autofilled.
- Enhance accessibility and usability for all users.

---

## 3. Key Features

- **Auto-Scan & Highlight:** Automatically detect and highlight all input fields, including label-like elements, on the main page.
- **Side Panel:** Display a side panel with a list of detected fields, their labels, and mapping controls.
- **Mapping UI:** Allow users to map JSON data fields to form fields, with inline editing and search.
- **Autofill:** Autofill form fields using uploaded or pasted JSON data, with robust normalization and synonym matching for select/dropdown fields.
- **Synonym Table:** Maintain a comprehensive synonym table (e.g., GOV_SYNONYMS) for government/compliance dropdowns to ensure reliable matching.
- **Editable JSON Preview:** Show and allow editing of the JSON data in the panel, with autosave and notifications.
- **Debug Logging:** Provide debug logs for autofill and mapping actions.
- **Accessibility:** Ensure the extension is accessible to users with disabilities.
- **Changelog & Troubleshooting:** Maintain AI-CHANGELOG.md and AI-TROUBLESHOOTING.md for workflow transparency.

---

## 4. User Stories

- **As a job seeker**, I want to quickly autofill government/compliance forms so I can apply to jobs more efficiently.
- **As a developer**, I want to see which fields are detected and how they are mapped so I can debug and improve form compatibility.
- **As a compliance officer**, I want to ensure that all required questions are present and that the form meets legal requirements.
- **As a user with a disability**, I want the extension to be accessible so I can use it with assistive technologies.

---

## 5. Non-Functional Requirements

- **Performance:** The extension should not noticeably slow down page load or interaction.
- **Security:** User data (including uploaded JSON) must not be sent to any external server.
- **Privacy:** No user data is collected or shared without explicit consent.
- **Compatibility:** Must work with the latest versions of Chrome and Chromium-based browsers.
- **Maintainability:** Code should be well-documented and easy to extend.

---

## 6. Additional Requirements (To Be Added)

- [x] As a user, when I tap on the Clear button in the JSON preview section, it will just clear the json from the preview window, not delete the json from local storage.
- [x] As a user, when I delete a selector from the side panel, the element on the main page should no longer be highlighted, so I know visually, on the main page, the element will not be filled.
- [x] As a user, when I delete a selector from the side panel, I should not see a notification message indicating that the type of element cannot be mapped or selected text is too short because no elements part of the side panel should be considered a main page element.
- [x] As a user, I should not be able to select an element on the main page, seeing a green notification message indicating that it was selected, then not see it in the side panel because I don't want to be confused. I think some label-like elements on the main page are being accepted that should not be since they don't have any children or sibling input-like elements.
- [x] As a user, when I close the side panel on a site (even though I may have it open on another site), I don't expect to see notifications or any highlights related to the Chrome extension because it's preventing me from using the main page once it's closed.
- [x] As a user, when I tap on an element on the main page I should see it added to the side panel in the order in which it appears in the DOM in relation to the other side panel log-entry items so that I can find the selectors in a predictive way. This was working before, but seems to have regressed.
- [x] As a user, I'm unable to click any label-like or input-like element on the main page where there is an associated input-like element, so I'm unable to add these to the side panel and map the data. This was working before, but has regressed.
- [x] As a user, when I select an input-like field (including custom dropdowns), only the intended element is highlighted/selected in the side panel, not multiple elements. This is achieved by generating unique selectors for each field.
- [x] As a user, when I tap on the auto-scan page button, it should load the appropriate selector fields (label-like, input-like) along with the data mapping fields so that I can immediately see what selectors need to be mapped.
- [x] As a user when I tap on the input-like or label-lik main page element to add to the side panel, I should see the data mapping fields so I can immediately see what selects need to be mapped.
- [ ] As a user, when I enter a value or select a value into a highlighted main page element, the highlight should disappear from the input-like and nearest label-like element.
- [ ] As a user, when I tap auto-fill button after data mapping values not coming from the JSON in local storage, the main page should auto-fill with those values and not see a message indicating that there aren't any data mappings because this is a negative user experience otherwise.
- [ ] As a user, when I select an input-like field and map data to it, I want to know what the associated label-like text is for that input field so I know what the selector is since there are times when the selector is generic and unidentifiable as to what it pertains to. I would like to see this text near the selector as a label.
- [ ] As a developer of the extension, I want the ability to select an input-like element on the main page and have the extension create a selector from its label-like element (and its associated text), so I can better understand the relationship between the label and the input element and help improve the app.
- [ ] As a user, I want the ability to add new data mappings for fields I complete and search against the new data that didn't previously exist in my data mapping so the extension is flexible for me.
- [ ] As a user, I want the ability to see any stale data mappings that were connected at one time, but no longer exist, so I can know what information might be missing. An example of this is if there is data mapping defined, but the data in the related object is missing.
- [ ] As a user, I should be able to see any stale data mappings for selectors with missing data, so I can ensure my mappings are current. (see LOCAL_STORAGE.md)
- [ ] As a user, I want the extension to have a fresh color palette and intuitive user experience
- [ ] As a user, I should have a way to delete all my data (data mappings and json data) from extension local storage and individual site local storage.
- [ ] As a user, when I tap on the auto-fill mapped fields button, it should load all the data mappings that were found on the current site so I can see the data that is getting applied.
- [ ] As a user, I would expect the extension to smartly determine whether there is a data mapping that would apply to the selector that is in the side panel, so that I know it will be auto-filled when I tap the auto-fill button.
- [ ] As a user, I want the extension to smart suggest possible data mappings when I add a selector to the side panel, so that my time is saved from having to work with it.
- [ ] As a user, I want the extension to let me auto-fill the fields on the page when I open the extension, so it's automated and I can save steps. This will basically auto load all the data mappings on the page and then auto-fill the page.
- [ ] As a developer, I want to offer this Chrome extension on its own for a small monthly service fee using Stripe because this offers the user a valuable service by saving them time.
- [ ] As a developer, I want to allow the user to enter an API key that maps to their web app so they get to use the Chrome Extension as an addition to their web app subscription.
- [x] As a user, I should be able to interact with dropdowns and other controls on the main page even when the side panel is open.
- [ ] Implement fuzzy matching for label-to-input association in autofill logic, using Levenshtein distance or similar, to improve robustness for real-world forms.
- [ ] Unify all normalization logic into a single normalizeText function for label, option, and highlighting matching, to reduce bugs and improve maintainability.

---

_This document is a living artifact and should be updated as new requirements and features are identified._
