import { getCurrentIsoTimestamp } from '../utils/utils.js';
import { showToast } from '../utils/ui.js';

export class ServerDataManager {
  constructor(app) {
    this.app = app;
  }

  saveDataToServer() {
    this.app.collectData();

    const dataToSave = {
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
      .then((response) => response.json())
      .then((data) => {
        if (data.success) {
          showToast('Data saved to server successfully!', 'success');
        } else {
          showToast('Failed to save data to server', 'error');
        }
      })
      .catch((error) => {
        console.error('Save error:', error);
        showToast('Error saving data to server', 'error');
      });
  }

  loadDataFromServer() {
    // Show file picker for server files
    fetch('/api/list-files')
      .then((response) => response.json())
      .then((data) => {
        if (data.files && data.files.length > 0) {
          let fileList = 'Select a file to load:\n\n';
          data.files.forEach((file, index) => {
            fileList += `${index + 1}. ${file.name} (${new Date(file.modified).toLocaleString()})\n`;
          });

          const selection = prompt(fileList + '\nEnter the number of the file to load:');
          if (selection) {
            const fileIndex = parseInt(selection) - 1;
            if (fileIndex >= 0 && fileIndex < data.files.length) {
              this.loadSpecificFile(data.files[fileIndex].name);
            }
          }
        } else {
          alert('No saved files found on server');
        }
      })
      .catch((error) => {
        console.error('List files error:', error);
        showToast('Error loading file list', 'error');
      });
  }

  loadSpecificFile(filename) {
    fetch(`/api/load-data/${filename}`)
      .then((response) => response.json())
      .then((data) => {
        if (data.success && data.data) {
          // Import the loaded data
          const importedData = data.data;

          // Import profiles using ProfileManager methods
          if (importedData.profiles) {
            Object.entries(importedData.profiles).forEach(([profileName, profileData]) => {
              // Create each profile using the ProfileManager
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

          this.app.currentProfile = importedData.currentProfile || null;
          this.app.data = importedData.sharedData || {};
          this.app.customFields = importedData.customFields || {};
          this.app.managers.coverLetter.setCoverLetters(importedData.coverLetters || {});
          this.app.managers.coverLetter.setCoverLetterTemplates(
            importedData.coverLetterTemplates || {},
          );

          // Load profile data if current profile exists
          if (this.app.currentProfile && this.app.profiles[this.app.currentProfile]) {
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
      .catch((error) => {
        console.error('Load error:', error);
        showToast('Error loading data from server', 'error');
      });
  }
}
