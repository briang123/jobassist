import { renderEducationEntries } from '../sections/education.js';
import { renderExperienceEntries } from '../sections/experience.js';
import { renderSkillsEntries } from '../sections/skills.js';
import { showToast } from '../utils/ui.js';

interface AppInstance {
  data: {
    personal?: Record<string, unknown>;
    experience?: unknown[];
    education?: unknown[];
    skills?: Record<string, unknown>;
    government?: Record<string, unknown>;
    unemployment?: Record<string, unknown>;
  };
  customFields?: Record<string, unknown>;
  currentProfile?: string | null;
  profiles?: Record<string, unknown>;
  managers?: {
    getManager: (name: string) => unknown;
  };
  copyToClipboard?: (element: HTMLElement) => void;
  showToast?: (message: string, type: string) => void;
  populateExportProfileSelector?: () => void;
  updateExportPreview?: () => void;
  updateDataPreview?: () => void;
  collectData?: () => void;
  saveToLocalStorage?: () => void;
}

export class UIUpdateManager {
  private app: AppInstance;

  constructor(app: AppInstance) {
    this.app = app;
  }

  updateDataPreview(): void {
    const personalData = this.app.data?.personal || {};
    const experienceData = this.app.data?.experience || [];
    const educationData = this.app.data?.education || [];
    const skillsData = this.app.data?.skills || {};
    const governmentData = this.app.data?.government || {};
    const unemploymentData = this.app.data?.unemployment || {};
    const customFieldsData = this.app.customFields || {};

    const combinedData = {
      personal: personalData,
      experience: experienceData,
      education: educationData,
      skills: skillsData,
      government: governmentData,
      unemployment: unemploymentData,
      customFields: customFieldsData,
    };

    const previewElement = document.getElementById('dataPreview');
    if (!previewElement) return;

    // Use JSONView if available
    if ((window as any).jsonview) {
      const tree = (window as any).jsonview.create(combinedData);
      (window as any).jsonview.render(tree, previewElement);
      (window as any).jsonview.expand(tree);
    } else {
      // Fallback to simple JSON display
      previewElement.innerHTML = `<pre>${JSON.stringify(combinedData, null, 2)}</pre>`;
    }
  }

  populateFields(): void {
    try {
      const currentProfile = this.app.currentProfile;
      if (!currentProfile) return;

      // Use the app's data which should be populated by loadProfileData()
      const appData = this.app.data;
      if (!appData) return;

      // Populate personal fields
      const personalData = appData.personal || {};
      Object.keys(personalData).forEach((key) => {
        const element = document.getElementById(key);
        if (element && (element as HTMLInputElement).value !== undefined) {
          const value = personalData[key];
          (element as HTMLInputElement).value =
            typeof value === 'string' ? value : String(value || '');
        }
      });

      // Populate experience, education, and skills sections
      this.populateExperienceFields();
      this.populateEducationFields();
      this.populateSkillsFields();

      // Populate professional summary on experience page
      const profSummary = (appData as any).professionalSummary || '';
      const profSummaryElement = document.getElementById(
        'professionalSummary',
      ) as HTMLTextAreaElement | null;
      if (profSummaryElement) {
        profSummaryElement.value = profSummary;
      }
    } catch (error) {
      console.error('Error populating fields:', error);
      showToast('Error populating fields', 'error');
    }
  }

  /**
   * Populates the experience section fields using the renderExperienceEntries function.
   */
  private populateExperienceFields(): void {
    renderExperienceEntries(this.app as any);
  }

  /**
   * Populates the education section fields using the renderEducationEntries function.
   */
  private populateEducationFields(): void {
    renderEducationEntries(this.app as any);
  }

  /**
   * Populates the skills section fields using the renderSkillsEntries function.
   */
  private populateSkillsFields(): void {
    renderSkillsEntries(this.app as any);
  }

  updateProfileDisplay(): void {
    // Update profile title and description fields on the job profiles page
    const profileNameElement = document.getElementById('currentProfileName');
    const profileTitleElement = document.getElementById('profileTitle') as HTMLInputElement | null;
    const profileDescriptionElement = document.getElementById(
      'profileDescription',
    ) as HTMLTextAreaElement | null;
    const manager = this.app.managers?.getManager('profile');
    if (manager) {
      (manager as any).updateProfileDisplay(
        profileNameElement,
        profileTitleElement,
        profileDescriptionElement,
      );
    }
  }

  updateProfileStats(): void {
    // Update profile stats cards on the job profiles page
    const experienceCount = document.getElementById('profileExperienceCount');
    const skillsCount = document.getElementById('profileSkillsCount');
    const lastModified = document.getElementById('profileLastModified');
    const resumeCount = null; // Not used in UI, but required by manager
    const manager = this.app.managers?.getManager('profile');
    if (manager) {
      (manager as any).updateProfileStats(experienceCount, skillsCount, resumeCount, lastModified);
    }
  }

  populateProfileSelector(): void {
    const selector = document.getElementById('profileSelector') as HTMLSelectElement;
    if (!selector) return;

    const manager = this.app.managers?.getManager('profile');
    if (manager) {
      (manager as any).populateProfileSelector(selector);
    }
  }

  populateExportProfileSelector(): void {
    const manager = this.app.managers?.getManager('export');
    if (manager) {
      (manager as any).populateExportProfileSelector();
    }
  }

  updateExportPreview(): void {
    const manager = this.app.managers?.getManager('export');
    if (manager) {
      (manager as any).updateExportPreview();
    }
  }

  switchTab(tabName: string): void {
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach((tab) => {
      (tab as HTMLElement).style.display = 'none';
    });

    // Remove active class from all nav links
    document.querySelectorAll('.nav-link').forEach((link) => {
      link.classList.remove('active');
    });

    // Show selected tab content
    const selectedTab = document.getElementById(`${tabName}-tab`);
    if (selectedTab) {
      selectedTab.style.display = 'block';
    }

    // Add active class to selected nav link
    const selectedNavLink = document.querySelector(`[data-tab="${tabName}"]`);
    if (selectedNavLink) {
      selectedNavLink.classList.add('active');
    }

    // Update URL hash
    window.location.hash = tabName;

    // Update export preview when export tab is shown
    if (tabName === 'export') {
      this.app.populateExportProfileSelector?.();
      this.app.updateExportPreview?.();
      this.app.updateDataPreview?.();
    }
  }

  addCopyButtonsToTextareas(): void {
    // Only add copy buttons to textareas that do not already have a copy button and are not the professional summary textarea
    const textareas = document.querySelectorAll('textarea');
    textareas.forEach((textarea) => {
      if (textarea.id === 'professionalSummary') return; // Skip professional summary textarea
      if (textarea.parentElement?.querySelector('.copy-button')) return;
      const copyButton = document.createElement('button');
      copyButton.type = 'button';
      copyButton.className = 'copy-button btn btn-sm btn-outline-secondary';
      copyButton.innerHTML = '<i class="fas fa-copy"></i>';
      copyButton.title = 'Copy to clipboard';
      copyButton.addEventListener('click', () => {
        if (textarea.value.trim()) {
          this.app.copyToClipboard?.(textarea);
        } else {
          this.app.showToast?.('Nothing to copy!', 'warning');
        }
      });
      textarea.parentElement?.appendChild(copyButton);
    });
  }

  copyToClipboard(element: HTMLElement): void {
    if (element instanceof HTMLTextAreaElement || element instanceof HTMLInputElement) {
      element.select();
      element.setSelectionRange(0, 99999); // For mobile devices

      try {
        document.execCommand('copy');
        this.app.showToast?.('Copied to clipboard!', 'success');
      } catch (err) {
        this.app.showToast?.('Failed to copy to clipboard', 'error');
      }
    }
  }

  // Education methods
  addEducationEntry(): void {
    import('../sections/education.js')
      .then(({ addEducationEntry }) => {
        addEducationEntry(this.app as any);
        this.setupEducationFieldListeners();
      })
      .catch((error) => {
        console.error('Error importing education module:', error);
      });
  }

  removeEducationEntry(button: HTMLButtonElement): void {
    import('../sections/education.js').then(({ removeEducationEntry }) => {
      removeEducationEntry(this.app as any, button);
    });
  }

  renderEducationEntries(): void {
    import('../sections/education.js').then(({ renderEducationEntries }) => {
      renderEducationEntries(this.app as any);
    });
  }

  // Experience methods
  addExperienceEntry(): void {
    const { addExperienceEntry } = require('../sections/experience.js');
    addExperienceEntry(this.app as any);
  }

  removeExperienceEntry(entryDiv: HTMLElement): void {
    const { removeExperienceEntry } = require('../sections/experience.js');
    removeExperienceEntry(this.app as any, entryDiv);
  }

  renderExperienceEntries(): void {
    const { renderExperienceEntries } = require('../sections/experience.js');
    renderExperienceEntries(this.app as any);
  }

  // Skills methods
  addSkillCategory(): void {
    const { addSkillCategory } = require('../sections/skills.js');
    addSkillCategory(this.app as any);
  }

  removeSkillCategory(button: HTMLButtonElement): void {
    const { removeSkillCategory } = require('../sections/skills.js');
    removeSkillCategory(this.app as any, button);
  }

  moveSkillCategoryUp(categoryId: string): void {
    const { moveSkillCategoryUp } = require('../sections/skills.js');
    const button = document.querySelector(
      `[data-category="${categoryId}"] .btn-group .btn:first-child`,
    ) as HTMLButtonElement;
    if (button) moveSkillCategoryUp(this.app as any, button);
  }

  moveSkillCategoryDown(categoryId: string): void {
    const { moveSkillCategoryDown } = require('../sections/skills.js');
    const button = document.querySelector(
      `[data-category="${categoryId}"] .btn-group .btn:nth-child(2)`,
    ) as HTMLButtonElement;
    if (button) moveSkillCategoryDown(this.app as any, button);
  }

  /**
   * Sets up listeners on education fields to update localStorage on change
   */
  setupEducationFieldListeners(): void {
    const container = document.getElementById('educationContainer');
    if (!container) return;
    const inputs = container.querySelectorAll('input, textarea, select');
    inputs.forEach((input) => {
      input.removeEventListener('change', this._educationFieldListener);
      input.addEventListener('change', this._educationFieldListener);
    });
  }

  /**
   * Handler for education field changes
   */
  private _educationFieldListener = () => {
    // Call the methods through the data collection manager
    const dataCollectionManager = (this.app as any).managers?.getManager('dataCollection');
    if (dataCollectionManager) {
      (dataCollectionManager as any).collectData();
      (dataCollectionManager as any).saveToLocalStorage();
    }
  };
}
