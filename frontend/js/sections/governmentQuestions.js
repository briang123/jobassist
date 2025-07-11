import { GOVERNMENT_FIELD_CATEGORIES, GOVERNMENT_FIELD_IDS } from '../utils/constants.js';

/**
 * GovernmentQuestionsManager - Handles all government compliance questions functionality
 * Provides organized data collection, validation, and field management for government job applications
 */
export class GovernmentQuestionsManager {
  constructor() {
    this.data = {};
    this.categories = GOVERNMENT_FIELD_CATEGORIES;
    this.allFieldIds = GOVERNMENT_FIELD_IDS;
  }

  /**
   * Collect all government compliance data from form fields
   * @returns {Object} Collected government data organized by category
   */
  collectData() {
    const collectedData = {};

    // Collect data for each category
    Object.entries(this.categories).forEach(([category, fieldIds]) => {
      collectedData[category] = {};
      fieldIds.forEach((fieldId) => {
        const element = document.getElementById(fieldId);
        if (element) {
          collectedData[category][fieldId] = element.value || '';
        }
      });
    });

    this.data = collectedData;
    return collectedData;
  }

  /**
   * Populate government fields with data
   * @param {Object} data - Government data to populate (can be flat or nested by category)
   */
  populateFields(data = {}) {
    console.log('GovernmentQuestionsManager.populateFields called with data:', data);
    if (!data) {
      console.log('No data provided to populateFields');
      return;
    }

    // Handle both flat and nested data structures
    let flatData = {};

    // Check if data is nested by category (new format)
    if (Object.keys(data).some((key) => this.categories[key])) {
      console.log('Data is nested by category, flattening...');
      // Data is nested by category, flatten it
      Object.entries(data).forEach(([category, categoryData]) => {
        if (this.categories[category] && typeof categoryData === 'object') {
          Object.entries(categoryData).forEach(([fieldId, value]) => {
            flatData[fieldId] = value;
          });
        }
      });
    } else {
      console.log('Data is already flat (backward compatibility)');
      // Data is already flat (backward compatibility)
      flatData = data;
    }

    console.log('Flattened data:', flatData);

    // Populate all fields from the flat data structure
    this.allFieldIds.forEach((fieldId) => {
      const element = document.getElementById(fieldId);
      if (element && flatData[fieldId] !== undefined) {
        console.log(`Setting ${fieldId} to "${flatData[fieldId]}"`);
        element.value = flatData[fieldId] || '';
      } else if (element) {
        console.log(`Field ${fieldId} found but no data to set`);
      } else {
        console.log(`Field ${fieldId} not found in DOM`);
      }
    });
  }

  /**
   * Clear all government fields
   */
  clearFields() {
    this.allFieldIds.forEach((fieldId) => {
      const element = document.getElementById(fieldId);
      if (element) {
        element.value = '';
      }
    });
  }

  /**
   * Get government data by category
   * @param {string} category - Category name (e.g., 'ELIGIBILITY', 'SECURITY')
   * @returns {Object} Data for the specified category
   */
  getDataByCategory(category) {
    if (!this.categories[category]) {
      return {};
    }

    const categoryData = {};
    this.categories[category].forEach((fieldId) => {
      const element = document.getElementById(fieldId);
      if (element) {
        categoryData[fieldId] = element.value || '';
      }
    });

    return categoryData;
  }

  /**
   * Validate government data completeness
   * @returns {Object} Validation results with missing required fields
   */
  validateData() {
    const validation = {
      isValid: true,
      missingFields: [],
      categoryValidation: {},
    };

    // Define required fields by category
    const requiredFields = {
      ELIGIBILITY: ['usCitizen', 'workAuthorized'],
      SECURITY: ['felonyConviction'],
      EDUCATION: ['highestEducation', 'englishProficiency'],
    };

    Object.entries(requiredFields).forEach(([category, requiredFieldIds]) => {
      const categoryValidation = {
        isValid: true,
        missingFields: [],
      };

      requiredFieldIds.forEach((fieldId) => {
        const element = document.getElementById(fieldId);
        if (element && (!element.value || element.value.trim() === '')) {
          categoryValidation.isValid = false;
          categoryValidation.missingFields.push(fieldId);
          validation.missingFields.push(fieldId);
        }
      });

      validation.categoryValidation[category] = categoryValidation;
    });

    validation.isValid = validation.missingFields.length === 0;
    return validation;
  }

  /**
   * Get a summary of government data for export
   * @returns {Object} Summary of government data
   */
  getExportSummary() {
    const summary = {
      totalFields: this.allFieldIds.length,
      categories: Object.keys(this.categories).length,
      completedFields: 0,
      categoryBreakdown: {},
    };

    Object.entries(this.categories).forEach(([category, fieldIds]) => {
      let completedInCategory = 0;
      fieldIds.forEach((fieldId) => {
        const element = document.getElementById(fieldId);
        if (element && element.value && element.value.trim() !== '') {
          completedInCategory++;
          summary.completedFields++;
        }
      });

      summary.categoryBreakdown[category] = {
        total: fieldIds.length,
        completed: completedInCategory,
        percentage: Math.round((completedInCategory / fieldIds.length) * 100),
      };
    });

    return summary;
  }

  /**
   * Check if a specific field has a value
   * @param {string} fieldId - Field ID to check
   * @returns {boolean} True if field has a value
   */
  hasFieldValue(fieldId) {
    const element = document.getElementById(fieldId);
    return element && element.value && element.value.trim() !== '';
  }

  /**
   * Get field value safely
   * @param {string} fieldId - Field ID to get value from
   * @returns {string} Field value or empty string
   */
  getFieldValue(fieldId) {
    const element = document.getElementById(fieldId);
    return element ? element.value || '' : '';
  }

  /**
   * Set field value safely
   * @param {string} fieldId - Field ID to set value for
   * @param {string} value - Value to set
   */
  setFieldValue(fieldId, value) {
    const element = document.getElementById(fieldId);
    if (element) {
      element.value = value || '';
    }
  }

  /**
   * Get all field IDs for a specific category
   * @param {string} category - Category name
   * @returns {Array} Array of field IDs for the category
   */
  getFieldIdsForCategory(category) {
    return this.categories[category] || [];
  }

  /**
   * Get all categories
   * @returns {Array} Array of category names
   */
  getCategories() {
    return Object.keys(this.categories);
  }

  /**
   * Check if government data exists
   * @returns {boolean} True if any government field has data
   */
  hasData() {
    return this.allFieldIds.some((fieldId) => this.hasFieldValue(fieldId));
  }

  /**
   * Get all government data as a flat object (backward compatibility)
   * @returns {Object} All government data as key-value pairs
   */
  getAllData() {
    const flatData = {};
    this.allFieldIds.forEach((fieldId) => {
      flatData[fieldId] = this.getFieldValue(fieldId);
    });
    return flatData;
  }

  /**
   * Merge government data from another source
   * @param {Object} sourceData - Data to merge
   */
  mergeData(sourceData) {
    if (!sourceData) return;

    Object.entries(sourceData).forEach(([fieldId, value]) => {
      if (this.allFieldIds.includes(fieldId)) {
        this.setFieldValue(fieldId, value);
      }
    });
  }

  /**
   * Reset all government fields to default state
   */
  reset() {
    this.clearFields();
    this.data = {};
  }

  /**
   * Export government data in a structured format
   * @returns {Object} Structured government data
   */
  exportData() {
    const exportData = {
      categories: {},
      flat: this.getAllData(),
      summary: this.getExportSummary(),
      validation: this.validateData(),
      timestamp: new Date().toISOString(),
    };

    // Add category-specific data
    Object.entries(this.categories).forEach(([category, fieldIds]) => {
      exportData.categories[category] = {};
      fieldIds.forEach((fieldId) => {
        exportData.categories[category][fieldId] = this.getFieldValue(fieldId);
      });
    });

    return exportData;
  }
}
