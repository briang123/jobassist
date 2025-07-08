// Personal Information Management Module
import { PERSONAL_FIELD_IDS } from './constants.js';
import { getFieldValue, populateFieldsFromObject } from './utils.js';

/**
 * Personal Information Manager
 * Handles all personal information collection and field management
 */
export class PersonalInfoManager {
  constructor() {
    this.data = {};
  }

  /**
   * Collect personal information from form fields
   * @returns {Object} Personal data object
   */
  collectPersonalData() {
    const personalData = {};
    PERSONAL_FIELD_IDS.forEach((fieldId) => {
      personalData[fieldId] = getFieldValue(fieldId);
    });
    return personalData;
  }

  /**
   * Clear all personal information fields
   */
  clearPersonalFields() {
    PERSONAL_FIELD_IDS.forEach((fieldId) => {
      const element = document.getElementById(fieldId);
      if (element) {
        element.value = '';
      }
    });
  }

  /**
   * Populate personal information fields from data object
   * @param {Object} personalData - Personal data to populate
   */
  populatePersonalFields(personalData) {
    if (!personalData) return;
    // Clear fields first
    this.clearPersonalFields();
    // Populate with provided data
    populateFieldsFromObject(personalData);
  }
}

// Utility function to collect personal data from form
export function collectPersonalData() {
  const manager = new PersonalInfoManager();
  return manager.collectPersonalData();
}

// Utility function to populate personal fields
export function populatePersonalFields(personalData) {
  const manager = new PersonalInfoManager();
  manager.populatePersonalFields(personalData);
}
