import { collectEducationData } from '../sections/education.js';
import { collectExperienceData } from '../sections/experience.js';
import { collectSkillsData } from '../sections/skills.js';

export class DataCollectionManager {
  constructor(app) {
    this.app = app;
  }

  collectData() {
    if (this.app.isInitializing) {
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
      this.app.profiles[this.app.currentProfile].experience = [...this.app.data.experience];
      this.app.profiles[this.app.currentProfile].education = [...this.app.data.education];
      this.app.profiles[this.app.currentProfile].skills = [...this.app.data.skills];
    }
  }

  collectExperienceData() {
    // Call the imported function from experience.js
    collectExperienceData(this.app);
  }

  collectEducationData() {
    // Call the imported function from education.js
    collectEducationData(this.app);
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

    // Prevent overwriting government data if already present
    const currentGov = this.app.managers.unifiedStorage.getGovernmentData();
    if (!currentGov || Object.keys(currentGov).length === 0) {
      this.app.managers.unifiedStorage.setGovernmentData(this.app.data.government);
    }
    // Prevent overwriting unemployment data if already present
    const currentUnemp = this.app.managers.unifiedStorage.getUnemploymentData();
    if (!currentUnemp || Object.keys(currentUnemp).length === 0) {
      this.app.managers.unifiedStorage.setUnemploymentData(this.app.data.unemployment);
    }

    // Use unified storage for all data
    this.app.managers.customFields.saveToLocalStorage();
    this.app.managers.coverLetter.saveToLocalStorage();
  }

  loadFromLocalStorage() {
    try {
      // Load government and unemployment data from unified storage
      this.app.data.government = this.app.managers.unifiedStorage.getGovernmentData();
      this.app.data.unemployment = this.app.managers.unifiedStorage.getUnemploymentData();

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
