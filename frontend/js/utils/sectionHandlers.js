// Section-specific global handlers for HTML onclick handlers
// These functions are attached to window.app for use in HTML templates

import {
  moveSkillCategoryDown,
  moveSkillCategoryUp,
  removeSkillCategory,
  addSkillCategory,
} from '../sections/skills.js';

import {
  moveExperienceUp,
  moveExperienceDown,
  removeExperienceEntry,
  toggleCurrentJob,
  renderExperienceEntries,
  addExperienceEntry,
} from '../sections/experience.js';

import { removeEducationEntry, addEducationEntry } from '../sections/education.js';

/**
 * Attach all section handlers to the app instance
 * @param {JobAutoFiller} app - The main app instance
 */
export function attachSectionHandlers(app) {
  // Skills handlers
  app.moveSkillCategoryDown = (button) => moveSkillCategoryDown(app, button);
  app.moveSkillCategoryUp = (button) => moveSkillCategoryUp(app, button);
  app.removeSkillCategory = (button) => removeSkillCategory(app, button);
  app.addSkillCategory = () => addSkillCategory(app);

  // Experience handlers
  app.moveExperienceUp = (button) => moveExperienceUp(app, button.closest('.experience-entry'));
  app.moveExperienceDown = (button) => moveExperienceDown(app, button.closest('.experience-entry'));
  app.removeExperienceEntry = (button) =>
    removeExperienceEntry(app, button.closest('.experience-entry'));
  app.toggleCurrentJob = (checkbox) => toggleCurrentJob(app, checkbox);
  app.renderExperienceEntries = () => renderExperienceEntries(app);
  app.addExperienceEntry = () => addExperienceEntry(app);

  // Education handlers
  app.removeEducationEntry = (button) => removeEducationEntry(app, button);
  app.addEducationEntry = () => addEducationEntry(app);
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
