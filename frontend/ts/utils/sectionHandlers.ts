// Section handlers for the app

import { addEducationEntry, removeEducationEntry } from '@sections/education';
import {
  addExperienceEntry,
  moveExperienceDown,
  moveExperienceUp,
  removeExperienceEntry,
  renderExperienceEntries,
  toggleCurrentJob,
} from '@sections/experience';
import {
  addSkillCategory,
  moveSkillCategoryDown,
  moveSkillCategoryUp,
  removeSkillCategory,
} from '@sections/skills';

// Type declarations for the global app instance
declare global {
  interface Window {
    app: Record<string, unknown>;
    handleResumeImportChoice: (action: string) => void;
  }
}

/**
 * Attach all section handlers to the app instance
 * @param app - The main app instance
 */
export function attachSectionHandlers(app: Record<string, unknown>): void {
  // Skills handlers
  (app as any).moveSkillCategoryDown = (button: HTMLElement) =>
    moveSkillCategoryDown(app as any, button as HTMLButtonElement);
  (app as any).moveSkillCategoryUp = (button: HTMLElement) =>
    moveSkillCategoryUp(app as any, button as HTMLButtonElement);
  (app as any).removeSkillCategory = (button: HTMLElement) =>
    removeSkillCategory(app as any, button as HTMLButtonElement);
  (app as any).addSkillCategory = () => addSkillCategory(app as any);

  // Experience handlers
  (app as any).moveExperienceUp = (button: HTMLElement) =>
    moveExperienceUp(app as any, button.closest('.experience-entry') as HTMLElement);
  (app as any).moveExperienceDown = (button: HTMLElement) =>
    moveExperienceDown(app as any, button.closest('.experience-entry') as HTMLElement);
  (app as any).removeExperienceEntry = (button: HTMLElement) =>
    removeExperienceEntry(app as any, button.closest('.experience-entry') as HTMLElement);
  (app as any).toggleCurrentJob = (checkbox: HTMLInputElement) =>
    toggleCurrentJob(app as any, checkbox);
  (app as any).renderExperienceEntries = () => renderExperienceEntries(app as any);
  (app as any).addExperienceEntry = () => addExperienceEntry(app as any);

  // Education handlers
  (app as any).removeEducationEntry = (button: HTMLElement) =>
    removeEducationEntry(app as any, button as HTMLButtonElement);
  (app as any).addEducationEntry = () => addEducationEntry(app as any);
}

/**
 * Global handler for resume import choice modal
 * @param action - The action to perform
 */
export function handleResumeImportChoice(action: string): void {
  if (window.app && (window.app as any).managers?.import) {
    (window.app as any).managers.import.handleResumeImportChoice(action);
  }
}
