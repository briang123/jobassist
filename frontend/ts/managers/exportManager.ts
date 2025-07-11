// Export manager for the app

import type {
  Education,
  Experience,
  GovernmentData,
  PersonalInfo,
  SkillsData,
  UnemploymentData,
} from '@app-types/data';
import { showToast } from '../utils/ui.js';
import { getCurrentIsoTimestamp, isCheckedById, isCheckedInArray } from '../utils/utils.js';

interface ExportOptions {
  personal: boolean;
  experience: boolean;
  education: boolean;
  skills: boolean;
  government: boolean;
  unemployment: boolean;
  customFields: boolean;
  coverLetters: boolean;
  templates: boolean;
}

interface ExportData {
  profiles?: Record<string, any>;
  currentProfile?: string | null;
  sharedData?: {
    education?: Education[];
    government?: GovernmentData;
    unemployment?: UnemploymentData;
  };
  customFields?: Record<string, any>;
  coverLetters?: Record<string, any>;
  coverLetterTemplates?: Record<string, any>;
  exportedAt?: string;
  profileName?: string;
  education?: Education[];
  government?: GovernmentData;
  unemployment?: UnemploymentData;
}

interface ChromeExtensionData {
  version: string;
  exportedAt: string;
  profiles: Record<string, any>;
  sharedData: {
    personal: PersonalInfo;
    education: Education[];
    government: GovernmentData;
    unemployment: UnemploymentData;
    customFields: Record<string, any>;
  };
  coverLetters: Record<string, any>;
  coverLetterTemplates: Record<string, any>;
}

interface ResumeExportData {
  personal: PersonalInfo;
  experience: Experience[];
  education: Education[];
  skills: SkillsData;
  professionalSummary: string;
  government: GovernmentData;
  unemployment: UnemploymentData;
}

interface ExportResponse {
  blob: Blob;
  filename: string;
}

export class ExportManager {
  private app: Record<string, unknown>;
  private lastJsonTree: unknown | null;

  constructor(app: Record<string, unknown>) {
    this.app = app;
    this.lastJsonTree = null;
  }

  /**
   * Utility: Download a blob as a file
   */
  private _downloadFile(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    URL.revokeObjectURL(url);
    document.body.removeChild(a);
  }

  /**
   * Utility: Format skills as newline-separated strings
   */
  private _formatSkills(skillsObj: SkillsData | null | undefined): SkillsData {
    const skills: SkillsData = {};
    Object.entries(skillsObj || {}).forEach(([category, value]) => {
      skills[category] = Array.isArray(value) ? value.join('\n') : value;
    });
    return skills;
  }

  /**
   * Utility: Get selected profiles and shared data for export
   */
  private _getSelectedProfilesData(exportOptions: ExportOptions): ExportData {
    const profileSelector = document.getElementById('exportProfileSelector') as HTMLSelectElement;
    const selectedProfiles = Array.from(profileSelector?.selectedOptions || []).map(
      (option) => option.value,
    );
    let dataToExport: ExportData = {};

    if (selectedProfiles.includes('all') || selectedProfiles.length === 0) {
      // Export all profiles
      dataToExport = {
        profiles: (this.app as any).profiles,
        currentProfile: (this.app as any).currentProfile,
        sharedData: {},
        customFields: exportOptions.customFields
          ? (this.app as any).managers.customFields.getAllCustomFields()
          : {},
        coverLetters: exportOptions.coverLetters
          ? (this.app as any).managers.coverLetter.getAllCoverLetters()
          : {},
        coverLetterTemplates: exportOptions.templates
          ? (this.app as any).managers.coverLetter.getAllCoverLetterTemplates()
          : {},
        exportedAt: getCurrentIsoTimestamp(),
      };
      if (exportOptions.education && (this.app as any).data?.education) {
        dataToExport.education = (this.app as any).data.education;
      }
      if (exportOptions.government && (this.app as any).data?.government) {
        dataToExport.government = (this.app as any).data.government;
      }
      if (exportOptions.unemployment && (this.app as any).data?.unemployment) {
        dataToExport.unemployment = (this.app as any).data.unemployment;
      }
      if (exportOptions.customFields && (this.app as any).customFields) {
        dataToExport.customFields = (this.app as any).customFields;
      }
      if (exportOptions.coverLetters && (this.app as any).managers?.coverLetter) {
        dataToExport.coverLetters = (this.app as any).managers.coverLetter.getAllCoverLetters();
      }
      if (exportOptions.templates && (this.app as any).managers?.coverLetter) {
        dataToExport.coverLetterTemplates = (
          this.app as any
        ).managers.coverLetter.getAllCoverLetterTemplates();
      }
    } else {
      // Export selected profiles only
      const selectedProfilesData: Record<string, any> = {};
      selectedProfiles.forEach((profileName) => {
        if ((this.app as any).profiles[profileName]) {
          const profile = (this.app as any).profiles[profileName];
          selectedProfilesData[profileName] = {
            ...profile,
            experience: exportOptions.experience ? profile.experience : [],
            skills: exportOptions.skills ? profile.skills : {},
          };
        }
      });
      dataToExport = {
        profileName:
          selectedProfiles.length === 1
            ? selectedProfiles[0] || 'Unknown Profile'
            : 'Multiple Profiles',
        profiles: selectedProfilesData,
        exportedAt: getCurrentIsoTimestamp(),
      };
      if (exportOptions.education) dataToExport.education = (this.app as any).data.education;
      if (exportOptions.government) dataToExport.government = (this.app as any).data.government;
      if (exportOptions.unemployment)
        dataToExport.unemployment = (this.app as any).data.unemployment;
      if (exportOptions.customFields) {
        dataToExport.customFields = (this.app as any).customFields;
      }
      if (exportOptions.coverLetters)
        dataToExport.coverLetters = (this.app as any).managers.coverLetter.getAllCoverLetters();
      if (exportOptions.templates)
        dataToExport.coverLetterTemplates = (
          this.app as any
        ).managers.coverLetter.getAllCoverLetterTemplates();
    }
    return dataToExport;
  }

  /**
   * Initialize export functionality
   */
  init(): void {
    this.bindEvents();
    this.populateExportProfileSelector();
    this.updateExportPreview();
  }

  /**
   * Bind export-related event listeners
   */
  bindEvents(): void {
    // Export functionality
    const exportDataBtn = document.getElementById('exportData');
    if (exportDataBtn) {
      exportDataBtn.addEventListener('click', () => this.exportData());
    }

    const exportChromeExtensionBtn = document.getElementById('exportChromeExtension');
    if (exportChromeExtensionBtn) {
      exportChromeExtensionBtn.addEventListener('click', () => this.exportChromeExtensionData());
    }

    // Resume export buttons
    const exportMarkdownBtn = document.getElementById('exportMarkdown');
    if (exportMarkdownBtn) {
      exportMarkdownBtn.addEventListener('click', (e) => this.exportResume('md', e));
    }

    const exportPDFBtn = document.getElementById('exportPDF');
    if (exportPDFBtn) {
      exportPDFBtn.addEventListener('click', (e) => this.exportResume('pdf', e));
    }

    const exportDOCXBtn = document.getElementById('exportDOCX');
    if (exportDOCXBtn) {
      exportDOCXBtn.addEventListener('click', (e) => this.exportResume('docx', e));
    }

    // Export JSON button
    const exportJSONBtn = document.getElementById('exportJSON');
    if (exportJSONBtn) {
      exportJSONBtn.addEventListener('click', () => this.exportData());
    }

    // Export checkboxes for preview updates
    const exportCheckboxes = document.querySelectorAll('#export-tab input[type="checkbox"]');
    exportCheckboxes.forEach((checkbox) => {
      checkbox.addEventListener('change', () => this.updateExportPreview());
    });

    // Export profile selector event
    const exportProfileSelector = document.getElementById('exportProfileSelector');
    if (exportProfileSelector) {
      exportProfileSelector.addEventListener('change', () => {
        this.updateExportPreview();
      });
    }

    // Attach copy JSON data event
    const copyBtn = document.getElementById('copyJsonDataBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => this.copyCurrentProfileJson());
    }

    // Attach expand/collapse all events
    const expandBtn = document.getElementById('expandJsonBtn');
    if (expandBtn) {
      expandBtn.addEventListener('click', () => {
        if (this.lastJsonTree) (window as any).jsonview.expand(this.lastJsonTree);
      });
    }
    const collapseBtn = document.getElementById('collapseJsonBtn');
    if (collapseBtn) {
      collapseBtn.addEventListener('click', () => {
        if (this.lastJsonTree) (window as any).jsonview.collapse(this.lastJsonTree);
      });
    }
  }

  /**
   * Copy current profile JSON to clipboard
   */
  copyCurrentProfileJson(): void {
    if (
      (this.app as any).currentProfile &&
      (this.app as any).profiles[(this.app as any).currentProfile]
    ) {
      const json = JSON.stringify(
        (this.app as any).profiles[(this.app as any).currentProfile],
        null,
        2,
      );
      navigator.clipboard.writeText(json).then(
        () => {
          showToast('Profile JSON copied to clipboard!', 'success');
        },
        () => {
          showToast('Failed to copy JSON.', 'error');
        },
      );
    } else {
      showToast('No profile selected to copy.', 'error');
    }
  }

  /**
   * Export data based on selected options
   */
  exportData(): void {
    (this.app as any).collectData();
    const exportOptions: ExportOptions = {
      personal: isCheckedById('exportPersonal'),
      experience: isCheckedById('exportExperience'),
      education: isCheckedById('exportEducation'),
      skills: isCheckedById('exportSkills'),
      government: isCheckedById('exportGovernment'),
      unemployment: isCheckedById('exportUnemployment'),
      customFields: isCheckedById('exportCustomFields'),
      coverLetters: isCheckedById('exportCoverLetters'),
      templates: isCheckedById('exportTemplates'),
    };
    const dataToExport = this._getSelectedProfilesData(exportOptions);
    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    this._downloadFile(blob, `job-auto-filler-data-${new Date().toISOString().slice(0, 10)}.json`);
    showToast('Data exported successfully!', 'success');
  }

  /**
   * Export data in Chrome Extension format
   */
  exportChromeExtensionData(): void {
    (this.app as any).collectData();
    const chromeExtensionData: ChromeExtensionData = {
      version: '1.0',
      exportedAt: getCurrentIsoTimestamp(),
      profiles: {},
      sharedData: {
        personal: (this.app as any).data.personal || {},
        education: (this.app as any).data.education || [],
        government: (this.app as any).data.government || {},
        unemployment: (this.app as any).data.unemployment || {},
        customFields: (this.app as any).managers.customFields.getAllCustomFields() || {},
      },
      coverLetters: (this.app as any).managers.coverLetter.getAllCoverLetters() || {},
      coverLetterTemplates:
        (this.app as any).managers.coverLetter.getAllCoverLetterTemplates() || {},
    };
    Object.entries((this.app as any).profiles).forEach(([profileName, profile]) => {
      chromeExtensionData.profiles[profileName] = {
        name: (profile as any).name,
        description: (profile as any).description || '',
        experience: (profile as any).experience || [],
        skills: (profile as any).skills || {},
        professionalSummary: (profile as any).professionalSummary || '',
        resumeFiles: (profile as any).resumeFiles
          ? (profile as any).resumeFiles.map((file: any) => ({
              filename: file.filename,
              originalName: file.originalName,
              downloadUrl: `/download-resume-file/${file.filename}`,
            }))
          : [],
        createdAt: (profile as any).createdAt,
        lastModified: (profile as any).lastModified,
      };
    });
    const blob = new Blob([JSON.stringify(chromeExtensionData, null, 2)], {
      type: 'application/json',
    });
    this._downloadFile(blob, `chrome-extension-data-${new Date().toISOString().slice(0, 10)}.json`);
    showToast('Chrome Extension data exported successfully!', 'success');
  }

  /**
   * Export resume in specified format
   */
  exportResume(format: string, event?: Event): void {
    (this.app as any).collectData();
    if (
      !(this.app as any).currentProfile ||
      !(this.app as any).profiles[(this.app as any).currentProfile]
    ) {
      showToast('Please select a profile to export resume', 'error');
      return;
    }
    const profile = (this.app as any).profiles[(this.app as any).currentProfile];
    // Always set profileTitle from the input before exporting
    const profileTitleInput = document.getElementById('profileTitle') as HTMLInputElement;
    if (profileTitleInput && profile) {
      profile.profileTitle = profileTitleInput.value.trim();
    }
    // Merge personal data and include profileTitle if present
    const personal = { ...((this.app as any).data.personal || {}) };
    if (profile && profile.profileTitle) {
      personal.profileTitle = profile.profileTitle;
    }
    const skills = this._formatSkills(profile.skills);
    const exportData: ResumeExportData = {
      personal,
      experience: profile.experience || [],
      education: (this.app as any).data.education || [],
      skills: skills,
      professionalSummary: profile.professionalSummary || '',
      government: (this.app as any).data.government || {},
      unemployment: (this.app as any).data.unemployment || {},
    };
    const button = event
      ? (event.target as HTMLButtonElement)
      : (document.getElementById(`export${format.toUpperCase()}`) as HTMLButtonElement);
    if (button) {
      const originalText = button.innerHTML;
      button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Exporting...';
      button.disabled = true;
      setTimeout(() => {
        button.innerHTML = originalText;
        button.disabled = false;
      }, 3000);
    }
    fetch(`/api/export/${format}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(exportData),
    })
      .then((response) => {
        if (response.ok) {
          const disposition = response.headers.get('Content-Disposition');
          let filename = '';
          if (disposition && disposition.indexOf('filename=') !== -1) {
            const filenamePart = disposition.split('filename=')[1];
            if (filenamePart) {
              filename = filenamePart.replace(/['";]/g, '').trim();
            }
          }
          return response.blob().then((blob) => ({ blob, filename }));
        }
        throw new Error('Export failed');
      })
      .then(({ blob, filename }: ExportResponse) => {
        this._downloadFile(blob, filename || `resume.${format}`);
        showToast(`Resume exported as ${format.toUpperCase()} successfully!`, 'success');
      })
      .catch((error) => {
        console.error('Export error:', error);
        showToast('Failed to export resume. Please try again.', 'error');
      });
  }

  /**
   * Populate export profile selector
   */
  populateExportProfileSelector(): void {
    const selector = document.getElementById('exportProfileSelector') as HTMLSelectElement;
    if (!selector) return;

    selector.innerHTML = '';
    // Add 'All Profiles' option
    const allOption = document.createElement('option');
    allOption.value = 'all';
    allOption.textContent = 'All Profiles & Data';
    selector.appendChild(allOption);
    // Add each profile
    Object.keys((this.app as any).profiles).forEach((profileName) => {
      const option = document.createElement('option');
      option.value = profileName;
      option.textContent = profileName;
      selector.appendChild(option);
    });
    // Set default selection to current profile if available, else 'all'
    if (
      (this.app as any).currentProfile &&
      (this.app as any).profiles[(this.app as any).currentProfile]
    ) {
      selector.value = (this.app as any).currentProfile;
    } else {
      selector.value = 'all';
    }
  }

  /**
   * Update export preview based on selected options
   */
  updateExportPreview(): void {
    const checkboxes = document.querySelectorAll('#export-tab input[type="checkbox"]');
    if (checkboxes.length === 0) return;
    const previewElement = document.getElementById('exportDataPreview');
    if (!previewElement) return;
    let preview = '';

    const profileSelector = document.getElementById('exportProfileSelector') as HTMLSelectElement;
    let selected = profileSelector ? profileSelector.value : 'all';
    let profilesToShow: string[] = [];
    if (selected === 'all') {
      profilesToShow = Object.keys((this.app as any).profiles);
    } else if (selected && (this.app as any).profiles[selected]) {
      profilesToShow = [selected];
    }

    // Render all profiles (profile-specific data only)
    profilesToShow.forEach((profileKey, idx) => {
      const profile = (this.app as any).profiles[profileKey];
      if (profilesToShow.length > 1) {
        preview += `<hr/><h5><i class='fas fa-user-tie'></i> Profile: ${profileKey}</h5>`;
      }
      // 1. Personal Information (profile-specific)
      const personalChecked = isCheckedInArray(checkboxes, 'exportPersonal');
      if (personalChecked) {
        if (profile.personal && Object.keys(profile.personal).length > 0) {
          preview += '<h6><i class="fas fa-user"></i> Personal Information</h6>';
          Object.entries(profile.personal).forEach(([key, value]) => {
            if (value) {
              preview += `<p><strong>${key}:</strong> ${value}</p>`;
            }
          });
        } else {
          preview +=
            '<h6><i class="fas fa-user"></i> Personal Information</h6><p class="text-muted">No data available</p>';
        }
      }
      // 2. Professional Summary
      const summary = profile.professionalSummary;
      if (summary && summary.trim()) {
        preview += '<h6><i class="fas fa-info-circle"></i> Professional Summary</h6>';
        preview += `<p>${summary}</p>`;
      }
      // 3. Work Experience
      const experienceChecked = isCheckedInArray(checkboxes, 'exportExperience');
      if (experienceChecked) {
        if (profile && profile.experience && profile.experience.length > 0) {
          preview += `<h6><i class="fas fa-briefcase"></i> Work Experience (${profile.experience.length} entries)</h6>`;
          profile.experience.forEach((exp: Experience) => {
            preview += `<p><strong>${exp.jobTitle}</strong> at ${exp.company} (${exp.startDate} - ${exp.endDate})</p>`;
          });
        } else {
          preview +=
            '<h6><i class="fas fa-briefcase"></i> Work Experience</h6><p class="text-muted">No data available</p>';
        }
      }
      // 4. Skills
      const skillsChecked = isCheckedInArray(checkboxes, 'exportSkills');
      if (skillsChecked) {
        if (profile && profile.skills && Object.keys(profile.skills).length > 0) {
          preview += `<h6><i class="fas fa-cogs"></i> Skills (${Object.keys(profile.skills).length} categories)</h6>`;
          Object.entries(profile.skills).forEach(([category, skills]) => {
            preview += `<p><strong>${category}:</strong> ${skills}</p>`;
          });
        } else {
          preview +=
            '<h6><i class="fas fa-cogs"></i> Skills</h6><p class="text-muted">No data available</p>';
        }
      }
      // 5. Education
      const educationChecked = isCheckedInArray(checkboxes, 'exportEducation');
      if (educationChecked) {
        if (
          (this.app as any).data &&
          (this.app as any).data.education &&
          (this.app as any).data.education.length > 0
        ) {
          preview += `<h6><i class="fas fa-graduation-cap"></i> Education (${(this.app as any).data.education.length} entries)</h6>`;
          (this.app as any).data.education.forEach((edu: Education) => {
            preview += `<p><strong>${edu.degree}</strong> from ${edu.institution} (${edu.endDate})</p>`;
          });
        } else {
          preview +=
            '<h6><i class="fas fa-graduation-cap"></i> Education</h6><p class="text-muted">No data available</p>';
        }
      }
    });
    // After all profiles, render person-level data once
    checkboxes.forEach((checkbox) => {
      if ((checkbox as HTMLInputElement).checked) {
        const section = checkbox.id.replace('export', '').toLowerCase();
        switch (section) {
          case 'government': {
            // Always show all government fields
            if ((this.app as any).managers && (this.app as any).managers.government) {
              const fullGovernment = (this.app as any).managers.government.getAllData();
              preview += `<h6><i class="fas fa-building"></i> Government Compliance</h6>`;
              Object.entries(fullGovernment).forEach(([key, value]) => {
                preview += `<p><strong>${key}:</strong> ${value}</p>`;
              });
            } else {
              preview +=
                '<h6><i class="fas fa-building"></i> Government Compliance</h6><p class="text-muted">No data available</p>';
            }
            break;
          }
          case 'unemployment': {
            // Always show all unemployment fields
            if ((this.app as any).managers && (this.app as any).managers.unemployment) {
              const fullUnemployment = (this.app as any).managers.unemployment.getAllData();
              preview += `<h6><i class="fas fa-hand-holding-usd"></i> Unemployment Benefits</h6>`;
              Object.entries(fullUnemployment).forEach(([key, value]) => {
                preview += `<p><strong>${key}:</strong> ${value}</p>`;
              });
            } else {
              preview +=
                '<h6><i class="fas fa-hand-holding-usd"></i> Unemployment Benefits</h6><p class="text-muted">No data available</p>';
            }
            break;
          }
          case 'customfields':
            if (
              (this.app as any).customFields &&
              Object.keys((this.app as any).customFields).length > 0
            ) {
              preview += `<h6><i class="fas fa-pencil-alt"></i> Custom Fields</h6>`;
              Object.entries((this.app as any).customFields).forEach(([fieldId, field]) => {
                const fieldData = field as any;
                preview += `<p><strong>${fieldData.name}:</strong> ${fieldData.description}</p>`;
              });
            } else {
              preview +=
                '<h6><i class="fas fa-pencil-alt"></i> Custom Fields</h6><p class="text-muted">No data available</p>';
            }
            break;
          case 'coverletters':
            if (
              (this.app as any).managers &&
              (this.app as any).managers.coverLetter &&
              Object.keys((this.app as any).managers.coverLetter.getAllCoverLetters()).length > 0
            ) {
              preview += `<h6><i class="fas fa-envelope"></i> Cover Letters</h6>`;
              Object.entries((this.app as any).managers.coverLetter.getAllCoverLetters()).forEach(
                ([letterId, letter]) => {
                  const letterData = letter as any;
                  preview += `<p><strong>${letterData.name}:</strong> ${letterData.description}</p>`;
                },
              );
            } else {
              preview +=
                '<h6><i class="fas fa-envelope"></i> Cover Letters</h6><p class="text-muted">No data available</p>';
            }
            break;
          case 'templates':
            if (
              (this.app as any).managers &&
              (this.app as any).managers.coverLetter &&
              Object.keys((this.app as any).managers.coverLetter.getAllCoverLetterTemplates())
                .length > 0
            ) {
              preview += `<h6><i class="fas fa-file-alt"></i> Cover Letter Templates</h6>`;
              Object.entries(
                (this.app as any).managers.coverLetter.getAllCoverLetterTemplates(),
              ).forEach(([templateId, template]) => {
                const templateData = template as any;
                preview += `<p><strong>${templateData.name}:</strong> ${templateData.description}</p>`;
              });
            } else {
              preview +=
                '<h6><i class="fas fa-file-alt"></i> Cover Letter Templates</h6><p class="text-muted">No data available</p>';
            }
            break;
        }
      }
    });
    if (profilesToShow.length === 0) {
      preview = '<p class="text-muted">No profile selected or available for preview.</p>';
    }
    previewElement.innerHTML = preview;
  }
}
