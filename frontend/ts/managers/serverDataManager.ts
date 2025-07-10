import { showToast } from '../utils/ui.js';
import { getCurrentIsoTimestamp } from '../utils/utils.js';

interface ServerFile {
  name: string;
  modified: string;
}

interface ServerResponse {
  success: boolean;
  data?: any;
  files?: ServerFile[];
}

interface DataToSave {
  profiles: Record<string, any>;
  currentProfile: string | null;
  sharedData: {
    personal: any;
    education: any;
    government: any;
    unemployment: any;
  };
  customFields: Record<string, any>;
  coverLetters: Record<string, any>;
  coverLetterTemplates: Record<string, any>;
  timestamp: string;
}

export class ServerDataManager {
  private app: any;

  constructor(app: any) {
    this.app = app;
  }

  saveDataToServer(): void {
    this.app.collectData();

    const dataToSave: DataToSave = {
      profiles: this.app.profiles,
      currentProfile: this.app.currentProfile,
      sharedData: {
        personal: this.app.data.personal,
        education: this.app.data.education,
        government: this.app.data.government,
        unemployment: this.app.data.unemployment,
      },
      customFields: this.app.customFields,
      coverLetters: this.app.coverLetters,
      coverLetterTemplates: this.app.coverLetterTemplates,
      timestamp: getCurrentIsoTimestamp(),
    };

    fetch('/api/save-data', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(dataToSave),
    })
      .then((response: Response) => response.json())
      .then((data: ServerResponse) => {
        if (data.success) {
          showToast('Data saved to server successfully!', 'success');
        } else {
          showToast('Failed to save data to server', 'error');
        }
      })
      .catch((error: Error) => {
        console.error('Save error:', error);
        showToast('Error saving data to server', 'error');
      });
  }

  loadDataFromServer(): void {
    // Show file picker for server files
    fetch('/api/list-files')
      .then((response: Response) => response.json())
      .then((data: ServerResponse) => {
        if (data.files && data.files.length > 0) {
          let fileList = 'Select a file to load:\n\n';
          data.files.forEach((file: ServerFile, index: number) => {
            fileList += `${index + 1}. ${file.name} (${new Date(file.modified).toLocaleString()})\n`;
          });

          const selection = prompt(fileList + '\nEnter the number of the file to load:');
          if (selection) {
            const fileIndex = parseInt(selection) - 1;
            if (fileIndex >= 0 && fileIndex < data.files.length) {
              const selectedFile = data.files[fileIndex];
              if (selectedFile) {
                this.loadSpecificFile(selectedFile.name);
              }
            }
          }
        } else {
          alert('No saved files found on server');
        }
      })
      .catch((error: Error) => {
        console.error('List files error:', error);
        showToast('Error loading file list', 'error');
      });
  }

  loadSpecificFile(filename: string): void {
    fetch(`/api/load-data/${filename}`)
      .then((response: Response) => response.json())
      .then((data: ServerResponse) => {
        if (data.success && data.data) {
          // Import the loaded data
          const importedData = data.data;

          // Import profiles using ProfileManager methods
          if (importedData.profiles) {
            Object.entries(importedData.profiles).forEach(([profileName, profileData]) => {
              // Create each profile using the ProfileManager
              const profile = profileData as any;
              this.app.managers.profile.createProfile(
                profileName,
                profile.personal || {},
                profile.experience || [],
                profile.education || [],
                profile.skills || {},
                profile.professionalSummary || '',
              );
            });
          }

          this.app.currentProfile = importedData.currentProfile || null;
          this.app.data = importedData.sharedData || {};
          this.app.customFields = importedData.customFields || {};
          this.app.managers.coverLetter.setCoverLetters(importedData.coverLetters || {});
          this.app.managers.coverLetter.setCoverLetterTemplates(
            importedData.coverLetterTemplates || {},
          );

          // Load profile data if current profile exists
          if (
            this.app.currentProfile &&
            this.app.profiles &&
            this.app.profiles[this.app.currentProfile]
          ) {
            this.app.loadProfileData();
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

          showToast('Data loaded from server successfully!', 'success');
        } else {
          showToast('Failed to load data from server', 'error');
        }
      })
      .catch((error: Error) => {
        console.error('Load error:', error);
        showToast('Error loading data from server', 'error');
      });
  }
}
