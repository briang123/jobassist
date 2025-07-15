/**
 * UnifiedStorageManager - Centralized storage operations for jobAppData
 * Handles all localStorage operations using a single jobAppData key
 */

export class UnifiedStorageManager {
  constructor() {
    this.storageKey = 'jobAppData';
    this.data = this.getDefaultDataStructure();
    this.loadJobAppData();
  }

  /**
   * Get the default data structure for jobAppData
   * @returns {Object} Default data structure
   */
  getDefaultDataStructure() {
    return {
      profiles: {},
      government: {},
      unemployment: {},
      custom: {},
      coverLetters: {},
      coverLetterTemplates: {},
    };
  }

  /**
   * Load jobAppData from localStorage
   * @returns {Object} Loaded data or default structure
   */
  loadJobAppData() {
    try {
      const savedData = localStorage.getItem(this.storageKey);
      if (savedData) {
        const parsedData = JSON.parse(savedData);
        this.data = { ...this.getDefaultDataStructure(), ...parsedData };
        return this.data;
      }
    } catch (error) {
      console.error('Error loading jobAppData from localStorage:', error);
    }
    return this.data;
  }

  /**
   * Save jobAppData to localStorage
   */
  saveJobAppData() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.data));
    } catch (error) {
      console.error('Error saving jobAppData to localStorage:', error);
    }
  }

  /**
   * Get all profiles with active flag
   * @returns {Object} Profiles object
   */
  getProfiles() {
    return this.data.profiles || {};
  }

  /**
   * Set profiles data
   * @param {Object} profiles - Profiles data
   */
  setProfiles(profiles) {
    this.data.profiles = profiles;
    this.saveJobAppData();
  }

  /**
   * Get active profile name
   * @returns {string|null} Active profile name or null
   */
  getActiveProfile() {
    const profiles = this.getProfiles();
    for (const [profileName, profile] of Object.entries(profiles)) {
      if (profile.active) {
        return profileName;
      }
    }
    return null;
  }

  /**
   * Set active profile
   * @param {string} profileName - Name of profile to set as active
   */
  setActiveProfile(profileName) {
    const profiles = this.getProfiles();

    // Clear all active flags
    Object.values(profiles).forEach((profile) => {
      profile.active = false;
    });

    // Set the specified profile as active
    if (profiles[profileName]) {
      profiles[profileName].active = true;
      this.setProfiles(profiles);
    }
  }

  /**
   * Get government data
   * @returns {Object} Government data
   */
  getGovernmentData() {
    return this.data.government || {};
  }

  /**
   * Set government data
   * @param {Object} governmentData - Government data
   */
  setGovernmentData(governmentData) {
    // Only log if there is an actual error
    try {
      this.data.government = governmentData;
      this.saveJobAppData();
    } catch (error) {
      console.error('Error in setGovernmentData:', error);
    }
  }

  /**
   * Get unemployment data
   * @returns {Object} Unemployment data
   */
  getUnemploymentData() {
    return this.data.unemployment || {};
  }

  /**
   * Set unemployment data
   * @param {Object} unemploymentData - Unemployment data
   */
  setUnemploymentData(unemploymentData) {
    // Only log if there is an actual error
    try {
      this.data.unemployment = unemploymentData;
      this.saveJobAppData();
    } catch (error) {
      console.error('Error in setUnemploymentData:', error);
    }
  }

  /**
   * Get custom fields data
   * @returns {Object} Custom fields data
   */
  getCustomFields() {
    return this.data.custom || {};
  }

  /**
   * Set custom fields data
   * @param {Object} customFieldsData - Custom fields data
   */
  setCustomFields(customFieldsData) {
    this.data.custom = customFieldsData;
    this.saveJobAppData();
  }

  /**
   * Get cover letters data
   * @returns {Object} Cover letters data
   */
  getCoverLetters() {
    return this.data.coverLetters || {};
  }

  /**
   * Set cover letters data
   * @param {Object} coverLettersData - Cover letters data
   */
  setCoverLetters(coverLettersData) {
    this.data.coverLetters = coverLettersData;
    this.saveJobAppData();
  }

  /**
   * Get cover letter templates data
   * @returns {Object} Cover letter templates data
   */
  getCoverLetterTemplates() {
    return this.data.coverLetterTemplates || {};
  }

  /**
   * Set cover letter templates data
   * @param {Object} coverLetterTemplatesData - Cover letter templates data
   */
  setCoverLetterTemplates(coverLetterTemplatesData) {
    this.data.coverLetterTemplates = coverLetterTemplatesData;
    this.saveJobAppData();
  }

  /**
   * Get entire jobAppData structure
   * @returns {Object} Complete jobAppData
   */
  getAllData() {
    return { ...this.data };
  }

  /**
   * Set entire jobAppData structure
   * @param {Object} data - Complete jobAppData structure
   */
  setAllData(data) {
    this.data = { ...this.getDefaultDataStructure(), ...data };
    this.saveJobAppData();
  }

  /**
   * Check if jobAppData exists in localStorage
   * @returns {boolean} True if jobAppData exists
   */
  hasJobAppData() {
    return localStorage.getItem(this.storageKey) !== null;
  }

  /**
   * Clear all jobAppData
   */
  clearJobAppData() {
    this.data = this.getDefaultDataStructure();
    localStorage.removeItem(this.storageKey);
  }

  /**
   * Get storage key name
   * @returns {string} Storage key name
   */
  getStorageKey() {
    return this.storageKey;
  }
}
