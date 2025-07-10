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

    // Register managers
    this.managers.registerManager('profile', new ProfileManager());
    this.managers.registerManager('personal', new PersonalInfoManager());
    this.managers.registerManager('government', new GovernmentQuestionsManager());
    this.managers.registerManager('unemployment', new UnemploymentQuestionsManager());
    this.managers.registerManager('customFields', new CustomFieldsManager());
    this.managers.registerManager('coverLetter', new CoverLetterManager(this));
    this.managers.registerManager('import', new ImportManager(this));
    this.managers.registerManager('export', new ExportManager(this));
    this.managers.registerManager('dataCollection', new DataCollectionManager(this));
    this.managers.registerManager('dataImportExport', new DataImportExportManager(this));
    this.managers.registerManager('eventBinding', new EventBindingManager(this));
    this.managers.registerManager('uiUpdate', new UIUpdateManager(this));
    this.managers.registerManager('resumeFile', new ResumeFileManager(this));
    this.managers.registerManager('serverData', new ServerDataManager(this));
    this.managers.registerManager('customPlaceholder', new CustomPlaceholderManager(this));

    this.lastJsonTree = null;
    window.app = this;
    this.isInitializing = true;
    this.init();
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

  // Resume file management - delegated to ResumeFileManager
  attachResumeFile(event) {
    this.managers.resumeFile.attachResumeFile(event);
  }
  renderResumeFiles() {
    this.managers.resumeFile.renderResumeFiles();
  }
  downloadResumeFile(filename, originalName) {
    this.managers.resumeFile.downloadResumeFile(filename, originalName);
  }
  reimportResumeFile(filename) {
    this.managers.resumeFile.reimportResumeFile(filename);
  }
  deleteResumeFile(index) {
    this.managers.resumeFile.deleteResumeFile(index);
  }

  // Import/Export - delegated to DataImportExportManager
  importProfileData(event) {
    this.managers.dataImportExport.importProfileData(event);
  }
  uploadData(event) {
    this.managers.dataImportExport.uploadData(event);
  }
  uploadFile(event) {
    this.managers.import.uploadFile(event);
  }
  storeResumeFile(file, extractedData) {
    this.managers.import.storeResumeFile(file, extractedData);
  }

  // Import manager delegations
  displayExtractedDataPreview(extractedData) {
    this.managers.import.displayExtractedDataPreview(extractedData);
  }
  applyExtractedData(section) {
    this.managers.import.applyExtractedData(section);
  }
  applyAllExtractedData() {
    this.managers.import.applyAllExtractedData();
  }
  clearExtractedDataPreview() {
    this.managers.import.clearExtractedDataPreview();
  }
  applyExtractedResumeData(extractedData) {
    this.managers.import.applyExtractedResumeData(extractedData);
  }
  updateProfileWithResumeData(extractedData) {
    this.managers.import.updateProfileWithResumeData(extractedData);
  }

  // Server data management - delegated to ServerDataManager
  saveDataToServer() {
    this.managers.serverData.saveDataToServer();
  }
  loadDataFromServer() {
    this.managers.serverData.loadDataFromServer();
  }
  loadSpecificFile(filename) {
    this.managers.serverData.loadSpecificFile(filename);
  }

  // Data collection - delegated to DataCollectionManager
  collectData() {
    this.managers.dataCollection.collectData();
  }
  saveToLocalStorage() {
    this.managers.dataCollection.saveToLocalStorage();
  }
  loadFromLocalStorage() {
    this.managers.dataCollection.loadFromLocalStorage();
  }

  // UI updates - delegated to UIUpdateManager
  updateDataPreview() {
    this.managers.uiUpdate.updateDataPreview();
  }
  populateFields() {
    this.managers.uiUpdate.populateFields();
  }
  updateProfileDisplay() {
    this.managers.uiUpdate.updateProfileDisplay();
  }
  updateProfileStats() {
    this.managers.uiUpdate.updateProfileStats();
  }
  populateProfileSelector() {
    this.managers.uiUpdate.populateProfileSelector();
  }
  switchTab(tabName) {
    this.managers.uiUpdate.switchTab(tabName);
  }
  addCopyButtonsToTextareas() {
    this.managers.uiUpdate.addCopyButtonsToTextareas();
  }
  copyToClipboard(element) {
    this.managers.uiUpdate.copyToClipboard(element);
  }

  // Export manager delegations
  populateExportProfileSelector() {
    this.managers.export.populateExportProfileSelector();
  }
  updateExportPreview() {
    this.managers.export.updateExportPreview();
  }

  // Custom placeholder management - delegated to CustomPlaceholderManager
  showAddCustomPlaceholderDialog() {
    this.managers.customPlaceholder.showAddCustomPlaceholderDialog();
  }
  showManageCustomPlaceholdersDialog() {
    this.managers.customPlaceholder.showManageCustomPlaceholdersDialog();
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

  // Test method
  testGovernmentDataPersistence() {
    console.log('Testing government data persistence...');
    const collectedData = this.managers.government.collectData();
    console.log('Collected government data:', collectedData);
    this.managers.dataCollection.collectData();
    this.managers.dataCollection.saveToLocalStorage();
    console.log('Saved data to localStorage');
    const savedData = localStorage.getItem('jobAutoFillerData');
    if (savedData) {
      const parsedData = JSON.parse(savedData);
      console.log('Loaded government data from localStorage:', parsedData.government);
    }
    this.managers.government.populateFields(this.data.government);
    console.log('Populated fields with government data');
    return true;
  }

  // Custom field delegations
  addCustomField() {
    this.managers.customFields.createCustomField();
  }
  removeCustomField(fieldId) {
    this.managers.customFields.removeCustomFieldUI(fieldId);
  }
  editCustomFieldName(fieldId) {
    this.managers.customFields.editCustomFieldNameUI(fieldId);
  }
  editCustomFieldDescription(fieldId) {
    this.managers.customFields.editCustomFieldDescriptionUI(fieldId);
  }
  moveCustomFieldUp(fieldId) {
    this.managers.customFields.moveCustomFieldUpUI(fieldId);
  }
  moveCustomFieldDown(fieldId) {
    this.managers.customFields.moveCustomFieldDownUI(fieldId);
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
