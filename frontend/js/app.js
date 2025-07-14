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
  ExampleDataManager,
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
  ThemeManager,
  UIUpdateCoordinator,
  UIUpdateManager,
  UnemploymentQuestionsManager,
  UnifiedStorageManager,
} from './index.js';

class JobAutoFiller {
  constructor() {
    this.data = {
      personal: {},
      experience: [],
      education: [],
      skills: [],
      government: {},
      unemployment: {},
      custom: {},
    };

    // Initialize manager registry
    this.managers = new ManagerRegistry(this);

    // Create a Proxy for the entire app instance to handle method delegation
    const appInstance = new Proxy(this, this.createAppProxyHandler());

    // Initialize unified storage first
    this.managers.registerManager('unifiedStorage', new UnifiedStorageManager());
    this.managers.registerManager(
      'exampleData',
      new ExampleDataManager(this.managers.getManager('unifiedStorage')),
    );

    // Register managers - pass appInstance to managers that need it
    this.managers.registerManager(
      'profile',
      new ProfileManager(this.managers.getManager('unifiedStorage')),
    );
    this.managers.registerManager('personal', new PersonalInfoManager());
    this.managers.registerManager(
      'government',
      new GovernmentQuestionsManager(this.managers.getManager('unifiedStorage')),
    );
    this.managers.registerManager(
      'unemployment',
      new UnemploymentQuestionsManager(this.managers.getManager('unifiedStorage')),
    );
    this.managers.registerManager(
      'customFields',
      new CustomFieldsManager(this.managers.getManager('unifiedStorage')),
    );
    this.managers.registerManager('coverLetter', new CoverLetterManager(appInstance));
    this.managers.registerManager('import', new ImportManager(appInstance));
    this.managers.registerManager('export', new ExportManager(appInstance));
    this.managers.registerManager('dataCollection', new DataCollectionManager(appInstance));
    this.managers.registerManager('dataImportExport', new DataImportExportManager(appInstance));
    this.managers.registerManager('eventBinding', new EventBindingManager(appInstance));
    this.managers.registerManager('uiUpdate', new UIUpdateManager(appInstance));
    this.managers.registerManager('uiUpdateCoordinator', new UIUpdateCoordinator(appInstance));
    this.managers.registerManager('serverData', new ServerDataManager(appInstance));
    this.managers.registerManager('customPlaceholder', new CustomPlaceholderManager(appInstance));
    this.managers.registerManager('profileOperations', new ProfileOperations(appInstance));
    this.managers.registerManager('theme', new ThemeManager());

    this.lastJsonTree = null;
    this.isInitializing = true;
    window.app = appInstance;

    this.init();

    return appInstance;
  }

  createAppProxyHandler() {
    return {
      get: (target, prop) => {
        // If the property exists on the target itself, return it
        if (prop in target) {
          return target[prop];
        }

        // Special handling for editItem and duplicateItem
        if (prop === 'editItem' || prop === 'duplicateItem') {
          return this.createTypeBasedDelegator(target, prop);
        }

        // Handle method delegation - check if this is a method call that should be delegated
        const delegatedMethods = {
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
          copyToClipboard: 'coverLetter',
          showPlaceholderPreview: 'coverLetter',
          handleCoverLetterEditorKeydown: 'coverLetter',
          handleCoverLetterEditorInput: 'coverLetter',
          handleCoverLetterEditorKeyup: 'coverLetter',
          moveCoverLetterUp: 'coverLetter',
          moveCoverLetterDown: 'coverLetter',
          moveTemplateUp: 'coverLetter',
          moveTemplateDown: 'coverLetter',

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

          // Example data methods
          loadExampleData: 'exampleData',
          shouldShowExampleButton: 'exampleData',

          // Theme methods
          setTheme: 'theme',
          toggleTheme: 'theme',
          getCurrentTheme: 'theme',
          getCurrentEffectiveTheme: 'theme',
        };

        if (delegatedMethods[prop]) {
          const managerName = delegatedMethods[prop];
          const manager = target.managers.getManager(managerName);
          return function (...args) {
            return callManagerMethod(manager, prop, args);
          };
        }

        // Return undefined for non-existent properties
        return undefined;
      },

      set: (target, prop, value) => {
        target[prop] = value;
        return true;
      },

      has: (target, prop) => {
        return prop in target;
      },
    };
  }

  createTypeBasedDelegator(target, prop) {
    return function (...args) {
      // For cover letters/templates, the first argument is 'coverletter' or 'template'
      if (args[0] === 'coverletter' || args[0] === 'template') {
        const manager = target.managers.getManager('coverLetter');
        return callManagerMethod(manager, prop, args);
      } else {
        // Otherwise, assume customFields
        const manager = target.managers.getManager('customFields');
        return callManagerMethod(manager, prop, args);
      }
    };
  }

  // Getters and setters
  get profiles() {
    return this.managers.unifiedStorage.getProfiles();
  }
  get currentProfile() {
    return this.managers.unifiedStorage.getActiveProfile();
  }
  set currentProfile(val) {
    this.managers.unifiedStorage.setActiveProfile(val);
  }
  get customFields() {
    return this.managers.customFields.getAllCustomFields();
  }
  get customData() {
    return this.managers.customFields.getCustomFieldsData();
  }
  get coverLetters() {
    return this.managers.coverLetter.getAllCoverLetters();
  }
  get coverLetterTemplates() {
    return this.managers.coverLetter.getAllCoverLetterTemplates();
  }

  init() {
    // Initialize core UI components
    initializeResponsiveNavigation();
    initializeBackToTop();

    // Setup event bindings
    this.managers.eventBinding.bindEvents();
    this.managers.eventBinding.setupModalAccessibility();
    this.managers.eventBinding.setupJsonViewEvents();

    // Load data and initialize managers
    this.managers.dataCollection.loadFromLocalStorage();
    this.managers.profile.cleanupDefaultProfile();
    this.managers.export.init();

    // Initialize UI components
    this.managers.uiUpdate.populateProfileSelector();
    const selector = document.getElementById('profileSelector');
    if (selector && this.currentProfile) {
      selector.value = this.currentProfile;
    }
    this.managers.uiUpdate.updateDataPreview();
    this.managers.uiUpdateCoordinator.updateDataUI();
    this.managers.uiUpdate.updateExampleDataButton();

    // Add initial form entries
    addInitialExperience(this);
    addInitialEducation(this);

    // Load current profile data if one is selected
    if (this.currentProfile && this.profiles[this.currentProfile]) {
      this.loadProfileData();
      this.managers.uiUpdateCoordinator.updateFormUI();
    }

    // Initialize remaining components
    this.managers.uiUpdateCoordinator.updateProfileUI();
    this.loadCustomFields();
    this.managers.coverLetter.renderCoverLetters();
    this.managers.coverLetter.renderCoverLetterTemplates();
    this.managers.coverLetter.populateTemplateSelector();
    addCopyButtonsToTextareas((el) => copyToClipboard(el, showToast));

    // Ensure all UI sections are up to date after initialization
    this.updateAllSections();

    this.isInitializing = false;
  }

  loadProfileData() {
    // Reset all profile-specific data
    this.data.experience = [];
    this.data.education = [];
    this.data.skills = [];
    this.data.professionalSummary = '';

    if (!this.currentProfile || !this.profiles[this.currentProfile]) {
      // If no profile is selected, try to select the first available profile
      const profileKeys = Object.keys(this.profiles);
      if (profileKeys.length > 0) {
        this.currentProfile = profileKeys[0];
        this.profiles[this.currentProfile].active = true;
        this.managers.unifiedStorage.setActiveProfile(this.currentProfile);
      } else {
        return; // No profiles exist
      }
    }

    // Load profile data from the profile manager
    const profileData = this.managers.profile.loadProfileData();

    // Update all profile-specific data
    this.data.personal = profileData.personal || {};
    delete this.data.personal.profileTitle; // Remove profile title from personal data
    this.data.experience = profileData.experience || [];
    this.data.education = profileData.education || [];
    this.data.skills = profileData.skills || [];
    this.data.professionalSummary = profileData.professionalSummary || '';

    // Note: Government and unemployment data are shared across profiles
    // and are not profile-specific, so they remain unchanged

    // Note: Government and unemployment data are shared across profiles
    // and are not profile-specific, so they remain unchanged
  }

  saveProfileData() {
    if (this.isInitializing || !this.currentProfile) return;

    const profileTitleInput = document.getElementById('profileTitle');
    const profileDescriptionInput = document.getElementById('profileDescription');
    const newTitle = profileTitleInput ? profileTitleInput.value.trim() : '';
    const newDesc = profileDescriptionInput ? profileDescriptionInput.value.trim() : '';

    this.managers.dataCollection.collectData();
    this.managers.profile.saveProfileData(
      this.data.personal,
      this.data.experience,
      this.data.education,
      this.data.skills,
      newDesc,
    );
  }

  // Custom fields management
  loadCustomFields() {
    this.managers.customFields.renderCustomFields();
    this.managers.customFields.setupModalEventHandlers();
  }

  /**
   * Force reload custom fields from localStorage (for debugging)
   */
  forceReloadCustomFields() {
    console.log('Force reloading custom fields...');
    this.managers.customFields.forceReloadFromLocalStorage();
    this.managers.customFields.renderCustomFields();
    console.log('Force reload complete');
  }

  /**
   * Comprehensive method to update all UI sections after profile changes
   * This ensures all sections reflect the current profile data
   */
  updateAllSections() {
    // Update profile-specific displays
    this.managers.uiUpdateCoordinator.updateProfileUI();

    // Update all form fields with current profile data
    this.managers.uiUpdateCoordinator.updateFormUI();

    // Update data previews and exports
    this.managers.uiUpdateCoordinator.updateDataUI();
    this.managers.export.populateExportProfileSelector();

    // Refresh custom fields
    this.loadCustomFields();

    // Update cover letter displays
    this.managers.coverLetter.renderCoverLetters();
    this.managers.coverLetter.renderCoverLetterTemplates();

    // Add copy buttons to any new textareas
    this.managers.uiUpdate.addCopyButtonsToTextareas();
  }

  // Utility methods
  clearAllFormFields() {
    const profileTitleElement = document.getElementById('profileTitle');
    const profileDescriptionElement = document.getElementById('profileDescription');
    if (profileTitleElement) profileTitleElement.value = '';
    if (profileDescriptionElement) profileDescriptionElement.value = '';
    this.data.personal = {};
    this.data.experience = [];
    this.data.education = [];
    this.data.skills = [];
    this.data.professionalSummary = '';
    this.managers.uiUpdateCoordinator.updateFormUI();
    this.managers.export.updateExportPreview();
  }

  // Government/Unemployment utility methods
  getGovernmentDataSummary = () => this.managers.government.getExportSummary();
  validateGovernmentData = () => this.managers.government.validateData();
  getGovernmentDataByCategory = (category) => this.managers.government.getDataByCategory(category);
  getUnemploymentDataSummary = () => this.managers.unemployment.getExportSummary();
  validateUnemploymentData = () => this.managers.unemployment.validateData();
  getUnemploymentDataByCategory = (category) =>
    this.managers.unemployment.getDataByCategory(category);
}

// Initialize the application when DOM is loaded
import { initializeApp, setupGlobalHandlers } from './appInitializer.js';

document.addEventListener('DOMContentLoaded', () => {
  initializeApp(JobAutoFiller);
  setupGlobalHandlers();
});
