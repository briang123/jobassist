import { showToast } from '../utils/ui.js';
import { getCurrentIsoTimestamp, isCheckedById, isCheckedInArray } from '../utils/utils.js';

export class ExportManager {
  constructor(app) {
    this.app = app;
    this.lastJsonTree = null; // Store last rendered JSON tree
  }

  /**
   * Utility: Download a blob as a file
   */
  _downloadFile(blob, filename) {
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
   * Handles both old format (object) and new format (array of objects)
   */
  _formatSkills(skillsObj) {
    const skills = {};

    // Handle new format: array of objects with category and skills properties
    if (Array.isArray(skillsObj)) {
      skillsObj.forEach((categoryObj) => {
        if (categoryObj.category && categoryObj.skills) {
          const skillsValue = Array.isArray(categoryObj.skills)
            ? categoryObj.skills.join('\n')
            : categoryObj.skills;
          skills[categoryObj.category] = skillsValue;
        }
      });
    }
    // Handle old format: object with category keys
    else if (typeof skillsObj === 'object' && skillsObj !== null) {
      Object.entries(skillsObj).forEach(([category, value]) => {
        skills[category] = Array.isArray(value) ? value.join('\n') : value;
      });
    }

    return skills;
  }

  /**
   * Utility: Get selected profiles and shared data for export
   */
  _getSelectedProfilesData(exportOptions) {
    const profileSelector = document.getElementById('exportProfileSelector');
    const selectedProfiles = Array.from(profileSelector?.selectedOptions || []).map(
      (option) => option.value,
    );
    let dataToExport = {};
    if (selectedProfiles.includes('all') || selectedProfiles.length === 0) {
      // Export all profiles
      dataToExport = {
        profiles: this.app.profiles,
        currentProfile: this.app.currentProfile,
        sharedData: {},
        customFields: exportOptions.customFields
          ? this.app.managers.customFields.getAllCustomFields()
          : {},
        coverLetters: exportOptions.coverLetters
          ? this.app.managers.coverLetter.getAllCoverLetters()
          : {},
        coverLetterTemplates: exportOptions.templates
          ? this.app.managers.coverLetter.getAllCoverLetterTemplates()
          : {},
        exportedAt: getCurrentIsoTimestamp(),
      };
      if (exportOptions.education) dataToExport.sharedData.education = this.app.data.education;
      if (exportOptions.government) dataToExport.sharedData.government = this.app.data.government;
      if (exportOptions.unemployment)
        dataToExport.sharedData.unemployment = this.app.data.unemployment;
      if (exportOptions.professionalSummary) {
        // Professional summary is profile-specific, so we'll handle it per profile
        Object.keys(dataToExport.profiles).forEach((profileKey) => {
          if (dataToExport.profiles[profileKey].professionalSummary) {
            // Keep it in the profile data
          } else {
            // Remove professional summary if not present
            delete dataToExport.profiles[profileKey].professionalSummary;
          }
        });
      }
    } else {
      // Export selected profiles only
      const selectedProfilesData = {};
      selectedProfiles.forEach((profileName) => {
        if (this.app.profiles[profileName]) {
          const profile = this.app.profiles[profileName];
          selectedProfilesData[profileName] = {
            ...profile,
            experience: exportOptions.experience ? profile.experience : [],
            skills: exportOptions.skills ? profile.skills : {},
            professionalSummary: exportOptions.professionalSummary
              ? profile.professionalSummary
              : '',
          };
        }
      });
      dataToExport = {
        profileName: selectedProfiles.length === 1 ? selectedProfiles[0] : 'Multiple Profiles',
        profiles: selectedProfilesData,
        exportedAt: getCurrentIsoTimestamp(),
      };
      if (exportOptions.education) dataToExport.education = this.app.data.education;
      if (exportOptions.government) dataToExport.government = this.app.data.government;
      if (exportOptions.unemployment) dataToExport.unemployment = this.app.data.unemployment;
      if (exportOptions.customFields) {
        dataToExport.customFields = this.app.managers.customFields.getAllCustomFields();
      }
      if (exportOptions.coverLetters)
        dataToExport.coverLetters = this.app.managers.coverLetter.getAllCoverLetters();
      if (exportOptions.templates)
        dataToExport.coverLetterTemplates =
          this.app.managers.coverLetter.getAllCoverLetterTemplates();
    }
    return dataToExport;
  }

  /**
   * Initialize export functionality
   */
  init() {
    this.bindEvents();
    this.populateExportProfileSelector();
    this.updateExportPreview();
  }

  /**
   * Export all profiles and root-level data as a single JSON file (identical to localStorage)
   */
  exportAllData() {
    this.app.collectData();
    const dataToExport = this.app.managers.unifiedStorage.getAllData();
    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    this._downloadFile(blob, 'jobassistant_all_data_export.json');
    showToast('All data exported successfully!', 'success');
  }

  /**
   * Bind export-related event listeners
   */
  bindEvents() {
    // Export functionality
    const exportDataBtn = document.getElementById('exportData');
    if (exportDataBtn) {
      exportDataBtn.addEventListener('click', () => this.exportData());
    }

    const exportChromeExtensionBtn = document.getElementById('exportChromeExtension');
    if (exportChromeExtensionBtn) {
      // Check feature flag - hide chrome extension functionality if disabled
      const FEATURE_FLAGS = {
        CHROME_EXTENSION: false, // Set to false to hide chrome extension features
      };
      
      if (!FEATURE_FLAGS.CHROME_EXTENSION) {
        exportChromeExtensionBtn.style.display = 'none';
      } else {
        exportChromeExtensionBtn.addEventListener('click', () => this.exportChromeExtensionData());
      }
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

    // Export All Data button
    const exportAllDataBtn = document.getElementById('exportAllData');
    if (exportAllDataBtn) {
      exportAllDataBtn.addEventListener('click', () => this.exportAllData());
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
        if (this.lastJsonTree) jsonview.expand(this.lastJsonTree);
      });
    }
    const collapseBtn = document.getElementById('collapseJsonBtn');
    if (collapseBtn) {
      collapseBtn.addEventListener('click', () => {
        if (this.lastJsonTree) jsonview.collapse(this.lastJsonTree);
      });
    }
  }

  /**
   * Copy current profile JSON to clipboard
   */
  copyCurrentProfileJson() {
    if (this.app.currentProfile && this.app.profiles[this.app.currentProfile]) {
      const json = JSON.stringify(this.app.profiles[this.app.currentProfile], null, 2);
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
  exportData() {
    this.app.collectData();
    const exportOptions = {
      personal: isCheckedById('exportPersonal'),
      professionalSummary: isCheckedById('exportProfessionalSummary'),
      experience: isCheckedById('exportExperience'),
      education: isCheckedById('exportEducation'),
      skills: isCheckedById('exportSkills'),
      customFields: isCheckedById('exportCustomFields'),
      government: isCheckedById('exportGovernment'),
      unemployment: isCheckedById('exportUnemployment'),
      coverLetters: isCheckedById('exportCoverLetters'),
      templates: isCheckedById('exportTemplates'),
    };
    const dataToExport = this._getSelectedProfilesData(exportOptions);
    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    this._downloadFile(blob, `job-app-data-${new Date().toISOString().slice(0, 10)}.json`);
    showToast('Data exported successfully!', 'success');
  }

  /**
   * Export data in Chrome Extension format
   */
  exportChromeExtensionData() {
    // Check feature flag - hide chrome extension functionality if disabled
    const FEATURE_FLAGS = {
      CHROME_EXTENSION: false, // Set to false to hide chrome extension features
    };
    
    if (!FEATURE_FLAGS.CHROME_EXTENSION) {
      console.log('Chrome Extension feature is disabled');
      return;
    }
    
    this.app.collectData();
    const chromeExtensionData = {
      version: '1.0',
      exportedAt: getCurrentIsoTimestamp(),
      profiles: {},
      sharedData: {
        personal: this.app.data.personal || {},
        education: this.app.data.education || [],
        government: this.app.data.government || {},
        unemployment: this.app.data.unemployment || {},
        customFields: this.app.managers.customFields.getAllCustomFields() || {},
      },
      coverLetters: this.app.managers.coverLetter.getAllCoverLetters() || {},
      coverLetterTemplates: this.app.managers.coverLetter.getAllCoverLetterTemplates() || {},
    };
    Object.entries(this.app.profiles).forEach(([profileName, profile]) => {
      chromeExtensionData.profiles[profileName] = {
        name: profile.name,
        description: profile.description || '',
        experience: profile.experience || [],
        skills: profile.skills || {},
        professionalSummary: profile.professionalSummary || '',
        resumeFiles: profile.resumeFiles
          ? profile.resumeFiles.map((file) => ({
              filename: file.filename,
              originalName: file.originalName,
              downloadUrl: `/download-resume-file/${file.filename}`,
            }))
          : [],
        createdAt: profile.createdAt,
        lastModified: profile.lastModified,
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
  exportResume(format, event) {
    this.app.collectData();
    if (!this.app.currentProfile || !this.app.profiles[this.app.currentProfile]) {
      showToast('Please select a profile to export resume', 'error');
      return;
    }
    const profile = this.app.profiles[this.app.currentProfile];
    // Always set profileTitle from the input before exporting
    const profileTitleInput = document.getElementById('profileTitle');
    if (profileTitleInput && profile) {
      profile.profileTitle = profileTitleInput.value.trim();
    }
    // Merge personal data and include profileTitle if present
    const personal = { ...(this.app.data.personal || {}) };
    if (profile && profile.profileTitle) {
      personal.profileTitle = profile.profileTitle;
    }
    const skills = this._formatSkills(profile.skills);
    const exportData = {
      personal,
      experience: profile.experience || [],
      education: this.app.data.education || [],
      skills: skills,
      professionalSummary: profile.professionalSummary || '',
      government: this.app.data.government || {},
      unemployment: this.app.data.unemployment || {},
    };
    const button = event ? event.target : document.getElementById(`export${format.toUpperCase()}`);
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
            filename = disposition.split('filename=')[1].replace(/['";]/g, '').trim();
          }
          return response.blob().then((blob) => ({ blob, filename }));
        }
        throw new Error('Export failed');
      })
      .then(({ blob, filename }) => {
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
  populateExportProfileSelector() {
    const selector = document.getElementById('exportProfileSelector');
    if (!selector) return;

    selector.innerHTML = '';
    // Add 'All Profiles' option
    const allOption = document.createElement('option');
    allOption.value = 'all';
    allOption.textContent = 'All Profiles & Data';
    selector.appendChild(allOption);
    // Add each profile
    Object.keys(this.app.profiles).forEach((profileName) => {
      const option = document.createElement('option');
      option.value = profileName;
      option.textContent = profileName;
      selector.appendChild(option);
    });
    // Set default selection to current profile if available, else 'all'
    if (this.app.currentProfile && this.app.profiles[this.app.currentProfile]) {
      selector.value = this.app.currentProfile;
    } else {
      selector.value = 'all';
    }
  }

  /**
   * Update export preview based on selected options
   */
  updateExportPreview() {
    const checkboxes = document.querySelectorAll('#export-tab input[type="checkbox"]');
    if (checkboxes.length === 0) return;
    const previewElement = document.getElementById('exportDataPreview');
    if (!previewElement) return;
    let preview = '';

    const profileSelector = document.getElementById('exportProfileSelector');
    let selected = profileSelector ? profileSelector.value : 'all';
    let profilesToShow = [];
    if (selected === 'all') {
      profilesToShow = Object.keys(this.app.profiles);
    } else if (selected && this.app.profiles[selected]) {
      profilesToShow = [selected];
    }

    // Render all profiles (profile-specific data only)
    profilesToShow.forEach((profileKey, idx) => {
      const profile = this.app.profiles[profileKey];
      const skills = this._formatSkills(profile.skills);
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
      const summaryChecked = isCheckedInArray(checkboxes, 'exportProfessionalSummary');
      if (summaryChecked) {
        const summary = profile.professionalSummary;
        if (summary && summary.trim()) {
          preview += '<h6><i class="fas fa-info-circle"></i> Professional Summary</h6>';
          preview += `<p>${summary}</p>`;
        } else {
          preview +=
            '<h6><i class="fas fa-info-circle"></i> Professional Summary</h6><p class="text-muted">No data available</p>';
        }
      }
      // 3. Experience
      const experienceChecked = isCheckedInArray(checkboxes, 'exportExperience');
      if (experienceChecked) {
        if (profile.experience && profile.experience.length > 0) {
          preview += '<h6><i class="fas fa-briefcase"></i> Experience</h6>';
          profile.experience.forEach((exp) => {
            preview += `<p><strong>${exp.jobTitle || 'Position'} at ${exp.company}</strong> (${exp.startDate} - ${exp.endDate || 'Present'}))</p>`;
            preview += `<p>${exp.description}</p>`;
          });
        } else {
          preview +=
            '<h6><i class="fas fa-briefcase"></i> Experience</h6><p class="text-muted">No data available</p>';
        }
      }
      // 4. Education
      const educationChecked = isCheckedInArray(checkboxes, 'exportEducation');
      if (educationChecked) {
        if (this.app.data.education && this.app.data.education.length > 0) {
          preview += '<h6><i class="fas fa-graduation-cap"></i> Education</h6>';
          this.app.data.education.forEach((edu) => {
            preview += `<p>${edu.degree} at ${edu.school}</p>`;
          });
        } else {
          preview +=
            '<h6><i class="fas fa-graduation-cap"></i> Education</h6><p class="text-muted">No data available</p>';
        }
      }
      // 5. Skills
      const skillsChecked = isCheckedInArray(checkboxes, 'exportSkills');
      if (skillsChecked) {
        if (Object.keys(skills).length > 0) {
          preview += '<h6><i class="fas fa-cogs"></i> Skills</h6>';
          Object.entries(skills).forEach(([category, skillsList]) => {
            preview += `<p><strong>${category}:</strong> ${skillsList}</p>`;
          });
        } else {
          preview +=
            '<h6><i class="fas fa-cogs"></i> Skills</h6><p class="text-muted">No data available</p>';
        }
      }
      // 6. Custom Fields
      const customFieldsChecked = isCheckedInArray(checkboxes, 'exportCustomFields');
      if (customFieldsChecked) {
        const customFields = this.app.managers.customFields.getAllCustomFields();
        if (Object.keys(customFields).length > 0) {
          preview += '<h6><i class="fas fa-tags"></i> Custom Fields</h6>';
          Object.values(customFields).forEach((field) => {
            preview += `<p><strong>${field.name}:</strong> ${field.value || ''}</p>`;
          });
        } else {
          preview +=
            '<h6><i class="fas fa-tags"></i> Custom Fields</h6><p class="text-muted">No data available</p>';
        }
      }
      // 7. Government Data
      const governmentChecked = isCheckedInArray(checkboxes, 'exportGovernment');
      if (governmentChecked) {
        if (Object.keys(this.app.data.government).length > 0) {
          preview += '<h6><i class="fas fa-gavel"></i> Government Data</h6>';
          Object.entries(this.app.data.government).forEach(([category, fields]) => {
            preview += `<strong>${category}</strong><ul>`;
            Object.entries(fields).forEach(([field, val]) => {
              preview += `<li><strong>${field}:</strong> ${val}</li>`;
            });
            preview += `</ul>`;
          });
        } else {
          preview +=
            '<h6><i class="fas fa-gavel"></i> Government Data</h6><p class="text-muted">No data available</p>';
        }
      }
      // 8. Unemployment Data
      const unemploymentChecked = isCheckedInArray(checkboxes, 'exportUnemployment');
      if (unemploymentChecked) {
        if (Object.keys(this.app.data.unemployment).length > 0) {
          preview += '<h6><i class="fas fa-chart-line"></i> Unemployment Data</h6>';
          Object.entries(this.app.data.unemployment).forEach(([category, fields]) => {
            preview += `<strong>${category}</strong><ul>`;
            Object.entries(fields).forEach(([field, val]) => {
              preview += `<li><strong>${field}:</strong> ${val}</li>`;
            });
            preview += `</ul>`;
          });
        } else {
          preview +=
            '<h6><i class="fas fa-chart-line"></i> Unemployment Data</h6><p class="text-muted">No data available</p>';
        }
      }
      // 9. Cover Letters
      const coverLettersChecked = isCheckedInArray(checkboxes, 'exportCoverLetters');
      if (coverLettersChecked) {
        const coverLetters = this.app.managers.coverLetter.getAllCoverLetters();
        if (Object.keys(coverLetters).length > 0) {
          preview += '<h6><i class="fas fa-envelope"></i> Cover Letters</h6>';
          Object.entries(coverLetters).forEach(([key, letter]) => {
            preview += `<p><strong>${letter.name || key}:</strong><br>${letter.valueContent || ''}</p>`;
          });
        } else {
          preview +=
            '<h6><i class="fas fa-envelope"></i> Cover Letters</h6><p class="text-muted">No data available</p>';
        }
      }
      // 10. Cover Letter Templates
      const templatesChecked = isCheckedInArray(checkboxes, 'exportTemplates');
      if (templatesChecked) {
        const templates = this.app.managers.coverLetter.getAllCoverLetterTemplates();
        if (Object.keys(templates).length > 0) {
          preview += '<h6><i class="fas fa-file-alt"></i> Cover Letter Templates</h6>';
          Object.entries(templates).forEach(([key, template]) => {
            preview += `<p><strong>${template.name || key}:</strong><br>${template.content || ''}</p>`;
          });
        } else {
          preview +=
            '<h6><i class="fas fa-file-alt"></i> Cover Letter Templates</h6><p class="text-muted">No data available</p>';
        }
      }
    });
    previewElement.innerHTML = preview;
  }
}
