import { renderExperienceEntries } from '../sections/experience.js';
import { renderEducationEntries } from '../sections/education.js';
import { renderSkillsEntries } from '../sections/skills.js';

export class UIUpdateManager {
  private app: any;

  constructor(app: any) {
    this.app = app;
  }

  updateDataPreview(): void {
    this.app.collectData();
    const previewElement = document.getElementById('jsonDataPreview');
    if (!previewElement) return;
    previewElement.innerHTML = '';

    // Get selected profile(s)
    const profileSelector = document.getElementById(
      'exportProfileSelector',
    ) as HTMLSelectElement | null;
    let selected = profileSelector ? profileSelector.value : 'all';
    let profilesToShow: string[] = [];
    if (selected === 'all') {
      profilesToShow = Object.keys(this.app.profiles);
    } else if (this.app.profiles[selected]) {
      profilesToShow = [selected];
    }

    if (profilesToShow.length === 0) {
      previewElement.textContent = 'No profile selected.';
      this.app.lastJsonTree = null;
      return;
    }

    // Build complete government/unemployment objects
    const fullGovernment = this.app.managers.government.getAllData();
    const fullUnemployment = this.app.managers.unemployment.getAllData();

    // Build combined data object (remove top-level personal)
    let combinedData: any = {
      profiles: {},
      education: this.app.data.education,
      government: fullGovernment,
      unemployment: fullUnemployment,
      customFields: this.app.customFields,
      coverLetters: this.app.managers.coverLetter.getAllCoverLetters(),
      coverLetterTemplates: this.app.managers.coverLetter.getAllCoverLetterTemplates(),
    };

    profilesToShow.forEach((key) => {
      combinedData.profiles[key] = this.app.profiles[key];
    });

    const tree = (window as any).jsonview.create(combinedData);
    (window as any).jsonview.render(tree, previewElement);
    (window as any).jsonview.expand(tree);
    this.app.lastJsonTree = tree;
  }

  populateFields(): void {
    try {
      // Populate personal information from profile using the personal info manager
      let personalData = this.app.data.personal || {};
      if (
        this.app.currentProfile &&
        this.app.profiles[this.app.currentProfile] &&
        this.app.profiles[this.app.currentProfile].personal
      ) {
        personalData = this.app.profiles[this.app.currentProfile].personal;
      }
      this.app.managers.personal.populatePersonalFields(personalData);

      // Populate professional summary
      const summaryElement = document.getElementById(
        'professionalSummary',
      ) as HTMLTextAreaElement | null;
      if (summaryElement) {
        summaryElement.value = this.app.data.professionalSummary || '';
      }

      // Populate experience fields
      renderExperienceEntries(this.app);

      // Populate education fields
      renderEducationEntries(this.app);

      // Populate skills fields
      renderSkillsEntries(this.app);

      // Populate government fields using the manager (shared across profiles)
      if (this.app.managers && this.app.managers.government) {
        this.app.managers.government.populateFields(this.app.data.government || {});
      }

      // Populate unemployment fields using the manager (shared across profiles)
      if (this.app.managers && this.app.managers.unemployment) {
        this.app.managers.unemployment.populateFields(this.app.data.unemployment || {});
      }

      // Populate custom fields
      if (this.app.managers && this.app.managers.customFields) {
        this.app.managers.customFields.populateCustomFieldsData();
      }
    } catch (error) {
      console.error('Error populating fields:', error);
    }
  }

  updateProfileDisplay(): void {
    const profileNameElement = document.getElementById('currentProfileName') as HTMLElement | null;
    const profileTitleElement = document.getElementById('profileTitle') as HTMLInputElement | null;
    const profileDescriptionElement = document.getElementById(
      'profileDescription',
    ) as HTMLTextAreaElement | null;
    this.app.managers.profile.updateProfileDisplay(
      profileNameElement,
      profileTitleElement,
      profileDescriptionElement,
    );
  }

  updateProfileStats(): void {
    const experienceCount = document.getElementById('profileExperienceCount') as HTMLElement | null;
    const skillsCount = document.getElementById('profileSkillsCount') as HTMLElement | null;
    const resumeCount = document.getElementById('profileResumeCount') as HTMLElement | null;
    const lastModified = document.getElementById('profileLastModified') as HTMLElement | null;
    this.app.managers.profile.updateProfileStats(
      experienceCount,
      skillsCount,
      resumeCount,
      lastModified,
    );
  }

  populateProfileSelector(): void {
    const selector = document.getElementById('profileSelector') as HTMLSelectElement | null;
    this.app.managers.profile.populateProfileSelector(selector);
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
      this.app.populateExportProfileSelector();
      this.app.updateExportPreview();
      this.app.updateDataPreview();
    }
  }

  addCopyButtonsToTextareas(): void {
    // This will be called after DOM updates to ensure all textareas have copy buttons
    setTimeout(() => {
      const textareas = document.querySelectorAll('textarea');
      textareas.forEach((textarea) => {
        const parentElement = textarea.parentElement;
        if (parentElement) {
          const copyButton = parentElement.querySelector(
            '.btn[title="Copy to clipboard"]',
          ) as HTMLButtonElement | null;
          if (copyButton && !copyButton.dataset['listenerAdded']) {
            copyButton.addEventListener('click', () => this.app.copyToClipboard(textarea));
            copyButton.dataset['listenerAdded'] = 'true';
          }
        }
      });
    }, 100);
  }

  copyToClipboard(element: HTMLElement | null): void {
    if (!element) return;

    const textToCopy =
      (element as HTMLInputElement | HTMLTextAreaElement).value || element.textContent;
    if (!textToCopy) {
      this.app.showToast('Nothing to copy!', 'warning');
      return;
    }

    navigator.clipboard
      .writeText(textToCopy)
      .then(() => {
        this.app.showToast('Copied to clipboard!', 'success');
      })
      .catch((err) => {
        console.error('Failed to copy: ', err);
        this.app.showToast('Failed to copy to clipboard', 'error');
      });
  }
}
