export class EventBindingManager {
  constructor(app) {
    this.app = app;
  }

  bindEvents() {
    this.bindTabNavigation();
    this.bindProfileManagement();
    this.bindSkillsAndEducation();
    this.bindFileUpload();
    this.bindCoverLetterManagement();
    this.bindCustomFields();
    this.bindImportExport();
    this.bindProfileFields();
    this.bindExperienceManagement();
    this.bindThemeToggle();
    this.setupAutoSave();
    this.setupUrlNavigation();
  }

  bindTabNavigation() {
    document.querySelectorAll('[data-tab]').forEach((tab) => {
      tab.addEventListener('click', (e) => {
        e.preventDefault();
        this.app.switchTab(e.target.getAttribute('data-tab'));
      });
    });
  }

  bindProfileManagement() {
    const createProfileBtn = document.getElementById('createProfile');
    if (createProfileBtn) {
      createProfileBtn.addEventListener('click', () => this.app.createProfile());
    }

    const duplicateProfileBtn = document.getElementById('duplicateProfile');
    if (duplicateProfileBtn) {
      duplicateProfileBtn.addEventListener('click', () => this.app.duplicateProfile());
    }

    const deleteProfileBtn = document.getElementById('deleteProfile');
    if (deleteProfileBtn) {
      deleteProfileBtn.addEventListener('click', () => this.app.deleteProfile());
    }

    const profileSelector = document.getElementById('profileSelector');
    if (profileSelector) {
      profileSelector.addEventListener('change', (e) => this.app.switchProfile(e.target.value));
    }

    // Example data button
    const loadExampleDataBtn = document.getElementById('loadExampleData');
    if (loadExampleDataBtn) {
      loadExampleDataBtn.addEventListener('click', () => this.app.loadExampleData());
    }
  }

  bindSkillsAndEducation() {
    const addSkillBtn = document.getElementById('addSkillCategory');
    if (addSkillBtn) {
      addSkillBtn.addEventListener('click', () => this.app.addSkillCategory());
    }

    const addEducationBtn = document.getElementById('addEducation');
    if (addEducationBtn) {
      addEducationBtn.addEventListener('click', () => this.app.addEducationEntry());
    }
  }

  bindFileUpload() {
    const fileInput = document.getElementById('fileInput');
    if (fileInput) {
      // Remove any previous handler if present
      if (this._fileInputHandler) {
        fileInput.removeEventListener('change', this._fileInputHandler);
      }
      this._fileInputHandler = (e) => this.app.uploadFile(e);
      fileInput.addEventListener('change', this._fileInputHandler);
    }
  }

  bindCoverLetterManagement() {
    const createCoverLetterBtn = document.getElementById('createCoverLetter');
    if (createCoverLetterBtn) {
      createCoverLetterBtn.addEventListener('click', () => this.app.createCoverLetter());
    }

    const addTemplateBtn = document.getElementById('addTemplate');
    if (addTemplateBtn) {
      addTemplateBtn.addEventListener('click', () => this.app.createTemplate());
    }

    const addNewTemplateBtn = document.getElementById('addNewTemplate');
    if (addNewTemplateBtn) {
      addNewTemplateBtn.addEventListener('click', () => this.app.createTemplate());
    }

    const createCoverLetterFromTemplateBtn = document.getElementById(
      'createCoverLetterFromTemplate',
    );
    if (createCoverLetterFromTemplateBtn) {
      createCoverLetterFromTemplateBtn.addEventListener('click', () => {
        const defaultTemplate = Object.entries(this.app.coverLetterTemplates).find(
          ([, template]) => template.isDefault,
        );

        if (defaultTemplate) {
          this.app.createCoverLetterFromTemplate(defaultTemplate[0]);
        } else {
          this.app.createCoverLetter();
        }
      });
    }

    const refreshAllCoverLettersBtn = document.getElementById('refreshAllCoverLetters');
    if (refreshAllCoverLettersBtn) {
      refreshAllCoverLettersBtn.addEventListener('click', () => this.app.refreshAllCoverLetters());
    }

    const showPlaceholderPreviewBtn = document.getElementById('showPlaceholderPreview');
    if (showPlaceholderPreviewBtn) {
      showPlaceholderPreviewBtn.addEventListener('click', () => this.app.showPlaceholderPreview());
    }

    const addCustomPlaceholderBtn = document.getElementById('addCustomPlaceholder');
    if (addCustomPlaceholderBtn) {
      addCustomPlaceholderBtn.addEventListener('click', () =>
        this.app.showAddCustomPlaceholderDialog(),
      );
    }

    const manageCustomPlaceholdersBtn = document.getElementById('manageCustomPlaceholders');
    if (manageCustomPlaceholdersBtn) {
      manageCustomPlaceholdersBtn.addEventListener('click', () =>
        this.app.showManageCustomPlaceholdersDialog(),
      );
    }
  }

  bindCustomFields() {
    // Custom field button is handled in setupCustomFieldButton()
  }

  bindImportExport() {
    const importProfileFile = document.getElementById('importProfileFile');
    if (importProfileFile) {
      importProfileFile.addEventListener('change', (e) => this.app.importProfileData(e));
    }

    const importJSONFile = document.getElementById('importJSON');
    if (importJSONFile) {
      importJSONFile.addEventListener('change', (e) => this.app.uploadData(e));
    }
  }

  bindProfileFields() {
    const profileTitleInput = document.getElementById('profileTitle');
    if (profileTitleInput) {
      // Update on every keystroke
      profileTitleInput.addEventListener('input', () => {
        if (this.app.currentProfile && this.app.profiles[this.app.currentProfile]) {
          const newTitle = profileTitleInput.value.trim();
          const oldKey = this.app.currentProfile;
          if (newTitle && newTitle !== oldKey && !this.app.profiles[newTitle]) {
            this.app.managers.profile.renameProfileKey(oldKey, newTitle);
            this.app.updateProfileDisplay();
            this.app.updateDataPreview();
            this.app.populateExportProfileSelector();
            this.app.populateProfileSelector(); // Update dropdown
          }
        }
      });
      // Also update on blur in case user pastes or leaves field
      profileTitleInput.addEventListener('blur', () => {
        if (this.app.currentProfile && this.app.profiles[this.app.currentProfile]) {
          const newTitle = profileTitleInput.value.trim();
          const oldKey = this.app.currentProfile;
          if (newTitle && newTitle !== oldKey && !this.app.profiles[newTitle]) {
            this.app.managers.profile.renameProfileKey(oldKey, newTitle);
            this.app.updateProfileDisplay();
            this.app.updateDataPreview();
            this.app.populateExportProfileSelector();
            this.app.populateProfileSelector(); // Update dropdown
          }
        }
      });
    }

    const profileDescriptionInput = document.getElementById('profileDescription');
    if (profileDescriptionInput) {
      profileDescriptionInput.addEventListener('blur', () => {
        if (this.app.currentProfile && this.app.profiles[this.app.currentProfile]) {
          const newDesc = profileDescriptionInput.value.trim();
          this.app.profiles[this.app.currentProfile].professionalSummary = newDesc;
          this.app.saveProfileData();
          this.app.updateProfileDisplay();
        }
      });
    }
  }

  bindExperienceManagement() {
    const addExperienceBtn = document.getElementById('addExperience');
    if (addExperienceBtn) {
      addExperienceBtn.addEventListener('click', () => {
        this.app.addExperienceEntry();
      });
    }
  }

  bindThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    const themeToggleDesktop = document.getElementById('themeToggleDesktop');

    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        this.app.toggleTheme();
      });
    }

    if (themeToggleDesktop) {
      themeToggleDesktop.addEventListener('click', () => {
        this.app.toggleTheme();
      });
    }
  }

  setupAutoSave() {
    document.addEventListener('input', (e) => {
      if (e.target.matches('input, textarea, select')) {
        this.app.collectData();
        this.app.saveToLocalStorage();
        this.app.updateDataPreview();
        this.app.updateExportPreview();
      }
    });
  }

  setupModalAccessibility() {
    const coverLetterModal = document.getElementById('coverLetterEditModal');
    if (coverLetterModal) {
      coverLetterModal.addEventListener('hidden.bs.modal', function () {
        setTimeout(() => {
          const addTemplateBtn = document.getElementById('addTemplate');
          const createCoverLetterBtn = document.getElementById('createCoverLetter');
          if (addTemplateBtn && addTemplateBtn.offsetParent !== null) {
            addTemplateBtn.focus();
          } else if (createCoverLetterBtn && createCoverLetterBtn.offsetParent !== null) {
            createCoverLetterBtn.focus();
          }
        }, 10);
      });
    }

    const customFieldModal = document.getElementById('customFieldEditModal');
    if (customFieldModal) {
      customFieldModal.addEventListener('hidden.bs.modal', function () {
        setTimeout(() => {
          const addCustomFieldBtn = document.querySelector("button[onclick*='createCustomField']");
          if (addCustomFieldBtn && addCustomFieldBtn.offsetParent !== null) {
            addCustomFieldBtn.focus();
          }
        }, 10);
      });
    }
  }

  setupJsonViewEvents() {
    const expandBtn = document.getElementById('expandJsonBtn');
    if (expandBtn) {
      expandBtn.addEventListener('click', () => {
        if (this.app.lastJsonTree) jsonview.expand(this.app.lastJsonTree);
      });
    }

    const collapseBtn = document.getElementById('collapseJsonBtn');
    if (collapseBtn) {
      collapseBtn.addEventListener('click', () => {
        if (this.app.lastJsonTree) jsonview.collapse(this.app.lastJsonTree);
      });
    }
  }

  /**
   * Setup URL hash-based navigation
   * Handles page reloads and hash changes to restore the correct tab
   */
  setupUrlNavigation() {
    // Handle initial page load with hash
    this.navigateToHash();

    // Listen for hash changes
    window.addEventListener('hashchange', () => {
      this.navigateToHash();
    });
  }

  /**
   * Navigate to the tab specified in the URL hash
   */
  navigateToHash() {
    const hash = window.location.hash.substring(1); // Remove the # symbol
    if (hash) {
      // Check if the hash corresponds to a valid tab
      const validTabs = [
        'profiles',
        'personal',
        'experience',
        'education',
        'skills',
        'government',
        'unemployment',
        'custom',
        'coverletters',
        'import',
        'export',
        'bookmarklets',
      ];

      if (validTabs.includes(hash)) {
        this.app.switchTab(hash);
      }
    }
  }
}
