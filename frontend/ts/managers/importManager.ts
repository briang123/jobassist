// Import manager for the app

import type { Education, Experience, PersonalInfo } from '@app-types/data';
import { renderEducationEntries } from '@sections/education';
import { renderExperienceEntries } from '@sections/experience';
import { autoCleanAllSkills, renderSkillsEntries } from '@sections/skills';
import { showToast } from '@utils/ui';
import { getCurrentIsoTimestamp, getProfileTitleFromExtractedData } from '@utils/utils';

/**
 * Ensure a value is an object, returning an empty object if not
 * @param val - The value to ensure is an object
 * @returns An object
 */
function ensureObject(val: unknown): Record<string, unknown> {
  if (val && typeof val === 'object' && !Array.isArray(val)) {
    return val as Record<string, unknown>;
  }
  return {};
}

/**
 * Ensure a value is an array, returning an empty array if not
 * @param val - The value to ensure is an array
 * @returns An array
 */
function ensureArray(val: unknown): unknown[] {
  if (Array.isArray(val)) {
    return val;
  }
  return [];
}

export class ImportManager {
  private app: Record<string, unknown>;
  private extractedResumeData: Record<string, unknown> | null;
  private _pendingResumeFile: File | null;
  private _pendingExtractedData: Record<string, unknown> | null;

  constructor(app: Record<string, unknown>) {
    this.app = app;
    this.extractedResumeData = null;
    this._pendingResumeFile = null;
    this._pendingExtractedData = null;
  }

  uploadFile(event: Event): void {
    const target = event.target as HTMLInputElement;
    let file: File | null = null;
    if (target && target.files && target.files.length > 0) {
      const firstFile = target.files[0];
      if (firstFile) {
        file = firstFile;
      }
    }
    if (!file) return;

    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    if (!allowedTypes.includes(file.type)) {
      alert('Please select a PDF or Word document');
      target.value = '';
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    const uploadButton = document.getElementById('uploadButton') as HTMLButtonElement | null;
    const originalText = uploadButton ? uploadButton.innerHTML : '';

    if (uploadButton) {
      uploadButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
      uploadButton.disabled = true;
    }

    fetch('/api/upload-data', {
      method: 'POST',
      body: formData,
    })
      .then((response) => response.json())
      .then((data: Record<string, unknown>) => {
        if (data['success'] && data['data']) {
          // If there are no profiles, just create a new profile and import directly
          const appProfiles = this.app['profiles'] as Record<string, unknown> | undefined;
          if (!appProfiles || Object.keys(appProfiles).length === 0) {
            const baseName = file.name.replace(/\.[^/.]+$/, '');
            const timestamp = new Date().toLocaleString();
            let suggestedName = `${baseName} (${timestamp})`;
            // Use extracted job title header if available
            let uniqueName = getProfileTitleFromExtractedData(
              data['data'] as Record<string, unknown>,
              suggestedName,
            );
            let counter = 1;
            while (appProfiles && appProfiles[uniqueName]) {
              uniqueName = `${getProfileTitleFromExtractedData(data['data'] as Record<string, unknown>, suggestedName)} (${counter})`;
              counter++;
            }

            const newProfile = {
              name: uniqueName,
              personal: ensureObject((data['data'] as Record<string, unknown>)['personal']),
              experience: ensureArray((data['data'] as Record<string, unknown>)['experience']),
              education: ensureArray((data['data'] as Record<string, unknown>)['education']),
              skills: ensureObject((data['data'] as Record<string, unknown>)['skills']),
              professionalSummary:
                (data['data'] as Record<string, unknown>)['professionalSummary'] || '',
              createdAt: getCurrentIsoTimestamp(),
              lastModified: getCurrentIsoTimestamp(),
            };

            if (appProfiles) {
              appProfiles[uniqueName] = newProfile;
            }
            this.app['currentProfile'] = uniqueName;

            // Persist current profile to localStorage
            const appManagers = this.app['managers'] as Record<string, unknown> | undefined;
            if (appManagers && appManagers['profile']) {
              const profileManager = appManagers['profile'] as { saveToLocalStorage: () => void };
              profileManager.saveToLocalStorage();
            }
            if (appManagers && appManagers['uiUpdate']) {
              const uiUpdateManager = appManagers['uiUpdate'] as {
                populateProfileSelector: () => void;
              };
              uiUpdateManager.populateProfileSelector();
            }

            const appData = this.app['data'] as Record<string, unknown> | undefined;
            if (appData) {
              appData['personal'] = ensureObject(
                (data['data'] as Record<string, unknown>)['personal'],
              );
              appData['experience'] = ensureArray(
                (data['data'] as Record<string, unknown>)['experience'],
              );
              appData['education'] = ensureArray(
                (data['data'] as Record<string, unknown>)['education'],
              );
              appData['skills'] = ensureObject((data['data'] as Record<string, unknown>)['skills']);
              appData['professionalSummary'] =
                (data['data'] as Record<string, unknown>)['professionalSummary'] || '';
            }

            this.applyExtractedResumeData(data['data'] as Record<string, unknown>);
            // Use the final profile title after extraction for the toast
            const finalProfileName =
              appProfiles && appProfiles[uniqueName]
                ? (appProfiles[uniqueName] as any).name
                : uniqueName;
            showToast(
              `Added resume as new profile and applied extracted data: ${finalProfileName}`,
              'success',
            );
            return;
          }
          // Show modal to ask user if they want to add as new profile or replace current
          this._pendingResumeFile = file;
          this._pendingExtractedData = data['data'] as Record<string, unknown>;
          const modal = new (window as any).bootstrap.Modal(
            document.getElementById('resumeImportProfileModal'),
          );
          modal.show();
          return;
        }
        showToast('Failed to extract data from resume.', 'error');
      })
      .catch((error) => {
        console.error('Upload error:', error);
        showToast('Upload failed. Please try again.', 'error');
      })
      .finally(() => {
        if (uploadButton) {
          uploadButton.innerHTML = originalText;
          uploadButton.disabled = false;
        }
        target.value = '';
      });
  }

  displayExtractedDataPreview(extractedData: Record<string, unknown>): void {
    // Find or create preview container
    let previewContainer = document.getElementById('extractedDataPreview');
    if (!previewContainer) {
      previewContainer = document.createElement('div');
      previewContainer.id = 'extractedDataPreview';
      previewContainer.className = 'extracted-data-preview mt-4';

      const importTab = document.getElementById('import-tab');
      if (importTab) {
        importTab.appendChild(previewContainer);
      }
    }

    let html = `
            <div class="card">
                <div class="card-header bg-success text-white">
                    <h5 class="mb-0"><i class="fas fa-eye"></i> Extracted Resume Data Preview</h5>
                </div>
                <div class="card-body">
                    <div class="alert alert-info">
                        <strong>Preview Only:</strong> This data has been extracted from your resume. Review it below and use the "Apply" buttons to import sections you want to keep.
                    </div>
        `;

    // Personal Information
    if (extractedData.personal && Object.keys(extractedData.personal).length > 0) {
      html += `
                <div class="mb-4">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <h6 class="mb-0"><i class="fas fa-user"></i> Personal Information</h6>
                        <button class="btn btn-sm btn-primary" onclick="app.importManager.applyExtractedData('personal')">Apply Personal Info</button>
                    </div>
                    <div class="row">
            `;

      Object.entries(extractedData.personal).forEach(([key, value]) => {
        if (value) {
          html += `
                        <div class="col-md-6">
                            <strong>${key.charAt(0).toUpperCase() + key.slice(1)}:</strong> ${value}
                        </div>
                    `;
        }
      });

      html += `</div></div>`;
    }

    // Work Experience
    if (extractedData.experience && extractedData.experience.length > 0) {
      html += `
                <div class="mb-4">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <h6 class="mb-0"><i class="fas fa-briefcase"></i> Work Experience (${extractedData.experience.length} entries)</h6>
                        <button class="btn btn-sm btn-primary" onclick="app.importManager.applyExtractedData('experience')">Apply Work Experience</button>
                    </div>
            `;

      extractedData.experience.forEach((exp: Experience, index: number) => {
        html += `
                    <div class="card mb-2">
                        <div class="card-body py-2">
                            <h6 class="card-title mb-1">${exp.jobTitle || 'N/A'} at ${exp.company || 'N/A'}</h6>
                            <p class="card-text text-muted small mb-1">${exp.startDate || 'N/A'} - ${exp.endDate || 'N/A'}</p>
                            ${exp.description ? `<p class="card-text small">${exp.description.substring(0, 200)}${exp.description.length > 200 ? '...' : ''}</p>` : ''}
                        </div>
                    </div>
                `;
      });

      html += `</div>`;
    }

    // Education
    if (extractedData.education && extractedData.education.length > 0) {
      html += `
                <div class="mb-4">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <h6 class="mb-0"><i class="fas fa-graduation-cap"></i> Education (${extractedData.education.length} entries)</h6>
                        <button class="btn btn-sm btn-primary" onclick="app.importManager.applyExtractedData('education')">Apply Education</button>
                    </div>
            `;

      extractedData.education.forEach((edu: Education, index: number) => {
        html += `
                    <div class="card mb-2">
                        <div class="card-body py-2">
                            <h6 class="card-title mb-1">${edu.degree || 'N/A'}</h6>
                            <p class="card-text text-muted small">${edu.institution || 'N/A'} - ${edu.endDate || 'N/A'}</p>
                        </div>
                    </div>
                `;
      });

      html += `</div>`;
    }

    // Skills
    if (extractedData.skills && Object.keys(extractedData.skills).length > 0) {
      html += `
                <div class="mb-4">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <h6 class="mb-0"><i class="fas fa-cogs"></i> Skills (${Object.keys(extractedData.skills).length} categories)</h6>
                        <button class="btn btn-sm btn-primary" onclick="app.importManager.applyExtractedData('skills')">Apply Skills</button>
                    </div>
            `;

      Object.entries(extractedData.skills).forEach(([category, skills]) => {
        const skillsList = Array.isArray(skills) ? skills.join(', ') : skills;
        html += `
                    <div class="mb-2">
                        <strong>${category}:</strong> ${skillsList}
                    </div>
                `;
      });

      html += `</div>`;
    }

    // Professional Summary
    if (extractedData.professionalSummary) {
      html += `
                <div class="mb-4">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <h6 class="mb-0"><i class="fas fa-file-alt"></i> Professional Summary</h6>
                        <button class="btn btn-sm btn-primary" onclick="app.importManager.applyExtractedData('professionalSummary')">Apply Summary</button>
                    </div>
                    <p class="text-muted">${extractedData.professionalSummary}</p>
                </div>
            `;
    }

    html += `
                    <div class="mt-4">
                        <button class="btn btn-success me-2" onclick="app.importManager.applyAllExtractedData()">
                            <i class="fas fa-check-double"></i> Apply All Data
                        </button>
                        <button class="btn btn-secondary" onclick="app.importManager.clearExtractedDataPreview()">
                            <i class="fas fa-times"></i> Clear Preview
                        </button>
                    </div>
                </div>
            </div>
        `;

    previewContainer!.innerHTML = html;

    // Store extracted data for applying
    this.extractedResumeData = extractedData;

    // Scroll to preview
    previewContainer!.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  applyExtractedData(section: string): void {
    if (!this.extractedResumeData) return;

    switch (section) {
      case 'personal':
        if (this.extractedResumeData.personal) {
          // Merge personal data using the personal info manager
          this.app.data.personal = this.app.managers.personal.mergePersonalData(
            this.app.data.personal,
            this.extractedResumeData.personal,
          );
          this.app.populateFields();
          showToast('Personal information applied!', 'success');
        }
        break;

      case 'experience':
        if (this.extractedResumeData.experience) {
          this.app.data.experience = [...this.extractedResumeData.experience];
          renderExperienceEntries(this.app);
          showToast('Work experience applied!', 'success');
        }
        break;

      case 'education':
        if (this.extractedResumeData.education) {
          this.app.data.education = [...this.extractedResumeData.education];
          renderEducationEntries(this.app);
          showToast('Education applied!', 'success');
        }
        break;

      case 'skills':
        if (this.extractedResumeData.skills) {
          this.app.data.skills = { ...this.extractedResumeData.skills };
          renderSkillsEntries(this.app);

          // Auto-clean all skills categories after import
          setTimeout(() => {
            autoCleanAllSkills(this.app);
          }, 100); // Small delay to ensure DOM is ready

          showToast('Skills applied!', 'success');
        }
        break;

      case 'professionalSummary':
        if (this.extractedResumeData.professionalSummary) {
          this.app.data.professionalSummary = this.extractedResumeData.professionalSummary;
          showToast('Professional summary applied!', 'success');
        }
        break;
    }

    (this.app as any).collectData();
    (this.app as any).saveToLocalStorage();
    (this.app as any).updateDataPreview();
    (this.app as any).updateExportPreview();
  }

  applyAllExtractedData(): void {
    if (!this.extractedResumeData) return;

    this.applyExtractedData('personal');
    this.applyExtractedData('experience');
    this.applyExtractedData('education');
    this.applyExtractedData('skills');
    this.applyExtractedData('professionalSummary');

    showToast('All extracted data applied successfully!', 'success');
  }

  clearExtractedDataPreview(): void {
    const previewContainer = document.getElementById('extractedDataPreview');
    if (previewContainer) {
      previewContainer.remove();
    }
    this.extractedResumeData = null;
  }

  applyExtractedResumeData(extractedData: Record<string, unknown>): void {
    if (!extractedData) return;

    // Process personal data using the personal info manager
    const extractedPersonal = { ...(extractedData.personal || {}) };
    if (extractedPersonal.portfolio && !extractedPersonal.website) {
      extractedPersonal.website = extractedPersonal.portfolio;
    }

    // For new profiles, use only the extracted data (don't merge with existing)
    // For existing profiles, merge with current data
    let newPersonal: PersonalInfo;
    if (this.app.currentProfile && this.app.profiles[this.app.currentProfile]) {
      // Check if this is a newly created profile (no personal data yet)
      const currentProfile = this.app.profiles[this.app.currentProfile];
      if (!currentProfile.personal || Object.keys(currentProfile.personal).length === 0) {
        // New profile - use extracted data directly
        newPersonal = { ...extractedPersonal };
      } else {
        // Existing profile - merge with current data
        newPersonal = this.app.managers.personal.mergePersonalData(
          this.app.data.personal,
          extractedPersonal,
        );
      }
    } else {
      // No current profile - use extracted data directly
      newPersonal = { ...extractedPersonal };
    }

    this.app.data.personal = newPersonal;
    if (this.app.currentProfile && this.app.profiles[this.app.currentProfile]) {
      this.app.profiles[this.app.currentProfile].personal = { ...newPersonal };
    }
    if (
      extractedData.personal &&
      extractedData.personal.title &&
      this.app.currentProfile &&
      this.app.profiles[this.app.currentProfile]
    ) {
      this.app.profiles[this.app.currentProfile].name = extractedData.personal.title;
      const profileTitleElement = document.getElementById('profileTitle') as HTMLInputElement;
      if (profileTitleElement) profileTitleElement.value = extractedData.personal.title;
      const profileSelector = document.getElementById('profileSelector') as HTMLSelectElement;
      if (profileSelector) {
        const options = profileSelector.options;
        for (let i = 0; i < options.length; i++) {
          if (options[i].value === this.app.currentProfile) {
            options[i].text = extractedData.personal.title;
          }
        }
      }
      const currentProfileName = document.getElementById('currentProfileName');
      if (currentProfileName) currentProfileName.textContent = extractedData.personal.title;
    }
    if (extractedData.experience) {
      this.app.data.experience = [...extractedData.experience];
      if (this.app.currentProfile && this.app.profiles[this.app.currentProfile]) {
        this.app.profiles[this.app.currentProfile].experience = [...extractedData.experience];
      }
    }
    if (extractedData.education) {
      this.app.data.education = [...extractedData.education];
      if (this.app.currentProfile && this.app.profiles[this.app.currentProfile]) {
        this.app.profiles[this.app.currentProfile].education = [...extractedData.education];
      }
    }
    if (extractedData.skills) {
      this.app.data.skills = { ...extractedData.skills };
      if (this.app.currentProfile && this.app.profiles[this.app.currentProfile]) {
        this.app.profiles[this.app.currentProfile].skills = { ...extractedData.skills };
      }
    }
    if (extractedData.professionalSummary) {
      this.app.data.professionalSummary = extractedData.professionalSummary;
      if (this.app.currentProfile && this.app.profiles[this.app.currentProfile]) {
        this.app.profiles[this.app.currentProfile].professionalSummary =
          extractedData.professionalSummary;
      }
    }
    this.app.populateFields();
    this.app.updateProfileStats();
    this.app.updateProfileDisplay();
    if (
      extractedData.professionalSummary &&
      this.app.currentProfile &&
      this.app.profiles[this.app.currentProfile]
    ) {
      this.app.profiles[this.app.currentProfile].description = extractedData.professionalSummary;
    }
    renderExperienceEntries(this.app);
    renderEducationEntries(this.app);
    renderSkillsEntries(this.app);

    // Auto-clean all skills categories after import
    setTimeout(() => {
      autoCleanAllSkills(this.app);
    }, 100); // Small delay to ensure DOM is ready
  }

  updateProfileWithResumeData(extractedData: Record<string, unknown>): void {
    if (!extractedData || !this.app.currentProfile || !this.app.profiles[this.app.currentProfile])
      return;

    const profile = this.app.profiles[this.app.currentProfile];
    let hasChanges = false;

    // Update Personal Information (only if data exists)
    if (extractedData.personal) {
      const extractedPersonal = { ...extractedData.personal };
      if (extractedPersonal.portfolio && !extractedPersonal.website) {
        extractedPersonal.website = extractedPersonal.portfolio;
      }

      // Use the personal info manager to merge data
      const mergedPersonal = this.app.managers.personal.mergePersonalData(
        this.app.data.personal || {},
        profile.personal || {},
        extractedPersonal,
      );

      if (Object.keys(mergedPersonal).length > 0) {
        this.app.data.personal = mergedPersonal;
        profile.personal = { ...mergedPersonal };
        hasChanges = true;
      }
    }

    // Update Experience (replace if data exists)
    if (extractedData.experience && extractedData.experience.length > 0) {
      this.app.data.experience = [...extractedData.experience];
      profile.experience = [...extractedData.experience];
      hasChanges = true;
    }

    // Update Education (replace if data exists)
    if (extractedData.education && extractedData.education.length > 0) {
      this.app.data.education = [...extractedData.education];
      profile.education = [...extractedData.education];
      hasChanges = true;
    }

    // Update Skills (replace if data exists)
    if (extractedData.skills && Object.keys(extractedData.skills).length > 0) {
      this.app.data.skills = { ...extractedData.skills };
      profile.skills = { ...extractedData.skills };
      hasChanges = true;
    }

    // Update Professional Summary (only if data exists)
    if (extractedData.professionalSummary && extractedData.professionalSummary.trim() !== '') {
      this.app.data.professionalSummary = extractedData.professionalSummary;
      profile.professionalSummary = extractedData.professionalSummary;
      profile.description = extractedData.professionalSummary;
      hasChanges = true;
    }

    if (hasChanges) {
      // Update last modified timestamp
      profile.lastModified = getCurrentIsoTimestamp();

      // Save and update UI
      this.app.managers.profile.saveToLocalStorage();
      this.app.populateFields();
      this.app.updateProfileStats();
      this.app.updateProfileDisplay();

      // Ensure all section pages are updated
      renderExperienceEntries(this.app);
      renderEducationEntries(this.app);
      renderSkillsEntries(this.app);

      // Auto-clean all skills categories after import
      setTimeout(() => {
        autoCleanAllSkills(this.app);
      }, 100); // Small delay to ensure DOM is ready

      this.app.updateDataPreview();
      this.app.updateExportPreview();
    }
  }

  // Global handler for resume import choice modal
  handleResumeImportChoice(action: string): void {
    if (action === 'replace') {
      if (this._pendingExtractedData) {
        this.updateProfileWithResumeData(this._pendingExtractedData);
        showToast('Resume data updated in current profile.', 'success');
      }
    } else if (action === 'new') {
      if (this._pendingExtractedData && this._pendingResumeFile) {
        const baseName = this._pendingResumeFile.name.replace(/\.[^/.]+$/, '');
        const timestamp = new Date().toLocaleString();
        let suggestedName = `${baseName} (${timestamp})`;
        let uniqueName = getProfileTitleFromExtractedData(
          this._pendingExtractedData,
          suggestedName,
        );
        let counter = 1;
        while (this.app.profiles && this.app.profiles[uniqueName]) {
          uniqueName = `${getProfileTitleFromExtractedData(this._pendingExtractedData, suggestedName)} (${counter})`;
          counter++;
        }
        this.app.profiles[uniqueName] = {
          name: uniqueName,
          personal: ensureObject(this._pendingExtractedData.personal),
          experience: ensureArray(this._pendingExtractedData.experience),
          education: ensureArray(this._pendingExtractedData.education),
          skills: ensureObject(this._pendingExtractedData.skills),
          professionalSummary: this._pendingExtractedData.professionalSummary || '',
          createdAt: getCurrentIsoTimestamp(),
          lastModified: getCurrentIsoTimestamp(),
        };
        this.app.currentProfile = uniqueName;
        if (this.app.managers && this.app.managers.profile) {
          this.app.managers.profile.saveToLocalStorage();
        }
        if (this.app.managers && this.app.managers.uiUpdate) {
          this.app.managers.uiUpdate.populateProfileSelector();
        }
        this.app.data.personal = ensureObject(this._pendingExtractedData.personal);
        this.app.data.experience = ensureArray(this._pendingExtractedData.experience);
        this.app.data.education = ensureArray(this._pendingExtractedData.education);
        this.app.data.skills = ensureObject(this._pendingExtractedData.skills);
        this.app.data.professionalSummary = this._pendingExtractedData.professionalSummary || '';
        this.applyExtractedResumeData(this._pendingExtractedData);
        showToast(
          `Added resume as new profile and applied extracted data: ${uniqueName}`,
          'success',
        );
      }
    }
    // Hide the modal
    const modalEl = document.getElementById('resumeImportProfileModal');
    if (modalEl) {
      const modalInstance = (window as any).bootstrap.Modal.getInstance(modalEl);
      if (modalInstance) modalInstance.hide();
    }
    // Clear pending data
    this._pendingResumeFile = null;
    this._pendingExtractedData = null;
  }
}
