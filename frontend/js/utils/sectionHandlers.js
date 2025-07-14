// Section-specific global handlers for HTML onclick handlers
// These functions are attached to window.app for use in HTML templates

import {
  addEducationEntry,
  addInitialEducation,
  collectEducationData,
  getEducationPreviewHTML,
  removeEducationEntry,
  renderEducationEntries,
} from '../sections/education.js';

import {
  addExperienceEntry,
  removeExperienceEntry,
  renderExperienceEntries,
  toggleCurrentJob,
} from '../sections/experience.js';

import { addSkillCategory, removeSkillCategory } from '../sections/skills.js';

/**
 * Attach all section handlers to the app instance
 * @param {JobAutoFiller} app - The main app instance
 */
export function attachSectionHandlers(app) {
  // Skills handlers
  app.removeSkillCategory = (button) => removeSkillCategory(app, button);
  app.addSkillCategory = () => addSkillCategory(app);

  // Experience handlers
  app.removeExperienceEntry = (button) =>
    removeExperienceEntry(app, button.closest('.experience-entry'));
  app.toggleCurrentJob = (checkbox) => toggleCurrentJob(app, checkbox);
  app.renderExperienceEntries = () => renderExperienceEntries(app);
  app.addExperienceEntry = () => addExperienceEntry(app);

  // Education handlers
  app.addEducationEntry = () => addEducationEntry(app);
  app.addInitialEducation = () => addInitialEducation(app);
  app.removeEducationEntry = (button) => removeEducationEntry(app, button);
  app.renderEducationEntries = () => renderEducationEntries(app);
  app.collectEducationData = () => collectEducationData(app);
  app.getEducationPreviewHTML = (extractedData) => getEducationPreviewHTML(extractedData, app);
}

/**
 * Global handler for resume import choice modal
 * @param {string} action - The action to perform
 */
export function handleResumeImportChoice(action) {
  if (window.app && window.app.managers.import) {
    window.app.managers.import.handleResumeImportChoice(action);
  }
}
