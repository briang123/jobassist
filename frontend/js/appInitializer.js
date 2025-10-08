// App initialization and global handler setup
import { attachSectionHandlers, handleResumeImportChoice } from './utils/sectionHandlers.js';

// Feature Flags Configuration
const FEATURE_FLAGS = {
  CHROME_EXTENSION: false, // Set to false to hide chrome extension features
  HIDE_DEPRECATED_MODELS: true, // Set to true to hide deprecated AI models
};

/**
 * Apply feature flags to hide/show features based on configuration
 */
function applyFeatureFlags() {
  // Make feature flags globally accessible
  window.FEATURE_FLAGS = FEATURE_FLAGS;

  // Hide Chrome Extension features if disabled
  if (!FEATURE_FLAGS.CHROME_EXTENSION) {
    // Hide navigation menu item
    const chromeExtensionNavItem = document
      .querySelector('a[data-tab="chrome-extension"]')
      ?.closest('.nav-item');
    if (chromeExtensionNavItem) {
      chromeExtensionNavItem.style.display = 'none';
    }

    // Hide chrome extension tab content
    const chromeExtensionTab = document.getElementById('chrome-extension-tab');
    if (chromeExtensionTab) {
      chromeExtensionTab.style.display = 'none';
    }
  }
}

/**
 * Initialize the application when DOM is loaded
 * @param {Function} JobAutoFillerClass - The JobAutoFiller class constructor
 */
export function initializeApp(JobAutoFillerClass) {
  window.app = new JobAutoFillerClass();

  // Apply feature flags
  applyFeatureFlags();

  // Attach section-specific functions to window.app
  attachSectionHandlers(window.app);
}

/**
 * Setup global handlers that need to be available on window
 */
export function setupGlobalHandlers() {
  window.handleResumeImportChoice = handleResumeImportChoice;
}
