import type {
  CoverLetter,
  CustomField,
  Education,
  Experience,
  GovernmentData,
  Manager,
  PersonalInfo,
  ProfileData,
  SkillsData,
  UnemploymentData,
} from '../types/index';
import {
  addCopyButtonsToTextareas,
  addInitialEducation,
  addInitialExperience,
  copyToClipboard,
  CoverLetterManager,
  CustomFieldsManager,
  CustomPlaceholderManager,
  DataCollectionManager,
  DataImportExportManager,
  EventBindingManager,
  ExportManager,
  GovernmentQuestionsManager,
  ImportManager,
  initializeBackToTop,
  initializeResponsiveNavigation,
  ManagerRegistry,
  PersonalInfoManager,
  ProfileManager,
  ProfileOperations,
  ServerDataManager,
  showToast,
  UIUpdateCoordinator,
  UIUpdateManager,
  UnemploymentQuestionsManager,
} from './index';

// Import the specific types we need
import type {
  ExportSummary,
  GovernmentCategoryData,
  ValidationResult,
} from './sections/governmentQuestions';
import type { UnemploymentCategoryData } from './sections/unemploymentQuestions';

// Helper function to call manager methods
function callManagerMethod(manager: any, methodName: string, args: unknown[]): unknown {
  if (manager && typeof manager[methodName] === 'function') {
    return manager[methodName](...args);
  }
  return undefined;
}

// Import the minimal types from the section files
type MinimalAppInstance = {
  data: {
    experience?: Experience[];
  };
  copyToClipboard?: (element: HTMLElement) => void;
};

type MinimalEducationAppInstance = {
  data: {
    education?: Education[];
  };
};

// Type definitions for the main application
interface AppData {
  personal: PersonalInfo;
  experience: Experience[];
  education: Education[];
  skills: SkillsData;
  compliance: Record<string, string>;
  government: Record<string, string> | GovernmentData;
  unemployment: Record<string, string> | UnemploymentData;
  custom: Record<string, CustomField>;
  professionalSummary?: string;
}

interface DelegatedMethods {
  [key: string]: string;
}

// Window interface is already defined in sectionHandlers.ts

/**
 * Main application class for the Job Application Assistant.
 * Handles data management, UI coordination, and provides a proxy interface
 * for delegating method calls to appropriate manager classes.
 */
class JobAutoFiller {
  public data: AppData;
  public managers: ManagerRegistry;
  public lastJsonTree: unknown;

  // Add index signature to allow dynamic property access
  [key: string]: unknown;

  /**
   * Initializes the JobAutoFiller application with all required managers and data structures.
   * Sets up the manager registry, initializes data structures, and configures the global app instance.
   *
   * @description This constructor performs the following operations:
   * 1. Initializes the data object with default values
   * 2. Creates and registers all manager instances
   * 3. Sets up the global app instance for external access
   * 4. Loads initial data from localStorage
   * 5. Adds initial experience and education entries if none exist
   */
  constructor() {
    this.data = {
      personal: {},
      experience: [],
      education: [],
      skills: {},
      compliance: {},
      government: {},
      unemployment: {},
      custom: {},
      professionalSummary: '',
    };
    this.lastJsonTree = null;

    // Initialize managers
    const appInstance = this as unknown as Record<string, unknown>;
    this.managers = new ManagerRegistry(appInstance);

    // Register managers - pass appInstance to managers that need it
    this.managers.registerManager('profile', new ProfileManager() as unknown as Manager);
    this.managers.registerManager('personal', new PersonalInfoManager() as unknown as Manager);
    this.managers.registerManager(
      'government',
      new GovernmentQuestionsManager() as unknown as Manager,
    );
    this.managers.registerManager(
      'unemployment',
      new UnemploymentQuestionsManager() as unknown as Manager,
    );
    this.managers.registerManager('customFields', new CustomFieldsManager() as unknown as Manager);
    this.managers.registerManager(
      'coverLetter',
      new CoverLetterManager(appInstance) as unknown as Manager,
    );
    this.managers.registerManager('import', new ImportManager(appInstance) as unknown as Manager);
    this.managers.registerManager('export', new ExportManager(appInstance) as unknown as Manager);
    this.managers.registerManager(
      'dataCollection',
      new DataCollectionManager(appInstance) as unknown as Manager,
    );
    this.managers.registerManager(
      'dataImportExport',
      new DataImportExportManager(appInstance) as unknown as Manager,
    );
    this.managers.registerManager(
      'eventBinding',
      new EventBindingManager(appInstance) as unknown as Manager,
    );
    this.managers.registerManager(
      'uiUpdate',
      new UIUpdateManager(appInstance) as unknown as Manager,
    );
    this.managers.registerManager(
      'uiUpdateCoordinator',
      new UIUpdateCoordinator(appInstance) as unknown as Manager,
    );
    this.managers.registerManager(
      'serverData',
      new ServerDataManager(appInstance) as unknown as Manager,
    );
    this.managers.registerManager(
      'profileOperations',
      new ProfileOperations(appInstance) as unknown as Manager,
    );
    this.managers.registerManager(
      'customPlaceholder',
      new CustomPlaceholderManager(appInstance) as unknown as Manager,
    );

    // Initialize data
    (this as any).loadFromLocalStorage();

    // Add initial experience and education entries if none exist
    addInitialExperience(this as any);
    addInitialEducation(this as any);

    // Set up global app instance
    window.app = appInstance as any;
  }

  /**
   * Creates a proxy handler for the JobAutoFiller instance that enables method delegation.
   * This proxy system allows the application to dynamically route method calls to appropriate manager classes
   * based on the method name and context.
   *
   * @returns {ProxyHandler<JobAutoFiller>} A proxy handler with get, set, and has traps
   *
   * @description The proxy handler provides:
   * - Dynamic method delegation to appropriate managers
   * - Special handling for editItem and duplicateItem operations
   * - Error handling for failed method calls
   * - Property access control and validation
   */
  createAppProxyHandler(): ProxyHandler<JobAutoFiller> {
    return {
      get: (target: JobAutoFiller, prop: string | symbol) => {
        try {
          // If the property exists on the target itself, return it
          if (prop in target) {
            return (target as any)[prop];
          }

          // Special handling for editItem and duplicateItem
          if (prop === 'editItem' || prop === 'duplicateItem') {
            return this.createTypeBasedDelegator(target, prop as string);
          }

          // Handle method delegation - check if this is a method call that should be delegated
          const delegatedMethods: DelegatedMethods = {
            // Import/Export methods
            importProfileData: 'dataImportExport',
            uploadData: 'dataImportExport',
            uploadFile: 'import',
            storeResumeFile: 'import',
            displayExtractedDataPreview: 'import',
            applyExtractedData: 'import',
            applyAllExtractedData: 'import',
            clearExtractedDataPreview: 'import',
            applyExtractedResumeData: 'import',
            updateProfileWithResumeData: 'import',

            // Server data methods
            saveDataToServer: 'serverData',
            loadDataFromServer: 'serverData',
            loadSpecificFile: 'serverData',

            // Data collection methods
            collectData: 'dataCollection',
            saveToLocalStorage: 'dataCollection',
            loadFromLocalStorage: 'dataCollection',

            // UI update methods
            updateDataPreview: 'uiUpdate',
            populateFields: 'uiUpdate',
            updateProfileDisplay: 'uiUpdate',
            updateProfileStats: 'uiUpdate',
            populateProfileSelector: 'uiUpdate',
            switchTab: 'uiUpdate',
            addCopyButtonsToTextareas: 'uiUpdate',

            // Export methods
            populateExportProfileSelector: 'export',
            updateExportPreview: 'export',

            // Custom placeholder methods
            showAddCustomPlaceholderDialog: 'customPlaceholder',
            showManageCustomPlaceholdersDialog: 'customPlaceholder',

            // Cover letter methods
            createCoverLetter: 'coverLetter',
            createCoverLetterFromTemplate: 'coverLetter',
            createTemplate: 'coverLetter',
            toggleDefaultTemplate: 'coverLetter',
            removeTemplate: 'coverLetter',
            saveAsTemplate: 'coverLetter',
            removeCoverLetter: 'coverLetter',
            duplicateCoverLetter: 'coverLetter',
            refreshCoverLetterData: 'coverLetter',
            refreshAllCoverLetters: 'coverLetter',
            showPreview: 'coverLetter',
            showEdit: 'coverLetter',
            showPlaceholderPreview: 'coverLetter',
            handleCoverLetterEditorKeydown: 'coverLetter',
            handleCoverLetterEditorInput: 'coverLetter',
            handleCoverLetterEditorKeyup: 'coverLetter',

            // Custom field methods
            addCustomField: 'customFields',
            removeCustomField: 'customFields',
            editCustomFieldName: 'customFields',
            editCustomFieldDescription: 'customFields',
            moveCustomFieldUp: 'customFields',
            moveCustomFieldDown: 'customFields',
            createCustomField: 'customFields',
            moveCustomFieldDownUI: 'customFields',
            moveCustomFieldUpUI: 'customFields',
            removeCustomFieldUI: 'customFields',

            // Profile operations methods
            createProfile: 'profileOperations',
            duplicateProfile: 'profileOperations',
            deleteProfile: 'profileOperations',
            switchProfile: 'profileOperations',

            // UI Update Coordinator methods
            updateProfileUI: 'uiUpdateCoordinator',
            updateDataUI: 'uiUpdateCoordinator',
            updateFormUI: 'uiUpdateCoordinator',
          };

          if (delegatedMethods[prop as string]) {
            const managerName = delegatedMethods[prop as string];
            if (managerName) {
              const manager = target.managers.getManager(managerName);
              if (manager) {
                return function (...args: unknown[]) {
                  return callManagerMethod(manager, prop as string, args);
                };
              }
            }
          }

          // Return undefined for non-existent properties
          return undefined;
        } catch (error) {
          console.error('Error in proxy get handler:', error);
          return undefined;
        }
      },

      set: (target: JobAutoFiller, prop: string | symbol, value: unknown) => {
        try {
          (target as any)[prop] = value;
          return true;
        } catch (error) {
          console.error('Error in proxy set handler:', error);
          return false;
        }
      },

      has: (target: JobAutoFiller, prop: string | symbol) => {
        return prop in target;
      },
    };
  }

  /**
   * Creates a type-based delegator function that routes method calls to appropriate managers
   * based on the first argument type (e.g., 'coverletter', 'template', 'customfield').
   *
   * @param {JobAutoFiller} target - The target JobAutoFiller instance
   * @param {string} prop - The property/method name to delegate
   * @returns {Function} A function that delegates calls to the appropriate manager
   *
   * @description This function provides intelligent routing for operations that can be performed
   * on different types of objects (cover letters, templates, custom fields, etc.). It examines
   * the first argument to determine which manager should handle the operation.
   */
  createTypeBasedDelegator(target: JobAutoFiller, prop: string) {
    return function (...args: unknown[]) {
      try {
        // For cover letters/templates, the first argument is 'coverletter' or 'template'
        if (args[0] === 'coverletter' || args[0] === 'template') {
          const manager = target.managers.getManager('coverLetter');
          if (manager) {
            return callManagerMethod(manager, prop, args);
          }
        }

        // For custom fields, the first argument is 'customfield'
        if (args[0] === 'customfield') {
          const manager = target.managers.getManager('customFields');
          if (manager) {
            return callManagerMethod(manager, prop, args);
          }
        }

        // Default to cover letter manager for other cases
        const manager = target.managers.getManager('coverLetter');
        if (manager) {
          return callManagerMethod(manager, prop, args);
        }

        // Default return if no manager is found
        return undefined;
      } catch (error) {
        console.error('Error in type-based delegator:', error);
        showToast('An error occurred while processing the request', 'error');
        return undefined;
      }
    };
  }

  /**
   * Gets all profiles from the profile manager.
   * Provides a safe way to access profile data with error handling.
   *
   * @returns {Record<string, ProfileData>} Object containing all profiles, or empty object if error occurs
   * @throws {Error} Logs error to console if profile manager is not available
   */
  get profiles(): Record<string, ProfileData> {
    try {
      const profileManager = this.managers.getManager('profile') as unknown as ProfileManager;
      return profileManager ? profileManager.getProfiles() : {};
    } catch (error) {
      console.error('Error getting profiles:', error);
      return {};
    }
  }

  /**
   * Gets the current active profile name.
   * Provides a safe way to access current profile with error handling.
   *
   * @returns {string | null} Current profile name, or null if error occurs
   * @throws {Error} Logs error to console if profile manager is not available
   */
  get currentProfile(): string | null {
    try {
      const profileManager = this.managers.getManager('profile') as unknown as ProfileManager;
      return profileManager ? profileManager.getCurrentProfile() : null;
    } catch (error) {
      console.error('Error getting current profile:', error);
      return null;
    }
  }

  /**
   * Sets the current active profile and switches to it.
   * Provides a safe way to change profiles with error handling.
   *
   * @param {string} val - The name of the profile to switch to
   * @throws {Error} Logs error to console if profile manager is not available
   */
  set currentProfile(val: string) {
    try {
      const profileManager = this.managers.getManager('profile') as unknown as ProfileManager;
      if (profileManager) {
        profileManager.switchProfile(val);
      }
    } catch (error) {
      console.error('Error setting current profile:', error);
    }
  }

  /**
   * Gets all custom fields from the custom fields manager.
   * Provides a safe way to access custom field data with error handling.
   *
   * @returns {Record<string, CustomField>} Object containing all custom fields, or empty object if error occurs
   * @throws {Error} Logs error to console if custom fields manager is not available
   */
  get customFields(): Record<string, CustomField> {
    try {
      const customFieldsManager = this.managers.getManager(
        'customFields',
      ) as unknown as CustomFieldsManager;
      return customFieldsManager
        ? (customFieldsManager.getAllCustomFields() as unknown as Record<string, CustomField>)
        : {};
    } catch (error) {
      console.error('Error getting custom fields:', error);
      return {};
    }
  }

  /**
   * Gets custom field data as a simple key-value object.
   * Provides a safe way to access custom field values with error handling.
   *
   * @returns {Record<string, string>} Object containing custom field values, or empty object if error occurs
   * @throws {Error} Logs error to console if custom fields manager is not available
   */
  get customData(): Record<string, string> {
    try {
      const customFieldsManager = this.managers.getManager(
        'customFields',
      ) as unknown as CustomFieldsManager;
      return customFieldsManager
        ? (customFieldsManager.getCustomFieldsData() as unknown as Record<string, string>)
        : {};
    } catch (error) {
      console.error('Error getting custom data:', error);
      return {};
    }
  }

  /**
   * Gets all cover letters from the cover letter manager.
   * Provides a safe way to access cover letter data with error handling.
   *
   * @returns {Record<string, CoverLetter>} Object containing all cover letters, or empty object if error occurs
   * @throws {Error} Logs error to console if cover letter manager is not available
   */
  get coverLetters(): Record<string, CoverLetter> {
    try {
      const coverLetterManager = this.managers.getManager(
        'coverLetter',
      ) as unknown as CoverLetterManager;
      return coverLetterManager
        ? (coverLetterManager.getAllCoverLetters() as unknown as Record<string, CoverLetter>)
        : {};
    } catch (error) {
      console.error('Error getting cover letters:', error);
      return {};
    }
  }

  /**
   * Gets all cover letter templates from the cover letter manager.
   * Provides a safe way to access template data with error handling.
   *
   * @returns {Record<string, CoverLetter>} Object containing all cover letter templates, or empty object if error occurs
   * @throws {Error} Logs error to console if cover letter manager is not available
   */
  get coverLetterTemplates(): Record<string, CoverLetter> {
    try {
      const coverLetterManager = this.managers.getManager(
        'coverLetter',
      ) as unknown as CoverLetterManager;
      return coverLetterManager
        ? (coverLetterManager.getAllCoverLetterTemplates() as unknown as Record<
            string,
            CoverLetter
          >)
        : {};
    } catch (error) {
      console.error('Error getting cover letter templates:', error);
      return {};
    }
  }

  /**
   * Initializes the application and sets up all required components.
   * This method should be called after the DOM is ready to ensure proper initialization.
   *
   * @description This method performs the following operations:
   * 1. Sets initialization flag to prevent multiple initializations
   * 2. Initializes UI components (back to top, responsive navigation)
   * 3. Loads profile data and custom fields from storage
   * 4. Updates all UI sections with current data
   * 5. Binds all event handlers
   * 6. Initializes managers that require initialization
   * 7. Adds copy buttons to textareas
   * 8. Adds initial experience and education entries if needed
   *
   * @throws {Error} Logs error to console and shows toast notification if initialization fails
   */
  init(): void {
    try {
      this['isInitializing'] = true;

      // Initialize UI components
      initializeBackToTop();
      initializeResponsiveNavigation();

      // Load data
      this.loadProfileData();
      this.loadCustomFields();

      // Update all sections
      this.updateAllSections();

      // Bind events
      const eventBindingManager = this.managers.getManager(
        'eventBinding',
      ) as unknown as EventBindingManager;
      if (eventBindingManager) {
        eventBindingManager.bindAllEvents();
      }

      // Initialize managers
      const importManager = this.managers.getManager('import') as unknown as ImportManager;
      // Note: ImportManager doesn't have an init method, so we skip this

      const exportManager = this.managers.getManager('export') as unknown as ExportManager;
      if (exportManager) {
        exportManager.init();
      }

      // Add copy buttons to textareas
      addCopyButtonsToTextareas(copyToClipboard);

      // Add initial experience and education entries if none exist
      addInitialExperience(this as unknown as MinimalAppInstance);
      addInitialEducation(this as unknown as MinimalEducationAppInstance);

      this['isInitializing'] = false;
      showToast('Application initialized successfully!', 'success');
    } catch (error) {
      console.error('Failed to initialize application:', error);
      showToast('Failed to initialize application', 'error');
      this['isInitializing'] = false;
    }
  }

  /**
   * Loads profile data from the profile manager and updates the application data.
   * This method is called during initialization to restore saved profile data.
   *
   * @description This method:
   * 1. Retrieves profile data from the profile manager
   * 2. Merges the data with the current application data
   * 3. Handles errors gracefully with user feedback
   *
   * @throws {Error} Logs error to console and shows toast notification if loading fails
   */
  loadProfileData(): void {
    try {
      const profileManager = this.managers.getManager('profile') as unknown as ProfileManager;
      if (profileManager) {
        const profileData = profileManager.loadProfileData();
        this.data = { ...this.data, ...profileData };
      }
    } catch (error) {
      console.error('Failed to load profile data:', error);
      showToast('Failed to load profile data', 'error');
    }
  }

  /**
   * Saves the current profile data to storage via the profile manager.
   * This method is called when profile data changes to persist the updates.
   *
   * @description This method:
   * 1. Collects current profile data from the application state
   * 2. Passes the data to the profile manager for saving
   * 3. Handles errors gracefully with user feedback
   *
   * @throws {Error} Logs error to console and shows toast notification if saving fails
   */
  saveProfileData(): void {
    try {
      const profileManager = this.managers.getManager('profile') as unknown as ProfileManager;
      if (profileManager) {
        profileManager.saveProfileData(
          this.data.personal,
          this.data.experience,
          this.data.education,
          this.data.skills,
          this.data.professionalSummary || '',
        );
      }
    } catch (error) {
      console.error('Failed to save profile data:', error);
      showToast('Failed to save profile data', 'error');
    }
  }

  /**
   * Loads custom fields data from storage via the custom fields manager.
   * This method is called during initialization to restore saved custom field data.
   *
   * @description This method:
   * 1. Retrieves custom fields data from the custom fields manager
   * 2. Handles errors gracefully with user feedback
   *
   * @throws {Error} Logs error to console and shows toast notification if loading fails
   */
  loadCustomFields(): void {
    try {
      const customFieldsManager = this.managers.getManager(
        'customFields',
      ) as unknown as CustomFieldsManager;
      if (customFieldsManager) {
        customFieldsManager.loadFromLocalStorage();
      }
    } catch (error) {
      console.error('Failed to load custom fields:', error);
      showToast('Failed to load custom fields', 'error');
    }
  }

  /**
   * Updates all UI sections with current data.
   * This method coordinates updates across all UI components to ensure consistency.
   *
   * @description This method:
   * 1. Updates profile UI components
   * 2. Updates data display components
   * 3. Updates form UI components
   * 4. Handles errors gracefully with user feedback
   *
   * @throws {Error} Logs error to console and shows toast notification if updates fail
   */
  updateAllSections(): void {
    try {
      // Update UI for all sections
      const uiUpdateCoordinator = this.managers.getManager(
        'uiUpdateCoordinator',
      ) as unknown as UIUpdateCoordinator;
      if (uiUpdateCoordinator) {
        uiUpdateCoordinator.updateProfileUI();
        uiUpdateCoordinator.updateDataUI();
        uiUpdateCoordinator.updateFormUI();
      }
    } catch (error) {
      console.error('Failed to update all sections:', error);
      showToast('Failed to update sections', 'error');
    }
  }

  /**
   * Clears all form fields across all sections.
   * This method provides a way to reset all form inputs to their default state.
   *
   * @description This method:
   * 1. Clears personal information fields
   * 2. Clears government questions fields
   * 3. Clears unemployment questions fields
   * 4. Provides user feedback on completion
   *
   * @throws {Error} Logs error to console and shows toast notification if clearing fails
   */
  clearAllFormFields(): void {
    try {
      // Clear all form fields
      const personalManager = this.managers.getManager(
        'personal',
      ) as unknown as PersonalInfoManager;
      if (personalManager) {
        personalManager.clearPersonalFields();
      }

      const governmentManager = this.managers.getManager(
        'government',
      ) as unknown as GovernmentQuestionsManager;
      if (governmentManager) {
        governmentManager.clearFields();
      }

      const unemploymentManager = this.managers.getManager(
        'unemployment',
      ) as unknown as UnemploymentQuestionsManager;
      if (unemploymentManager) {
        unemploymentManager.clearFields();
      }

      showToast('All form fields cleared', 'success');
    } catch (error) {
      console.error('Failed to clear form fields:', error);
      showToast('Failed to clear form fields', 'error');
    }
  }

  /**
   * Gets a summary of government compliance data for export purposes.
   * This method provides a formatted summary of all government question responses.
   *
   * @returns {ExportSummary} Object containing government data summary, or empty summary if error occurs
   * @throws {Error} Logs error to console if government manager is not available
   */
  getGovernmentDataSummary = (): ExportSummary => {
    try {
      const governmentManager = this.managers.getManager(
        'government',
      ) as unknown as GovernmentQuestionsManager;
      return governmentManager
        ? governmentManager.getExportSummary()
        : {
            totalFields: 0,
            categories: 0,
            completedFields: 0,
            categoryBreakdown: {},
          };
    } catch (error) {
      console.error('Error getting government data summary:', error);
      return {
        totalFields: 0,
        categories: 0,
        completedFields: 0,
        categoryBreakdown: {},
      };
    }
  };

  /**
   * Validates government compliance data to ensure all required fields are completed.
   * This method checks if all mandatory government questions have been answered.
   *
   * @returns {ValidationResult} Object containing validation results, or { isValid: false } if error occurs
   * @throws {Error} Logs error to console if government manager is not available
   */
  validateGovernmentData = (): ValidationResult => {
    try {
      const governmentManager = this.managers.getManager(
        'government',
      ) as unknown as GovernmentQuestionsManager;
      return governmentManager
        ? governmentManager.validateData()
        : {
            isValid: false,
            missingFields: [],
            categoryValidation: {},
          };
    } catch (error) {
      console.error('Error validating government data:', error);
      return {
        isValid: false,
        missingFields: [],
        categoryValidation: {},
      };
    }
  };

  /**
   * Gets government data organized by category for display or export.
   * This method provides government question responses grouped by their categories.
   *
   * @param {string} category - The category of government questions to retrieve
   * @returns {GovernmentCategoryData} Object containing government data for the specified category, or empty object if error occurs
   * @throws {Error} Logs error to console if government manager is not available
   */
  getGovernmentDataByCategory = (category: string): GovernmentCategoryData => {
    try {
      const governmentManager = this.managers.getManager(
        'government',
      ) as unknown as GovernmentQuestionsManager;
      return governmentManager ? governmentManager.getDataByCategory(category) : {};
    } catch (error) {
      console.error('Error getting government data by category:', error);
      return {};
    }
  };

  /**
   * Gets a summary of unemployment data for export purposes.
   * This method provides a formatted summary of all unemployment question responses.
   *
   * @returns {ExportSummary} Object containing unemployment data summary, or empty summary if error occurs
   * @throws {Error} Logs error to console if unemployment manager is not available
   */
  getUnemploymentDataSummary = (): ExportSummary => {
    try {
      const unemploymentManager = this.managers.getManager(
        'unemployment',
      ) as unknown as UnemploymentQuestionsManager;
      return unemploymentManager
        ? unemploymentManager.getExportSummary()
        : {
            totalFields: 0,
            categories: 0,
            completedFields: 0,
            categoryBreakdown: {},
          };
    } catch (error) {
      console.error('Error getting unemployment data summary:', error);
      return {
        totalFields: 0,
        categories: 0,
        completedFields: 0,
        categoryBreakdown: {},
      };
    }
  };

  /**
   * Validates unemployment data to ensure all required fields are completed.
   * This method checks if all mandatory unemployment questions have been answered.
   *
   * @returns {ValidationResult} Object containing validation results, or { isValid: false } if error occurs
   * @throws {Error} Logs error to console if unemployment manager is not available
   */
  validateUnemploymentData = (): ValidationResult => {
    try {
      const unemploymentManager = this.managers.getManager(
        'unemployment',
      ) as unknown as UnemploymentQuestionsManager;
      return unemploymentManager
        ? unemploymentManager.validateData()
        : {
            isValid: false,
            missingFields: [],
            categoryValidation: {},
          };
    } catch (error) {
      console.error('Error validating unemployment data:', error);
      return {
        isValid: false,
        missingFields: [],
        categoryValidation: {},
      };
    }
  };

  /**
   * Gets unemployment data organized by category for display or export.
   * This method provides unemployment question responses grouped by their categories.
   *
   * @param {string} category - The category of unemployment questions to retrieve
   * @returns {UnemploymentCategoryData} Object containing unemployment data for the specified category, or empty object if error occurs
   * @throws {Error} Logs error to console if unemployment manager is not available
   */
  getUnemploymentDataByCategory = (category: string): UnemploymentCategoryData => {
    try {
      const unemploymentManager = this.managers.getManager(
        'unemployment',
      ) as unknown as UnemploymentQuestionsManager;
      return unemploymentManager ? unemploymentManager.getDataByCategory(category) : {};
    } catch (error) {
      console.error('Error getting unemployment data by category:', error);
      return {};
    }
  };
}

export default JobAutoFiller;
