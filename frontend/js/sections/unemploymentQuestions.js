import { UNEMPLOYMENT_FIELD_CATEGORIES, UNEMPLOYMENT_FIELD_IDS_FLAT } from '../utils/constants.js';

/**
 * UnemploymentQuestionsManager - Handles all unemployment benefits questions functionality
 * Provides organized data collection, validation, and field management for unemployment benefit claims
 */
export class UnemploymentQuestionsManager {
  constructor(unifiedStorageManager) {
    this.unifiedStorage = unifiedStorageManager;
    this.data = {};
    this.categories = UNEMPLOYMENT_FIELD_CATEGORIES;
    this.allFieldIds = UNEMPLOYMENT_FIELD_IDS_FLAT;
  }

  /**
   * Collect all unemployment benefits data from form fields
   * @returns {Object} Collected unemployment data organized by category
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
   * Populate unemployment fields with data
   * @param {Object} data - Unemployment data to populate
   */
  populateFields(data = {}) {
    if (!data) return;

    // Handle both flat and categorized data structures
    let flatData = {};

    // If data has categories, flatten it
    if (data.WORK_SEARCH || data.INCOME_REPORTING || data.STATUS_CHANGES) {
      Object.entries(this.categories).forEach(([category, fieldIds]) => {
        if (data[category]) {
          fieldIds.forEach((fieldId) => {
            if (data[category][fieldId] !== undefined) {
              flatData[fieldId] = data[category][fieldId];
            }
          });
        }
      });
    } else {
      // Data is already flat
      flatData = data;
    }

    // Also check for flat data that might be mixed in with categorized data
    this.allFieldIds.forEach((fieldId) => {
      if (data[fieldId] !== undefined) {
        flatData[fieldId] = data[fieldId];
      }
    });

    // Populate all fields from the flat data structure
    this.allFieldIds.forEach((fieldId) => {
      const element = document.getElementById(fieldId);
      if (element && flatData[fieldId] !== undefined) {
        element.value = flatData[fieldId] || '';
      }
    });
  }

  /**
   * Clear all unemployment fields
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
   * Get unemployment data by category
   * @param {string} category - Category name (e.g., 'WORK_SEARCH', 'INCOME_REPORTING')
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
   * Validate unemployment data completeness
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
      WORK_SEARCH: ['workSearchActivities', 'availableForWork'],
      INCOME_REPORTING: ['earnedIncome'],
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
   * Get a summary of unemployment data for export
   * @returns {Object} Summary of unemployment data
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
   * Check if unemployment data exists
   * @returns {boolean} True if any unemployment field has data
   */
  hasData() {
    return this.allFieldIds.some((fieldId) => this.hasFieldValue(fieldId));
  }

  /**
   * Get all unemployment data as a flat object (backward compatibility)
   * @returns {Object} All unemployment data as key-value pairs
   */
  getAllData() {
    const flatData = {};
    this.allFieldIds.forEach((fieldId) => {
      flatData[fieldId] = this.getFieldValue(fieldId);
    });
    return flatData;
  }

  /**
   * Merge unemployment data from another source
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
   * Reset all unemployment fields to default state
   */
  reset() {
    this.clearFields();
    this.data = {};
  }

  /**
   * Export unemployment data in a structured format
   * @returns {Object} Structured unemployment data for export
   */
  exportData() {
    return {
      categories: this.categories,
      data: this.collectData(),
      summary: this.getExportSummary(),
      validation: this.validateData(),
    };
  }

  /**
   * Save unemployment data to unified storage
   */
  saveToLocalStorage() {
    if (this.unifiedStorage) {
      this.unifiedStorage.setUnemploymentData(this.data);
    }
  }

  /**
   * Load unemployment data from unified storage and populate the UI fields.
   * This should be called on tab switch, page load, or any time the UI needs to reflect the latest data.
   * Unified storage is the single source of truth.
   */
  loadFromLocalStorage() {
    if (this.unifiedStorage) {
      this.data = this.unifiedStorage.getUnemploymentData();
      this.populateFields(this.data);
    }
  }
}
