// Government questions section handler

import type { GovernmentData } from '@app-types/data';
import { GOVERNMENT_FIELD_CATEGORIES, GOVERNMENT_FIELD_IDS } from '../utils/constants.js';

// Export the types for use in other files
export interface GovernmentCategoryData {
  [fieldId: string]: string;
}

export interface GovernmentDataByCategory {
  [category: string]: GovernmentCategoryData;
}

export interface ValidationResult {
  isValid: boolean;
  missingFields: string[];
  categoryValidation: {
    [category: string]: {
      isValid: boolean;
      missingFields: string[];
    };
  };
}

export interface ExportSummary {
  totalFields: number;
  categories: number;
  completedFields: number;
  categoryBreakdown: {
    [category: string]: {
      total: number;
      completed: number;
      percentage: number;
    };
  };
}

/**
 * GovernmentQuestionsManager - Handles all government compliance questions functionality
 * Provides organized data collection, validation, and field management for government job applications
 */
export class GovernmentQuestionsManager {
  private data: GovernmentDataByCategory;
  private categories: Record<string, readonly string[]>;
  private allFieldIds: readonly string[];

  constructor() {
    this.data = {};
    this.categories = GOVERNMENT_FIELD_CATEGORIES;
    this.allFieldIds = GOVERNMENT_FIELD_IDS;
  }

  /**
   * Collect all government compliance data from form fields
   * @returns Collected government data organized by category
   */
  collectData(): GovernmentDataByCategory {
    try {
      const collectedData: GovernmentDataByCategory = {};

      // Collect data for each category
      Object.entries(this.categories).forEach(([category, fieldIds]) => {
        if (fieldIds && Array.isArray(fieldIds)) {
          collectedData[category] = {};
          fieldIds.forEach((fieldId) => {
            const element = document.getElementById(fieldId) as
              | HTMLInputElement
              | HTMLSelectElement
              | null;
            if (element) {
              if (!collectedData[category]) {
                collectedData[category] = {};
              }
              collectedData[category][fieldId] = element.value || '';
            }
          });
        }
      });

      this.data = collectedData;
      return collectedData;
    } catch (error) {
      console.error('Failed to collect government data:', error);
      throw new Error(
        `Government data collection failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  /**
   * Populate government fields with data
   * @param data - Government data to populate
   */
  populateFields(data: Partial<GovernmentData> = {}): void {
    try {
      if (!data) return;

      // Populate all fields from the flat data structure
      this.allFieldIds.forEach((fieldId) => {
        const element = document.getElementById(fieldId) as
          | HTMLInputElement
          | HTMLSelectElement
          | null;
        const dataObj = data as Record<string, string>;
        if (element && dataObj[fieldId] !== undefined) {
          element.value = dataObj[fieldId] || '';
        }
      });
    } catch (error) {
      console.error('Failed to populate government fields:', error);
      throw new Error(
        `Field population failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  /**
   * Clear all government fields
   */
  clearFields(): void {
    try {
      this.allFieldIds.forEach((fieldId) => {
        const element = document.getElementById(fieldId) as
          | HTMLInputElement
          | HTMLSelectElement
          | null;
        if (element) {
          element.value = '';
        }
      });
    } catch (error) {
      console.error('Failed to clear government fields:', error);
      throw new Error(
        `Field clearing failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  /**
   * Get government data by category
   * @param category - Category name (e.g., 'ELIGIBILITY', 'SECURITY')
   * @returns Data for the specified category
   */
  getDataByCategory(category: string): GovernmentCategoryData {
    try {
      if (!this.categories[category]) {
        return {};
      }

      const categoryData: GovernmentCategoryData = {};
      this.categories[category].forEach((fieldId) => {
        const element = document.getElementById(fieldId) as
          | HTMLInputElement
          | HTMLSelectElement
          | null;
        if (element) {
          categoryData[fieldId] = element.value || '';
        }
      });

      return categoryData;
    } catch (error) {
      console.error('Failed to get data by category:', error);
      return {};
    }
  }

  /**
   * Validate government data completeness
   * @returns Validation results with missing required fields
   */
  validateData(): ValidationResult {
    try {
      const validation: ValidationResult = {
        isValid: true,
        missingFields: [],
        categoryValidation: {},
      };

      // Define required fields by category
      const requiredFields: Record<string, string[]> = {
        ELIGIBILITY: ['usCitizen', 'workAuthorized'],
        SECURITY: ['felonyConviction'],
        EDUCATION: ['highestEducation', 'englishProficiency'],
      };

      Object.entries(requiredFields).forEach(([category, requiredFieldIds]) => {
        const categoryValidation = {
          isValid: true,
          missingFields: [] as string[],
        };

        requiredFieldIds.forEach((fieldId) => {
          const element = document.getElementById(fieldId) as
            | HTMLInputElement
            | HTMLSelectElement
            | null;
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
    } catch (error) {
      console.error('Failed to validate government data:', error);
      return {
        isValid: false,
        missingFields: [],
        categoryValidation: {},
      };
    }
  }

  /**
   * Get a summary of government data for export
   * @returns Summary of government data
   */
  getExportSummary(): ExportSummary {
    try {
      const summary: ExportSummary = {
        totalFields: this.allFieldIds.length,
        categories: Object.keys(this.categories).length,
        completedFields: 0,
        categoryBreakdown: {},
      };

      Object.entries(this.categories).forEach(([category, fieldIds]) => {
        let completedInCategory = 0;
        fieldIds.forEach((fieldId) => {
          const element = document.getElementById(fieldId) as
            | HTMLInputElement
            | HTMLSelectElement
            | null;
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
    } catch (error) {
      console.error('Failed to get export summary:', error);
      return {
        totalFields: 0,
        categories: 0,
        completedFields: 0,
        categoryBreakdown: {},
      };
    }
  }

  /**
   * Check if a specific field has a value
   * @param fieldId - Field ID to check
   * @returns True if field has a value
   */
  hasFieldValue(fieldId: string): boolean {
    try {
      const element = document.getElementById(fieldId) as
        | HTMLInputElement
        | HTMLSelectElement
        | null;
      return element !== null && element.value !== null && element.value.trim() !== '';
    } catch (error) {
      console.error('Failed to check field value:', error);
      return false;
    }
  }

  /**
   * Get field value safely
   * @param fieldId - Field ID to get value from
   * @returns Field value or empty string
   */
  getFieldValue(fieldId: string): string {
    try {
      const element = document.getElementById(fieldId) as
        | HTMLInputElement
        | HTMLSelectElement
        | null;
      return element ? element.value || '' : '';
    } catch (error) {
      console.error('Failed to get field value:', error);
      return '';
    }
  }

  /**
   * Set field value safely
   * @param fieldId - Field ID to set value for
   * @param value - Value to set
   */
  setFieldValue(fieldId: string, value: string): void {
    try {
      const element = document.getElementById(fieldId) as
        | HTMLInputElement
        | HTMLSelectElement
        | null;
      if (element) {
        element.value = value || '';
      }
    } catch (error) {
      console.error('Failed to set field value:', error);
    }
  }

  /**
   * Get all field IDs for a specific category
   * @param category - Category name
   * @returns Array of field IDs for the category
   */
  getFieldIdsForCategory(category: string): readonly string[] {
    return this.categories[category] || [];
  }

  /**
   * Get all categories
   * @returns Array of category names
   */
  getCategories(): string[] {
    return Object.keys(this.categories);
  }

  /**
   * Check if any government data has been entered
   * @returns True if any data exists
   */
  hasData(): boolean {
    try {
      return this.allFieldIds.some((fieldId) => this.hasFieldValue(fieldId));
    } catch (error) {
      console.error('Failed to check if data exists:', error);
      return false;
    }
  }

  /**
   * Get all government data
   * @returns All collected government data
   */
  getAllData(): GovernmentDataByCategory {
    return this.data;
  }

  /**
   * Merge data from another source
   * @param sourceData - Data to merge
   */
  mergeData(sourceData: Partial<GovernmentData>): void {
    try {
      if (!sourceData) return;

      // Merge the data
      Object.entries(sourceData).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          (this.data as Record<string, any>)[key] = value;
        }
      });
    } catch (error) {
      console.error('Failed to merge government data:', error);
    }
  }

  /**
   * Reset all government data
   */
  reset(): void {
    try {
      this.data = {};
      this.clearFields();
    } catch (error) {
      console.error('Failed to reset government data:', error);
    }
  }

  /**
   * Export government data
   * @returns Government data for export
   */
  exportData(): GovernmentData {
    try {
      const exportData: GovernmentData = {};

      // Convert the category-based data to flat structure
      Object.entries(this.data).forEach(([category, categoryData]) => {
        Object.entries(categoryData).forEach(([fieldId, value]) => {
          if (value && value.trim() !== '') {
            (exportData as Record<string, string>)[fieldId] = value;
          }
        });
      });

      return exportData;
    } catch (error) {
      console.error('Failed to export government data:', error);
      return {};
    }
  }
}
