// ProfileManager module for handling all profile management logic

import { getCurrentIsoTimestamp } from '../utils/utils.js';

export class ProfileManager {
  constructor(unifiedStorageManager) {
    this.unifiedStorage = unifiedStorageManager;
    this.profiles = {};
    this.currentProfile = null;
    this.loadFromLocalStorage();
  }

  // Helper method to deep copy skills data to ensure arrays are properly copied
  deepCopySkills(skills) {
    if (!skills) return {};

    // Handle new array format: [{category, skills}, ...]
    if (Array.isArray(skills)) {
      return skills.map((entry) => ({
        category: entry.category,
        skills: Array.isArray(entry.skills) ? [...entry.skills] : entry.skills,
      }));
    }

    // Handle legacy object format: {category: skills, ...}
    const copied = {};
    Object.keys(skills).forEach((key) => {
      const skillData = skills[key];
      if (Array.isArray(skillData)) {
        // Array of skills
        copied[key] = [...skillData];
      } else if (typeof skillData === 'string') {
        // String of skills
        copied[key] = skillData;
      } else if (skillData && typeof skillData === 'object' && skillData.skills !== undefined) {
        // Legacy structure with order - convert to simple structure
        copied[key] = Array.isArray(skillData.skills) ? [...skillData.skills] : skillData.skills;
      } else {
        // Fallback
        copied[key] = skillData;
      }
    });
    return copied;
  }

  createProfile(profileName, personalData, experience, education, skills, professionalSummary) {
    if (!profileName) throw new Error('Profile name is required');
    if (this.profiles[profileName]) throw new Error('Profile already exists');
    const personalForNewProfile = { ...personalData };
    delete personalForNewProfile.profileTitle;

    this.profiles[profileName] = {
      name: profileName,
      active: true, // Set as active when created
      personal: personalForNewProfile,
      experience: [...(experience || [])],
      education: [...(education || [])],
      skills: this.deepCopySkills(skills),
      professionalSummary: professionalSummary || '',
      createdAt: getCurrentIsoTimestamp(),
      lastModified: getCurrentIsoTimestamp(),
    };

    // Clear all other active flags
    Object.values(this.profiles).forEach((profile) => {
      profile.active = false;
    });

    // Set new profile as active
    this.profiles[profileName].active = true;
    this.currentProfile = profileName;
    this.saveToLocalStorage();
  }

  duplicateProfile(newName) {
    if (!this.currentProfile) throw new Error('No profile selected');
    if (!newName) throw new Error('New profile name required');
    if (this.profiles[newName]) throw new Error('Profile already exists');
    const currentProfileData = this.profiles[this.currentProfile];
    this.profiles[newName] = {
      ...currentProfileData,
      name: newName,
      active: true, // Set as active when duplicated
      createdAt: getCurrentIsoTimestamp(),
      lastModified: getCurrentIsoTimestamp(),
    };

    // Clear all other active flags
    Object.values(this.profiles).forEach((profile) => {
      profile.active = false;
    });

    // Set new profile as active
    this.profiles[newName].active = true;
    this.currentProfile = newName;
    this.saveToLocalStorage();
  }

  deleteProfile() {
    if (!this.currentProfile) throw new Error('No profile selected');
    delete this.profiles[this.currentProfile];
    this.currentProfile = null;
    const remainingProfiles = Object.keys(this.profiles);
    if (remainingProfiles.length > 0) {
      this.currentProfile = remainingProfiles[0];
      // Set first remaining profile as active
      this.profiles[this.currentProfile].active = true;
    }
    this.saveToLocalStorage();
  }

  switchProfile(profileName) {
    if (!profileName || !this.profiles[profileName]) throw new Error('Profile not found');

    // Clear all active flags
    Object.values(this.profiles).forEach((profile) => {
      profile.active = false;
    });

    // Set selected profile as active
    this.profiles[profileName].active = true;
    this.currentProfile = profileName;
    this.saveToLocalStorage();
  }

  saveProfileData(personal, experience, education, skills, professionalSummary) {
    if (!this.currentProfile) return;
    const personalCopy = { ...personal };
    delete personalCopy.profileTitle;

    this.profiles[this.currentProfile] = {
      ...this.profiles[this.currentProfile],
      // Do NOT overwrite name with the key; preserve the name property
      personal: personalCopy,
      professionalSummary: professionalSummary || '',
      experience: experience || [],
      education: education || [],
      skills: this.deepCopySkills(skills),
      lastModified: getCurrentIsoTimestamp(),
    };
    this.saveToLocalStorage();
  }

  loadProfileData() {
    if (!this.currentProfile || !this.profiles[this.currentProfile]) {
      return {
        personal: {},
        experience: [],
        education: [],
        skills: [],
        professionalSummary: '',
      };
    }
    const profileData = this.profiles[this.currentProfile];

    const result = {
      personal: profileData.personal ? { ...profileData.personal } : {},
      experience: profileData.experience ? [...profileData.experience] : [],
      education: profileData.education ? [...profileData.education] : [],
      skills: this.deepCopySkills(profileData.skills),
      professionalSummary: profileData.professionalSummary || '',
    };
    return result;
  }

  populateProfileSelector(selector) {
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

  updateProfileDisplay(profileNameElement, profileTitleElement, profileDescriptionElement) {
    if (this.currentProfile && this.profiles[this.currentProfile]) {
      const profile = this.profiles[this.currentProfile];
      if (profileNameElement)
        profileNameElement.textContent = profile.name || 'No profile selected';
      if (profileTitleElement) profileTitleElement.value = profile.name || '';
      if (profileDescriptionElement)
        profileDescriptionElement.value = profile.professionalSummary || '';
    } else {
      if (profileNameElement) profileNameElement.textContent = 'No profile selected';
    }
  }

  updateProfileStats(experienceCount, skillsCount, resumeCount, lastModified) {
    if (this.currentProfile && this.profiles[this.currentProfile]) {
      const profile = this.profiles[this.currentProfile];
      if (experienceCount) {
        experienceCount.textContent = (profile.experience || []).length;
      }
      if (skillsCount) {
        skillsCount.textContent = Array.isArray(profile.skills)
          ? profile.skills.length
          : Object.keys(profile.skills || {}).length;
      }
      if (resumeCount) {
        resumeCount.textContent = (profile.resumeFiles || []).length;
      }
      if (lastModified) {
        const date = new Date(profile.lastModified);
        lastModified.textContent = date.toLocaleDateString();
      }
    } else {
      if (experienceCount) experienceCount.textContent = '0';
      if (skillsCount) skillsCount.textContent = '0';
      if (resumeCount) resumeCount.textContent = '0';
      if (lastModified) lastModified.textContent = 'Never';
    }
  }

  cleanupDefaultProfile() {
    const keys = Object.keys(localStorage);
    keys.forEach((key) => {
      if (key.startsWith('jobAutoFiller') && key.includes('default')) {
        localStorage.removeItem(key);
      }
    });
  }

  saveToLocalStorage() {
    this.unifiedStorage.setProfiles(this.profiles);
  }

  loadFromLocalStorage() {
    try {
      this.profiles = this.unifiedStorage.getProfiles();
      this.currentProfile = this.unifiedStorage.getActiveProfile();
      // Migrate skills in all profiles to array format if needed
      let migrated = false;
      Object.values(this.profiles).forEach((profile) => {
        if (profile.skills && !Array.isArray(profile.skills)) {
          // If it's an object with numeric keys and values are {category, skills}, convert to array using those values
          const values = Object.values(profile.skills);
          if (
            values.length > 0 &&
            values.every((v) => v && typeof v === 'object' && v.category && v.skills)
          ) {
            profile.skills = values;
            migrated = true;
          } else {
            // Otherwise, treat as legacy object and convert
            const newSkills = [];
            Object.entries(profile.skills).forEach(([key, value]) => {
              let category = key;
              let skills = value;
              if (!isNaN(Number(key)) && value && typeof value === 'object' && value.category) {
                category = value.category;
                skills = value.skills;
              }
              newSkills.push({ category, skills });
            });
            profile.skills = newSkills;
            migrated = true;
          }
        }
      });
      if (migrated) {
        this.saveToLocalStorage();
        console.log(
          'Migrated legacy skills object to array format in profiles and saved to localStorage.',
        );
      }
    } catch (error) {
      console.error('Error loading profiles from localStorage:', error);
    }
  }

  /**
   * Rename a profile key and update the name property
   * @param {string} oldKey - The current key of the profile
   * @param {string} newKey - The new key/name for the profile
   */
  renameProfileKey(oldKey, newKey) {
    if (!oldKey || !newKey || !(oldKey in this.profiles)) return;
    if (oldKey === newKey) return;
    if (this.profiles[newKey]) return; // Prevent overwriting existing
    const profile = { ...this.profiles[oldKey], name: newKey };
    // Preserve active status
    const wasActive = !!profile.active;
    delete this.profiles[oldKey];
    this.profiles[newKey] = profile;
    // Set new profile as active if it was active
    Object.values(this.profiles).forEach((p) => {
      p.active = false;
    });
    if (wasActive) {
      this.profiles[newKey].active = true;
      this.currentProfile = newKey;
    }
    this.saveToLocalStorage();
  }
}
