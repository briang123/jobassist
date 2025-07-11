// Personal information section handler

import type { PersonalInfo } from '@app-types/data';
import { PERSONAL_FIELD_IDS } from '../utils/constants.js';
import { getFieldValue, populateFieldsFromObject } from '../utils/utils.js';

/**
 * Personal Information Manager
 * Handles all personal information collection and field management
 */
export class PersonalInfoManager {
  private data: Partial<PersonalInfo>;

  constructor() {
    this.data = {};
  }

  /**
   * Collect personal information from form fields
   * @returns Personal data object
   */
  collectPersonalData(): PersonalInfo {
    try {
      const personalData: PersonalInfo = {} as PersonalInfo;

      PERSONAL_FIELD_IDS.forEach((fieldId: string) => {
        const value = getFieldValue(fieldId);
        if (value !== undefined && value !== null) {
          (personalData as Record<string, any>)[fieldId] = value;
        }
      });

      return personalData;
    } catch (error) {
      console.error('Failed to collect personal data:', error);
      throw new Error(
        `Personal data collection failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  /**
   * Clear all personal information fields
   */
  clearPersonalFields(): void {
    try {
      PERSONAL_FIELD_IDS.forEach((fieldId: string) => {
        const element = document.getElementById(fieldId) as
          | HTMLInputElement
          | HTMLTextAreaElement
          | null;
        if (element) {
          element.value = '';
        }
      });
    } catch (error) {
      console.error('Failed to clear personal fields:', error);
      throw new Error(
        `Field clearing failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  /**
   * Populate personal information fields from data object
   * @param personalData - Personal data to populate
   */
  populatePersonalFields(personalData: Partial<PersonalInfo> | null | undefined): void {
    try {
      if (!personalData) return;

      // Clear fields first
      this.clearPersonalFields();

      // Populate with provided data
      populateFieldsFromObject(personalData);
    } catch (error) {
      console.error('Failed to populate personal fields:', error);
      throw new Error(
        `Field population failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  /**
   * Merge personal data from multiple sources
   * @param existingData - Existing personal data
   * @param newData - New personal data to merge
   * @param additionalData - Additional data to merge (optional)
   * @returns Merged personal data
   */
  mergePersonalData(
    existingData: Partial<PersonalInfo> = {},
    newData: Partial<PersonalInfo> = {},
    additionalData: Partial<PersonalInfo> = {},
  ): PersonalInfo {
    try {
      const merged: PersonalInfo = { ...existingData } as PersonalInfo;

      // Merge new data
      if (newData && typeof newData === 'object') {
        Object.entries(newData).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== '') {
            (merged as Record<string, any>)[key] = value;
          }
        });
      }

      // Merge additional data
      if (additionalData && typeof additionalData === 'object') {
        Object.entries(additionalData).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== '') {
            (merged as Record<string, any>)[key] = value;
          }
        });
      }

      return merged;
    } catch (error) {
      console.error('Failed to merge personal data:', error);
      throw new Error(
        `Data merging failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }
}

// Utility function to collect personal data from form
export function collectPersonalData(): PersonalInfo {
  const manager = new PersonalInfoManager();
  return manager.collectPersonalData();
}

// Utility function to populate personal fields
export function populatePersonalFields(
  personalData: Partial<PersonalInfo> | null | undefined,
): void {
  const manager = new PersonalInfoManager();
  manager.populatePersonalFields(personalData);
}
