import { showToast } from '../utils/ui.js';
import type { EventHandler } from '../../types/events.js';

export class EventBindingManager {
  private app: any;
  private _fileInputHandler?: EventHandler;

  constructor(app: any) {
    this.app = app;
  }

  bindEvents(): void {
    this.bindTabNavigation();
    this.bindProfileManagement();
    this.bindSkillsAndEducation();
    this.bindFileUpload();
    this.bindCoverLetterManagement();
    this.bindCustomFields();
    this.bindImportExport();
    this.bindProfileFields();
    this.bindExperienceManagement();
    this.setupAutoSave();
    this.setupUrlNavigation();
  }

  bindTabNavigation(): void {
    document.querySelectorAll('[data-tab]').forEach((tab) => {
      tab.addEventListener('click', (e: Event) => {
        e.preventDefault();
        const target = e.target as HTMLElement;
        const tabName = target.getAttribute('data-tab');
        if (tabName) {
          this.app.switchTab(tabName);
        }
      });
    });
  }

  bindProfileManagement(): void {
    const createProfileBtn = document.getElementById('createProfile') as HTMLButtonElement | null;
    if (createProfileBtn) {
      createProfileBtn.addEventListener('click', () => this.app.createProfile());
    }

    const duplicateProfileBtn = document.getElementById(
      'duplicateProfile',
    ) as HTMLButtonElement | null;
    if (duplicateProfileBtn) {
      duplicateProfileBtn.addEventListener('click', () => this.app.duplicateProfile());
    }

    const deleteProfileBtn = document.getElementById('deleteProfile') as HTMLButtonElement | null;
    if (deleteProfileBtn) {
      deleteProfileBtn.addEventListener('click', () => this.app.deleteProfile());
    }

    const profileSelector = document.getElementById('profileSelector') as HTMLSelectElement | null;
    if (profileSelector) {
      profileSelector.addEventListener('change', (e: Event) => {
        const target = e.target as HTMLSelectElement;
        this.app.switchProfile(target.value);
      });
    }
  }

  bindSkillsAndEducation(): void {
    const addSkillBtn = document.getElementById('addSkillCategory') as HTMLButtonElement | null;
    if (addSkillBtn) {
      addSkillBtn.addEventListener('click', () => this.app.addSkillCategory());
    }

    const addEducationBtn = document.getElementById('addEducation') as HTMLButtonElement | null;
    if (addEducationBtn) {
      addEducationBtn.addEventListener('click', () => this.app.addEducationEntry());
    }
  }

  bindFileUpload(): void {
    const fileInput = document.getElementById('fileInput') as HTMLInputElement | null;
    if (fileInput) {
      // Remove any previous handler if present
      if (this._fileInputHandler) {
        fileInput.removeEventListener('change', this._fileInputHandler);
      }
      this._fileInputHandler = (e: Event) => this.app.uploadFile(e);
      fileInput.addEventListener('change', this._fileInputHandler);
    }
  }

  bindCoverLetterManagement(): void {
    const createCoverLetterBtn = document.getElementById(
      'createCoverLetter',
    ) as HTMLButtonElement | null;
    if (createCoverLetterBtn) {
      createCoverLetterBtn.addEventListener('click', () => this.app.createCoverLetter());
    }

    const addTemplateBtn = document.getElementById('addTemplate') as HTMLButtonElement | null;
    if (addTemplateBtn) {
      addTemplateBtn.addEventListener('click', () => this.app.createTemplate());
    }

    const addNewTemplateBtn = document.getElementById('addNewTemplate') as HTMLButtonElement | null;
    if (addNewTemplateBtn) {
      addNewTemplateBtn.addEventListener('click', () => this.app.createTemplate());
    }

    const createCoverLetterFromTemplateBtn = document.getElementById(
      'createCoverLetterFromTemplate',
    ) as HTMLButtonElement | null;
    if (createCoverLetterFromTemplateBtn) {
      createCoverLetterFromTemplateBtn.addEventListener('click', () => {
        const defaultTemplate = Object.entries(this.app.coverLetterTemplates).find(
          ([, template]) => (template as any).isDefault,
        );

        if (defaultTemplate) {
          this.app.createCoverLetterFromTemplate(defaultTemplate[0]);
        } else {
          this.app.createCoverLetter();
        }
      });
    }

    const refreshAllCoverLettersBtn = document.getElementById(
      'refreshAllCoverLetters',
    ) as HTMLButtonElement | null;
    if (refreshAllCoverLettersBtn) {
      refreshAllCoverLettersBtn.addEventListener('click', () => this.app.refreshAllCoverLetters());
    }

    const showPlaceholderPreviewBtn = document.getElementById(
      'showPlaceholderPreview',
    ) as HTMLButtonElement | null;
    if (showPlaceholderPreviewBtn) {
      showPlaceholderPreviewBtn.addEventListener('click', () => this.app.showPlaceholderPreview());
    }

    const addCustomPlaceholderBtn = document.getElementById(
      'addCustomPlaceholder',
    ) as HTMLButtonElement | null;
    if (addCustomPlaceholderBtn) {
      addCustomPlaceholderBtn.addEventListener('click', () =>
        this.app.showAddCustomPlaceholderDialog(),
      );
    }

    const manageCustomPlaceholdersBtn = document.getElementById(
      'manageCustomPlaceholders',
    ) as HTMLButtonElement | null;
    if (manageCustomPlaceholdersBtn) {
      manageCustomPlaceholdersBtn.addEventListener('click', () =>
        this.app.showManageCustomPlaceholdersDialog(),
      );
    }
  }

  bindCustomFields(): void {
    // Custom field button is handled in setupCustomFieldButton()
  }

  bindImportExport(): void {
    const importProfileFile = document.getElementById(
      'importProfileFile',
    ) as HTMLInputElement | null;
    if (importProfileFile) {
      importProfileFile.addEventListener('change', (e: Event) => this.app.importProfileData(e));
    }

    const importJSONFile = document.getElementById('importJSON') as HTMLInputElement | null;
    if (importJSONFile) {
      importJSONFile.addEventListener('change', (e: Event) => this.app.uploadData(e));
    }
  }

  bindProfileFields(): void {
    const profileTitleInput = document.getElementById('profileTitle') as HTMLInputElement | null;
    if (profileTitleInput) {
      profileTitleInput.addEventListener('blur', () => {
        if (this.app.currentProfile && this.app.profiles[this.app.currentProfile]) {
          const newTitle = profileTitleInput.value.trim();
          const oldKey = this.app.currentProfile;
          if (newTitle && newTitle !== oldKey) {
            this.app.profiles[newTitle] = {
              ...this.app.profiles[oldKey],
              name: newTitle,
              profileTitle: newTitle, // Ensure profileTitle is set
            };
            delete this.app.profiles[oldKey];
            this.app.currentProfile = newTitle;
          } else {
            this.app.profiles[oldKey].name = newTitle;
            this.app.profiles[oldKey].profileTitle = newTitle; // Ensure profileTitle is set
          }
          this.app.saveProfileData();
          this.app.populateProfileSelector();
          this.app.updateProfileDisplay();
          this.app.updateDataPreview();
          this.app.populateExportProfileSelector();
        }
      });
    }

    const profileDescriptionInput = document.getElementById(
      'profileDescription',
    ) as HTMLTextAreaElement | null;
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

  bindExperienceManagement(): void {
    const addExperienceBtn = document.getElementById('addExperience') as HTMLButtonElement | null;
    if (addExperienceBtn) {
      addExperienceBtn.addEventListener('click', () => {
        this.app.addExperienceEntry();
      });
    }
  }

  setupAutoSave(): void {
    document.addEventListener('input', (e: Event) => {
      const target = e.target as HTMLElement;
      if (target.matches('input, textarea, select')) {
        this.app.collectData();
        this.app.saveToLocalStorage();
        this.app.updateDataPreview();
        this.app.updateExportPreview();
      }
    });
  }

  setupModalAccessibility(): void {
    const coverLetterModal = document.getElementById('coverLetterEditModal') as HTMLElement | null;
    if (coverLetterModal) {
      coverLetterModal.addEventListener('hidden.bs.modal', function () {
        setTimeout(() => {
          const addTemplateBtn = document.getElementById('addTemplate') as HTMLButtonElement | null;
          const createCoverLetterBtn = document.getElementById(
            'createCoverLetter',
          ) as HTMLButtonElement | null;
          if (addTemplateBtn && addTemplateBtn.offsetParent !== null) {
            addTemplateBtn.focus();
          } else if (createCoverLetterBtn && createCoverLetterBtn.offsetParent !== null) {
            createCoverLetterBtn.focus();
          }
        }, 10);
      });
    }

    const customFieldModal = document.getElementById('customFieldEditModal') as HTMLElement | null;
    if (customFieldModal) {
      customFieldModal.addEventListener('hidden.bs.modal', function () {
        setTimeout(() => {
          const addCustomFieldBtn = document.querySelector(
            "button[onclick*='createCustomField']",
          ) as HTMLButtonElement | null;
          if (addCustomFieldBtn && addCustomFieldBtn.offsetParent !== null) {
            addCustomFieldBtn.focus();
          }
        }, 10);
      });
    }
  }

  setupJsonViewEvents(): void {
    const expandBtn = document.getElementById('expandJsonBtn') as HTMLButtonElement | null;
    if (expandBtn) {
      expandBtn.addEventListener('click', () => {
        if (this.app.lastJsonTree) {
          (window as any).jsonview.expand(this.app.lastJsonTree);
        }
      });
    }

    const collapseBtn = document.getElementById('collapseJsonBtn') as HTMLButtonElement | null;
    if (collapseBtn) {
      collapseBtn.addEventListener('click', () => {
        if (this.app.lastJsonTree) {
          (window as any).jsonview.collapse(this.app.lastJsonTree);
        }
      });
    }
  }

  /**
   * Setup URL hash-based navigation
   * Handles page reloads and hash changes to restore the correct tab
   */
  setupUrlNavigation(): void {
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
  navigateToHash(): void {
    const hash = window.location.hash.substring(1); // Remove the # symbol
    if (hash) {
      // Check if the hash corresponds to a valid tab
      const validTabs = [
        'profiles',
        'personal',
        'experience',
        'education',
        'skills',
        'compliance',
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
