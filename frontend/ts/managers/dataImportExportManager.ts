// Data import/export manager for the app

import type {
  Education,
  Experience,
  GovernmentData,
  PersonalInfo,
  SkillsData,
  UnemploymentData,
} from '@app-types/data';
import { showToast } from '@utils/ui';
import { getCurrentIsoTimestamp } from '@utils/utils';

interface ImportData {
  profiles?: Record<string, any>;
  profile?: any;
  profileName?: string;
  name?: string;
  experience?: Experience[];
  skills?: SkillsData;
  personal?: PersonalInfo;
  sharedData?: {
    personal?: PersonalInfo;
    education?: Education[];
    government?: GovernmentData;
    unemployment?: UnemploymentData;
    customFields?: Record<string, any>;
  };
  customFields?: Record<string, any>;
  coverLetters?: Record<string, any>;
  coverLetterTemplates?: Record<string, any>;
  professionalSummary?: string;
  description?: string;
  resumeFiles?: string[];
  createdAt?: string;
}

interface ProfileImportData {
  experience?: Experience[];
  skills?: SkillsData;
  professionalSummary?: string;
  description?: string;
  resumeFiles?: string[];
  personal?: PersonalInfo;
  education?: Education[];
  createdAt?: string;
}

export class DataImportExportManager {
  private app: any;

  constructor(app: any) {
    this.app = app;
  }

  importProfileData(event: Event): void {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.name.toLowerCase().endsWith('.json')) {
      alert('Please select a JSON file');
      target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (e: ProgressEvent<FileReader>) => {
      try {
        const data: ImportData = JSON.parse(e.target?.result as string);
        this.handleImportData(data);
      } catch (error) {
        console.error('Import error:', error);
        alert(
          'Error importing profile. Please check that this is a valid JSON file exported from this application.',
        );
      }
    };

    reader.readAsText(file);
    target.value = '';
  }

  handleImportData(data: ImportData): void {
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

  handleMultiProfileImport(data: ImportData): void {
    if (!data.profiles) return;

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

  handleSingleProfileImport(data: ImportData): void {
    if (!data.profile) return;

    const profileData = data.profile as ProfileImportData;
    const profileName = profileData.personal?.firstName || 'Imported Profile';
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

    this.importSharedData(data.sharedData);
    this.importAdditionalData(data);
    this.app.currentProfile = uniqueName;

    showToast(`Profile "${uniqueName}" imported successfully!`, 'success');
  }

  handleLegacyFormatImport(data: ImportData): void {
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

    this.importSharedData(data.sharedData);
    this.importAdditionalData(data);
    this.app.currentProfile = uniqueName;

    showToast(`Profile "${uniqueName}" imported successfully!`, 'success');
  }

  ensureUniqueProfileName(profileName: string): string {
    let uniqueName = profileName;
    let counter = 1;
    while (this.app.profiles[uniqueName]) {
      uniqueName = `${profileName} (${counter})`;
      counter++;
    }
    return uniqueName;
  }

  importSharedData(sharedData?: ImportData['sharedData']): void {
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

  importAdditionalData(data: ImportData): void {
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

  finalizeImport(): void {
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

  uploadData(event?: Event): void {
    const file = event ? (event.target as HTMLInputElement).files?.[0] : null;

    if (!file) {
      alert('Please select a file to upload');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e: ProgressEvent<FileReader>) => {
      try {
        const data: ImportData = JSON.parse(e.target?.result as string);
        this.handleUploadData(data);
      } catch (error) {
        console.error('Import error:', error);
        alert('Error importing data. Please check the file format.');
      }
    };

    reader.readAsText(file);
    if (event) {
      (event.target as HTMLInputElement).value = '';
    }
  }

  handleUploadData(data: ImportData): void {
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

  handleResumeImport(data: ImportData): void {
    if (this.app.currentProfile && this.app.profiles[this.app.currentProfile]) {
      this.app.loadProfileData();
      this.app.updateProfileDisplay();
    } else {
      let profileName =
        data.personal && data.personal.firstName ? data.personal.firstName : 'Imported Profile';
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

  handleFullDataImport(data: ImportData): void {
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
