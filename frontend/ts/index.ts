// Main application entry point
import JobAutoFiller from './app.js';
import { initializeApp, initializeAppWithHandlers } from './appInitializer.js';

// Export the main application class
export { JobAutoFiller };

// Export initialization functions
export { initializeApp, initializeAppWithHandlers };

// Export all utilities
export * from '@utils/index';

// Export all managers
export * from '@managers/index';

// Export all sections
export * from '@sections/index';

// Default export for easy importing
export default JobAutoFiller;
