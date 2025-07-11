// Section handlers for the app

import { addEducationEntry, removeEducationEntry } from '../sections/education.js';
import {
  addExperienceEntry,
  moveExperienceDown,
  moveExperienceUp,
  removeExperienceEntry,
  renderExperienceEntries,
  toggleCurrentJob,
} from '../sections/experience.js';
import {
  addSkillCategory,
  moveSkillCategoryDown,
  moveSkillCategoryUp,
  removeSkillCategory,
} from '../sections/skills.js';

// Type declarations for the global app instance
declare global {
  interface Window {
    app: AppInstance;
    handleResumeImportChoice: (action: string) => void;
  }
}

// Interface for app instance with section handlers
interface AppInstance {
  data: {
    experience?: any[];
    education?: any[];
    skills?: any;
  };
  currentProfile?: string;
  profiles?: Record<string, any>;
  managers?: {
    import?: {
      handleResumeImportChoice: (action: string) => void;
    };
  };
  collectData: () => void;
  saveToLocalStorage: () => void;
  applyExtractedData: (data: any) => void;
  moveSkillCategoryDown: (button: HTMLElement) => void;
  moveSkillCategoryUp: (button: HTMLElement) => void;
  removeSkillCategory: (button: HTMLElement) => void;
  addSkillCategory: () => void;
  moveExperienceUp: (button: HTMLElement) => void;
  moveExperienceDown: (button: HTMLElement) => void;
  removeExperienceEntry: (button: HTMLElement) => void;
  toggleCurrentJob: (checkbox: HTMLInputElement) => void;
  renderExperienceEntries: () => void;
  addExperienceEntry: () => void;
  removeEducationEntry: (button: HTMLElement) => void;
  addEducationEntry: () => void;
}

/**
 * Attach all section handlers to the app instance
 * @param app - The main app instance
 */
export function attachSectionHandlers(app: AppInstance): void {
  // Skills handlers
  app.moveSkillCategoryDown = (button: HTMLElement) =>
    moveSkillCategoryDown(app, button as HTMLButtonElement);
  app.moveSkillCategoryUp = (button: HTMLElement) =>
    moveSkillCategoryUp(app, button as HTMLButtonElement);
  app.removeSkillCategory = (button: HTMLElement) =>
    removeSkillCategory(app, button as HTMLButtonElement);
  app.addSkillCategory = () => addSkillCategory(app);

  // Experience handlers
  app.moveExperienceUp = (button: HTMLElement) =>
    moveExperienceUp(app, button.closest('.experience-entry') as HTMLElement);
  app.moveExperienceDown = (button: HTMLElement) =>
    moveExperienceDown(app, button.closest('.experience-entry') as HTMLElement);
  app.removeExperienceEntry = (button: HTMLElement) =>
    removeExperienceEntry(app, button.closest('.experience-entry') as HTMLElement);
  app.toggleCurrentJob = (checkbox: HTMLInputElement) => toggleCurrentJob(app, checkbox);
  app.renderExperienceEntries = () => renderExperienceEntries(app);
  app.addExperienceEntry = () => addExperienceEntry(app);

  // Education handlers
  app.removeEducationEntry = (button: HTMLElement) =>
    removeEducationEntry(app, button as HTMLButtonElement);
  app.addEducationEntry = () => addEducationEntry(app);
}

/**
 * Global handler for resume import choice modal
 * @param action - The action to perform
 */
export function handleResumeImportChoice(action: string): void {
  if (window.app && window.app.managers?.import) {
    window.app.managers.import.handleResumeImportChoice(action);
  }
}
