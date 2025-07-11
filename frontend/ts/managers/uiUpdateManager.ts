import { showToast } from '../index';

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
      console.log('populateFields - currentProfile:', currentProfile);

      if (!currentProfile) {
        console.log('populateFields - no current profile');
        return;
      }

      // Get profile data from the ProfileManager
      const profileManager = this.app.managers?.getManager('profile');
      if (!profileManager) {
        console.log('populateFields - no profile manager found');
        return;
      }

      const profileData = (profileManager as any).loadProfileData();
      console.log('populateFields - profileData from manager:', profileData);

      if (!profileData) {
        console.log('populateFields - no profile data returned from manager');
        return;
      }

      // Populate personal fields
      const personalData = profileData.personal || {};
      console.log('populateFields - personalData:', personalData);

      Object.keys(personalData).forEach((key) => {
        const element = document.getElementById(key);
        if (element && (element as HTMLInputElement).value !== undefined) {
          (element as HTMLInputElement).value = personalData[key] || '';
          console.log(`populateFields - set ${key} to ${personalData[key]}`);
        }
      });

      // Populate other sections
      this.populateExperienceFields(profileData.experience || []);
      this.populateEducationFields(profileData.education || []);
      this.populateSkillsFields(profileData.skills || {});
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
    const manager = this.app.managers?.getManager('profile');
    if (manager) {
      (manager as any).updateProfileDisplay();
    }
  }

  updateProfileStats(): void {
    const currentProfile = this.app.currentProfile;
    if (!currentProfile) return;

    const profiles = this.app.profiles;
    if (!profiles || !profiles[currentProfile]) return;

    const profile = profiles[currentProfile];
    const statsContainer = document.getElementById('profileStats');
    if (!statsContainer) return;

    const experienceCount = (profile as any).experience?.length || 0;
    const educationCount = (profile as any).education?.length || 0;
    const skillsCount = Object.keys((profile as any).skills || {}).length;

    statsContainer.innerHTML = `
      <div class="stats-grid">
        <div class="stat-item">
          <span class="stat-number">${experienceCount}</span>
          <span class="stat-label">Experience</span>
        </div>
        <div class="stat-item">
          <span class="stat-number">${educationCount}</span>
          <span class="stat-label">Education</span>
        </div>
        <div class="stat-item">
          <span class="stat-number">${skillsCount}</span>
          <span class="stat-label">Skills</span>
        </div>
      </div>
    `;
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
    const textareas = document.querySelectorAll('textarea');
    textareas.forEach((textarea) => {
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
}
