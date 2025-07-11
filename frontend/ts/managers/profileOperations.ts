// Profile operations for the app

import { autoCleanAllSkills } from '../sections/skills.js';
import { showToast } from '../utils/ui.js';

export class ProfileOperations {
  private app: Record<string, unknown>;

  constructor(app: Record<string, unknown>) {
    this.app = app;
  }

  createProfileFromCurrentData(profileName: string): void {
    try {
      const currentData = (this.app as any).data;
      if (!currentData) {
        showToast('No current data to create profile from', 'error');
        return;
      }

      // Create profile using the profile manager
      (this.app as any).managers?.profile?.createProfile(
        profileName,
        currentData.personal || {},
        currentData.experience || [],
        currentData.education || [],
        currentData.skills || {},
        currentData.professionalSummary || '',
      );

      showToast(`Profile "${profileName}" created successfully!`, 'success');
    } catch (error) {
      console.error('Error creating profile from current data:', error);
      showToast('Failed to create profile', 'error');
    }
  }

  duplicateCurrentProfile(newName: string): void {
    try {
      const currentProfile = (this.app as any).currentProfile;
      if (!currentProfile) {
        showToast('No current profile to duplicate', 'error');
        return;
      }

      // Duplicate profile using the profile manager
      (this.app as any).managers?.profile?.duplicateProfile(newName);

      showToast(`Profile duplicated as "${newName}" successfully!`, 'success');
    } catch (error) {
      console.error('Error duplicating profile:', error);
      showToast('Failed to duplicate profile', 'error');
    }
  }

  deleteProfile(): void {
    if (!(this.app as any).currentProfile) {
      alert('Please select a profile to delete');
      return;
    }
    const confirmDelete = confirm(
      `Are you sure you want to delete the profile "${(this.app as any).currentProfile}"? This action cannot be undone.`,
    );
    if (!confirmDelete) return;

    try {
      (this.app as any).managers.profile.deleteProfile();
    } catch (e) {
      alert((e as Error).message);
      return;
    }
    if (
      (this.app as any).currentProfile &&
      (this.app as any).profiles[(this.app as any).currentProfile]
    ) {
      (this.app as any).loadProfileData();
      (this.app as any).updateAllSections();
    } else {
      (this.app as any).clearAllFormFields();
    }
    showToast('Profile deleted successfully!', 'success');
  }

  switchProfile(profileName: string): void {
    if (!profileName || !(this.app as any).profiles[profileName]) return;

    if ((this.app as any).currentProfile) {
      (this.app as any).managers.dataCollection.collectData();
      (this.app as any).saveProfileData();
    }
    try {
      (this.app as any).managers.profile.switchProfile(profileName);
    } catch (e) {
      alert((e as Error).message);
      return;
    }

    // Load the new profile data
    (this.app as any).loadProfileData();

    // Update all UI sections comprehensively
    (this.app as any).updateAllSections();

    // Auto-clean skills data to ensure proper formatting
    setTimeout(() => {
      autoCleanAllSkills(this.app as any);
    }, 100);
  }
}
