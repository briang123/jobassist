// ProfileOperations module for handling profile CRUD operations

import { autoCleanAllSkills } from '../sections/skills.js';
import { showToast } from '../utils/ui.js';

export class ProfileOperations {
  constructor(app) {
    this.app = app;
  }

  createProfile() {
    const profileName = document.getElementById('newProfileName').value.trim();
    if (!profileName) {
      alert('Please enter a profile name');
      return;
    }
    if (this.app.profiles[profileName]) {
      alert('A profile with this name already exists');
      return;
    }
    this.app.managers.dataCollection.collectData();
    try {
      this.app.managers.profile.createProfile(
        profileName,
        this.app.data.personal,
        this.app.data.experience,
        this.app.data.education,
        this.app.data.skills,
        this.app.data.professionalSummary || '',
      );
    } catch (e) {
      alert(e.message);
      return;
    }
    this.app.loadProfileData();
    this.app.updateAllSections();
    document.getElementById('newProfileName').value = '';
    showToast(`Profile "${profileName}" created successfully!`, 'success');
  }

  duplicateProfile() {
    if (!this.app.currentProfile) {
      alert('Please select a profile to duplicate');
      return;
    }
    // Generate a unique name with (2), (3), etc. if needed, always incrementing the highest N
    const baseName = this.app.currentProfile.replace(/ \(\d+\)$/, '');
    let maxSuffix = 1;
    Object.keys(this.app.profiles).forEach((name) => {
      const match = name.match(
        new RegExp(`^${baseName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?: \\((\\d+)\\))?$`),
      );
      if (match) {
        const num = match[1] ? parseInt(match[1], 10) : 1;
        if (num > maxSuffix) maxSuffix = num;
      }
    });
    const newName = `${baseName} (${maxSuffix + 1})`;
    try {
      this.app.managers.profile.duplicateProfile(newName);
    } catch (e) {
      alert(e.message);
      return;
    }
    this.app.loadProfileData();
    this.app.updateAllSections();
    showToast(`Profile duplicated as "${newName}"!`, 'success');
  }

  deleteProfile() {
    if (!this.app.currentProfile) {
      alert('Please select a profile to delete');
      return;
    }
    const confirmDelete = confirm(
      `Are you sure you want to delete the profile "${this.app.currentProfile}"? This action cannot be undone.`,
    );
    if (!confirmDelete) return;

    try {
      this.app.managers.profile.deleteProfile();
      this.app.managers.uiUpdate.populateProfileSelector();
    } catch (e) {
      alert(e.message);
      return;
    }
    if (this.app.currentProfile && this.app.profiles[this.app.currentProfile]) {
      this.app.loadProfileData();
      this.app.updateAllSections();
    } else {
      this.app.clearAllFormFields();
    }
    showToast('Profile deleted successfully!', 'success');
  }

  switchProfile(profileName) {
    if (!profileName || !this.app.profiles[profileName]) return;

    if (this.app.currentProfile) {
      this.app.managers.dataCollection.collectData();
      this.app.saveProfileData();
    }
    try {
      this.app.managers.profile.switchProfile(profileName);
    } catch (e) {
      alert(e.message);
      return;
    }

    // Load the new profile data
    this.app.loadProfileData();

    // Update all UI sections comprehensively
    this.app.updateAllSections();

    // Auto-clean skills data to ensure proper formatting
    setTimeout(() => {
      autoCleanAllSkills(this.app);
    }, 100);
  }
}
