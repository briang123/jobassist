// Profile manager for the app

import type { Education, Experience, PersonalInfo, ProfileData, SkillsData } from '@app-types/data';
import { getCurrentIsoTimestamp } from '../index';

interface Profile {
  name: string;
  personal: PersonalInfo;
  experience: Experience[];
  education: Education[];
  skills: SkillsData;
  professionalSummary: string;
  createdAt: string;
  lastModified: string;
  resumeFiles?: any[];
  description?: string;
  profileTitle?: string;
}

export class ProfileManager {
  private profiles: Record<string, Profile>;
  private currentProfile: string | null;

  constructor() {
    this.profiles = {};
    this.currentProfile = null;
    this.loadFromLocalStorage();
  }

  // Helper method to deep copy skills data to ensure arrays are properly copied
  private deepCopySkills(skills: SkillsData | null | undefined): SkillsData {
    if (!skills) return {};
    const copied: SkillsData = {};
    Object.keys(skills).forEach((key) => {
      if (skills[key] !== undefined) {
        copied[key] = skills[key]!;
      }
    });
    return copied;
  }

  createProfile(
    profileName: string,
    personalData: PersonalInfo,
    experience: Experience[],
    education: Education[],
    skills: SkillsData,
    professionalSummary: string,
  ): void {
    if (!profileName) throw new Error('Profile name is required');
    if (this.profiles[profileName]) throw new Error('Profile already exists');

    const personalForNewProfile: PersonalInfo = { ...personalData };
    delete (personalForNewProfile as any).profileTitle;

    this.profiles[profileName] = {
      name: profileName,
      personal: personalForNewProfile,
      experience: [...(experience || [])],
      education: [...(education || [])],
      skills: this.deepCopySkills(skills),
      professionalSummary: professionalSummary || '',
      createdAt: getCurrentIsoTimestamp(),
      lastModified: getCurrentIsoTimestamp(),
    };
    this.currentProfile = profileName;
    this.saveToLocalStorage();
  }

  duplicateProfile(newName: string): void {
    if (!this.currentProfile) throw new Error('No profile selected');
    if (!newName) throw new Error('New profile name required');
    if (this.profiles[newName]) throw new Error('Profile already exists');

    const currentProfileData = this.profiles[this.currentProfile];
    if (!currentProfileData) throw new Error('Current profile data not found');

    this.profiles[newName] = {
      ...currentProfileData,
      name: newName,
      personal: currentProfileData.personal || {},
      experience: currentProfileData.experience || [],
      education: currentProfileData.education || [],
      skills: currentProfileData.skills || {},
      professionalSummary: currentProfileData.professionalSummary || '',
      createdAt: getCurrentIsoTimestamp(),
      lastModified: getCurrentIsoTimestamp(),
      resumeFiles: currentProfileData.resumeFiles || [],
      description: currentProfileData.description || '',
    } as Profile;
    this.currentProfile = newName;
    this.saveToLocalStorage();
  }

  deleteProfile(): void {
    if (!this.currentProfile) throw new Error('No profile selected');
    delete this.profiles[this.currentProfile];
    this.currentProfile = null;
    const remainingProfiles = Object.keys(this.profiles);
    if (remainingProfiles.length > 0) {
      this.currentProfile = remainingProfiles[0] || null;
    }
    this.saveToLocalStorage();
  }

  switchProfile(profileName: string): void {
    if (!profileName || !this.profiles[profileName]) throw new Error('Profile not found');
    this.currentProfile = profileName;
    this.saveToLocalStorage();
  }

  saveProfileData(
    personal: PersonalInfo,
    experience: Experience[],
    education: Education[],
    skills: SkillsData,
    professionalSummary: string,
  ): void {
    if (!this.currentProfile) return;

    const personalCopy: PersonalInfo = { ...personal };
    delete (personalCopy as any).profileTitle;

    this.profiles[this.currentProfile] = {
      ...this.profiles[this.currentProfile],
      name: this.currentProfile,
      personal: personalCopy,
      professionalSummary: professionalSummary || '',
      experience: experience || [],
      education: education || [],
      skills: this.deepCopySkills(skills),
      createdAt: this.profiles[this.currentProfile]?.createdAt || getCurrentIsoTimestamp(),
      lastModified: getCurrentIsoTimestamp(),
    };
    this.saveToLocalStorage();
  }

  loadProfileData(): ProfileData {
    if (!this.currentProfile || !this.profiles[this.currentProfile]) {
      return {
        personal: {},
        experience: [],
        education: [],
        skills: {},
        professionalSummary: '',
      };
    }
    const profileData = this.profiles[this.currentProfile];
    if (!profileData) {
      return {
        personal: {},
        experience: [],
        education: [],
        skills: {},
        professionalSummary: '',
      };
    }

    const result: ProfileData = {
      personal: profileData.personal ? { ...profileData.personal } : {},
      experience: profileData.experience ? [...profileData.experience] : [],
      education: profileData.education ? [...profileData.education] : [],
      skills: this.deepCopySkills(profileData.skills),
      professionalSummary: profileData.professionalSummary || '',
    };
    return result;
  }

  populateProfileSelector(selector: HTMLSelectElement | null): void {
    if (!selector) return;
    selector.innerHTML = '';
    const profileNames = Object.keys(this.profiles);
    if (profileNames.length === 0) {
      selector.innerHTML = '<option value="" disabled selected>No profiles created yet</option>';
      return;
    }
    profileNames.forEach((name) => {
      const option = document.createElement('option');
      option.value = name;
      option.textContent = name;
      option.selected = name === this.currentProfile;
      selector.appendChild(option);
    });
    if (this.currentProfile && profileNames.includes(this.currentProfile)) {
      selector.value = this.currentProfile;
    }
  }

  updateProfileDisplay(
    profileNameElement: HTMLElement | null,
    profileTitleElement: HTMLInputElement | null,
    profileDescriptionElement: HTMLTextAreaElement | null,
  ): void {
    if (this.currentProfile && this.profiles[this.currentProfile]) {
      const profile = this.profiles[this.currentProfile];
      if (profile) {
        if (profileNameElement)
          profileNameElement.textContent = profile.name || 'No profile selected';
        if (profileTitleElement) profileTitleElement.value = profile.name || '';
        if (profileDescriptionElement)
          profileDescriptionElement.value = profile.professionalSummary || '';
      }
    } else {
      if (profileNameElement) profileNameElement.textContent = 'No profile selected';
    }
  }

  updateProfileStats(
    experienceCount: HTMLElement | null,
    skillsCount: HTMLElement | null,
    resumeCount: HTMLElement | null,
    lastModified: HTMLElement | null,
  ): void {
    if (this.currentProfile && this.profiles[this.currentProfile]) {
      const profile = this.profiles[this.currentProfile];
      if (profile) {
        if (experienceCount) {
          experienceCount.textContent = (profile.experience || []).length.toString();
        }
        if (skillsCount) {
          skillsCount.textContent = Object.keys(profile.skills || {}).length.toString();
        }
        if (resumeCount) {
          resumeCount.textContent = (profile.resumeFiles || []).length.toString();
        }
        if (lastModified) {
          const date = new Date(profile.lastModified);
          lastModified.textContent = date.toLocaleDateString();
        }
      }
    } else {
      if (experienceCount) experienceCount.textContent = '0';
      if (skillsCount) skillsCount.textContent = '0';
      if (resumeCount) resumeCount.textContent = '0';
      if (lastModified) lastModified.textContent = 'Never';
    }
  }

  cleanupDefaultProfile(): void {
    const keys = Object.keys(localStorage);
    keys.forEach((key) => {
      if (key.startsWith('jobAutoFiller') && key.includes('default')) {
        localStorage.removeItem(key);
      }
    });
  }

  private saveToLocalStorage(): void {
    localStorage.setItem('jobAutoFillerProfiles', JSON.stringify(this.profiles));
    localStorage.setItem('jobAutoFillerCurrentProfile', this.currentProfile || '');
  }

  private loadFromLocalStorage(): void {
    try {
      const savedProfiles = localStorage.getItem('jobAutoFillerProfiles');
      console.log('ProfileManager - savedProfiles from localStorage:', savedProfiles);

      if (savedProfiles) {
        this.profiles = JSON.parse(savedProfiles);
        console.log('ProfileManager - parsed profiles:', this.profiles);
      }

      const savedCurrentProfile = localStorage.getItem('jobAutoFillerCurrentProfile');
      console.log('ProfileManager - savedCurrentProfile from localStorage:', savedCurrentProfile);

      if (savedCurrentProfile) {
        this.currentProfile = savedCurrentProfile;
        console.log('ProfileManager - set currentProfile to:', this.currentProfile);
      }

      console.log('ProfileManager - final state:', {
        profiles: this.profiles,
        currentProfile: this.currentProfile,
        profileNames: Object.keys(this.profiles),
      });
    } catch (error) {
      console.error('Error loading profiles from localStorage:', error);
    }
  }

  // Getter methods for external access
  getCurrentProfile(): string | null {
    return this.currentProfile;
  }

  getProfiles(): Record<string, Profile> {
    return { ...this.profiles };
  }

  getProfileNames(): string[] {
    return Object.keys(this.profiles);
  }
}
