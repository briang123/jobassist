import { getCurrentIsoTimestamp } from '../utils/utils.js';
import { showToast } from '../utils/ui.js';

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
  }

  handleLegacyFormatImport(data) {
    const profileName = data.profileName || data.name || 'Imported Profile';
    const uniqueName = this.ensureUniqueProfileName(profileName);

    this.app.profiles[uniqueName] = {
      name: uniqueName,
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
    if (data.customFields) {
      this.app.managers.customFields.setCustomFieldsData({
        ...this.app.customFields,
        ...data.customFields,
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

  finalizeImport() {
    if (this.app.currentProfile && this.app.profiles[this.app.currentProfile]) {
      this.app.loadProfileData();
    }

    this.app.data.personal = this.app.data.personal || {};
    this.app.data.experience = this.app.data.experience || [];
    this.app.data.education = this.app.data.education || [];
    this.app.data.skills = this.app.data.skills || {};
    this.app.data.compliance = this.app.data.compliance || {};
    this.app.data.government = this.app.data.government || {};
    this.app.data.unemployment = this.app.data.unemployment || {};

    this.app.saveToLocalStorage();
    this.app.populateFields();
    this.app.populateProfileSelector();
    this.app.loadCustomFields();
    this.app.loadCoverLetters();
    this.app.loadCoverLetterTemplates();
    this.app.updateDataPreview();
    this.app.updateExportPreview();
    this.app.updateProfileStats();
    this.app.updateProfileDisplay();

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
