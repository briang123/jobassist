// App initialization and global handler setup
import { attachSectionHandlers, handleResumeImportChoice } from './utils/sectionHandlers.js';

// Type for the JobAutoFiller class constructor
type JobAutoFillerConstructor = new () => any;

/**
 * Initialize the application when DOM is loaded
 * @param JobAutoFillerClass - The JobAutoFiller class constructor
 */
export function initializeApp(JobAutoFillerClass: JobAutoFillerConstructor): void {
  try {
    window.app = new JobAutoFillerClass();

    // Attach section-specific functions to window.app
    attachSectionHandlers(window.app);
  } catch (error) {
    console.error('Failed to initialize application:', error);
    throw new Error(
      `Application initialization failed: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

/**
 * Initialize the application when DOM is loaded
 * @param JobAutoFillerClass - The JobAutoFiller class constructor
 */
export function initializeAppWithHandlers(JobAutoFillerClass: JobAutoFillerConstructor): void {
  try {
    window.app = new JobAutoFillerClass();

    // Attach section-specific functions to window.app
    attachSectionHandlers(window.app);

    // Attach global handlers
    window.handleResumeImportChoice = handleResumeImportChoice;
  } catch (error) {
    console.error('Failed to initialize application with handlers:', error);
    throw new Error(
      `Application initialization failed: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}
