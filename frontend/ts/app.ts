import {
  addCopyButtonsToTextareas,
  copyToClipboard,
  initializeBackToTop,
  initializeResponsiveNavigation,
  showToast,
} from './utils/index.js';

import { addInitialEducation } from './sections/education.js';
import { addInitialExperience } from './sections/experience.js';

import { CoverLetterManager } from './managers/coverLetterManager.js';
import { CustomFieldsManager } from './managers/customFieldsManager.js';
import { CustomPlaceholderManager } from './managers/customPlaceholderManager.js';
import { DataCollectionManager } from './managers/dataCollectionManager.js';
import { DataImportExportManager } from './managers/dataImportExportManager.js';
import { EventBindingManager } from './managers/eventBindingManager.js';
import { ExportManager } from './managers/exportManager.js';
import { ImportManager } from './managers/importManager.js';
import { ManagerRegistry } from './managers/managerRegistry.js';
import { ProfileManager } from './managers/profileManager.js';
import { ProfileOperations } from './managers/profileOperations.js';
import { ServerDataManager } from './managers/serverDataManager.js';
import { UIUpdateCoordinator } from './managers/uiUpdateCoordinator.js';
import { UIUpdateManager } from './managers/uiUpdateManager.js';
import { GovernmentQuestionsManager } from './sections/governmentQuestions.js';
import { PersonalInfoManager } from './sections/personal.js';
import { UnemploymentQuestionsManager } from './sections/unemploymentQuestions.js';

// Import manager interfaces for proper typing

// Type definitions for the main application
interface AppData {
  personal: Record<string, unknown>;
  experience: unknown[];
  education: unknown[];
  skills: Record<string, unknown>;
  compliance: Record<string, unknown>;
  government: Record<string, unknown>;
  unemployment: Record<string, unknown>;
  custom: Record<string, unknown>;
  professionalSummary?: string;
}

interface DelegatedMethods {
  [key: string]: string;
}

/**
 * Main application class for the JobAutoFiller application.
 * Handles data management, UI coordination, and provides a proxy interface
 * for delegating method calls to appropriate manager classes.
 */
class JobAutoFiller {
  public data: AppData;
  public managers: ManagerRegistry;
  public lastJsonTree: unknown;
  public isInitializing: boolean;

  // Add index signature to allow dynamic property access
  [key: string]: unknown;

  /**
   * Registers a manager with type-safe casting
   */
  private registerManagerSafely(name: string, manager: unknown): void {
    this.managers.registerManager(name, manager as any);
  }

  /**
   * Initializes the JobAutoFiller application with all required managers and data structures.
   * Sets up the manager registry, initializes data structures, and configures the global app instance.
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

    // Initialize manager registry
    this.managers = new ManagerRegistry(this);

    // Create a Proxy for the entire app instance to handle method delegation
    const appInstance = new Proxy(this, this.createAppProxyHandler());

    // Register managers - pass appInstance to managers that need it
    this.registerManagerSafely('profile', new ProfileManager());
    this.registerManagerSafely('personal', new PersonalInfoManager());
    this.registerManagerSafely('government', new GovernmentQuestionsManager());
    this.registerManagerSafely('unemployment', new UnemploymentQuestionsManager());
    this.registerManagerSafely('customFields', new CustomFieldsManager());
    this.registerManagerSafely('coverLetter', new CoverLetterManager(appInstance));
    this.registerManagerSafely('import', new ImportManager(appInstance));
    this.registerManagerSafely('export', new ExportManager(appInstance));
    this.registerManagerSafely('dataCollection', new DataCollectionManager(appInstance));
    this.registerManagerSafely('dataImportExport', new DataImportExportManager(appInstance));
    this.registerManagerSafely('eventBinding', new EventBindingManager(appInstance));
    this.registerManagerSafely('uiUpdate', new UIUpdateManager(appInstance));
    this.registerManagerSafely('uiUpdateCoordinator', new UIUpdateCoordinator(appInstance));
    this.registerManagerSafely('serverData', new ServerDataManager(appInstance));
    this.registerManagerSafely('customPlaceholder', new CustomPlaceholderManager(appInstance));
    this.registerManagerSafely('profileOperations', new ProfileOperations(appInstance));

    this.lastJsonTree = null;
    this.isInitializing = true;
    window.app = appInstance as any;

    this.init();

    return appInstance;
  }

  // Static delegated function for proxy handler
  private static delegatedProxyFunction(
    target: JobAutoFiller,
    managerName: string | undefined,
    prop: string | symbol,
  ): (...args: unknown[]) => any {
    return (...args: unknown[]): any => {
      if (managerName) {
        return target.callManagerMethod(managerName, prop as string, ...args);
      }
      return undefined;
    };
  }

  /**
   * Creates a proxy handler for the JobAutoFiller instance that enables method delegation.
   * This proxy system allows the application to dynamically route method calls to appropriate manager classes
   * based on the method name and context.
   */
  createAppProxyHandler() {
    return {
      get: (target: JobAutoFiller, prop: string | symbol) => {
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
          copyToClipboard: 'uiUpdate',

          // Education methods
          addEducationEntry: 'uiUpdate',
          removeEducationEntry: 'uiUpdate',
          renderEducationEntries: 'uiUpdate',
          setupEducationFieldListeners: 'uiUpdate',

          // Experience methods
          addExperienceEntry: 'uiUpdate',
          removeExperienceEntry: 'uiUpdate',
          renderExperienceEntries: 'uiUpdate',

          // Skills methods
          addSkillCategory: 'uiUpdate',
          removeSkillCategory: 'uiUpdate',
          moveSkillCategoryUp: 'uiUpdate',
          moveSkillCategoryDown: 'uiUpdate',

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
          return JobAutoFiller.delegatedProxyFunction(target, managerName, prop);
        }

        // Return undefined for non-existent properties
        return undefined;
      },

      set: (target: JobAutoFiller, prop: string | symbol, value: unknown) => {
        if (prop === 'currentProfile') {
          target.currentProfile = value as string | null; // Call the setter
          return true;
        }
        (target as any)[prop] = value;
        return true;
      },

      has: (target: JobAutoFiller, prop: string | symbol) => {
        return prop in target;
      },
    };
  }

  /**
   * Creates a type-based delegator function that routes method calls to appropriate managers
   * based on the first argument type (e.g., 'coverletter', 'template', 'customfield').
   */
  createTypeBasedDelegator(target: JobAutoFiller, prop: string) {
    return function (...args: unknown[]) {
      // For cover letters/templates, the first argument is 'coverletter' or 'template'
      if (args[0] === 'coverletter' || args[0] === 'template') {
        return target.callManagerMethod('coverLetter', prop, ...args);
      } else {
        // Otherwise, assume customFields
        return target.callManagerMethod('customFields', prop, ...args);
      }
    };
  }

  private callManagerMethod(managerName: string, methodName: string, ...args: unknown[]) {
    const manager = this.managers.getManager(managerName);
    if (manager && typeof (manager as any)[methodName] === 'function') {
      return (manager as any)[methodName](...args);
    }
    return undefined;
  }

  private callManagerMethodSafe(managerName: string, methodName: string, ...args: unknown[]) {
    const manager = this.managers.getManager(managerName);
    if (manager && typeof (manager as any)[methodName] === 'function') {
      try {
        return (manager as any)[methodName](...args);
      } catch (error) {
        console.error(`Error calling ${methodName} on ${managerName}:`, error);
        return undefined;
      }
    }
    return undefined;
  }

  // Getters and setters with type-safe access
  get profiles() {
    const manager = this.managers.getManager('profile');
    if (manager && typeof (manager as any).getProfiles === 'function') {
      return (manager as any).getProfiles() || {};
    }
    return {};
  }

  get currentProfile(): string | null {
    const manager = this.managers.getManager('profile');
    if (manager && typeof (manager as any).getCurrentProfile === 'function') {
      return (manager as any).getCurrentProfile() || null;
    }
    return null;
  }

  set currentProfile(val: string | null) {
    if (val === null) return;
    const manager = this.managers.getManager('profile');
    if (manager && typeof (manager as any).switchProfile === 'function') {
      (manager as any).switchProfile(val);
      this.loadProfileData();
      this.updateAllSections();
    }
  }

  get customFields() {
    const manager = this.managers.getManager('customFields');
    if (manager && typeof (manager as any).getAllCustomFields === 'function') {
      return (manager as any).getAllCustomFields() || {};
    }
    return {};
  }

  get customData() {
    const manager = this.managers.getManager('customFields');
    if (manager && typeof (manager as any).getCustomFieldsData === 'function') {
      return (manager as any).getCustomFieldsData() || {};
    }
    return {};
  }

  get coverLetters() {
    const manager = this.managers.getManager('coverLetter');
    if (manager && typeof (manager as any).getAllCoverLetters === 'function') {
      return (manager as any).getAllCoverLetters() || {};
    }
    return {};
  }

  get coverLetterTemplates() {
    const manager = this.managers.getManager('coverLetter');
    if (manager && typeof (manager as any).getAllCoverLetterTemplates === 'function') {
      return (manager as any).getAllCoverLetterTemplates() || {};
    }
    return {};
  }

  /**
   * Sets up global auto-save for all form fields
   */
  setupGlobalAutoSave(): void {
    const handler = () => {
      const dataCollectionManager = this.managers.getManager('dataCollection');
      if (dataCollectionManager) {
        (dataCollectionManager as any).collectData();
        (dataCollectionManager as any).saveToLocalStorage();
      }
    };
    // Remove previous listeners to avoid duplicates
    document.querySelectorAll('input, textarea, select').forEach((el) => {
      el.removeEventListener('input', handler);
      el.removeEventListener('change', handler);
      el.addEventListener('input', handler);
      el.addEventListener('change', handler);
    });
  }

  /**
   * Initializes the application and sets up all required components.
   * This method should be called after the DOM is ready to ensure proper initialization.
   */
  init(): void {
    // Initialize core UI components
    initializeResponsiveNavigation();
    initializeBackToTop();

    // Setup event bindings
    this.callManagerMethodSafe('eventBinding', 'bindEvents');
    this.callManagerMethodSafe('eventBinding', 'setupModalAccessibility');
    this.callManagerMethodSafe('eventBinding', 'setupJsonViewEvents');

    // Load data and initialize managers
    this.callManagerMethodSafe('dataCollection', 'loadFromLocalStorage');
    this.callManagerMethodSafe('profile', 'cleanupDefaultProfile');
    this.callManagerMethodSafe('export', 'init');

    // Initialize UI components
    this.callManagerMethodSafe('uiUpdate', 'populateProfileSelector');
    const selector = document.getElementById('profileSelector') as HTMLSelectElement;
    if (selector && this.currentProfile) {
      selector.value = this.currentProfile;
    }
    this.callManagerMethodSafe('uiUpdate', 'updateDataPreview');
    this.callManagerMethodSafe('uiUpdateCoordinator', 'updateDataUI');

    // Add initial form entries
    addInitialExperience(this as any);
    addInitialEducation(this as any);

    // Wire up Add Education button
    const addEducationBtn = document.getElementById('addEducation');
    if (addEducationBtn) {
      addEducationBtn.addEventListener('click', () => {
        const uiUpdateManager = this.managers.getManager('uiUpdate');
        if (uiUpdateManager && typeof (uiUpdateManager as any).addEducationEntry === 'function') {
          (uiUpdateManager as any).addEducationEntry();
        }
      });
    }

    // Load current profile data if one is selected
    if (this.currentProfile && this.profiles[this.currentProfile]) {
      this.loadProfileData();
      this.callManagerMethodSafe('uiUpdateCoordinator', 'updateFormUI');
    }

    // Initialize remaining components
    this.callManagerMethodSafe('uiUpdateCoordinator', 'updateProfileUI');
    this.loadCustomFields();
    this.callManagerMethodSafe('coverLetter', 'renderCoverLetters');
    this.callManagerMethodSafe('coverLetter', 'renderCoverLetterTemplates');
    this.callManagerMethodSafe('coverLetter', 'populateTemplateSelector');
    addCopyButtonsToTextareas((el: HTMLElement) => copyToClipboard(el, showToast));

    // Ensure all UI sections are up to date after initialization
    this.updateAllSections();

    this.isInitializing = false;
    // Setup global auto-save after DOM is ready
    this.setupGlobalAutoSave();
  }

  // Add missing stub methods to satisfy AppInstance
  toggleCurrentJob(): void {}
  renderExperienceEntries(): void {}
  collectData(): void {}
  saveToLocalStorage(): void {}
  applyExtractedData(): void {}
  moveSkillCategoryDown(): void {}
  moveSkillCategoryUp(): void {}
  removeSkillCategory(): void {}
  addSkillCategory(): void {}
  moveExperienceUp(): void {}
  moveExperienceDown(): void {}
  removeExperienceEntry(): void {}
  addExperienceEntry(): void {}
  moveEducationUp(): void {}
  moveEducationDown(): void {}
  removeEducationEntry(): void {}

  /**
   * Loads profile data from the profile manager and updates the application data.
   */
  loadProfileData(): void {
    // Reset all profile-specific data
    this.data.experience = [];
    this.data.education = [];
    this.data.skills = {};
    this.data.professionalSummary = '';

    if (!this.currentProfile || !this.profiles[this.currentProfile]) return;

    // Load profile data from the profile manager
    const profileData = this.callManagerMethod('profile', 'loadProfileData');

    if (profileData) {
      // Update all profile-specific data
      this.data.personal = profileData.personal || {};
      // Remove profile title from personal data using bracket notation
      if (this.data.personal && typeof this.data.personal === 'object') {
        delete (this.data.personal as Record<string, unknown>)['profileTitle'];
      }
      this.data.experience = profileData.experience || [];
      this.data.education = profileData.education || [];
      this.data.skills = profileData.skills || {};
      this.data.professionalSummary = profileData.professionalSummary || '';
    }

    // Note: Government and unemployment data are shared across profiles
    // and are not profile-specific, so they remain unchanged
  }

  /**
   * Saves the current profile data to storage via the profile manager.
   */
  saveProfileData(): void {
    if (this.isInitializing || !this.currentProfile) return;

    const profileTitleInput = document.getElementById('profileTitle') as HTMLInputElement;
    const profileDescriptionInput = document.getElementById(
      'profileDescription',
    ) as HTMLTextAreaElement;
    const newTitle = profileTitleInput ? profileTitleInput.value.trim() : '';
    const newDesc = profileDescriptionInput ? profileDescriptionInput.value.trim() : '';

    this.callManagerMethodSafe('dataCollection', 'collectData');
    this.callManagerMethod(
      'profile',
      'saveProfileData',
      this.data.personal,
      this.data.experience,
      this.data.education,
      this.data.skills,
      newDesc,
    );
  }

  /**
   * Loads custom fields data from storage via the custom fields manager.
   */
  loadCustomFields(): void {
    this.callManagerMethodSafe('customFields', 'renderCustomFields');
    this.callManagerMethodSafe('customFields', 'setupModalEventHandlers');
  }

  /**
   * Comprehensive method to update all UI sections after profile changes
   * This ensures all sections reflect the current profile data
   */
  updateAllSections(): void {
    // Update profile-specific displays
    this.callManagerMethodSafe('uiUpdateCoordinator', 'updateProfileUI');

    // Update all form fields with current profile data
    this.callManagerMethodSafe('uiUpdateCoordinator', 'updateFormUI');

    // Update data previews and exports
    this.callManagerMethodSafe('uiUpdateCoordinator', 'updateDataUI');
    this.callManagerMethodSafe('export', 'populateExportProfileSelector');

    // Refresh custom fields
    this.loadCustomFields();

    // Update cover letter displays
    this.callManagerMethodSafe('coverLetter', 'renderCoverLetters');
    this.callManagerMethodSafe('coverLetter', 'renderCoverLetterTemplates');

    // Add copy buttons to any new textareas
    this.callManagerMethodSafe('uiUpdate', 'addCopyButtonsToTextareas');
  }

  /**
   * Clears all form fields across all sections.
   */
  clearAllFormFields(): void {
    const profileTitleElement = document.getElementById('profileTitle') as HTMLInputElement;
    const profileDescriptionElement = document.getElementById(
      'profileDescription',
    ) as HTMLTextAreaElement;
    if (profileTitleElement) profileTitleElement.value = '';
    if (profileDescriptionElement) profileDescriptionElement.value = '';
    this.data.personal = {};
    this.data.experience = [];
    this.data.education = [];
    this.data.skills = {};
    this.data.professionalSummary = '';
    this.callManagerMethodSafe('uiUpdateCoordinator', 'updateFormUI');
    this.callManagerMethodSafe('export', 'updateExportPreview');
  }

  // Government/Unemployment utility methods
  getGovernmentDataSummary = () => this.callManagerMethod('government', 'getExportSummary');
  validateGovernmentData = () => this.callManagerMethod('government', 'validateData');
  getGovernmentDataByCategory = (category: string) =>
    this.callManagerMethod('government', 'getDataByCategory', category);
  getUnemploymentDataSummary = () => this.callManagerMethod('unemployment', 'getExportSummary');
  validateUnemploymentData = () => this.callManagerMethod('unemployment', 'validateData');
  getUnemploymentDataByCategory = (category: string) =>
    this.callManagerMethod('unemployment', 'getDataByCategory', category);
}

export default JobAutoFiller;

// Initialize the app when the module is loaded
const app = new JobAutoFiller();
