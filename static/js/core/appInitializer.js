// App initialization and global handler setup
import { attachSectionHandlers, handleResumeImportChoice } from '../utils/sectionHandlers.js';

/**
 * Initialize the application when DOM is loaded
 * @param {Function} JobAutoFillerClass - The JobAutoFiller class constructor
 */
export function initializeApp(JobAutoFillerClass) {
  window.app = new JobAutoFillerClass();

  // Attach section-specific functions to window.app
  attachSectionHandlers(window.app);
}

/**
 * Setup global handlers that need to be available on window
 */
export function setupGlobalHandlers() {
  window.handleResumeImportChoice = handleResumeImportChoice;
}
