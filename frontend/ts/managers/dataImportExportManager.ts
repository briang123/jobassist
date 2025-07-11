// Data import/export manager for the app

import type { ProfileData } from '@app-types/data';
import { showToast } from '../utils/ui.js';

interface ImportData {
  data?: Record<string, unknown>;
  profiles?: Record<string, ProfileData>;
  personal?: Record<string, unknown>;
  education?: Record<string, unknown>;
  government?: Record<string, unknown>;
  unemployment?: Record<string, unknown>;
  customFields?: Record<string, unknown>;
  coverLetters?: Record<string, unknown>;
  coverLetterTemplates?: Record<string, unknown>;
}

export class DataImportExportManager {
  private app: Record<string, unknown>;

  constructor(app: Record<string, unknown>) {
    this.app = app;
  }

  importProfileData(event: Event): void {
    try {
      const target = event.target as HTMLInputElement;
      const file = target.files?.[0];

      if (!file) {
        showToast('No file selected', 'error');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const data = JSON.parse(content) as ImportData;
          this.handleImportData(data);
        } catch (error) {
          console.error('Error parsing import file:', error);
          showToast('Invalid file format', 'error');
        }
      };

      reader.readAsText(file);
    } catch (error) {
      console.error('Error importing profile data:', error);
      showToast('Error importing data', 'error');
    }
  }

  private handleImportData(data: ImportData): void {
    try {
      if (data.profiles) {
        this.handleMultiProfileImport(data.profiles);
      } else if (data.data) {
        this.handleSingleProfileImport(data.data as unknown as ProfileData);
      } else {
        this.handleLegacyFormatImport(data);
      }
    } catch (error) {
      console.error('Error handling import data:', error);
      showToast('Error processing import data', 'error');
    }
  }

  private handleMultiProfileImport(profiles: Record<string, ProfileData>): void {
    try {
      Object.entries(profiles).forEach(([name, profileData]) => {
        const uniqueName = this.ensureUniqueProfileName(name);
        (this.app as any).profiles[uniqueName] = profileData;
      });

      showToast('Multiple profiles imported successfully!', 'success');
      this.finalizeImport();
    } catch (error) {
      console.error('Error importing multiple profiles:', error);
      showToast('Error importing profiles', 'error');
    }
  }

  private handleSingleProfileImport(data: ProfileData): void {
    try {
      const profileName = (data as any).name || 'Imported Profile';
      const uniqueName = this.ensureUniqueProfileName(profileName);

      (this.app as any).profiles[uniqueName] = {
        ...data,
        name: uniqueName,
        createdAt: new Date().toISOString(),
        lastModified: new Date().toISOString(),
      };

      showToast(`Profile "${uniqueName}" imported successfully!`, 'success');
      this.finalizeImport();
    } catch (error) {
      console.error('Error importing single profile:', error);
      showToast('Error importing profile', 'error');
    }
  }

  private handleLegacyFormatImport(data: ImportData): void {
    try {
      const profileName = 'Imported Legacy Data';
      const uniqueName = this.ensureUniqueProfileName(profileName);

      (this.app as any).profiles[uniqueName] = {
        name: uniqueName,
        personal: data.personal || {},
        experience: [],
        education: data.education ? (Array.isArray(data.education) ? data.education : []) : [],
        skills: {},
        professionalSummary: '',
        createdAt: new Date().toISOString(),
        lastModified: new Date().toISOString(),
      };

      showToast(`Legacy data imported as "${uniqueName}"!`, 'success');
      this.finalizeImport();
    } catch (error) {
      console.error('Error importing legacy format:', error);
      showToast('Error importing legacy data', 'error');
    }
  }

  private ensureUniqueProfileName(name: string): string {
    let uniqueName = name;
    let counter = 1;

    while ((this.app as any).profiles[uniqueName]) {
      uniqueName = `${name} (${counter})`;
      counter++;
    }

    return uniqueName;
  }

  private finalizeImport(): void {
    try {
      (this.app as any).saveToLocalStorage?.();
      (this.app as any).populateProfileSelector?.();
      (this.app as any).updateProfileDisplay?.();
      (this.app as any).updateDataPreview?.();
    } catch (error) {
      console.error('Error finalizing import:', error);
    }
  }

  uploadData(event: Event): void {
    try {
      const target = event.target as HTMLInputElement;
      const file = target.files?.[0];

      if (!file) {
        showToast('No file selected', 'error');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const data = JSON.parse(content) as ImportData;
          this.handleUploadData(data);
        } catch (error) {
          console.error('Error parsing upload file:', error);
          showToast('Invalid file format', 'error');
        }
      };

      reader.readAsText(file);
    } catch (error) {
      console.error('Error uploading data:', error);
      showToast('Error uploading data', 'error');
    }
  }

  private handleUploadData(data: ImportData): void {
    try {
      if (data.data) {
        (this.app as any).data = data.data;
      }

      if (data.profiles) {
        (this.app as any).profiles = data.profiles;
      }

      if (data.customFields) {
        (this.app as any).customFields = data.customFields;
      }

      if (data.coverLetters) {
        (this.app as any).coverLetters = data.coverLetters;
      }

      if (data.coverLetterTemplates) {
        (this.app as any).coverLetterTemplates = data.coverLetterTemplates;
      }

      showToast('Data uploaded successfully!', 'success');
      this.finalizeImport();
    } catch (error) {
      console.error('Error handling upload data:', error);
      showToast('Error processing upload data', 'error');
    }
  }
}
