import {
  addCopyButtonsToTextareas,
  addEducationEntry,
  addExperienceEntry,
  addInitialEducation,
  addInitialExperience,
  addSkillCategory,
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

    // Initialize managers
    this.profileManager = new ProfileManager();
    this.personalInfoManager = new PersonalInfoManager();
    this.governmentQuestionsManager = new GovernmentQuestionsManager();
    this.unemploymentQuestionsManager = new UnemploymentQuestionsManager();
    this.customFieldsManager = new CustomFieldsManager();
    this.coverLetterManager = new CoverLetterManager(this);
    this.importManager = new ImportManager(this);
    this.exportManager = new ExportManager(this);

    // New refactored managers
    this.dataCollectionManager = new DataCollectionManager(this);
    this.dataImportExportManager = new DataImportExportManager(this);
    this.eventBindingManager = new EventBindingManager(this);
    this.uiUpdateManager = new UIUpdateManager(this);
    this.resumeFileManager = new ResumeFileManager(this);
    this.serverDataManager = new ServerDataManager(this);
    this.customPlaceholderManager = new CustomPlaceholderManager(this);

    this.lastJsonTree = null;
    window.app = this;
    this.isInitializing = true;
    this.init();
  }

  // Getters and setters
  get profiles() {
    return this.profileManager.profiles;
  }
  get currentProfile() {
    return this.profileManager.currentProfile;
  }
  set currentProfile(val) {
    this.profileManager.currentProfile = val;
  }
  get customFields() {
    return this.customFieldsManager.getAllCustomFields();
  }
  get customData() {
    return this.customFieldsManager.getCustomFieldsData();
  }
  get coverLetters() {
    return this.coverLetterManager.getAllCoverLetters();
  }
  get coverLetterTemplates() {
    return this.coverLetterManager.getAllCoverLetterTemplates();
  }

  init() {
    initializeResponsiveNavigation();
    initializeBackToTop();
    this.eventBindingManager.bindEvents();
    this.eventBindingManager.setupModalAccessibility();
    this.eventBindingManager.setupJsonViewEvents();

    // Load data
    this.dataCollectionManager.loadFromLocalStorage();
    this.profileManager.cleanupDefaultProfile();
    this.uiUpdateManager.populateProfileSelector();
    this.uiUpdateManager.updateDataPreview();

    // Initialize export manager
    this.exportManager.init();

    // Load current profile data if one is selected
    if (this.currentProfile && this.profiles[this.currentProfile]) {
      this.loadProfileData();
      this.uiUpdateManager.populateFields();
    }

    this.uiUpdateManager.updateDataPreview();
    this.exportManager.updateExportPreview();
    addInitialExperience(this);
    addInitialEducation(this);
    this.uiUpdateManager.updateProfileStats();
    this.uiUpdateManager.updateProfileDisplay();
    this.loadCustomFields();
    this.coverLetterManager.renderCoverLetters();
    this.coverLetterManager.renderCoverLetterTemplates();
    this.coverLetterManager.populateTemplateSelector();
    addCopyButtonsToTextareas((el) => copyToClipboard(el, showToast));

    // Load resume files for Chrome Extension
    setTimeout(() => {
      this.resumeFileManager.renderResumeFiles();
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
    this.dataCollectionManager.collectData();
    try {
      this.profileManager.createProfile(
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
    this.uiUpdateManager.populateProfileSelector();
    this.uiUpdateManager.updateProfileDisplay();
    this.uiUpdateManager.updateProfileStats();
    this.loadProfileData();
    this.uiUpdateManager.populateFields();
    this.exportManager.updateExportPreview();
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
      this.profileManager.duplicateProfile(trimmedName);
    } catch (e) {
      alert(e.message);
      return;
    }
    this.uiUpdateManager.populateProfileSelector();
    this.uiUpdateManager.updateProfileDisplay();
    this.uiUpdateManager.updateProfileStats();
    this.loadProfileData();
    this.uiUpdateManager.populateFields();
    this.exportManager.updateExportPreview();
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
      this.profileManager.deleteProfile();
    } catch (e) {
      alert(e.message);
      return;
    }
    this.uiUpdateManager.populateProfileSelector();
    this.uiUpdateManager.updateProfileDisplay();
    this.uiUpdateManager.updateProfileStats();
    this.exportManager.populateExportProfileSelector();

    if (this.currentProfile && this.profiles[this.currentProfile]) {
      this.loadProfileData();
      this.uiUpdateManager.populateFields();
      this.uiUpdateManager.updateDataPreview();
      this.exportManager.updateExportPreview();
    } else {
      this.clearAllFormFields();
    }
    showToast('Profile deleted successfully!', 'success');
  }

  switchProfile(profileName) {
    if (!profileName || !this.profiles[profileName]) return;

    if (this.currentProfile) {
      this.dataCollectionManager.collectData();
      this.saveProfileData();
    }
    try {
      this.profileManager.switchProfile(profileName);
    } catch (e) {
      alert(e.message);
      return;
    }
    this.loadProfileData();
    this.uiUpdateManager.updateProfileDisplay();
    this.uiUpdateManager.updateProfileStats();
    this.uiUpdateManager.populateFields();
    this.uiUpdateManager.updateDataPreview();
    this.exportManager.updateExportPreview();
  }

  loadProfileData() {
    this.data.experience = [];
    this.data.education = [];
    this.data.skills = {};
    this.data.professionalSummary = '';

    if (!this.currentProfile || !this.profiles[this.currentProfile]) return;

    const profileData = this.profileManager.loadProfileData();
    this.data.personal = profileData.personal;
    delete this.data.personal.profileTitle;
    this.data.experience = profileData.experience;
    this.data.education = profileData.education;
    this.data.skills = profileData.skills;
    this.data.professionalSummary = profileData.professionalSummary;
  }

  saveProfileData() {
    if (this.isInitializing || !this.currentProfile) return;

    const profileTitleInput = document.getElementById('profileTitle');
    const profileDescriptionInput = document.getElementById('profileDescription');
    const newTitle = profileTitleInput ? profileTitleInput.value.trim() : '';
    const newDesc = profileDescriptionInput ? profileDescriptionInput.value.trim() : '';

    this.dataCollectionManager.collectData();
    this.profileManager.saveProfileData(
      this.data.personal,
      this.data.experience,
      this.data.education,
      this.data.skills,
      newDesc,
    );
  }

  // Custom fields management
  loadCustomFields() {
    this.customFieldsManager.renderCustomFields();
    this.customFieldsManager.setupModalEventHandlers();
  }

  // Resume file management - delegated to ResumeFileManager
  attachResumeFile(event) {
    this.resumeFileManager.attachResumeFile(event);
  }
  renderResumeFiles() {
    this.resumeFileManager.renderResumeFiles();
  }
  downloadResumeFile(filename, originalName) {
    this.resumeFileManager.downloadResumeFile(filename, originalName);
  }
  reimportResumeFile(filename) {
    this.resumeFileManager.reimportResumeFile(filename);
  }
  deleteResumeFile(index) {
    this.resumeFileManager.deleteResumeFile(index);
  }

  // Import/Export - delegated to DataImportExportManager
  importProfileData(event) {
    this.dataImportExportManager.importProfileData(event);
  }
  uploadData(event) {
    this.dataImportExportManager.uploadData(event);
  }
  uploadFile(event) {
    this.importManager.uploadFile(event);
  }
  storeResumeFile(file, extractedData) {
    this.importManager.storeResumeFile(file, extractedData);
  }

  // Import manager delegations
  displayExtractedDataPreview(extractedData) {
    this.importManager.displayExtractedDataPreview(extractedData);
  }
  applyExtractedData(section) {
    this.importManager.applyExtractedData(section);
  }
  applyAllExtractedData() {
    this.importManager.applyAllExtractedData();
  }
  clearExtractedDataPreview() {
    this.importManager.clearExtractedDataPreview();
  }
  applyExtractedResumeData(extractedData) {
    this.importManager.applyExtractedResumeData(extractedData);
  }
  updateProfileWithResumeData(extractedData) {
    this.importManager.updateProfileWithResumeData(extractedData);
  }

  // Server data management - delegated to ServerDataManager
  saveDataToServer() {
    this.serverDataManager.saveDataToServer();
  }
  loadDataFromServer() {
    this.serverDataManager.loadDataFromServer();
  }
  loadSpecificFile(filename) {
    this.serverDataManager.loadSpecificFile(filename);
  }

  // Data collection - delegated to DataCollectionManager
  collectData() {
    this.dataCollectionManager.collectData();
  }
  saveToLocalStorage() {
    this.dataCollectionManager.saveToLocalStorage();
  }
  loadFromLocalStorage() {
    this.dataCollectionManager.loadFromLocalStorage();
  }

  // UI updates - delegated to UIUpdateManager
  updateDataPreview() {
    this.uiUpdateManager.updateDataPreview();
  }
  populateFields() {
    this.uiUpdateManager.populateFields();
  }
  updateProfileDisplay() {
    this.uiUpdateManager.updateProfileDisplay();
  }
  updateProfileStats() {
    this.uiUpdateManager.updateProfileStats();
  }
  populateProfileSelector() {
    this.uiUpdateManager.populateProfileSelector();
  }
  switchTab(tabName) {
    this.uiUpdateManager.switchTab(tabName);
  }
  addCopyButtonsToTextareas() {
    this.uiUpdateManager.addCopyButtonsToTextareas();
  }
  copyToClipboard(element) {
    this.uiUpdateManager.copyToClipboard(element);
  }

  // Export manager delegations
  populateExportProfileSelector() {
    this.exportManager.populateExportProfileSelector();
  }
  updateExportPreview() {
    this.exportManager.updateExportPreview();
  }

  // Custom placeholder management - delegated to CustomPlaceholderManager
  showAddCustomPlaceholderDialog() {
    this.customPlaceholderManager.showAddCustomPlaceholderDialog();
  }
  showManageCustomPlaceholdersDialog() {
    this.customPlaceholderManager.showManageCustomPlaceholdersDialog();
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
    this.uiUpdateManager.populateFields();
    this.uiUpdateManager.updateDataPreview();
    this.exportManager.updateExportPreview();
  }

  // Government/Unemployment utility methods
  getGovernmentDataSummary() {
    return this.governmentQuestionsManager.getExportSummary();
  }
  validateGovernmentData() {
    return this.governmentQuestionsManager.validateData();
  }
  getGovernmentDataByCategory(category) {
    return this.governmentQuestionsManager.getDataByCategory(category);
  }
  getUnemploymentDataSummary() {
    return this.unemploymentQuestionsManager.getExportSummary();
  }
  validateUnemploymentData() {
    return this.unemploymentQuestionsManager.validateData();
  }
  getUnemploymentDataByCategory(category) {
    return this.unemploymentQuestionsManager.getDataByCategory(category);
  }

  // Test method
  testGovernmentDataPersistence() {
    console.log('Testing government data persistence...');
    const collectedData = this.governmentQuestionsManager.collectData();
    console.log('Collected government data:', collectedData);
    this.dataCollectionManager.collectData();
    this.dataCollectionManager.saveToLocalStorage();
    console.log('Saved data to localStorage');
    const savedData = localStorage.getItem('jobAutoFillerData');
    if (savedData) {
      const parsedData = JSON.parse(savedData);
      console.log('Loaded government data from localStorage:', parsedData.government);
    }
    this.governmentQuestionsManager.populateFields(this.data.government);
    console.log('Populated fields with government data');
    return true;
  }

  // Custom field delegations
  addCustomField() {
    this.customFieldsManager.createCustomField();
  }
  removeCustomField(fieldId) {
    this.customFieldsManager.removeCustomFieldUI(fieldId);
  }
  editCustomFieldName(fieldId) {
    this.customFieldsManager.editCustomFieldNameUI(fieldId);
  }
  editCustomFieldDescription(fieldId) {
    this.customFieldsManager.editCustomFieldDescriptionUI(fieldId);
  }
  moveCustomFieldUp(fieldId) {
    this.customFieldsManager.moveCustomFieldUpUI(fieldId);
  }
  moveCustomFieldDown(fieldId) {
    this.customFieldsManager.moveCustomFieldDownUI(fieldId);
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
  if (window.app && window.app.importManager) {
    window.app.importManager.handleResumeImportChoice(action);
  }
};
