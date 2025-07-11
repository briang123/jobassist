// Unemployment questions section handler

import type { UnemploymentData } from '@app-types/data';
import { UNEMPLOYMENT_FIELD_CATEGORIES, UNEMPLOYMENT_FIELD_IDS_FLAT } from '../utils/constants.js';

// Export the types for use in other files
export interface UnemploymentCategoryData {
  [fieldId: string]: string;
}

export interface UnemploymentDataByCategory {
  [category: string]: UnemploymentCategoryData;
}

export interface UnemploymentValidationResult {
  isValid: boolean;
  missingFields: string[];
  categoryValidation: {
    [category: string]: {
      isValid: boolean;
      missingFields: string[];
    };
  };
}

export interface UnemploymentExportSummary {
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
 * UnemploymentQuestionsManager - Handles all unemployment benefits questions functionality
 * Provides organized data collection, validation, and field management for unemployment benefit claims
 */
export class UnemploymentQuestionsManager {
  private data: UnemploymentDataByCategory;
  private categories: Record<string, readonly string[]>;
  private allFieldIds: readonly string[];

  constructor() {
    this.data = {};
    this.categories = UNEMPLOYMENT_FIELD_CATEGORIES;
    this.allFieldIds = UNEMPLOYMENT_FIELD_IDS_FLAT;
  }

  /**
   * Collect all unemployment benefits data from form fields
   * @returns Collected unemployment data organized by category
   */
  collectData(): UnemploymentDataByCategory {
    try {
      const collectedData: UnemploymentDataByCategory = {};

      // Collect data for each category
      Object.entries(this.categories).forEach(([category, fieldIds]) => {
        if (fieldIds && Array.isArray(fieldIds) && fieldIds.length > 0) {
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
      console.error('Failed to collect unemployment data:', error);
      throw new Error(
        `Unemployment data collection failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  /**
   * Populate unemployment fields with data
   * @param data - Unemployment data to populate
   */
  populateFields(data: Partial<UnemploymentData> = {}): void {
    try {
      if (!data) return;

      // Handle both flat and categorized data structures
      let flatData: Record<string, string> = {};

      // If data has categories, flatten it
      const dataWithCategories = data as UnemploymentDataByCategory;
      if (
        dataWithCategories['WORK_SEARCH'] ||
        dataWithCategories['INCOME_REPORTING'] ||
        dataWithCategories['STATUS_CHANGES']
      ) {
        Object.entries(this.categories).forEach(([category, fieldIds]) => {
          const categoryData = dataWithCategories[category];
          if (categoryData) {
            fieldIds.forEach((fieldId) => {
              if (categoryData[fieldId] !== undefined) {
                flatData[fieldId] = categoryData[fieldId];
              }
            });
          }
        });
      } else {
        // Data is already flat
        flatData = data as Record<string, string>;
      }

      // Also check for flat data that might be mixed in with categorized data
      this.allFieldIds.forEach((fieldId) => {
        const flatDataObj = data as Record<string, string>;
        if (flatDataObj[fieldId] !== undefined) {
          flatData[fieldId] = flatDataObj[fieldId];
        }
      });

      // Populate all fields from the flat data structure
      this.allFieldIds.forEach((fieldId) => {
        const element = document.getElementById(fieldId) as
          | HTMLInputElement
          | HTMLSelectElement
          | null;
        if (element && flatData[fieldId] !== undefined) {
          element.value = flatData[fieldId] || '';
        }
      });
    } catch (error) {
      console.error('Failed to populate unemployment fields:', error);
      throw new Error(
        `Field population failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  /**
   * Clear all unemployment fields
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
      console.error('Failed to clear unemployment fields:', error);
      throw new Error(
        `Field clearing failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  /**
   * Get unemployment data by category
   * @param category - Category name (e.g., 'WORK_SEARCH', 'INCOME_REPORTING')
   * @returns Data for the specified category
   */
  getDataByCategory(category: string): UnemploymentCategoryData {
    try {
      if (!this.categories[category]) {
        return {};
      }

      const categoryData: UnemploymentCategoryData = {};
      const fieldIds = this.categories[category];
      if (fieldIds && Array.isArray(fieldIds)) {
        fieldIds.forEach((fieldId) => {
          const element = document.getElementById(fieldId) as
            | HTMLInputElement
            | HTMLSelectElement
            | null;
          if (element) {
            categoryData[fieldId] = element.value || '';
          }
        });
      }

      return categoryData;
    } catch (error) {
      console.error('Failed to get data by category:', error);
      return {};
    }
  }

  /**
   * Validate unemployment data completeness
   * @returns Validation results with missing required fields
   */
  validateData(): UnemploymentValidationResult {
    try {
      const validation: UnemploymentValidationResult = {
        isValid: true,
        missingFields: [],
        categoryValidation: {},
      };

      // Define required fields by category
      const requiredFields: Record<string, string[]> = {
        WORK_SEARCH: ['workSearchActivities', 'availableForWork'],
        INCOME_REPORTING: ['earnedIncome'],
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
      console.error('Failed to validate unemployment data:', error);
      return {
        isValid: false,
        missingFields: [],
        categoryValidation: {},
      };
    }
  }

  /**
   * Get a summary of unemployment data for export
   * @returns Summary of unemployment data
   */
  getExportSummary(): UnemploymentExportSummary {
    try {
      const summary: UnemploymentExportSummary = {
        totalFields: this.allFieldIds.length,
        categories: Object.keys(this.categories).length,
        completedFields: 0,
        categoryBreakdown: {},
      };

      Object.entries(this.categories).forEach(([category, fieldIds]) => {
        if (fieldIds && Array.isArray(fieldIds)) {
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
        }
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
   * Check if any unemployment data has been entered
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
   * Get all unemployment data
   * @returns All collected unemployment data
   */
  getAllData(): UnemploymentDataByCategory {
    return this.data;
  }

  /**
   * Merge data from another source
   * @param sourceData - Data to merge
   */
  mergeData(sourceData: Partial<UnemploymentData>): void {
    try {
      if (!sourceData) return;

      // Merge the data
      Object.entries(sourceData).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          (this.data as Record<string, any>)[key] = value;
        }
      });
    } catch (error) {
      console.error('Failed to merge unemployment data:', error);
    }
  }

  /**
   * Reset all unemployment data
   */
  reset(): void {
    try {
      this.data = {};
      this.clearFields();
    } catch (error) {
      console.error('Failed to reset unemployment data:', error);
    }
  }

  /**
   * Export unemployment data
   * @returns Unemployment data for export
   */
  exportData(): UnemploymentData {
    try {
      const exportData: UnemploymentData = {};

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
      console.error('Failed to export unemployment data:', error);
      return {};
    }
  }
}
