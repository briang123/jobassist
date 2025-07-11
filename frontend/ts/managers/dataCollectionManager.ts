// Data collection manager for the app

import { showToast } from '../utils/ui.js';

export class DataCollectionManager {
  private app: Record<string, unknown>;

  constructor(app: Record<string, unknown>) {
    this.app = app;
  }

  collectData(): void {
    try {
      this.collectPersonalData();
      this.collectExperienceData();
      this.collectEducationData();
      this.collectSkillsData();
      this.collectGovernmentData();
      this.collectUnemploymentData();
      this.collectCustomFieldsData();
      this.saveToLocalStorage();
    } catch (error) {
      console.error('Error collecting data:', error);
      showToast('Error collecting data', 'error');
    }
  }

  private collectPersonalData(): void {
    try {
      const personalData: Record<string, string> = {};
      const personalFields = document.querySelectorAll('[data-field]');

      personalFields.forEach((field) => {
        const fieldId = field.getAttribute('data-field');
        if (fieldId && field instanceof HTMLInputElement) {
          personalData[fieldId] = field.value || '';
        }
      });

      (this.app as any).data.personal = personalData;
    } catch (error) {
      console.error('Error collecting personal data:', error);
    }
  }

  private collectExperienceData(): void {
    try {
      const experienceData: Array<Record<string, string>> = [];
      const experienceEntries = document.querySelectorAll('.experience-entry');

      experienceEntries.forEach((entry) => {
        const entryData: Record<string, string> = {};
        const fields = entry.querySelectorAll('input, textarea');

        fields.forEach((field) => {
          if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
            const fieldName = field.name || field.id;
            if (fieldName) {
              entryData[fieldName] = field.value || '';
            }
          }
        });

        if (Object.keys(entryData).length > 0) {
          experienceData.push(entryData);
        }
      });

      (this.app as any).data.experience = experienceData;
    } catch (error) {
      console.error('Error collecting experience data:', error);
    }
  }

  private collectEducationData(): void {
    try {
      const educationData: Array<Record<string, string>> = [];
      const educationEntries = document.querySelectorAll('.education-entry');

      educationEntries.forEach((entry) => {
        const entryData: Record<string, string> = {};
        const fields = entry.querySelectorAll('input, textarea');

        fields.forEach((field) => {
          if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
            const fieldName = field.name || field.id;
            if (fieldName) {
              entryData[fieldName] = field.value || '';
            }
          }
        });

        if (Object.keys(entryData).length > 0) {
          educationData.push(entryData);
        }
      });

      (this.app as any).data.education = educationData;
    } catch (error) {
      console.error('Error collecting education data:', error);
    }
  }

  private collectSkillsData(): void {
    try {
      const skillsData: Record<string, string[]> = {};
      const skillCategories = document.querySelectorAll('.skill-category');

      skillCategories.forEach((category) => {
        const categoryName = category.getAttribute('data-category');
        if (categoryName) {
          const skillInputs = category.querySelectorAll('.skill-input');
          const skills: string[] = [];

          skillInputs.forEach((input) => {
            if (input instanceof HTMLInputElement && input.value.trim()) {
              skills.push(input.value.trim());
            }
          });

          if (skills.length > 0) {
            skillsData[categoryName] = skills;
          }
        }
      });

      (this.app as any).data.skills = skillsData;
    } catch (error) {
      console.error('Error collecting skills data:', error);
    }
  }

  private collectGovernmentData(): void {
    try {
      const governmentData: Record<string, Record<string, string>> = {};
      const governmentFields = document.querySelectorAll('[data-government]');

      governmentFields.forEach((field) => {
        const category = field.getAttribute('data-government');
        const fieldId = field.getAttribute('data-field');

        if (category && fieldId && field instanceof HTMLInputElement) {
          if (!governmentData[category]) {
            governmentData[category] = {};
          }
          governmentData[category][fieldId] = field.value || '';
        }
      });

      (this.app as any).data.government = governmentData;
    } catch (error) {
      console.error('Error collecting government data:', error);
    }
  }

  private collectUnemploymentData(): void {
    try {
      const unemploymentData: Record<string, Record<string, string>> = {};
      const unemploymentFields = document.querySelectorAll('[data-unemployment]');

      unemploymentFields.forEach((field) => {
        const category = field.getAttribute('data-unemployment');
        const fieldId = field.getAttribute('data-field');

        if (category && fieldId && field instanceof HTMLInputElement) {
          if (!unemploymentData[category]) {
            unemploymentData[category] = {};
          }
          unemploymentData[category][fieldId] = field.value || '';
        }
      });

      (this.app as any).data.unemployment = unemploymentData;
    } catch (error) {
      console.error('Error collecting unemployment data:', error);
    }
  }

  private collectCustomFieldsData(): void {
    try {
      const customFieldsData: Record<string, string> = {};
      const customFields = document.querySelectorAll('[data-custom-field]');

      customFields.forEach((field) => {
        const fieldId = field.getAttribute('data-custom-field');
        if (fieldId && field instanceof HTMLInputElement) {
          customFieldsData[fieldId] = field.value || '';
        }
      });

      (this.app as any).customFields = customFieldsData;
    } catch (error) {
      console.error('Error collecting custom fields data:', error);
    }
  }

  private saveToLocalStorage(): void {
    try {
      const dataToSave = {
        data: (this.app as any).data,
        customFields: (this.app as any).customFields,
        timestamp: new Date().toISOString(),
      };

      localStorage.setItem('jobAssistantData', JSON.stringify(dataToSave));
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  }
}
