/**
 * MigrationManager - Handles migration from old storage format to new jobAppData format
 * Migrates data on first load while keeping original data intact
 */

import { showToast } from '../utils/ui.js';

export class MigrationManager {
  constructor(unifiedStorageManager) {
    this.unifiedStorage = unifiedStorageManager;
    this.oldStorageKeys = [
      'jobAutoFillerProfiles',
      'jobAutoFillerCustomFields',
      'jobAutoFillerData',
      'jobAutoFillerCurrentProfile',
      'jobAutoFillerCoverLetters',
      'jobAutoFillerCoverLetterTemplates',
    ];
  }

  /**
   * Detect if old storage format exists
   * @returns {boolean} True if old storage keys exist
   */
  detectOldStorageFormat() {
    return this.oldStorageKeys.some((key) => localStorage.getItem(key) !== null);
  }

  /**
   * Check if migration has already been performed
   * @returns {boolean} True if jobAppData exists
   */
  hasMigrated() {
    return this.unifiedStorage.hasJobAppData();
  }

  /**
   * Perform migration from old format to new format
   * @returns {boolean} True if migration was successful
   */
  migrateFromOldFormat() {
    try {
      console.log('Starting migration from old storage format...');

      // Load current jobAppData (might be empty)
      const currentData = this.unifiedStorage.getAllData();

      // Migrate profiles
      const profiles = this.migrateProfiles();

      // Migrate government and unemployment data
      const { government, unemployment } = this.migrateGovernmentAndUnemployment();

      // Migrate custom fields
      const custom = this.migrateCustomFields();

      // Migrate cover letters
      const coverLetters = this.migrateCoverLetters();

      // Migrate cover letter templates
      const coverLetterTemplates = this.migrateCoverLetterTemplates();

      // Combine all migrated data
      const migratedData = {
        ...currentData,
        profiles,
        government,
        unemployment,
        custom,
        coverLetters,
        coverLetterTemplates,
      };

      // Save migrated data
      this.unifiedStorage.setAllData(migratedData);

      console.log('Migration completed successfully');
      return true;
    } catch (error) {
      console.error('Migration failed:', error);
      this.handleMigrationFailure(error);
      return false;
    }
  }

  /**
   * Migrate profiles data
   * @returns {Object} Migrated profiles with active flags
   */
  migrateProfiles() {
    const oldProfiles = localStorage.getItem('jobAutoFillerProfiles');
    const oldCurrentProfile = localStorage.getItem('jobAutoFillerCurrentProfile');

    if (!oldProfiles) return {};

    try {
      const profiles = JSON.parse(oldProfiles);
      const migratedProfiles = {};

      // Convert profiles to new format with active flag
      Object.entries(profiles).forEach(([profileName, profile]) => {
        migratedProfiles[profileName] = {
          ...profile,
          active: profileName === oldCurrentProfile,
        };
      });

      return migratedProfiles;
    } catch (error) {
      console.error('Error migrating profiles:', error);
      return {};
    }
  }

  /**
   * Migrate government and unemployment data from old jobAutoFillerData
   * @returns {Object} Object with government and unemployment data
   */
  migrateGovernmentAndUnemployment() {
    const oldData = localStorage.getItem('jobAutoFillerData');

    if (!oldData) return { government: {}, unemployment: {} };

    try {
      const data = JSON.parse(oldData);

      // Extract government and unemployment data
      const government = data.government || {};
      const unemployment = data.unemployment || {};

      return { government, unemployment };
    } catch (error) {
      console.error('Error migrating government/unemployment data:', error);
      return { government: {}, unemployment: {} };
    }
  }

  /**
   * Migrate custom fields data
   * @returns {Object} Migrated custom fields
   */
  migrateCustomFields() {
    const oldCustomFields = localStorage.getItem('jobAutoFillerCustomFields');

    if (!oldCustomFields) return {};

    try {
      return JSON.parse(oldCustomFields);
    } catch (error) {
      console.error('Error migrating custom fields:', error);
      return {};
    }
  }

  /**
   * Migrate cover letters data
   * @returns {Object} Migrated cover letters
   */
  migrateCoverLetters() {
    const oldCoverLetters = localStorage.getItem('jobAutoFillerCoverLetters');

    if (!oldCoverLetters) return {};

    try {
      return JSON.parse(oldCoverLetters);
    } catch (error) {
      console.error('Error migrating cover letters:', error);
      return {};
    }
  }

  /**
   * Migrate cover letter templates data
   * @returns {Object} Migrated cover letter templates
   */
  migrateCoverLetterTemplates() {
    const oldTemplates = localStorage.getItem('jobAutoFillerCoverLetterTemplates');

    if (!oldTemplates) return {};

    try {
      return JSON.parse(oldTemplates);
    } catch (error) {
      console.error('Error migrating cover letter templates:', error);
      return {};
    }
  }

  /**
   * Validate migration was successful
   * @returns {Object} Validation results
   */
  validateMigration() {
    const validation = {
      isValid: true,
      errors: [],
      migratedData: {},
    };

    try {
      const migratedData = this.unifiedStorage.getAllData();

      // Check if all expected sections exist
      const expectedSections = [
        'profiles',
        'government',
        'unemployment',
        'custom',
        'coverLetters',
        'coverLetterTemplates',
      ];

      expectedSections.forEach((section) => {
        if (!migratedData[section]) {
          validation.errors.push(`Missing section: ${section}`);
          validation.isValid = false;
        }
      });

      // Check if at least one profile has active flag set
      const profiles = migratedData.profiles || {};
      const hasActiveProfile = Object.values(profiles).some((profile) => profile.active);

      if (Object.keys(profiles).length > 0 && !hasActiveProfile) {
        validation.errors.push('No active profile found');
        validation.isValid = false;
      }

      validation.migratedData = migratedData;
    } catch (error) {
      validation.errors.push(`Validation error: ${error.message}`);
      validation.isValid = false;
    }

    return validation;
  }

  /**
   * Show migration notification to user
   * @param {boolean} success - Whether migration was successful
   * @param {string} message - Additional message
   */
  showMigrationNotification(success, message = '') {
    if (success) {
      showToast('Data migration completed successfully!', 'success');
    } else {
      showToast(`Migration failed: ${message}`, 'error');
    }
  }

  /**
   * Handle migration failure
   * @param {Error} error - Migration error
   */
  handleMigrationFailure(error) {
    console.error('Migration failed:', error);
    this.showMigrationNotification(false, error.message);
  }

  /**
   * Perform complete migration process
   * @returns {boolean} True if migration was successful
   */
  performMigration() {
    // Check if migration is needed
    if (!this.detectOldStorageFormat()) {
      console.log('No old storage format detected, skipping migration');
      return true;
    }

    // Check if already migrated
    if (this.hasMigrated()) {
      console.log('Migration already performed, skipping');
      return true;
    }

    // Perform migration
    const migrationSuccess = this.migrateFromOldFormat();

    if (migrationSuccess) {
      // Validate migration
      const validation = this.validateMigration();

      if (validation.isValid) {
        this.showMigrationNotification(true);
        console.log('Migration validated successfully');
        return true;
      } else {
        console.error('Migration validation failed:', validation.errors);
        this.showMigrationNotification(false, 'Validation failed');
        return false;
      }
    } else {
      return false;
    }
  }

  /**
   * Get list of old storage keys
   * @returns {Array} Array of old storage key names
   */
  getOldStorageKeys() {
    return [...this.oldStorageKeys];
  }

  /**
   * Check if specific old storage key exists
   * @param {string} key - Storage key to check
   * @returns {boolean} True if key exists and has data
   */
  hasOldStorageKey(key) {
    const data = localStorage.getItem(key);
    return data !== null && data !== 'null' && data !== '';
  }
}
