import type {
  CoverLetter,
  CustomField,
  Education,
  Experience,
  GovernmentData,
  PersonalInfo,
  ProfileData,
  SkillsData,
  UnemploymentData,
} from '../types/data';
import type { Manager } from '../types/managers';
import { ManagerRegistry } from './managers/managerRegistry';
import { addInitialEducation } from './sections/education';
import { addInitialExperience } from './sections/experience';
import {
  addCopyButtonsToTextareas,
  copyToClipboard,
  initializeBackToTop,
  initializeResponsiveNavigation,
  showToast,
} from './utils/ui';

// Import all manager classes
import { CoverLetterManager } from './managers/coverLetterManager';
import { CustomFieldsManager } from './managers/customFieldsManager';
import { CustomPlaceholderManager } from './managers/customPlaceholderManager';
import { DataCollectionManager } from './managers/dataCollectionManager';
import { DataImportExportManager } from './managers/dataImportExportManager';
import { EventBindingManager } from './managers/eventBindingManager';
import { ExportManager } from './managers/exportManager';
import { ImportManager } from './managers/importManager';
import { ProfileManager } from './managers/profileManager';
import { ProfileOperations } from './managers/profileOperations';
import { ServerDataManager } from './managers/serverDataManager';
import { UIUpdateCoordinator } from './managers/uiUpdateCoordinator';
import { UIUpdateManager } from './managers/uiUpdateManager';
import { GovernmentQuestionsManager } from './sections/governmentQuestions';
import { PersonalInfoManager } from './sections/personal';
import { UnemploymentQuestionsManager } from './sections/unemploymentQuestions';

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

class JobAutoFiller {
  public data: AppData;
  public managers: ManagerRegistry;
  public lastJsonTree: unknown;

  // Add index signature to allow dynamic property access
  [key: string]: unknown;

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

  // Getter for profiles
  get profiles(): Record<string, ProfileData> {
    try {
      const profileManager = this.managers.getManager('profile') as unknown as ProfileManager;
      return profileManager ? profileManager.getProfiles() : {};
    } catch (error) {
      console.error('Error getting profiles:', error);
      return {};
    }
  }

  // Getter for current profile
  get currentProfile(): string | null {
    try {
      const profileManager = this.managers.getManager('profile') as unknown as ProfileManager;
      return profileManager ? profileManager.getCurrentProfile() : null;
    } catch (error) {
      console.error('Error getting current profile:', error);
      return null;
    }
  }

  // Setter for current profile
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

  // Getter for custom fields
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

  // Getter for custom data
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

  // Getter for cover letters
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

  // Getter for cover letter templates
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

  // Government data methods
  getGovernmentDataSummary = (): any => {
    try {
      const governmentManager = this.managers.getManager(
        'government',
      ) as unknown as GovernmentQuestionsManager;
      return governmentManager ? governmentManager.getExportSummary() : {};
    } catch (error) {
      console.error('Error getting government data summary:', error);
      return {};
    }
  };

  validateGovernmentData = (): any => {
    try {
      const governmentManager = this.managers.getManager(
        'government',
      ) as unknown as GovernmentQuestionsManager;
      return governmentManager ? governmentManager.validateData() : { isValid: false };
    } catch (error) {
      console.error('Error validating government data:', error);
      return { isValid: false };
    }
  };

  getGovernmentDataByCategory = (category: string): any => {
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

  // Unemployment data methods
  getUnemploymentDataSummary = (): any => {
    try {
      const unemploymentManager = this.managers.getManager(
        'unemployment',
      ) as unknown as UnemploymentQuestionsManager;
      return unemploymentManager ? unemploymentManager.getExportSummary() : {};
    } catch (error) {
      console.error('Error getting unemployment data summary:', error);
      return {};
    }
  };

  validateUnemploymentData = (): any => {
    try {
      const unemploymentManager = this.managers.getManager(
        'unemployment',
      ) as unknown as UnemploymentQuestionsManager;
      return unemploymentManager ? unemploymentManager.validateData() : { isValid: false };
    } catch (error) {
      console.error('Error validating unemployment data:', error);
      return { isValid: false };
    }
  };

  getUnemploymentDataByCategory = (category: string): any => {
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
