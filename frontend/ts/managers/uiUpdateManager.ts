import { showToast } from '@utils/ui';

export class UIUpdateManager {
  private app: Record<string, unknown>;

  constructor(app: Record<string, unknown>) {
    this.app = app;
  }

  updateDataPreview(): void {
    try {
      const previewElement = document.getElementById('dataPreview');
      if (!previewElement) return;

      // Collect all data from the app using type assertions
      const personalData = (this.app as any).data?.personal || {};
      const experienceData = (this.app as any).data?.experience || [];
      const educationData = (this.app as any).data?.education || [];
      const skillsData = (this.app as any).data?.skills || {};
      const governmentData = (this.app as any).data?.government || {};
      const unemploymentData = (this.app as any).data?.unemployment || {};
      const customFieldsData = (this.app as any).customFields || {};

      // Combine all data
      let combinedData: Record<string, unknown> = {
        personal: personalData,
        experience: experienceData,
        education: educationData,
        skills: skillsData,
        government: governmentData,
        unemployment: unemploymentData,
        customFields: customFieldsData,
      };

      // Create JSON tree for visualization
      if ((window as any).jsonview) {
        const tree = (window as any).jsonview.create(combinedData);
        (window as any).jsonview.render(tree, previewElement);
        (window as any).jsonview.expand(tree);
      } else {
        // Fallback to simple JSON display
        previewElement.innerHTML = `<pre>${JSON.stringify(combinedData, null, 2)}</pre>`;
      }
    } catch (error) {
      console.error('Error updating data preview:', error);
      showToast('Error updating data preview', 'error');
    }
  }

  populateFields(): void {
    try {
      const currentProfile = (this.app as any).currentProfile;
      if (!currentProfile) return;

      const profiles = (this.app as any).profiles;
      const profile = profiles[currentProfile];
      if (!profile) return;

      // Populate personal fields
      const personalData = profile.personal || {};
      Object.keys(personalData).forEach((key) => {
        const element = document.getElementById(key);
        if (element && (element as HTMLInputElement).value !== undefined) {
          (element as HTMLInputElement).value = personalData[key] || '';
        }
      });

      // Populate other sections
      this.populateExperienceFields(profile.experience || []);
      this.populateEducationFields(profile.education || []);
      this.populateSkillsFields(profile.skills || {});
    } catch (error) {
      console.error('Error populating fields:', error);
      showToast('Error populating fields', 'error');
    }
  }

  private populateExperienceFields(experience: unknown[]): void {
    // Implementation for populating experience fields
  }

  private populateEducationFields(education: unknown[]): void {
    // Implementation for populating education fields
  }

  private populateSkillsFields(skills: Record<string, unknown>): void {
    // Implementation for populating skills fields
  }

  updateProfileDisplay(): void {
    const profileNameElement = document.getElementById('currentProfileName') as HTMLElement | null;
    const profileTitleElement = document.getElementById('profileTitle') as HTMLInputElement | null;
    const profileDescriptionElement = document.getElementById(
      'profileDescription',
    ) as HTMLTextAreaElement | null;
    (this.app as any).managers.profile.updateProfileDisplay(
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
    (this.app as any).managers.profile.updateProfileStats(
      experienceCount,
      skillsCount,
      resumeCount,
      lastModified,
    );
  }

  populateProfileSelector(): void {
    const selector = document.getElementById('profileSelector') as HTMLSelectElement | null;
    (this.app as any).managers.profile.populateProfileSelector(selector);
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
      (this.app as any).populateExportProfileSelector();
      (this.app as any).updateExportPreview();
      (this.app as any).updateDataPreview();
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
            copyButton.addEventListener('click', () => (this.app as any).copyToClipboard(textarea));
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
      (this.app as any).showToast('Nothing to copy!', 'warning');
      return;
    }

    navigator.clipboard
      .writeText(textToCopy)
      .then(() => {
        (this.app as any).showToast('Copied to clipboard!', 'success');
      })
      .catch((err) => {
        console.error('Failed to copy: ', err);
        (this.app as any).showToast('Failed to copy to clipboard', 'error');
      });
  }
}
