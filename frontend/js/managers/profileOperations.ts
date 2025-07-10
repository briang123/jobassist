// ProfileOperations module for handling profile CRUD operations

import { showToast } from '../utils/ui.js';
import { autoCleanAllSkills } from '../sections/skills.js';

export class ProfileOperations {
  private app: any;

  constructor(app: any) {
    this.app = app;
  }

  createProfile(): void {
    const profileNameInput = document.getElementById('newProfileName') as HTMLInputElement;
    if (!profileNameInput) {
      showToast('Profile name input not found', 'error');
      return;
    }

    const profileName = profileNameInput.value.trim();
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
      alert((e as Error).message);
      return;
    }
    this.app.loadProfileData();
    this.app.updateAllSections();
    profileNameInput.value = '';
    showToast(`Profile "${profileName}" created successfully!`, 'success');
  }

  duplicateProfile(): void {
    if (!this.app.currentProfile) {
      alert('Please select a profile to duplicate');
      return;
    }
    const newName = prompt(`Enter name for duplicate of "${this.app.currentProfile}":`);
    if (!newName || !newName.trim()) return;

    const trimmedName = newName.trim();
    if (this.app.profiles[trimmedName]) {
      alert('A profile with this name already exists');
      return;
    }
    try {
      this.app.managers.profile.duplicateProfile(trimmedName);
    } catch (e) {
      alert((e as Error).message);
      return;
    }
    this.app.loadProfileData();
    this.app.updateAllSections();
    showToast(`Profile duplicated as "${trimmedName}"!`, 'success');
  }

  deleteProfile(): void {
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
    } catch (e) {
      alert((e as Error).message);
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

  switchProfile(profileName: string): void {
    if (!profileName || !this.app.profiles[profileName]) return;

    if (this.app.currentProfile) {
      this.app.managers.dataCollection.collectData();
      this.app.saveProfileData();
    }
    try {
      this.app.managers.profile.switchProfile(profileName);
    } catch (e) {
      alert((e as Error).message);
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
