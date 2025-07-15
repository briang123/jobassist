import { showToast } from '../utils/ui.js';
import { getCurrentIsoTimestamp } from '../utils/utils.js';

export class DataImportExportManager {
  constructor(app) {
    this.app = app;
  }

  importProfileData(event) {
    const file = event.target.files[0];

    if (!file) {
      return;
    }

    if (!file.name.toLowerCase().endsWith('.json')) {
      alert('Please select a JSON file');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        this.handleImportData(data);
      } catch (error) {
        console.error('Import error:', error);
        alert(
          'Error importing profile. Please check that this is a valid JSON file exported from this application.',
        );
      }
    };

    reader.readAsText(file);
    event.target.value = '';
  }

  handleImportData(data) {
    if (data.profiles && typeof data.profiles === 'object') {
      this.handleMultiProfileImport(data);
    } else if (data.profile && typeof data.profile === 'object') {
      this.handleSingleProfileImport(data);
    } else if (data.profileName || data.name || data.experience || data.skills) {
      this.handleLegacyFormatImport(data);
    } else {
      throw new Error('Invalid data format - no profiles or profile data found');
    }

    this.finalizeImport();
  }

  handleMultiProfileImport(data) {
    Object.entries(data.profiles).forEach(([profileName, profileData]) => {
      const uniqueName = this.ensureUniqueProfileName(profileName);
      this.app.profiles[uniqueName] = {
        name: uniqueName,
        personal: profileData.personal || {},
        education: profileData.education || [],
        experience: profileData.experience || [],
        skills: profileData.skills || {},
        professionalSummary: profileData.professionalSummary || '',
        description: profileData.description || '',
        resumeFiles: profileData.resumeFiles || [],
        createdAt: getCurrentIsoTimestamp(),
        lastModified: getCurrentIsoTimestamp(),
      };
    });
    this.importSharedData(data.sharedData);
    this.importAdditionalData(data);
    if (data.government) {
      this.app.managers.unifiedStorage.setGovernmentData(data.government);
    }
    if (data.unemployment) {
      this.app.managers.unifiedStorage.setUnemploymentData(data.unemployment);
    }
    if (!this.app.currentProfile || !this.app.profiles[this.app.currentProfile]) {
      const profileNames = Object.keys(data.profiles);
      if (profileNames.length > 0) {
        this.app.currentProfile = profileNames[0];
      }
    }
    showToast(`Imported ${Object.keys(data.profiles).length} profiles successfully!`, 'success');
  }

  handleSingleProfileImport(data) {
    const profileData = data.profile;
    const profileName = profileData.name || 'Imported Profile';
    const uniqueName = this.ensureUniqueProfileName(profileName);
    this.app.profiles[uniqueName] = {
      name: uniqueName,
      personal: profileData.personal || {},
      education: profileData.education || [],
      experience: profileData.experience || [],
      skills: profileData.skills || {},
      professionalSummary: profileData.professionalSummary || '',
      description: profileData.description || '',
      resumeFiles: profileData.resumeFiles || [],
      createdAt: profileData.createdAt || getCurrentIsoTimestamp(),
      lastModified: getCurrentIsoTimestamp(),
    };
    this.importSharedData(data);
    this.importAdditionalData(data);
    this.app.currentProfile = uniqueName;
    showToast(`Profile "${uniqueName}" imported successfully!`, 'success');
    if (data.government) {
      this.app.managers.unifiedStorage.setGovernmentData(data.government);
    }
    if (data.unemployment) {
      this.app.managers.unifiedStorage.setUnemploymentData(data.unemployment);
    }
  }

  handleLegacyFormatImport(data) {
    const profileName = data.profileName || data.name || 'Imported Profile';
    const uniqueName = this.ensureUniqueProfileName(profileName);
    this.app.profiles[uniqueName] = {
      name: uniqueName,
      personal: data.personal || {},
      education: data.education || [],
      experience: data.experience || [],
      skills: data.skills || {},
      professionalSummary: data.professionalSummary || '',
      description: data.description || '',
      resumeFiles: data.resumeFiles || [],
      createdAt: getCurrentIsoTimestamp(),
      lastModified: getCurrentIsoTimestamp(),
    };
    this.importSharedData(data);
    this.importAdditionalData(data);
    this.app.currentProfile = uniqueName;
    showToast(`Profile "${uniqueName}" imported successfully!`, 'success');
    if (data.government) {
      this.app.managers.unifiedStorage.setGovernmentData(data.government);
    }
    if (data.unemployment) {
      this.app.managers.unifiedStorage.setUnemploymentData(data.unemployment);
    }
  }

  ensureUniqueProfileName(profileName) {
    let uniqueName = profileName;
    let counter = 1;
    while (this.app.profiles[uniqueName]) {
      uniqueName = `${profileName} (${counter})`;
      counter++;
    }
    return uniqueName;
  }

  importSharedData(sharedData) {
    if (!sharedData) return;

    if (sharedData.personal) {
      this.app.data.personal = { ...this.app.data.personal, ...sharedData.personal };
    }
    if (sharedData.education) {
      this.app.data.education = [
        ...(this.app.data.education || []),
        ...(sharedData.education || []),
      ];
    }
    if (sharedData.government) {
      this.app.data.government = { ...this.app.data.government, ...sharedData.government };
    }
    if (sharedData.unemployment) {
      this.app.data.unemployment = {
        ...this.app.data.unemployment,
        ...sharedData.unemployment,
      };
    }
    if (sharedData.customFields) {
      this.app.managers.customFields.setCustomFieldsData({
        ...this.app.customFields,
        ...sharedData.customFields,
      });
    }
  }

  importAdditionalData(data) {
    if (data.customFields || data.custom) {
      const importedCustomFields = data.customFields || data.custom || {};
      this.app.managers.customFields.setCustomFieldsData({
        ...this.app.customFields,
        ...importedCustomFields,
      });
    }
    if (data.coverLetters) {
      const currentCoverLetters = this.app.managers.coverLetter.getAllCoverLetters();
      this.app.managers.coverLetter.setCoverLetters({
        ...currentCoverLetters,
        ...data.coverLetters,
      });
    }
    if (data.coverLetterTemplates) {
      const currentTemplates = this.app.managers.coverLetter.getAllCoverLetterTemplates();
      this.app.managers.coverLetter.setCoverLetterTemplates({
        ...currentTemplates,
        ...data.coverLetterTemplates,
      });
    }
  }

  /**
   * Finalize the import process by syncing in-memory and manager state from unified storage,
   * then updating the UI and saving to local storage. Unified storage is the canonical source.
   */
  finalizeImport() {
    this.app.populateProfileSelector();
    // Ensure at least one profile is active and set as currentProfile
    const profileNames = Object.keys(this.app.profiles);
    let foundActive = false;
    let firstProfileName = null;
    for (const name of profileNames) {
      if (!firstProfileName) firstProfileName = name;
      if (this.app.profiles[name].active) {
        foundActive = true;
        this.app.currentProfile = name;
        break;
      }
    }
    if (!foundActive && firstProfileName) {
      this.app.profiles[firstProfileName].active = true;
      this.app.currentProfile = firstProfileName;
    }

    // Ensure ProfileManager is in sync with the app proxy
    if (this.app.currentProfile) {
      this.app.managers.profile.currentProfile = this.app.currentProfile;
    }

    // Ensure the profile object has name and professionalSummary fields
    if (this.app.currentProfile && this.app.profiles[this.app.currentProfile]) {
      const activeProfile = this.app.profiles[this.app.currentProfile];
      if (!activeProfile.name) activeProfile.name = this.app.currentProfile;
      if (typeof activeProfile.professionalSummary !== 'string')
        activeProfile.professionalSummary = '';
      this.app.data.personal = activeProfile.personal || {};
      this.app.data.education = activeProfile.education || [];
      this.app.data.experience = activeProfile.experience || [];
      this.app.data.skills = activeProfile.skills || {};
      this.app.data.professionalSummary = activeProfile.professionalSummary || '';
    }

    // Explicitly set the profile selector dropdown value to the active profile
    const selector = document.getElementById('profileSelector');
    if (selector && this.app.currentProfile) {
      selector.value = this.app.currentProfile;
    }

    // --- UI sync: force all relevant UI to update ---
    this.app.updateProfileDisplay();
    this.app.updateProfileStats();
    this.app.managers.uiUpdate.updateExampleDataButton();
    this.app.updateAllSections();

    // (Retain the rest of the function for UI updates, but skip any storage writes)
    this.app.loadCustomFields();
    this.app.updateDataPreview();
    this.app.updateExportPreview();

    // Remove debug logs
    this.app.managers.government.populateFields(
      this.app.managers.unifiedStorage.getGovernmentData(),
    );

    this.app.managers.unemployment.populateFields(
      this.app.managers.unifiedStorage.getUnemploymentData(),
    );

    setTimeout(() => {
      this.app.addCopyButtonsToTextareas();
      this.app.switchTab('profiles');
    }, 200);
  }

  uploadData(event) {
    const file = event ? event.target.files[0] : null;

    if (!file) {
      alert('Please select a file to upload');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        this.handleUploadData(data);
      } catch (error) {
        console.error('Import error:', error);
        alert('Error importing data. Please check the file format.');
      }
    };

    reader.readAsText(file);
    if (event) {
      event.target.value = '';
    }
  }

  handleUploadData(data) {
    if (!data.profiles) {
      this.handleResumeImport(data);
    } else {
      this.handleFullDataImport(data);
    }

    this.app.saveToLocalStorage();
    this.app.populateFields();
    this.app.populateProfileSelector();
    this.app.loadCustomFields();
    this.app.managers.coverLetter.renderCoverLetters();
    this.app.managers.coverLetter.renderCoverLetterTemplates();
    this.app.updateDataPreview();
    this.app.updateExportPreview();
    this.app.updateProfileStats();
    this.app.updateProfileDisplay();

    showToast('Data imported successfully!', 'success');

    setTimeout(() => {
      this.app.switchTab('profiles');
    }, 100);
  }

  handleResumeImport(data) {
    console.log('handleResumeImport called');
    if (this.app.currentProfile && this.app.profiles[this.app.currentProfile]) {
      this.app.loadProfileData();
      this.app.updateProfileDisplay();
    } else {
      let profileName =
        data.personal && data.personal.title ? data.personal.title : 'Imported Profile';
      let baseName = profileName;
      let counter = 2;
      while (this.app.profiles[profileName]) {
        profileName = `${baseName} (${counter})`;
        counter++;
      }
      const profileDescription = data.professionalSummary || '';
      this.app.profiles[profileName] = {
        name: profileName,
        description: profileDescription,
        experience: data.experience || [],
        skills: data.skills || {},
        professionalSummary: data.professionalSummary || '',
        createdAt: getCurrentIsoTimestamp(),
        lastModified: getCurrentIsoTimestamp(),
      };
      this.app.currentProfile = profileName;
      this.app.loadProfileData();
      this.app.updateProfileDisplay();
    }
    if (data.government) {
      this.app.managers.unifiedStorage.setGovernmentData(data.government);
    }
    if (data.unemployment) {
      this.app.managers.unifiedStorage.setUnemploymentData(data.unemployment);
    }
  }

  handleFullDataImport(data) {
    if (data.profiles) {
      Object.entries(data.profiles).forEach(([profileName, profileData]) => {
        this.app.managers.profile.createProfile(
          profileName,
          profileData.personal || {},
          profileData.experience || [],
          profileData.education || [],
          profileData.skills || {},
          profileData.professionalSummary || '',
        );
      });
    }

    this.app.data = data.sharedData || {};
    if (data.government) {
      this.app.data.government = data.government;
      this.app.managers.unifiedStorage.setGovernmentData(data.government);
    }
    if (data.unemployment) {
      this.app.data.unemployment = data.unemployment;
      this.app.managers.unifiedStorage.setUnemploymentData(data.unemployment);
    }
    this.app.managers.customFields.setCustomFieldsData(data.customFields || {});
    this.app.managers.coverLetter.setCoverLetters(data.coverLetters || {});
    this.app.managers.coverLetter.setCoverLetterTemplates(data.coverLetterTemplates || {});

    const profileNames = Object.keys(this.app.profiles);
    if (profileNames.length > 0) {
      this.app.currentProfile = profileNames[0];
      this.app.loadProfileData();
    }
  }
}
