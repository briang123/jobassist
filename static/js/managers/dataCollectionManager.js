import { getFieldValue } from '../utils/utils.js';
import { collectExperienceData } from '../sections/experience.js';
import { collectSkillsData } from '../sections/skills.js';

export class DataCollectionManager {
  constructor(app) {
    this.app = app;
  }

  collectData() {
    console.log('DataCollectionManager.collectData called');
    if (this.app.isInitializing) {
      console.log('App is initializing, returning early');
      return;
    }

    // Collect personal information using the personal info manager
    this.app.data.personal = this.app.managers.personal.collectPersonalData();

    // Collect experience data
    this.collectExperienceData();

    // Collect education data
    this.collectEducationData();

    // Collect skills data
    this.collectSkillsData();

    // Collect government compliance data
    this.collectGovernmentData();

    // Collect unemployment data
    this.collectUnemploymentData();

    // Collect custom fields
    this.collectCustomFieldsData();

    if (this.app.currentProfile && this.app.profiles[this.app.currentProfile]) {
      this.app.profiles[this.app.currentProfile].personal = { ...this.app.data.personal };
    }
  }

  collectExperienceData() {
    console.log('DataCollectionManager.collectExperienceData called');
    // Call the imported function from experience.js
    collectExperienceData(this.app);
  }

  collectEducationData() {
    this.app.data.education = [];
    const educationEntries = document.querySelectorAll('.education-entry');

    educationEntries.forEach((entry) => {
      const degree = getFieldValue('.degree', entry);
      const school = getFieldValue('.school', entry);
      const graduationDate = getFieldValue('.graduation-date', entry);
      const gpa = getFieldValue('.gpa', entry);

      if (degree || school) {
        this.app.data.education.push({
          degree,
          school,
          graduationDate,
          gpa,
        });
      }
    });
  }

  collectSkillsData() {
    // Use the imported function from skills.js which handles both formats correctly
    collectSkillsData(this.app);
  }

  collectGovernmentData() {
    // Use the government questions manager to collect data
    this.app.data.government = this.app.managers.government.collectData();
  }

  collectUnemploymentData() {
    // Use the unemployment questions manager to collect data
    this.app.data.unemployment = this.app.managers.unemployment.collectData();
  }

  collectCustomFieldsData() {
    this.app.data.custom = this.app.managers.customFields.collectCustomFieldsData();
  }

  saveToLocalStorage() {
    // Remove flat fields from unemployment and government before saving
    if (this.app.data.unemployment) {
      Object.keys(this.app.data.unemployment).forEach((key) => {
        if (typeof this.app.data.unemployment[key] !== 'object') {
          delete this.app.data.unemployment[key];
        }
      });
    }
    if (this.app.data.government) {
      Object.keys(this.app.data.government).forEach((key) => {
        if (typeof this.app.data.government[key] !== 'object') {
          delete this.app.data.government[key];
        }
      });
    }
    localStorage.setItem('jobAutoFillerData', JSON.stringify(this.app.data));
    localStorage.setItem('jobAutoFillerProfiles', JSON.stringify(this.app.profiles));
    localStorage.setItem('jobAutoFillerCurrentProfile', this.app.currentProfile || '');
    this.app.managers.customFields.saveToLocalStorage();
    this.app.managers.coverLetter.saveToLocalStorage();
  }

  loadFromLocalStorage() {
    try {
      const savedData = localStorage.getItem('jobAutoFillerData');
      if (savedData) {
        this.app.data = JSON.parse(savedData);
        // Remove flat fields from unemployment and government after loading
        if (this.app.data.unemployment) {
          Object.keys(this.app.data.unemployment).forEach((key) => {
            if (typeof this.app.data.unemployment[key] !== 'object') {
              delete this.app.data.unemployment[key];
            }
          });
        }
        if (this.app.data.government) {
          Object.keys(this.app.data.government).forEach((key) => {
            if (typeof this.app.data.government[key] !== 'object') {
              delete this.app.data.government[key];
            }
          });
        }
      }

      // Note: Profiles are handled by ProfileManager, not loaded here
      // The ProfileManager handles its own localStorage loading

      // Custom fields are handled by CustomFieldsManager
      this.app.managers.customFields.loadFromLocalStorage();

      // Cover letters are handled by CoverLetterManager
      this.app.managers.coverLetter.loadFromLocalStorage();
    } catch (error) {
      console.error('Error loading from localStorage:', error);
    }
  }
}
