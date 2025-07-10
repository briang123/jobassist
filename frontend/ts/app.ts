import {
  addCopyButtonsToTextareas,
  addInitialEducation,
  addInitialExperience,
  callManagerMethod,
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
    this.managers.registerManager('profile', new ProfileManager() as any);
    this.managers.registerManager('personal', new PersonalInfoManager() as any);
    this.managers.registerManager('government', new GovernmentQuestionsManager() as any);
    this.managers.registerManager('unemployment', new UnemploymentQuestionsManager() as any);
    this.managers.registerManager('customFields', new CustomFieldsManager() as any);
    this.managers.registerManager('coverLetter', new CoverLetterManager(appInstance) as any);
    this.managers.registerManager('import', new ImportManager(appInstance) as any);
    this.managers.registerManager('export', new ExportManager(appInstance) as any);
    this.managers.registerManager('dataCollection', new DataCollectionManager(appInstance) as any);
    this.managers.registerManager(
      'dataImportExport',
      new DataImportExportManager(appInstance) as any,
    );
    this.managers.registerManager('eventBinding', new EventBindingManager(appInstance) as any);
    this.managers.registerManager('uiUpdate', new UIUpdateManager(appInstance) as any);
    this.managers.registerManager(
      'uiUpdateCoordinator',
      new UIUpdateCoordinator(appInstance) as any,
    );
    this.managers.registerManager('serverData', new ServerDataManager(appInstance) as any);
    this.managers.registerManager(
      'customPlaceholder',
      new CustomPlaceholderManager(appInstance) as any,
    );
    this.managers.registerManager('profileOperations', new ProfileOperations(appInstance) as any);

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
        const manager = target.managers.getManager(managerName);
        if (manager) {
          return callManagerMethod(manager as any, prop as string, args);
        }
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
        const manager = target.managers.getManager('coverLetter');
        if (manager) {
          return callManagerMethod(manager as any, prop, args);
        }
      } else {
        // Otherwise, assume customFields
        const manager = target.managers.getManager('customFields');
        if (manager) {
          return callManagerMethod(manager as any, prop, args);
        }
      }
      return undefined;
    };
  }

  // Getters and setters
  get profiles() {
    const manager = this.managers.getManager('profile');
    if (manager && typeof manager['getProfiles'] === 'function') {
      return (manager as any)['getProfiles']() || {};
    }
    return {};
  }

  get currentProfile(): string | null {
    const manager = this.managers.getManager('profile');
    if (manager && typeof manager['getCurrentProfile'] === 'function') {
      return (manager as any)['getCurrentProfile']() || null;
    }
    return null;
  }

  set currentProfile(val: string | null) {
    if (val === null) return;
    const manager = this.managers.getManager('profile');
    if (manager && typeof manager['switchProfile'] === 'function') {
      (manager as any)['switchProfile'](val);
    }
  }

  get customFields() {
    const manager = this.managers.getManager('customFields');
    if (manager && typeof manager['getAllCustomFields'] === 'function') {
      return (manager as any)['getAllCustomFields']() || {};
    }
    return {};
  }

  get customData() {
    const manager = this.managers.getManager('customFields');
    if (manager && typeof manager['getCustomFieldsData'] === 'function') {
      return (manager as any)['getCustomFieldsData']() || {};
    }
    return {};
  }

  get coverLetters() {
    const manager = this.managers.getManager('coverLetter');
    if (manager && typeof manager['getAllCoverLetters'] === 'function') {
      return (manager as any)['getAllCoverLetters']() || {};
    }
    return {};
  }

  get coverLetterTemplates() {
    const manager = this.managers.getManager('coverLetter');
    if (manager && typeof manager['getAllCoverLetterTemplates'] === 'function') {
      return (manager as any)['getAllCoverLetterTemplates']() || {};
    }
    return {};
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
    (this.managers.getManager('eventBinding') as any)?.['bindEvents']?.();
    (this.managers.getManager('eventBinding') as any)?.['setupModalAccessibility']?.();
    (this.managers.getManager('eventBinding') as any)?.['setupJsonViewEvents']?.();

    // Load data and initialize managers
    (this.managers.getManager('dataCollection') as any)?.['loadFromLocalStorage']?.();
    (this.managers.getManager('profile') as any)?.['cleanupDefaultProfile']?.();
    (this.managers.getManager('export') as any)?.['init']?.();

    // Initialize UI components
    (this.managers.getManager('uiUpdate') as any)?.['populateProfileSelector']?.();
    const selector = document.getElementById('profileSelector') as HTMLSelectElement;
    if (selector && this.currentProfile) {
      selector.value = this.currentProfile;
    }
    (this.managers.getManager('uiUpdate') as any)?.['updateDataPreview']?.();
    (this.managers.getManager('uiUpdateCoordinator') as any)?.['updateDataUI']?.();

    // Add initial form entries
    addInitialExperience(this as any);
    addInitialEducation(this as any);

    // Load current profile data if one is selected
    if (this.currentProfile && this.profiles[this.currentProfile]) {
      this.loadProfileData();
      (this.managers.getManager('uiUpdateCoordinator') as any)?.['updateFormUI']?.();
    }

    // Initialize remaining components
    (this.managers.getManager('uiUpdateCoordinator') as any)?.['updateProfileUI']?.();
    this.loadCustomFields();
    (this.managers.getManager('coverLetter') as any)?.['renderCoverLetters']?.();
    (this.managers.getManager('coverLetter') as any)?.['renderCoverLetterTemplates']?.();
    (this.managers.getManager('coverLetter') as any)?.['populateTemplateSelector']?.();
    addCopyButtonsToTextareas((el: HTMLElement) => copyToClipboard(el, showToast));

    // Ensure all UI sections are up to date after initialization
    this.updateAllSections();

    this.isInitializing = false;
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
  addEducationEntry(): void {}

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
    const profileData = (this.managers.getManager('profile') as any)?.['loadProfileData']?.();

    if (profileData) {
      // Update all profile-specific data
      this.data.personal = profileData.personal || {};
      delete (this.data.personal as any)['profileTitle']; // Remove profile title from personal data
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

    (this.managers.getManager('dataCollection') as any)?.['collectData']?.();
    (this.managers.getManager('profile') as any)?.['saveProfileData']?.(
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
    (this.managers.getManager('customFields') as any)?.['renderCustomFields']?.();
    (this.managers.getManager('customFields') as any)?.['setupModalEventHandlers']?.();
  }

  /**
   * Comprehensive method to update all UI sections after profile changes
   * This ensures all sections reflect the current profile data
   */
  updateAllSections(): void {
    // Update profile-specific displays
    (this.managers.getManager('uiUpdateCoordinator') as any)?.['updateProfileUI']?.();

    // Update all form fields with current profile data
    (this.managers.getManager('uiUpdateCoordinator') as any)?.['updateFormUI']?.();

    // Update data previews and exports
    (this.managers.getManager('uiUpdateCoordinator') as any)?.['updateDataUI']?.();
    (this.managers.getManager('export') as any)?.['populateExportProfileSelector']?.();

    // Refresh custom fields
    this.loadCustomFields();

    // Update cover letter displays
    (this.managers.getManager('coverLetter') as any)?.['renderCoverLetters']?.();
    (this.managers.getManager('coverLetter') as any)?.['renderCoverLetterTemplates']?.();

    // Add copy buttons to any new textareas
    (this.managers.getManager('uiUpdate') as any)?.['addCopyButtonsToTextareas']?.();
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
    (this.managers.getManager('uiUpdateCoordinator') as any)?.['updateFormUI']?.();
    (this.managers.getManager('export') as any)?.['updateExportPreview']?.();
  }

  // Government/Unemployment utility methods
  getGovernmentDataSummary = () =>
    (this.managers.getManager('government') as any)?.['getExportSummary']?.();
  validateGovernmentData = () =>
    (this.managers.getManager('government') as any)?.['validateData']?.();
  getGovernmentDataByCategory = (category: string) =>
    (this.managers.getManager('government') as any)?.['getDataByCategory']?.(category);
  getUnemploymentDataSummary = () =>
    (this.managers.getManager('unemployment') as any)?.['getExportSummary']?.();
  validateUnemploymentData = () =>
    (this.managers.getManager('unemployment') as any)?.['validateData']?.();
  getUnemploymentDataByCategory = (category: string) =>
    (this.managers.getManager('unemployment') as any)?.['getDataByCategory']?.(category);
}

export default JobAutoFiller;
