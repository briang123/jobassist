import { showToast } from '../utils/ui.js';

interface ServerData {
  data?: Record<string, unknown>;
  profiles?: Record<string, unknown>;
  personal?: Record<string, unknown>;
  education?: Record<string, unknown>;
  government?: Record<string, unknown>;
  unemployment?: Record<string, unknown>;
  customFields?: Record<string, unknown>;
  coverLetters?: Record<string, unknown>;
  coverLetterTemplates?: Record<string, unknown>;
}

export class ServerDataManager {
  private app: Record<string, unknown>;

  constructor(app: Record<string, unknown>) {
    this.app = app;
  }

  async saveDataToServer(): Promise<void> {
    try {
      const data: ServerData = {
        data: (this.app as any).data,
        profiles: (this.app as any).profiles,
        personal: (this.app as any).data?.personal,
        education: (this.app as any).data?.education,
        government: (this.app as any).data?.government,
        unemployment: (this.app as any).data?.unemployment,
        customFields: (this.app as any).customFields,
        coverLetters: (this.app as any).coverLetters,
        coverLetterTemplates: (this.app as any).coverLetterTemplates,
      };

      const response = await fetch('/api/save-data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        showToast('Data saved to server successfully!', 'success');
      } else {
        throw new Error(`Server error: ${response.status}`);
      }
    } catch (error) {
      console.error('Error saving data to server:', error);
      showToast('Failed to save data to server', 'error');
    }
  }

  async loadDataFromServer(): Promise<void> {
    try {
      const response = await fetch('/api/load-data');
      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data: ServerData = await response.json();

      // Load data into app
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

      showToast('Data loaded from server successfully!', 'success');
    } catch (error) {
      console.error('Error loading data from server:', error);
      showToast('Failed to load data from server', 'error');
    }
  }

  loadSpecificFile(filename: string): void {
    try {
      // Implementation for loading specific file
      console.log(`Loading file: ${filename}`);
    } catch (error) {
      console.error('Error loading specific file:', error);
      showToast('Failed to load specific file', 'error');
    }
  }
}
