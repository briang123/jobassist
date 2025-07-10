// App initialization and global handler setup
import { attachSectionHandlers, handleResumeImportChoice } from './utils/sectionHandlers.js';

// Type for the JobAutoFiller class constructor
type JobAutoFillerConstructor = new () => any;

// Extend Window interface to include app and global handlers
declare global {
  interface Window {
    app: Record<string, unknown>;
    handleResumeImportChoice: (action: string) => void;
  }
}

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
      `Application initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
    );
  }
}

/**
 * Setup global handlers that need to be available on window
 */
export function setupGlobalHandlers(): void {
  try {
    window.handleResumeImportChoice = handleResumeImportChoice;
  } catch (error) {
    console.error('Failed to setup global handlers:', error);
    throw new Error(
      `Global handler setup failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
    );
  }
}
