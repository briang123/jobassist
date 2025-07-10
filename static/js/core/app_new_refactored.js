import {
  addCopyButtonsToTextareas,
  addEducationEntry,
  addExperienceEntry,
  addInitialEducation,
  addInitialExperience,
  addSkillCategory,
  autoCleanAllSkills,
  collectExperienceData,
  copyToClipboard,
  CoverLetterManager,
  CustomFieldsManager,
  DataCollectionManager,
  DataImportExportManager,
  EventBindingManager,
  ExportManager,
  getCurrentIsoTimestamp,
  GovernmentQuestionsManager,
  ImportManager,
  initializeBackToTop,
  initializeResponsiveNavigation,
  ManagerRegistry,
  PersonalInfoManager,
  ProfileManager,
  ResumeFileManager,
  ServerDataManager,
  showToast,
  UIUpdateManager,
  UnemploymentQuestionsManager,
  CustomPlaceholderManager,
} from '../index.js';

class JobAutoFiller {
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
    };

    // Initialize manager registry
    this.managers = new ManagerRegistry(this);

    // Create a Proxy for the entire app instance to handle method delegation
    const appInstance = new Proxy(this, this.createAppProxyHandler());

    // Register managers - pass appInstance to managers that need it
    this.managers.registerManager('profile', new ProfileManager());
    this.managers.registerManager('personal', new PersonalInfoManager());
    this.managers.registerManager('government', new GovernmentQuestionsManager());
    this.managers.registerManager('unemployment', new UnemploymentQuestionsManager());
    this.managers.registerManager('customFields', new CustomFieldsManager());
    this.managers.registerManager('coverLetter', new CoverLetterManager(appInstance));
    this.managers.registerManager('import', new ImportManager(appInstance));
    this.managers.registerManager('export', new ExportManager(appInstance));
    this.managers.registerManager('dataCollection', new DataCollectionManager(appInstance));
    this.managers.registerManager('dataImportExport', new DataImportExportManager(appInstance));
    this.managers.registerManager('eventBinding', new EventBindingManager(appInstance));
    this.managers.registerManager('uiUpdate', new UIUpdateManager(appInstance));
    this.managers.registerManager('resumeFile', new ResumeFileManager(appInstance));
    this.managers.registerManager('serverData', new ServerDataManager(appInstance));
    this.managers.registerManager('customPlaceholder', new CustomPlaceholderManager(appInstance));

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

        // Handle method delegation - check if this is a method call that should be delegated
        const delegatedMethods = {
          // Resume file methods
          attachResumeFile: 'resumeFile',
          renderResumeFiles: 'resumeFile',
          downloadResumeFile: 'resumeFile',
          reimportResumeFile: 'resumeFile',
          deleteResumeFile: 'resumeFile',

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

          // Custom field methods
          addCustomField: 'customFields',
          removeCustomField: 'customFields',
          editCustomFieldName: 'customFields',
          editCustomFieldDescription: 'customFields',
          moveCustomFieldUp: 'customFields',
          moveCustomFieldDown: 'customFields',
        };

        if (delegatedMethods[prop]) {
          const managerName = delegatedMethods[prop];
          const manager = target.managers.getManager(managerName);
          if (manager && typeof manager[prop] === 'function') {
            // Return a function that delegates the call to the appropriate manager
            return function (...args) {
              return manager[prop].apply(manager, args);
            };
          }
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

  // Getters and setters
  get profiles() {
    return this.managers.profile.profiles;
  }
  get currentProfile() {
    return this.managers.profile.currentProfile;
  }
  set currentProfile(val) {
    this.managers.profile.currentProfile = val;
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
    initializeResponsiveNavigation();
    initializeBackToTop();
    this.managers.eventBinding.bindEvents();
    this.managers.eventBinding.setupModalAccessibility();
    this.managers.eventBinding.setupJsonViewEvents();

    // Load data
    this.managers.dataCollection.loadFromLocalStorage();
    this.managers.profile.cleanupDefaultProfile();
    this.managers.uiUpdate.populateProfileSelector();
    this.managers.uiUpdate.updateDataPreview();

    // Initialize export manager
    this.managers.export.init();

    // Load current profile data if one is selected
    if (this.currentProfile && this.profiles[this.currentProfile]) {
      this.loadProfileData();
      this.managers.uiUpdate.populateFields();
    }

    this.managers.uiUpdate.updateDataPreview();
    this.managers.export.updateExportPreview();
    addInitialExperience(this);
    addInitialEducation(this);
    this.managers.uiUpdate.updateProfileStats();
    this.managers.uiUpdate.updateProfileDisplay();
    this.loadCustomFields();
    this.managers.coverLetter.renderCoverLetters();
    this.managers.coverLetter.renderCoverLetterTemplates();
    this.managers.coverLetter.populateTemplateSelector();
    addCopyButtonsToTextareas((el) => copyToClipboard(el, showToast));

    // Load resume files for Chrome Extension
    setTimeout(() => {
      this.managers.resumeFile.renderResumeFiles();
    }, 100);

    this.isInitializing = false;
  }

  // Profile management methods
  createProfile() {
    const profileName = document.getElementById('newProfileName').value.trim();
    if (!profileName) {
      alert('Please enter a profile name');
      return;
    }
    if (this.profiles[profileName]) {
      alert('A profile with this name already exists');
      return;
    }
    this.managers.dataCollection.collectData();
    try {
      this.managers.profile.createProfile(
        profileName,
        this.data.personal,
        this.data.experience,
        this.data.education,
        this.data.skills,
        this.data.professionalSummary || '',
      );
    } catch (e) {
      alert(e.message);
      return;
    }
    this.loadProfileData();
    this.updateAllSections();
    document.getElementById('newProfileName').value = '';
    showToast(`Profile "${profileName}" created successfully!`, 'success');
  }

  duplicateProfile() {
    if (!this.currentProfile) {
      alert('Please select a profile to duplicate');
      return;
    }
    const newName = prompt(`Enter name for duplicate of "${this.currentProfile}":`);
    if (!newName || !newName.trim()) return;

    const trimmedName = newName.trim();
    if (this.profiles[trimmedName]) {
      alert('A profile with this name already exists');
      return;
    }
    try {
      this.managers.profile.duplicateProfile(trimmedName);
    } catch (e) {
      alert(e.message);
      return;
    }
    this.loadProfileData();
    this.updateAllSections();
    showToast(`Profile duplicated as "${trimmedName}"!`, 'success');
  }

  deleteProfile() {
    if (!this.currentProfile) {
      alert('Please select a profile to delete');
      return;
    }
    const confirmDelete = confirm(
      `Are you sure you want to delete the profile "${this.currentProfile}"? This action cannot be undone.`,
    );
    if (!confirmDelete) return;

    try {
      this.managers.profile.deleteProfile();
    } catch (e) {
      alert(e.message);
      return;
    }
    if (this.currentProfile && this.profiles[this.currentProfile]) {
      this.loadProfileData();
      this.updateAllSections();
    } else {
      this.clearAllFormFields();
    }
    showToast('Profile deleted successfully!', 'success');
  }

  switchProfile(profileName) {
    if (!profileName || !this.profiles[profileName]) return;

    if (this.currentProfile) {
      this.managers.dataCollection.collectData();
      this.saveProfileData();
    }
    try {
      this.managers.profile.switchProfile(profileName);
    } catch (e) {
      alert(e.message);
      return;
    }

    // Load the new profile data
    this.loadProfileData();

    // Update all UI sections comprehensively
    this.updateAllSections();

    // Auto-clean skills data to ensure proper formatting
    setTimeout(() => {
      autoCleanAllSkills(this);
    }, 100);
  }

  loadProfileData() {
    // Reset all profile-specific data
    this.data.experience = [];
    this.data.education = [];
    this.data.skills = {};
    this.data.professionalSummary = '';

    if (!this.currentProfile || !this.profiles[this.currentProfile]) return;

    // Load profile data from the profile manager
    const profileData = this.managers.profile.loadProfileData();

    // Update all profile-specific data
    this.data.personal = profileData.personal || {};
    delete this.data.personal.profileTitle; // Remove profile title from personal data
    this.data.experience = profileData.experience || [];
    this.data.education = profileData.education || [];
    this.data.skills = profileData.skills || {};
    this.data.professionalSummary = profileData.professionalSummary || '';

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
   * Comprehensive method to update all UI sections after profile changes
   * This ensures all sections reflect the current profile data
   */
  updateAllSections() {
    // Update profile-specific displays
    this.managers.uiUpdate.updateProfileDisplay();
    this.managers.uiUpdate.updateProfileStats();
    this.managers.uiUpdate.populateProfileSelector();

    // Update all form fields with current profile data
    this.managers.uiUpdate.populateFields();

    // Update data previews and exports
    this.managers.uiUpdate.updateDataPreview();
    this.managers.export.updateExportPreview();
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
    this.data.skills = {};
    this.data.professionalSummary = '';
    this.managers.uiUpdate.populateFields();
    this.managers.uiUpdate.updateDataPreview();
    this.managers.export.updateExportPreview();
  }

  // Government/Unemployment utility methods
  getGovernmentDataSummary() {
    return this.managers.government.getExportSummary();
  }
  validateGovernmentData() {
    return this.managers.government.validateData();
  }
  getGovernmentDataByCategory(category) {
    return this.managers.government.getDataByCategory(category);
  }
  getUnemploymentDataSummary() {
    return this.managers.unemployment.getExportSummary();
  }
  validateUnemploymentData() {
    return this.managers.unemployment.validateData();
  }
  getUnemploymentDataByCategory(category) {
    return this.managers.unemployment.getDataByCategory(category);
  }

  // Skills delegations
  addSkillCategory() {
    addSkillCategory(this);
  }
  addEducationEntry() {
    addEducationEntry(this);
  }
  addExperienceEntry() {
    addExperienceEntry(this);
  }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.app = new JobAutoFiller();

  // Add test function to global scope for debugging
  window.testGovernmentData = () => {
    if (window.app) {
      return window.app.testGovernmentDataPersistence();
    }
    console.error('App not initialized');
    return false;
  };

  // Attach skills functions for HTML onclick handlers
  window.app.moveSkillCategoryDown = function (button) {
    const { moveSkillCategoryDown } = require('./skills.js');
    moveSkillCategoryDown(window.app, button);
  };
  window.app.moveSkillCategoryUp = function (button) {
    const { moveSkillCategoryUp } = require('./skills.js');
    moveSkillCategoryUp(window.app, button);
  };
  window.app.removeSkillCategory = function (button) {
    const { removeSkillCategory } = require('./skills.js');
    removeSkillCategory(window.app, button);
  };

  // Set global handlers for experience actions
  window.app.moveExperienceUp = function (button) {
    const entryDiv = button.closest('.experience-entry');
    const { moveExperienceUp } = require('./experience.js');
    moveExperienceUp(window.app, entryDiv);
  };
  window.app.moveExperienceDown = function (button) {
    const entryDiv = button.closest('.experience-entry');
    const { moveExperienceDown } = require('./experience.js');
    moveExperienceDown(window.app, entryDiv);
  };
  window.app.removeExperienceEntry = function (button) {
    const entryDiv = button.closest('.experience-entry');
    const { removeExperienceEntry } = require('./experience.js');
    removeExperienceEntry(window.app, entryDiv);
  };
  window.app.toggleCurrentJob = function (checkbox) {
    const { toggleCurrentJob } = require('./experience.js');
    toggleCurrentJob(window.app, checkbox);
  };
  window.app.renderExperienceEntries = function () {
    const { renderExperienceEntries } = require('./experience.js');
    renderExperienceEntries(window.app);
  };
  window.app.removeEducationEntry = function (button) {
    const { removeEducationEntry } = require('./education.js');
    removeEducationEntry(window.app, button);
  };
});

// Add global handlers for modal buttons
window.handleResumeImportChoice = (action) => {
  if (window.app && window.app.managers.import) {
    window.app.managers.import.handleResumeImportChoice(action);
  }
};
