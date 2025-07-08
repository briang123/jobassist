// Job Application Auto-Filler JavaScript

class JobAutoFiller {
  constructor() {
    this.data = {
      personal: {},
      experience: [],
      education: [],
      skills: {},
      compliance: {},
      government: {},
      unemployment: {},
      custom: {},
    };
    this.profiles = {};
    this.currentProfile = null;
    this.customFields = {};
    this.coverLetters = {};
    this.coverLetterTemplates = {};
    this.lastJsonTree = null; // Store last rendered JSON tree
    // Make instance available globally for onclick handlers
    window.app = this;
    this.init();
  }

  init() {
    this.initializeResponsiveNavigation();
    this.initializeBackToTop();
    this.bindEvents();
    this.loadFromLocalStorage();
    this.cleanupDefaultProfile(); // Remove any leftover default profile data
    this.populateProfileSelector();
    this.populateExportProfileSelector();
    this.updateDataPreview();
    this.updateExportPreview();

    // Load current profile data if one is selected
    if (this.currentProfile && this.profiles[this.currentProfile]) {
      this.loadProfileData();
      this.populateFields();
      this.renderExperienceEntries();
      this.renderEducationEntries();
      this.renderSkillsEntries();
    }

    this.updateDataPreview();
    this.updateExportPreview();
    this.addInitialExperience();
    this.addInitialEducation();
    this.updateProfileStats();
    this.updateProfileDisplay();
    this.loadCustomFields();
    this.loadCoverLetters();
    this.loadCoverLetterTemplates();
    this.addCopyButtonsToTextareas();

    // Initialize export preview
    setTimeout(() => {
      this.updateExportPreview();
      this.setupCustomFieldButton();
    }, 200);

    // Load resume files for Chrome Extension
    setTimeout(() => {
      this.renderResumeFiles();
    }, 100);

    // Attach copy JSON data event
    const copyBtn = document.getElementById('copyJsonDataBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => this.copyCurrentProfileJson());
    }
    // Attach expand/collapse all events
    const expandBtn = document.getElementById('expandJsonBtn');
    if (expandBtn) {
      expandBtn.addEventListener('click', () => {
        if (this.lastJsonTree) jsonview.expand(this.lastJsonTree);
      });
    }
    const collapseBtn = document.getElementById('collapseJsonBtn');
    if (collapseBtn) {
      collapseBtn.addEventListener('click', () => {
        if (this.lastJsonTree) jsonview.collapse(this.lastJsonTree);
      });
    }
  }

  copyCurrentProfileJson() {
    if (this.currentProfile && this.profiles[this.currentProfile]) {
      const json = JSON.stringify(this.profiles[this.currentProfile], null, 2);
      navigator.clipboard.writeText(json).then(
        () => {
          this.showToast('Profile JSON copied to clipboard!', 'success');
        },
        () => {
          this.showToast('Failed to copy JSON.', 'error');
        },
      );
    } else {
      this.showToast('No profile selected to copy.', 'warning');
    }
  }

  // Initialize responsive navigation
  initializeResponsiveNavigation() {
    const navbarToggler = document.querySelector('.navbar-toggler');
    const mobileSidebar = document.getElementById('mobileSidebar');

    if (navbarToggler && mobileSidebar) {
      navbarToggler.addEventListener('click', () => {
        mobileSidebar.classList.toggle('show');
      });

      // Close mobile menu when clicking outside
      document.addEventListener('click', (e) => {
        if (!navbarToggler.contains(e.target) && !mobileSidebar.contains(e.target)) {
          mobileSidebar.classList.remove('show');
        }
      });

      // Close mobile menu when clicking on nav links
      const navLinks = mobileSidebar.querySelectorAll('.nav-link');
      navLinks.forEach((link) => {
        link.addEventListener('click', () => {
          mobileSidebar.classList.remove('show');
        });
      });
    }
  }

  // Initialize back to top button
  initializeBackToTop() {
    const backToTopBtn = document.getElementById('backToTopBtn');
    if (!backToTopBtn) return;

    // Show/hide button based on scroll position
    window.addEventListener('scroll', () => {
      if (window.pageYOffset > 300) {
        backToTopBtn.classList.remove('d-none');
      } else {
        backToTopBtn.classList.add('d-none');
      }
    });

    // Smooth scroll to top
    backToTopBtn.addEventListener('click', () => {
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });
  }

  bindEvents() {
    // Tab navigation
    document.querySelectorAll('[data-tab]').forEach((tab) => {
      tab.addEventListener('click', (e) => {
        e.preventDefault();
        this.switchTab(e.target.getAttribute('data-tab'));
      });
    });

    // Profile management
    const createProfileBtn = document.getElementById('createProfile');
    if (createProfileBtn) {
      createProfileBtn.addEventListener('click', () => this.createProfile());
    }

    const duplicateProfileBtn = document.getElementById('duplicateProfile');
    if (duplicateProfileBtn) {
      duplicateProfileBtn.addEventListener('click', () => this.duplicateProfile());
    }

    const deleteProfileBtn = document.getElementById('deleteProfile');
    if (deleteProfileBtn) {
      deleteProfileBtn.addEventListener('click', () => this.deleteProfile());
    }

    const profileSelector = document.getElementById('profileSelector');
    if (profileSelector) {
      profileSelector.addEventListener('change', (e) => this.switchProfile(e.target.value));
    }

    // Export functionality
    const exportDataBtn = document.getElementById('exportData');
    if (exportDataBtn) {
      exportDataBtn.addEventListener('click', () => this.exportData());
    }

    const exportChromeExtensionBtn = document.getElementById('exportChromeExtension');
    if (exportChromeExtensionBtn) {
      exportChromeExtensionBtn.addEventListener('click', () => this.exportChromeExtensionData());
    }

    // Add skills button
    const addSkillBtn = document.getElementById('addSkillCategory');
    if (addSkillBtn) {
      addSkillBtn.addEventListener('click', () => this.addSkillCategory());
    }

    // Add experience button
    const addExperienceBtn = document.getElementById('addExperience');
    if (addExperienceBtn) {
      addExperienceBtn.addEventListener('click', () => this.addExperienceEntry());
    }

    // Add education button
    const addEducationBtn = document.getElementById('addEducation');
    if (addEducationBtn) {
      addEducationBtn.addEventListener('click', () => this.addEducationEntry());
    }

    // File upload
    const fileInput = document.getElementById('fileInput');
    if (fileInput) {
      fileInput.addEventListener('change', (e) => this.uploadFile(e));
    }

    // Create cover letter button
    const createCoverLetterBtn = document.getElementById('createCoverLetter');
    if (createCoverLetterBtn) {
      createCoverLetterBtn.addEventListener('click', () => this.createCoverLetter());
    }

    // Add custom field button
    const addCustomFieldBtn = document.getElementById('addCustomField');
    if (addCustomFieldBtn) {
      addCustomFieldBtn.addEventListener('click', () => this.addCustomField());
    }

    // Resume export buttons
    const exportMarkdownBtn = document.getElementById('exportMarkdown');
    if (exportMarkdownBtn) {
      exportMarkdownBtn.addEventListener('click', (e) => this.exportResume('md', e));
    }

    const exportPDFBtn = document.getElementById('exportPDF');
    if (exportPDFBtn) {
      exportPDFBtn.addEventListener('click', (e) => this.exportResume('pdf', e));
    }

    const exportDOCXBtn = document.getElementById('exportDOCX');
    if (exportDOCXBtn) {
      exportDOCXBtn.addEventListener('click', (e) => this.exportResume('docx', e));
    }

    // Profile import file input
    const importProfileFile = document.getElementById('importProfileFile');
    if (importProfileFile) {
      importProfileFile.addEventListener('change', (e) => this.importProfileData(e));
    }

    // Import JSON complete backup file input
    const importJSONFile = document.getElementById('importJSON');
    if (importJSONFile) {
      importJSONFile.addEventListener('change', (e) => this.uploadData(e));
    }

    // Export JSON button
    const exportJSONBtn = document.getElementById('exportJSON');
    if (exportJSONBtn) {
      exportJSONBtn.addEventListener('click', () => this.exportData());
    }

    // Export checkboxes for preview updates
    const exportCheckboxes = document.querySelectorAll('#export-tab input[type="checkbox"]');
    exportCheckboxes.forEach((checkbox) => {
      checkbox.addEventListener('change', () => this.updateExportPreview());
    });

    // Auto-save on form changes
    this.setupAutoSave();

    // --- Add blur event listeners for profile title and description ---
    const profileTitleInput = document.getElementById('profileTitle');
    if (profileTitleInput) {
      profileTitleInput.addEventListener('blur', () => {
        if (this.currentProfile && this.profiles[this.currentProfile]) {
          const newTitle = profileTitleInput.value.trim();
          const oldKey = this.currentProfile;
          if (newTitle && newTitle !== oldKey) {
            // Rename the key in the profiles object
            this.profiles[newTitle] = {
              ...this.profiles[oldKey],
              name: newTitle,
            };
            delete this.profiles[oldKey];
            this.currentProfile = newTitle;
          } else {
            this.profiles[oldKey].name = newTitle;
          }
          this.saveProfileData();
          this.populateProfileSelector();
          this.updateProfileDisplay();
          this.updateDataPreview();
          this.populateExportProfileSelector();
        }
      });
    }
    const profileDescriptionInput = document.getElementById('profileDescription');
    if (profileDescriptionInput) {
      profileDescriptionInput.addEventListener('blur', () => {
        if (this.currentProfile && this.profiles[this.currentProfile]) {
          // Save the new description to the profile and update UI
          const newDesc = profileDescriptionInput.value.trim();
          this.profiles[this.currentProfile].professionalSummary = newDesc;
          this.saveProfileData();
          this.updateProfileDisplay();
        }
      });
    }

    // Export profile selector event
    const exportProfileSelector = document.getElementById('exportProfileSelector');
    if (exportProfileSelector) {
      exportProfileSelector.addEventListener('change', () => {
        this.updateExportPreview();
        this.updateDataPreview();
      });
    }
  }

  setupAutoSave() {
    // Auto-save on input changes
    document.addEventListener('input', (e) => {
      if (e.target.matches('input, textarea, select')) {
        this.collectData();
        this.saveToLocalStorage();
        this.updateDataPreview();
        this.updateExportPreview();
      }
    });
  }

  switchTab(tabName) {
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach((tab) => {
      tab.style.display = 'none';
    });

    // Remove active class from all nav links
    document.querySelectorAll('.nav-link').forEach((link) => {
      link.classList.remove('active');
    });

    // Show selected tab content
    const selectedTab = document.getElementById(`${tabName}-tab`);
    if (selectedTab) {
      selectedTab.style.display = 'block';
    }

    // Add active class to selected nav link
    const selectedNavLink = document.querySelector(`[data-tab="${tabName}"]`);
    if (selectedNavLink) {
      selectedNavLink.classList.add('active');
    }

    // Update URL hash
    window.location.hash = tabName;

    // Update export preview when export tab is shown
    if (tabName === 'export') {
      this.populateExportProfileSelector();
      this.updateExportPreview();
      this.updateDataPreview();
    }
  }

  collectData() {
    // Collect personal information
    this.data.personal = {
      firstName: document.getElementById('firstName')?.value || '',
      lastName: document.getElementById('lastName')?.value || '',
      email: document.getElementById('email')?.value || '',
      phone: document.getElementById('phone')?.value || '',
      address: document.getElementById('address')?.value || '',
      city: document.getElementById('city')?.value || '',
      state: document.getElementById('state')?.value || '',
      zipCode: document.getElementById('zipCode')?.value || '',
      linkedin: document.getElementById('linkedin')?.value || '',
      website: document.getElementById('website')?.value || '',
    };

    // Collect experience data
    this.collectExperienceData();

    // Collect education data
    this.collectEducationData();

    // Collect skills data
    this.collectSkillsData();

    // Collect government compliance data
    this.collectGovernmentData();

    // Collect unemployment data
    this.collectUnemploymentData();

    // Collect custom fields
    this.collectCustomFieldsData();

    if (this.currentProfile && this.profiles[this.currentProfile]) {
      this.profiles[this.currentProfile].personal = { ...this.data.personal };
    }
  }

  collectExperienceData() {
    this.data.experience = [];
    const experienceEntries = document.querySelectorAll('.experience-entry');

    experienceEntries.forEach((entry) => {
      const jobTitle = entry.querySelector('.job-title')?.value || '';
      const company = entry.querySelector('.company')?.value || '';
      const startDate = entry.querySelector('.start-date')?.value || '';
      const endDate = entry.querySelector('.end-date')?.value || '';
      const current = entry.querySelector('.current-job')?.checked || false;
      const description = entry.querySelector('.job-description')?.value || '';

      if (jobTitle || company) {
        this.data.experience.push({
          jobTitle,
          company,
          startDate,
          endDate: current ? 'Present' : endDate,
          current,
          description,
        });
      }
    });
  }

  collectEducationData() {
    this.data.education = [];
    const educationEntries = document.querySelectorAll('.education-entry');

    educationEntries.forEach((entry) => {
      const degree = entry.querySelector('.degree')?.value || '';
      const school = entry.querySelector('.school')?.value || '';
      const graduationDate = entry.querySelector('.graduation-date')?.value || '';
      const gpa = entry.querySelector('.gpa')?.value || '';

      if (degree || school) {
        this.data.education.push({
          degree,
          school,
          graduationDate,
          gpa,
        });
      }
    });
  }

  collectSkillsData() {
    this.data.skills = {};
    const skillCategories = document.querySelectorAll('.skill-category');

    skillCategories.forEach((category) => {
      const categoryName = category.querySelector('.skill-category-name')?.value || '';
      const skillsList = category.querySelector('.skills-list')?.value || '';

      if (categoryName && skillsList) {
        this.data.skills[categoryName] = skillsList
          .split(',')
          .map((skill) => skill.trim())
          .filter((skill) => skill);
      }
    });
  }

  collectGovernmentData() {
    this.data.government = {};

    // Collect all government compliance fields
    const governmentFields = [
      'workAuthorization',
      'visaSponsorship',
      'veteranStatus',
      'disabilityStatus',
      'race',
      'gender',
      'securityClearance',
      'clearanceLevel',
      'currentCompany',
      'remoteWork',
      'willingToRelocate',
      'salaryRange',
      'startDate',
    ];

    governmentFields.forEach((field) => {
      const element = document.getElementById(field);
      if (element) {
        this.data.government[field] = element.value || '';
      }
    });
  }

  collectUnemploymentData() {
    this.data.unemployment = {};

    // Collect unemployment benefit fields
    const unemploymentFields = [
      'workSearchActivities',
      'availableForWork',
      'refusedWork',
      'earnedIncome',
      'selfEmploymentIncome',
      'pensionIncome',
      'workDuringWeek',
      'schoolAttendance',
    ];

    unemploymentFields.forEach((field) => {
      const element = document.getElementById(field);
      if (element) {
        this.data.unemployment[field] = element.value || '';
      }
    });
  }

  collectCustomFieldsData() {
    this.data.custom = {};

    // Collect custom field values
    Object.keys(this.customFields).forEach((fieldId) => {
      const element = document.getElementById(`custom_${fieldId}`);
      if (element) {
        this.data.custom[fieldId] = element.value || '';
      }
    });
  }

  saveToLocalStorage() {
    localStorage.setItem('jobAutoFillerData', JSON.stringify(this.data));
    localStorage.setItem('jobAutoFillerProfiles', JSON.stringify(this.profiles));
    localStorage.setItem('jobAutoFillerCurrentProfile', this.currentProfile || '');
    localStorage.setItem('jobAutoFillerCustomFields', JSON.stringify(this.customFields));
    localStorage.setItem('jobAutoFillerCoverLetters', JSON.stringify(this.coverLetters));
    localStorage.setItem(
      'jobAutoFillerCoverLetterTemplates',
      JSON.stringify(this.coverLetterTemplates),
    );
  }

  loadFromLocalStorage() {
    try {
      const savedData = localStorage.getItem('jobAutoFillerData');
      if (savedData) {
        this.data = JSON.parse(savedData);
      }

      const savedProfiles = localStorage.getItem('jobAutoFillerProfiles');
      if (savedProfiles) {
        this.profiles = JSON.parse(savedProfiles);
      }

      const savedCurrentProfile = localStorage.getItem('jobAutoFillerCurrentProfile');
      if (savedCurrentProfile) {
        this.currentProfile = savedCurrentProfile;
      }

      const savedCustomFields = localStorage.getItem('jobAutoFillerCustomFields');
      if (savedCustomFields) {
        this.customFields = JSON.parse(savedCustomFields);
      }

      const savedCoverLetters = localStorage.getItem('jobAutoFillerCoverLetters');
      if (savedCoverLetters) {
        this.coverLetters = JSON.parse(savedCoverLetters);
      }

      const savedTemplates = localStorage.getItem('jobAutoFillerCoverLetterTemplates');
      if (savedTemplates) {
        this.coverLetterTemplates = JSON.parse(savedTemplates);
      }
    } catch (error) {
      console.error('Error loading from localStorage:', error);
    }
  }

  // Profile management methods
  createProfile() {
    const profileName = document.getElementById('newProfileName').value.trim();
    if (!profileName) {
      alert('Please enter a profile name');
      return;
    }

    if (this.profiles[profileName]) {
      alert('A profile with this name already exists');
      return;
    }

    // Create new profile with current data
    this.collectData();
    const personalForNewProfile = { ...this.data.personal };
    delete personalForNewProfile.profileTitle;
    this.profiles[profileName] = {
      name: profileName,
      personal: personalForNewProfile,
      experience: [...this.data.experience],
      education: [...this.data.education],
      skills: { ...this.data.skills },
      professionalSummary: this.data.professionalSummary || '',
      createdAt: new Date().toISOString(),
      lastModified: new Date().toISOString(),
    };

    this.currentProfile = profileName;
    this.saveToLocalStorage();
    this.populateProfileSelector();
    this.updateProfileDisplay();
    this.updateProfileStats();

    // Ensure all sections reflect the new profile data
    this.loadProfileData();
    this.renderExperienceEntries();
    this.renderEducationEntries();
    this.renderSkillsEntries();
    this.updateExportPreview();

    // Clear the input
    document.getElementById('newProfileName').value = '';

    this.showToast(`Profile "${profileName}" created successfully!`, 'success');
  }

  duplicateProfile() {
    if (!this.currentProfile) {
      alert('Please select a profile to duplicate');
      return;
    }

    const newName = prompt(`Enter name for duplicate of "${this.currentProfile}":`);
    if (!newName || !newName.trim()) {
      return;
    }

    const trimmedName = newName.trim();
    if (this.profiles[trimmedName]) {
      alert('A profile with this name already exists');
      return;
    }

    // Duplicate current profile
    const currentProfileData = this.profiles[this.currentProfile];
    this.profiles[trimmedName] = {
      ...currentProfileData,
      name: trimmedName,
      createdAt: new Date().toISOString(),
      lastModified: new Date().toISOString(),
    };

    this.currentProfile = trimmedName;
    this.saveToLocalStorage();
    this.populateProfileSelector();
    this.updateProfileDisplay();
    this.updateProfileStats();

    // Ensure all sections reflect the duplicated profile data
    this.loadProfileData();
    this.renderExperienceEntries();
    this.renderEducationEntries();
    this.renderSkillsEntries();
    this.updateExportPreview();

    this.showToast(`Profile duplicated as "${trimmedName}"!`, 'success');
  }

  deleteProfile() {
    if (!this.currentProfile) {
      alert('Please select a profile to delete');
      return;
    }

    const confirmDelete = confirm(
      `Are you sure you want to delete the profile "${this.currentProfile}"? This action cannot be undone.`,
    );
    if (!confirmDelete) {
      return;
    }

    delete this.profiles[this.currentProfile];
    this.currentProfile = null;

    // If there are other profiles, switch to the first one
    const remainingProfiles = Object.keys(this.profiles);
    if (remainingProfiles.length > 0) {
      this.currentProfile = remainingProfiles[0];
      this.loadProfileData();
    }

    this.saveToLocalStorage();
    this.populateProfileSelector();
    this.updateProfileDisplay();
    this.updateProfileStats();
    this.populateExportProfileSelector();

    // Ensure all sections reflect the current profile data
    if (remainingProfiles.length > 0) {
      // Load the new profile data and update all UI sections
      this.loadProfileData();
      this.populateFields(); // Refresh personal info and custom fields
      this.renderExperienceEntries();
      this.renderEducationEntries();
      this.renderSkillsEntries();
      this.updateDataPreview();
      this.updateExportPreview();
    }

    // Clear profile fields if no profiles remain
    if (remainingProfiles.length === 0) {
      const profileTitleElement = document.getElementById('profileTitle');
      const profileDescriptionElement = document.getElementById('profileDescription');
      if (profileTitleElement) profileTitleElement.value = '';
      if (profileDescriptionElement) profileDescriptionElement.value = '';

      // Clear all form fields when no profiles remain
      this.data.personal = {};
      this.data.experience = [];
      this.data.education = [];
      this.data.skills = {};
      this.data.professionalSummary = '';
      this.populateFields();
      this.renderExperienceEntries();
      this.renderEducationEntries();
      this.renderSkillsEntries();
      this.updateDataPreview();
      this.updateExportPreview();
    }

    this.showToast('Profile deleted successfully!', 'success');
  }

  switchProfile(profileName) {
    if (!profileName || !this.profiles[profileName]) {
      return;
    }

    // Save current data before switching
    if (this.currentProfile) {
      this.collectData();
      this.saveProfileData();
    }

    this.currentProfile = profileName;
    this.loadProfileData();
    this.saveToLocalStorage();
    this.updateProfileDisplay();
    this.updateProfileStats();

    // Refresh all profile-specific sections
    this.populateFields(); // refresh personal info and custom fields
    this.renderExperienceEntries();
    this.renderEducationEntries();
    this.renderSkillsEntries();
    this.updateDataPreview();
    this.updateExportPreview();
  }

  loadProfileData() {
    // Only reset profile-specific fields
    this.data.personal = {};
    this.data.experience = [];
    this.data.education = [];
    this.data.skills = {};
    this.data.professionalSummary = '';

    if (!this.currentProfile || !this.profiles[this.currentProfile]) {
      return;
    }

    const profileData = this.profiles[this.currentProfile];

    // Load profile-specific data
    this.data.personal = profileData.personal ? { ...profileData.personal } : {};
    delete this.data.personal.profileTitle;
    this.data.experience = profileData.experience ? [...profileData.experience] : [];
    this.data.education = profileData.education ? [...profileData.education] : [];
    this.data.skills = profileData.skills ? { ...profileData.skills } : {};
    this.data.professionalSummary = profileData.professionalSummary || '';

    // Populate forms with loaded data
    this.populateFields();
  }

  saveProfileData() {
    if (!this.currentProfile) {
      return;
    }
    // Save the latest title and description from the UI
    const profileTitleInput = document.getElementById('profileTitle');
    const profileDescriptionInput = document.getElementById('profileDescription');
    const newTitle = profileTitleInput ? profileTitleInput.value.trim() : '';
    const newDesc = profileDescriptionInput ? profileDescriptionInput.value.trim() : '';
    this.collectData();
    const personalCopy = { ...this.data.personal };
    delete personalCopy.profileTitle;
    this.profiles[this.currentProfile] = {
      ...this.profiles[this.currentProfile],
      name: newTitle,
      personal: personalCopy,
      professionalSummary: newDesc,
      experience: this.data.experience,
      skills: this.data.skills,
      lastModified: new Date().toISOString(),
    };
    this.saveToLocalStorage();
  }

  populateFields() {
    // List all personal info field IDs you want to clear
    const personalFields = [
      'firstName',
      'lastName',
      'email',
      'phone',
      'address',
      'city',
      'state',
      'zipCode',
      'linkedin',
      'website',
    ];
    // Clear all personal info fields
    personalFields.forEach((key) => {
      const element = document.getElementById(key);
      if (element) {
        element.value = '';
      }
    });

    // Populate personal information from profile
    let personalData = this.data.personal;
    if (
      this.currentProfile &&
      this.profiles[this.currentProfile] &&
      this.profiles[this.currentProfile].personal
    ) {
      personalData = this.profiles[this.currentProfile].personal;
    }
    Object.keys(personalData).forEach((key) => {
      const element = document.getElementById(key);
      if (element) {
        element.value = personalData[key] || '';
      }
    });

    // Populate professional summary
    const summaryElement = document.getElementById('professionalSummary');
    if (summaryElement) {
      summaryElement.value = this.data.professionalSummary || '';
    }

    // Populate experience fields
    this.renderExperienceEntries();

    // Populate education fields
    this.renderEducationEntries();

    // Populate skills fields
    this.renderSkillsEntries();

    // Populate government fields
    Object.keys(this.data.government || {}).forEach((key) => {
      const element = document.getElementById(key);
      if (element) {
        element.value = this.data.government[key] || '';
      }
    });

    // Populate unemployment fields
    Object.keys(this.data.unemployment || {}).forEach((key) => {
      const element = document.getElementById(key);
      if (element) {
        element.value = this.data.unemployment[key] || '';
      }
    });

    // Populate custom fields
    Object.keys(this.data.custom || {}).forEach((key) => {
      const element = document.getElementById(`custom_${key}`);
      if (element) {
        element.value = this.data.custom[key] || '';
      }
    });
  }

  populateProfileSelector() {
    const selector = document.getElementById('profileSelector');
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

    // Ensure the selector reflects the current profile
    if (this.currentProfile && profileNames.includes(this.currentProfile)) {
      selector.value = this.currentProfile;
    }
  }

  updateProfileDisplay() {
    const profileNameElement = document.getElementById('currentProfileName');
    const profileTitleElement = document.getElementById('profileTitle');
    const profileDescriptionElement = document.getElementById('profileDescription');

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

  updateProfileStats() {
    const experienceCount = document.getElementById('profileExperienceCount');
    const skillsCount = document.getElementById('profileSkillsCount');
    const resumeCount = document.getElementById('profileResumeCount');
    const lastModified = document.getElementById('profileLastModified');

    if (this.currentProfile && this.profiles[this.currentProfile]) {
      const profile = this.profiles[this.currentProfile];

      if (experienceCount) {
        experienceCount.textContent = (profile.experience || []).length;
      }

      if (skillsCount) {
        skillsCount.textContent = Object.keys(profile.skills || {}).length;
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
    // Remove any existing default profile data from localStorage
    const keys = Object.keys(localStorage);
    keys.forEach((key) => {
      if (key.startsWith('jobAutoFiller') && key.includes('default')) {
        localStorage.removeItem(key);
      }
    });
  }

  // Experience management
  addInitialExperience() {
    const container = document.getElementById('experienceContainer');
    if (!container || container.children.length > 0) return;

    this.addExperienceEntry();
  }

  addExperienceEntry() {
    const container = document.getElementById('experienceContainer');
    if (!container) return;

    const entryDiv = document.createElement('div');
    entryDiv.className = 'experience-entry card mb-3';
    entryDiv.innerHTML = `
            <div class="card-body">
                <div class="d-flex justify-content-between align-items-start mb-3">
                    <h6 class="card-title mb-0">Work Experience</h6>
                    <div class="btn-group">
                        <button type="button" class="btn btn-sm btn-outline-secondary move-up" onclick="app.moveExperienceUp(this)" title="Move Up">
                            <i class="fas fa-arrow-up"></i>
                        </button>
                        <button type="button" class="btn btn-sm btn-outline-secondary move-down" onclick="app.moveExperienceDown(this)" title="Move Down">
                            <i class="fas fa-arrow-down"></i>
                        </button>
                        <button type="button" class="btn btn-sm btn-outline-danger" onclick="app.removeExperienceEntry(this)" title="Remove">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-6">
                        <label class="form-label">Job Title</label>
                        <input type="text" class="form-control job-title" placeholder="e.g., Software Engineer">
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">Company</label>
                        <input type="text" class="form-control company" placeholder="e.g., Tech Corp">
                    </div>
                </div>
                <div class="row mt-3">
                    <div class="col-md-4">
                        <label class="form-label">Start Date</label>
                        <input type="month" class="form-control start-date">
                    </div>
                    <div class="col-md-4">
                        <label class="form-label">End Date</label>
                        <input type="month" class="form-control end-date">
                    </div>
                    <div class="col-md-4">
                        <div class="form-check mt-4">
                            <input class="form-check-input current-job" type="checkbox" onchange="app.toggleCurrentJob(this)">
                            <label class="form-check-label">Current Position</label>
                        </div>
                    </div>
                </div>
                <div class="mt-3">
                    <label class="form-label">
                        Job Description
                        <button type="button" class="btn btn-sm btn-outline-secondary ms-2" onclick="app.copyToClipboard(this.parentElement.nextElementSibling)" title="Copy to clipboard">
                            <i class="fas fa-clipboard"></i>
                        </button>
                    </label>
                    <textarea class="form-control job-description" rows="4" placeholder="• Describe your key responsibilities and achievements..."></textarea>
                </div>
            </div>
        `;

    container.appendChild(entryDiv);
    this.updateMoveButtons();
  }

  removeExperienceEntry(button) {
    const entry = button.closest('.experience-entry');
    if (entry) {
      entry.remove();
      this.updateMoveButtons();
      this.collectData();
      this.saveToLocalStorage();
    }
  }

  moveExperienceUp(button) {
    const entry = button.closest('.experience-entry');
    const previousEntry = entry.previousElementSibling;
    if (previousEntry) {
      entry.parentNode.insertBefore(entry, previousEntry);
      this.updateMoveButtons();
      this.collectData();
      this.saveToLocalStorage();
    }
  }

  moveExperienceDown(button) {
    const entry = button.closest('.experience-entry');
    const nextEntry = entry.nextElementSibling;
    if (nextEntry) {
      entry.parentNode.insertBefore(nextEntry, entry);
      this.updateMoveButtons();
      this.collectData();
      this.saveToLocalStorage();
    }
  }

  updateMoveButtons() {
    const entries = document.querySelectorAll('.experience-entry');
    entries.forEach((entry, index) => {
      const upButton = entry.querySelector('.move-up');
      const downButton = entry.querySelector('.move-down');

      if (upButton) {
        upButton.disabled = index === 0;
      }
      if (downButton) {
        downButton.disabled = index === entries.length - 1;
      }
    });
  }

  toggleCurrentJob(checkbox) {
    const endDateInput = checkbox.closest('.experience-entry').querySelector('.end-date');
    if (checkbox.checked) {
      endDateInput.disabled = true;
      endDateInput.value = '';
    } else {
      endDateInput.disabled = false;
    }
  }

  renderExperienceEntries() {
    const container = document.getElementById('experienceContainer');
    if (!container) return;

    container.innerHTML = '';

    if (this.data.experience && this.data.experience.length > 0) {
      this.data.experience.forEach((exp) => {
        this.addExperienceEntry();
        const lastEntry = container.lastElementChild;

        lastEntry.querySelector('.job-title').value = exp.jobTitle || '';
        lastEntry.querySelector('.company').value = exp.company || '';
        lastEntry.querySelector('.start-date').value = exp.startDate || '';
        lastEntry.querySelector('.end-date').value =
          exp.endDate === 'Present' ? '' : exp.endDate || '';
        lastEntry.querySelector('.current-job').checked = exp.current || false;
        lastEntry.querySelector('.job-description').value = exp.description || '';

        if (exp.current) {
          lastEntry.querySelector('.end-date').disabled = true;
        }
      });
    } else {
      this.addExperienceEntry();
    }

    this.updateMoveButtons();
  }

  // Education management
  addInitialEducation() {
    const container = document.getElementById('educationContainer');
    if (!container || container.children.length > 0) return;

    this.addEducationEntry();
  }

  addEducationEntry() {
    const container = document.getElementById('educationContainer');
    if (!container) return;

    const entryDiv = document.createElement('div');
    entryDiv.className = 'education-entry card mb-3';
    entryDiv.innerHTML = `
            <div class="card-body">
                <div class="d-flex justify-content-between align-items-start mb-3">
                    <h6 class="card-title mb-0">Education</h6>
                    <button type="button" class="btn btn-sm btn-outline-danger" onclick="app.removeEducationEntry(this)" title="Remove">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="row">
                    <div class="col-md-6">
                        <label class="form-label">Degree</label>
                        <input type="text" class="form-control degree" placeholder="e.g., Bachelor of Science in Computer Science">
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">School/University</label>
                        <input type="text" class="form-control school" placeholder="e.g., University of Technology">
                    </div>
                </div>
                <div class="row mt-3">
                    <div class="col-md-6">
                        <label class="form-label">Graduation Date</label>
                        <input type="month" class="form-control graduation-date">
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">GPA (Optional)</label>
                        <input type="text" class="form-control gpa" placeholder="e.g., 3.8/4.0">
                    </div>
                </div>
            </div>
        `;

    container.appendChild(entryDiv);
  }

  removeEducationEntry(button) {
    const entry = button.closest('.education-entry');
    if (entry) {
      entry.remove();
      this.collectData();
      this.saveToLocalStorage();
    }
  }

  renderEducationEntries() {
    const container = document.getElementById('educationContainer');
    if (!container) return;

    container.innerHTML = '';

    if (this.data.education && this.data.education.length > 0) {
      this.data.education.forEach((edu) => {
        this.addEducationEntry();
        const lastEntry = container.lastElementChild;

        lastEntry.querySelector('.degree').value = edu.degree || '';
        lastEntry.querySelector('.school').value = edu.school || '';
        lastEntry.querySelector('.graduation-date').value = edu.graduationDate || '';
        lastEntry.querySelector('.gpa').value = edu.gpa || '';
      });
    } else {
      this.addEducationEntry();
    }
  }

  // Skills management
  renderSkillsEntries() {
    const container = document.getElementById('skillsContainer');
    if (!container) return;

    container.innerHTML = '';

    if (this.data.skills && Object.keys(this.data.skills).length > 0) {
      Object.entries(this.data.skills).forEach(([category, skills]) => {
        this.addSkillCategory(category, Array.isArray(skills) ? skills.join(', ') : skills);
      });
    } else {
      this.addSkillCategory('Technical Skills', '');
    }

    this.updateSkillMoveButtons();
  }

  addSkillCategory(categoryName = '', skillsList = '') {
    const container = document.getElementById('skillsContainer');
    if (!container) return;

    // Get category name from input if not provided
    if (!categoryName) {
      const categoryInput = document.getElementById('newSkillCategoryName');
      categoryName = categoryInput ? categoryInput.value.trim() : '';
      if (!categoryName) {
        categoryName = 'New Skills Category';
      }
      // Clear the input
      if (categoryInput) {
        categoryInput.value = '';
      }
    }

    const categoryDiv = document.createElement('div');
    categoryDiv.className = 'skill-category card mb-3';
    categoryDiv.innerHTML = `
            <div class="card-body">
                <div class="d-flex justify-content-between align-items-start mb-3">
                    <h6 class="card-title mb-0">Skills Category</h6>
                    <div class="btn-group">
                        <button type="button" class="btn btn-sm btn-outline-secondary skill-move-up" onclick="app.moveSkillCategoryUp(this)" title="Move Up">
                            <i class="fas fa-arrow-up"></i>
                        </button>
                        <button type="button" class="btn btn-sm btn-outline-secondary skill-move-down" onclick="app.moveSkillCategoryDown(this)" title="Move Down">
                            <i class="fas fa-arrow-down"></i>
                        </button>
                        <button type="button" class="btn btn-sm btn-outline-danger" onclick="app.removeSkillCategory(this)" title="Remove">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>
                <div class="mb-3">
                    <label class="form-label">Category Name</label>
                    <input type="text" class="form-control skill-category-name" value="${categoryName}" placeholder="e.g., Programming Languages">
                </div>
                <div>
                    <label class="form-label">
                        Skills (comma-separated)
                        <button type="button" class="btn btn-sm btn-outline-secondary ms-2" onclick="app.copyToClipboard(this.parentElement.nextElementSibling)" title="Copy to clipboard">
                            <i class="fas fa-clipboard"></i>
                        </button>
                    </label>
                    <textarea class="form-control skills-list" rows="3" placeholder="e.g., JavaScript, Python, React, Node.js">${skillsList}</textarea>
                </div>
            </div>
        `;

    container.appendChild(categoryDiv);
    this.updateSkillMoveButtons();
  }

  removeSkillCategory(button) {
    const category = button.closest('.skill-category');
    if (category) {
      category.remove();
      this.updateSkillMoveButtons();
      this.collectData();
      this.saveToLocalStorage();
    }
  }

  moveSkillCategoryUp(button) {
    const category = button.closest('.skill-category');
    const previousCategory = category.previousElementSibling;
    if (previousCategory) {
      category.parentNode.insertBefore(category, previousCategory);
      this.updateSkillMoveButtons();
      this.collectData();
      this.saveToLocalStorage();
    }
  }

  moveSkillCategoryDown(button) {
    const category = button.closest('.skill-category');
    const nextCategory = category.nextElementSibling;
    if (nextCategory) {
      category.parentNode.insertBefore(nextCategory, category);
      this.updateSkillMoveButtons();
      this.collectData();
      this.saveToLocalStorage();
    }
  }

  updateSkillMoveButtons() {
    const categories = document.querySelectorAll('.skill-category');
    categories.forEach((category, index) => {
      const upButton = category.querySelector('.skill-move-up');
      const downButton = category.querySelector('.skill-move-down');

      if (upButton) {
        upButton.disabled = index === 0;
      }
      if (downButton) {
        downButton.disabled = index === categories.length - 1;
      }
    });
  }

  // Custom fields management
  loadCustomFields() {
    this.renderCustomFields();
  }

  renderCustomFields() {
    const container = document.getElementById('customFieldsContainer');
    if (!container) return;

    container.innerHTML = '';

    if (Object.keys(this.customFields).length === 0) {
      container.innerHTML =
        '<p class="text-muted">No custom fields added yet. Click "Add Custom Field" to create one.</p>';
      return;
    }
    console.log('renderCustomFields', this.customFields);
    Object.entries(this.customFields).forEach(([fieldId, field]) => {
      const fieldDiv = document.createElement('div');
      fieldDiv.className = 'custom-field-entry card mb-3';
      fieldDiv.setAttribute('data-field-id', fieldId);
      fieldDiv.innerHTML = `
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start mb-3">
                        <h6 class="card-title mb-0 field-name-display" onclick="app.editCustomFieldName('${fieldId}')">${field.name}</h6>
                        <div class="btn-group">
                            <button type="button" class="btn btn-sm btn-outline-secondary" onclick="app.moveCustomFieldUp('${fieldId}')" title="Move Up">
                                <i class="fas fa-arrow-up"></i>
                            </button>
                            <button type="button" class="btn btn-sm btn-outline-secondary" onclick="app.moveCustomFieldDown('${fieldId}')" title="Move Down">
                                <i class="fas fa-arrow-down"></i>
                            </button>
                            <button type="button" class="btn btn-sm btn-outline-secondary" onclick="app.editCustomFieldDescription('${fieldId}')" title="Edit Description">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button type="button" class="btn btn-sm btn-outline-danger" onclick="app.removeCustomField('${fieldId}')" title="Remove">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    </div>
                    <p class="text-muted small mb-3">${field.description}</p>
                    <div>
                        <label class="form-label">
                            Value
                            <button type="button" class="btn btn-sm btn-outline-secondary ms-2" onclick="app.copyToClipboard(this.parentElement.nextElementSibling)" title="Copy to clipboard">
                                <i class="fas fa-clipboard"></i>
                            </button>
                        </label>
                        <textarea class="form-control" id="custom_${fieldId}" rows="3" placeholder="Enter ${field.name.toLowerCase()}...">${this.data.custom[fieldId] || ''}</textarea>
                    </div>
                </div>
            `;
      container.appendChild(fieldDiv);
    });
  }

  addCustomField() {
    const fieldName = prompt('Enter field name:');
    if (!fieldName || !fieldName.trim()) {
      return;
    }

    const fieldDescription = prompt('Enter field description (optional):') || '';

    const fieldId = 'field_' + Date.now();
    this.customFields[fieldId] = {
      name: fieldName.trim(),
      description: fieldDescription.trim(),
      createdAt: new Date().toISOString(),
    };

    this.saveToLocalStorage();
    this.renderCustomFields();

    // Focus on the new field
    setTimeout(() => {
      const newField = document.getElementById(`custom_${fieldId}`);
      if (newField) {
        newField.focus();
      }
    }, 100);

    this.showToast(`Custom field "${fieldName}" added!`, 'success');
  }

  removeCustomField(fieldId) {
    const fieldName = this.customFields[fieldId]?.name;
    const confirmDelete = confirm(`Are you sure you want to delete the field "${fieldName}"?`);
    if (!confirmDelete) {
      return;
    }

    delete this.customFields[fieldId];
    delete this.data.custom[fieldId];

    this.saveToLocalStorage();
    this.renderCustomFields();
    this.updateDataPreview();
    this.updateExportPreview();

    this.showToast(`Custom field "${fieldName}" removed!`, 'success');
  }

  editCustomFieldName(fieldId) {
    const currentName = this.customFields[fieldId]?.name;
    const newName = prompt('Enter new field name:', currentName);
    if (!newName || !newName.trim() || newName.trim() === currentName) {
      return;
    }

    this.customFields[fieldId].name = newName.trim();
    this.saveToLocalStorage();
    this.renderCustomFields();

    this.showToast('Field name updated!', 'success');
  }

  editCustomFieldDescription(fieldId) {
    const currentDescription = this.customFields[fieldId]?.description;
    const newDescription = prompt('Enter new field description:', currentDescription);
    if (newDescription === null) {
      return;
    }

    this.customFields[fieldId].description = newDescription.trim();
    this.saveToLocalStorage();
    this.renderCustomFields();

    this.showToast('Field description updated!', 'success');
  }

  moveCustomFieldUp(fieldId) {
    const container = document.getElementById('customFieldsContainer');
    const fieldEntry = container.querySelector(`[data-field-id="${fieldId}"]`);
    const previousEntry = fieldEntry.previousElementSibling;

    if (previousEntry && previousEntry.classList.contains('custom-field-entry')) {
      container.insertBefore(fieldEntry, previousEntry);
      this.reorderCustomFields();
    }
  }

  moveCustomFieldDown(fieldId) {
    const container = document.getElementById('customFieldsContainer');
    const fieldEntry = container.querySelector(`[data-field-id="${fieldId}"]`);
    const nextEntry = fieldEntry.nextElementSibling;

    if (nextEntry && nextEntry.classList.contains('custom-field-entry')) {
      container.insertBefore(nextEntry, fieldEntry);
      this.reorderCustomFields();
    }
  }

  reorderCustomFields() {
    const container = document.getElementById('customFieldsContainer');
    const fieldEntries = container.querySelectorAll('.custom-field-entry');
    const newOrder = {};

    fieldEntries.forEach((entry, index) => {
      const fieldId = entry.getAttribute('data-field-id');
      if (this.customFields[fieldId]) {
        newOrder[fieldId] = {
          ...this.customFields[fieldId],
          order: index,
        };
      }
    });

    this.customFields = newOrder;
    this.saveToLocalStorage();
  }

  setupCustomFieldButton() {
    const addButton = document.getElementById('addCustomField');
    if (addButton) {
      addButton.onclick = () => this.addCustomField();
    }
  }

  // Cover letters management
  loadCoverLetters() {
    this.renderCoverLetters();
  }

  loadCoverLetterTemplates() {
    this.renderCoverLetterTemplates();
  }

  renderCoverLetters() {
    const container = document.getElementById('coverLettersContainer');
    if (!container) return;

    container.innerHTML = '';

    if (Object.keys(this.coverLetters).length === 0) {
      container.innerHTML =
        '<p class="text-muted">No cover letters created yet. Click "New Cover Letter" to create one.</p>';
      return;
    }

    Object.entries(this.coverLetters).forEach(([letterId, letter]) => {
      const letterDiv = document.createElement('div');
      letterDiv.className = 'cover-letter-entry card mb-3';
      letterDiv.innerHTML = `
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start mb-3">
                        <h6 class="card-title mb-0 letter-name-display" onclick="app.editCoverLetterName('${letterId}')">${letter.name}</h6>
                        <div class="btn-group">
                            <button type="button" class="btn btn-sm btn-outline-secondary" onclick="app.duplicateCoverLetter('${letterId}')" title="Duplicate">
                                <i class="fas fa-copy"></i>
                            </button>
                            <button type="button" class="btn btn-sm btn-outline-primary" onclick="app.saveAsTemplate('${letterId}')" title="Save as Template">
                                <i class="fas fa-bookmark"></i>
                            </button>
                            <button type="button" class="btn btn-sm btn-outline-danger" onclick="app.removeCoverLetter('${letterId}')" title="Remove">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    </div>
                    <div>
                        <label class="form-label">
                            Content
                            <button type="button" class="btn btn-sm btn-outline-secondary ms-2" onclick="app.copyToClipboard(this.parentElement.nextElementSibling)" title="Copy to clipboard">
                                <i class="fas fa-clipboard"></i>
                            </button>
                        </label>
                        <textarea class="form-control cover-letter-content" rows="8" placeholder="Enter your cover letter content...">${letter.content || ''}</textarea>
                    </div>
                    <div class="mt-3">
                        <div class="btn-group">
                            <button type="button" class="btn btn-sm btn-outline-primary" onclick="app.exportCoverLetter('${letterId}', 'pdf')">
                                <i class="fas fa-file-pdf"></i> Export PDF
                            </button>
                            <button type="button" class="btn btn-sm btn-outline-primary" onclick="app.exportCoverLetter('${letterId}', 'docx')">
                                <i class="fas fa-file-word"></i> Export Word
                            </button>
                        </div>
                    </div>
                </div>
            `;
      container.appendChild(letterDiv);
    });
  }

  createCoverLetter() {
    const templateSelect = document.getElementById('templateSelect');
    const selectedTemplate = templateSelect ? templateSelect.value : '';

    let content = '';
    let name = 'Untitled Cover Letter';

    if (selectedTemplate && this.coverLetterTemplates[selectedTemplate]) {
      const template = this.coverLetterTemplates[selectedTemplate];
      content = this.replacePlaceholders(template.content);
      name = `Cover Letter from ${template.name}`;
    }

    const letterId = 'letter_' + Date.now();
    this.coverLetters[letterId] = {
      name: name,
      content: content,
      createdAt: new Date().toISOString(),
      lastModified: new Date().toISOString(),
    };

    this.saveToLocalStorage();
    this.renderCoverLetters();

    // Focus on the new letter
    setTimeout(() => {
      const newLetter = document.querySelector(
        `[data-letter-id="${letterId}"] .cover-letter-content`,
      );
      if (newLetter) {
        newLetter.focus();
      }
    }, 100);

    this.showToast('Cover letter created!', 'success');
  }

  duplicateCoverLetter(letterId) {
    const originalLetter = this.coverLetters[letterId];
    if (!originalLetter) return;

    const newLetterId = 'letter_' + Date.now();
    this.coverLetters[newLetterId] = {
      ...originalLetter,
      name: `${originalLetter.name} (Copy)`,
      createdAt: new Date().toISOString(),
      lastModified: new Date().toISOString(),
    };

    this.saveToLocalStorage();
    this.renderCoverLetters();

    this.showToast('Cover letter duplicated!', 'success');
  }

  removeCoverLetter(letterId) {
    const letterName = this.coverLetters[letterId]?.name;
    const confirmDelete = confirm(`Are you sure you want to delete "${letterName}"?`);
    if (!confirmDelete) {
      return;
    }

    delete this.coverLetters[letterId];
    this.saveToLocalStorage();
    this.renderCoverLetters();

    this.showToast('Cover letter deleted!', 'success');
  }

  editCoverLetterName(letterId) {
    const currentName = this.coverLetters[letterId]?.name;
    const newName = prompt('Enter new cover letter name:', currentName);
    if (!newName || !newName.trim() || newName.trim() === currentName) {
      return;
    }

    this.coverLetters[letterId].name = newName.trim();
    this.coverLetters[letterId].lastModified = new Date().toISOString();
    this.saveToLocalStorage();
    this.renderCoverLetters();

    this.showToast('Cover letter name updated!', 'success');
  }

  saveAsTemplate(letterId) {
    const letter = this.coverLetters[letterId];
    if (!letter) return;

    const templateName = prompt('Enter template name:', `${letter.name} Template`);
    if (!templateName || !templateName.trim()) {
      return;
    }

    const templateId = 'template_' + Date.now();
    this.coverLetterTemplates[templateId] = {
      name: templateName.trim(),
      content: this.restorePlaceholders(letter.content),
      createdAt: new Date().toISOString(),
    };

    this.saveToLocalStorage();
    this.renderCoverLetterTemplates();
    this.populateTemplateSelector();

    this.showToast(`Template "${templateName}" saved!`, 'success');
  }

  replacePlaceholders(content) {
    const replacements = {
      '[Date]': new Date().toLocaleDateString(),
      '[Your Name]':
        `${this.data.personal.firstName || ''} ${this.data.personal.lastName || ''}`.trim(),
      '[your phone number]': this.data.personal.phone || '',
      '[your email]': this.data.personal.email || '',
    };

    let result = content;
    Object.entries(replacements).forEach(([placeholder, value]) => {
      result = result.replace(new RegExp(placeholder, 'g'), value);
    });

    return result;
  }

  restorePlaceholders(content) {
    const currentDate = new Date().toLocaleDateString();
    const fullName =
      `${this.data.personal.firstName || ''} ${this.data.personal.lastName || ''}`.trim();
    const phone = this.data.personal.phone || '';
    const email = this.data.personal.email || '';

    let result = content;
    if (currentDate) result = result.replace(new RegExp(currentDate, 'g'), '[Date]');
    if (fullName) result = result.replace(new RegExp(fullName, 'g'), '[Your Name]');
    if (phone) result = result.replace(new RegExp(phone, 'g'), '[your phone number]');
    if (email) result = result.replace(new RegExp(email, 'g'), '[your email]');

    return result;
  }

  renderCoverLetterTemplates() {
    const container = document.getElementById('coverLetterTemplatesContainer');
    if (!container) return;

    container.innerHTML = '';

    if (Object.keys(this.coverLetterTemplates).length === 0) {
      container.innerHTML =
        '<p class="text-muted">No templates saved yet. Create cover letters and save them as templates for reuse.</p>';
      return;
    }

    Object.entries(this.coverLetterTemplates).forEach(([templateId, template]) => {
      const templateDiv = document.createElement('div');
      templateDiv.className = 'template-entry card mb-3';
      templateDiv.innerHTML = `
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start mb-3">
                        <h6 class="card-title mb-0 template-name-display" onclick="app.editTemplateName('${templateId}')">${template.name}</h6>
                        <div class="btn-group">
                            <button type="button" class="btn btn-sm ${template.isDefault ? 'btn-warning' : 'btn-outline-warning'}" onclick="app.toggleDefaultTemplate('${templateId}')" title="${template.isDefault ? 'Remove Default' : 'Set as Default'}">
                                <i class="fas fa-star"></i> ${template.isDefault ? 'Default' : 'Set Default'}
                            </button>
                            <button type="button" class="btn btn-sm btn-outline-danger" onclick="app.removeTemplate('${templateId}')" title="Delete Template">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    </div>
                    <div class="template-edit-area" style="display: none;">
                        <textarea class="form-control template-content-editor" rows="8">${template.content || ''}</textarea>
                        <div class="mt-2">
                            <button type="button" class="btn btn-sm btn-success" onclick="app.saveTemplateEdit('${templateId}')">Save</button>
                            <button type="button" class="btn btn-sm btn-secondary" onclick="app.cancelTemplateEdit('${templateId}')">Cancel</button>
                        </div>
                    </div>
                    <div class="template-preview-area">
                        <p class="text-muted small">${template.content ? template.content.substring(0, 150) + '...' : 'No content'}</p>
                        <button type="button" class="btn btn-sm btn-outline-primary" onclick="app.editTemplate('${templateId}')">Edit Template</button>
                    </div>
                </div>
            `;
      container.appendChild(templateDiv);
    });

    this.populateTemplateSelector();
  }

  editTemplate(templateId) {
    const templateEntry =
      document.querySelector(`[data-template-id="${templateId}"]`) ||
      document.querySelector(
        `.template-entry:has(.template-name-display[onclick*="${templateId}"])`,
      );
    if (!templateEntry) return;

    const editArea = templateEntry.querySelector('.template-edit-area');
    const previewArea = templateEntry.querySelector('.template-preview-area');

    if (editArea && previewArea) {
      editArea.style.display = 'block';
      previewArea.style.display = 'none';
    }
  }

  saveTemplateEdit(templateId) {
    const templateEntry =
      document.querySelector(`[data-template-id="${templateId}"]`) ||
      document.querySelector(
        `.template-entry:has(.template-name-display[onclick*="${templateId}"])`,
      );
    if (!templateEntry) return;

    const contentEditor = templateEntry.querySelector('.template-content-editor');
    if (!contentEditor) return;

    this.coverLetterTemplates[templateId].content = contentEditor.value;
    this.saveToLocalStorage();
    this.renderCoverLetterTemplates();

    this.showToast('Template updated!', 'success');
  }

  cancelTemplateEdit(templateId) {
    const templateEntry =
      document.querySelector(`[data-template-id="${templateId}"]`) ||
      document.querySelector(
        `.template-entry:has(.template-name-display[onclick*="${templateId}"])`,
      );
    if (!templateEntry) return;

    const editArea = templateEntry.querySelector('.template-edit-area');
    const previewArea = templateEntry.querySelector('.template-preview-area');

    if (editArea && previewArea) {
      editArea.style.display = 'none';
      previewArea.style.display = 'block';
    }
  }

  editTemplateName(templateId) {
    const currentName = this.coverLetterTemplates[templateId]?.name;
    const newName = prompt('Enter new template name:', currentName);
    if (!newName || !newName.trim() || newName.trim() === currentName) {
      return;
    }

    this.coverLetterTemplates[templateId].name = newName.trim();
    this.saveToLocalStorage();
    this.renderCoverLetterTemplates();

    this.showToast('Template name updated!', 'success');
  }

  toggleDefaultTemplate(templateId) {
    // Remove default from all templates
    Object.keys(this.coverLetterTemplates).forEach((id) => {
      this.coverLetterTemplates[id].isDefault = false;
    });

    // Set this template as default
    this.coverLetterTemplates[templateId].isDefault = true;

    this.saveToLocalStorage();
    this.renderCoverLetterTemplates();

    this.showToast('Default template updated!', 'success');
  }

  removeTemplate(templateId) {
    const templateName = this.coverLetterTemplates[templateId]?.name;
    const confirmDelete = confirm(`Are you sure you want to delete template "${templateName}"?`);
    if (!confirmDelete) {
      return;
    }

    delete this.coverLetterTemplates[templateId];
    this.saveToLocalStorage();
    this.renderCoverLetterTemplates();

    this.showToast('Template deleted!', 'success');
  }

  populateTemplateSelector() {
    const selector = document.getElementById('templateSelect');
    if (!selector) return;

    selector.innerHTML = '<option value="">No Template (Blank)</option>';

    // Find default template
    let defaultTemplateId = null;
    Object.entries(this.coverLetterTemplates).forEach(([id, template]) => {
      if (template.isDefault) {
        defaultTemplateId = id;
      }
    });

    Object.entries(this.coverLetterTemplates).forEach(([templateId, template]) => {
      const option = document.createElement('option');
      option.value = templateId;
      option.textContent = template.name;
      option.selected = templateId === defaultTemplateId;
      selector.appendChild(option);
    });
  }

  exportCoverLetter(letterId, format) {
    const letter = this.coverLetters[letterId];
    if (!letter) return;

    // Show loading state
    const exportButtons = document.querySelectorAll(`[onclick*="exportCoverLetter('${letterId}'"]`);
    const originalTexts = [];

    exportButtons.forEach((btn, index) => {
      originalTexts[index] = btn.innerHTML;
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Exporting...';
      btn.disabled = true;
    });

    const data = {
      name: letter.name,
      content: letter.content,
      personal_data: this.data.personal,
    };

    fetch(`/export-cover-letter/${format}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('Export failed');
        }
        return response.blob();
      })
      .then((blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${letter.name}.${format}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);

        this.showToast(`Cover letter exported as ${format.toUpperCase()}!`, 'success');
      })
      .catch((error) => {
        console.error('Export error:', error);
        this.showToast('Export failed. Please try again.', 'error');
      })
      .finally(() => {
        // Restore button states
        exportButtons.forEach((btn, index) => {
          btn.innerHTML = originalTexts[index];
          btn.disabled = false;
        });
      });
  }

  // Copy to clipboard functionality
  addCopyButtonsToTextareas() {
    // This will be called after DOM updates to ensure all textareas have copy buttons
    setTimeout(() => {
      const textareas = document.querySelectorAll('textarea');
      textareas.forEach((textarea) => {
        const copyButton = textarea.parentElement.querySelector('.btn[title="Copy to clipboard"]');
        if (copyButton && !copyButton.dataset.listenerAdded) {
          copyButton.addEventListener('click', () => this.copyToClipboard(textarea));
          copyButton.dataset.listenerAdded = 'true';
        }
      });
    }, 100);
  }

  copyToClipboard(element) {
    if (!element) return;

    const textToCopy = element.value || element.textContent;
    if (!textToCopy) {
      this.showToast('Nothing to copy!', 'warning');
      return;
    }

    navigator.clipboard
      .writeText(textToCopy)
      .then(() => {
        this.showToast('Copied to clipboard!', 'success');
      })
      .catch((err) => {
        console.error('Failed to copy: ', err);
        this.showToast('Failed to copy to clipboard', 'error');
      });
  }

  copyTextareaToClipboard(fieldId) {
    const textarea = document.getElementById(fieldId);
    if (textarea) {
      this.copyToClipboard(textarea);
    }
  }

  // File upload handling
  uploadFile(event) {
    console.log('uploadFile called', event);
    console.log('event.target:', event.target);
    let file = null;
    if (event.target && event.target.files) {
      console.log('event.target.files:', event.target.files);
      file = event.target.files[0];
      if (file) {
        console.log('Selected file:', file.name, file.type);
      } else {
        console.log('No file selected');
      }
    } else {
      console.log('No files property on event.target');
    }
    if (!file) return;

    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    if (!allowedTypes.includes(file.type)) {
      alert('Please select a PDF or Word document');
      event.target.value = '';
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    const uploadButton = document.getElementById('uploadButton');
    const originalText = uploadButton ? uploadButton.innerHTML : '';

    if (uploadButton) {
      uploadButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
      uploadButton.disabled = true;
    }

    fetch('/api/upload-data', {
      method: 'POST',
      body: formData,
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.success) {
          // If there are no profiles, just create a new profile and import directly
          if (!this.profiles || Object.keys(this.profiles).length === 0) {
            const baseName = file.name.replace(/\.[^/.]+$/, '');
            const timestamp = new Date().toLocaleString();
            let suggestedName = `${baseName} (${timestamp})`;
            // Use extracted job title header if available
            let uniqueName = getProfileTitleFromExtractedData(data.data, suggestedName);
            let counter = 1;
            while (this.profiles && this.profiles[uniqueName]) {
              uniqueName = `${getProfileTitleFromExtractedData(data.data, suggestedName)} (${counter})`;
              counter++;
            }
            this.profiles[uniqueName] = {
              name: uniqueName,
              experience: [],
              skills: {},
              createdAt: new Date().toISOString(),
              lastModified: new Date().toISOString(),
            };
            this.currentProfile = uniqueName;
            console.log('Profile after creation:', this.profiles[this.currentProfile]);
            this.storeResumeFile(file, data.data);
            this.populateProfileSelector();
            this.updateProfileDisplay();
            // --- Apply extracted data directly ---
            this.applyExtractedResumeData(data.data);
            console.log(
              'Profile after applyExtractedResumeData:',
              this.profiles[this.currentProfile],
            );
            console.log('this.data.personal after import:', this.data.personal);
            // Use the final profile title after extraction for the toast
            const finalProfileName = this.profiles[this.currentProfile]?.name || uniqueName;
            this.showToast(
              `Added resume as new profile and applied extracted data: ${finalProfileName}`,
              'success',
            );
            return;
          }
          // Show modal to ask user if they want to add as new profile or replace current
          this._pendingResumeFile = file;
          this._pendingExtractedData = data.data;
          const modal = new bootstrap.Modal(document.getElementById('resumeImportProfileModal'));
          modal.show();
          return;
        }
        this.showToast('Failed to extract data from resume.', 'error');
      })
      .catch((error) => {
        console.error('Upload error:', error);
        this.showToast('Upload failed. Please try again.', 'error');
      })
      .finally(() => {
        if (uploadButton) {
          uploadButton.innerHTML = originalText;
          uploadButton.disabled = false;
        }
        event.target.value = '';
      });
  }

  storeResumeFile(file, extractedData) {
    if (!this.currentProfile) {
      // If no profile exists, create a default one
      const profileName = 'Default Profile';
      this.profiles[profileName] = {
        name: profileName,
        experience: [],
        skills: {},
        createdAt: new Date().toISOString(),
        lastModified: new Date().toISOString(),
      };
      this.currentProfile = profileName;
    }

    // Store the file reference in current profile
    if (!this.profiles[this.currentProfile].resumeFiles) {
      this.profiles[this.currentProfile].resumeFiles = [];
    }

    this.profiles[this.currentProfile].resumeFiles.push({
      filename: file.name,
      originalName: file.name,
      uploadedAt: new Date().toISOString(),
      extractedData: extractedData,
    });

    this.saveToLocalStorage();
    this.renderResumeFiles();
    this.updateProfileStats();
  }

  // Resume file management
  attachResumeFile(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (!this.currentProfile) {
      alert('Please select or create a profile first');
      event.target.value = '';
      return;
    }

    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    if (!allowedTypes.includes(file.type)) {
      alert('Please select a PDF or Word document');
      event.target.value = '';
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('profile', this.currentProfile);

    fetch('/upload-resume-file', {
      method: 'POST',
      body: formData,
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.success) {
          // Store the resume file reference
          if (!this.profiles[this.currentProfile].resumeFiles) {
            this.profiles[this.currentProfile].resumeFiles = [];
          }

          this.profiles[this.currentProfile].resumeFiles.push({
            filename: data.filename,
            originalName: file.name,
            uploadedAt: new Date().toISOString(),
          });

          this.saveToLocalStorage();
          this.renderResumeFiles();
          this.updateProfileStats();

          this.showToast('Resume file attached successfully!', 'success');
        } else {
          this.showToast('Failed to attach resume file', 'error');
        }
      })
      .catch((error) => {
        console.error('Upload error:', error);
        this.showToast('Upload failed. Please try again.', 'error');
      })
      .finally(() => {
        event.target.value = '';
      });
  }

  renderResumeFiles() {
    const container = document.getElementById('resumeFilesContainer');
    if (!container) return;

    if (
      !this.currentProfile ||
      !this.profiles[this.currentProfile] ||
      !this.profiles[this.currentProfile].resumeFiles ||
      this.profiles[this.currentProfile].resumeFiles.length === 0
    ) {
      container.innerHTML = '<p class="text-muted">No resume files stored for this profile.</p>';
      return;
    }

    const files = this.profiles[this.currentProfile].resumeFiles;
    let html = '<div class="row">';

    files.forEach((file, index) => {
      html += `
                <div class="col-md-6 mb-3">
                    <div class="card">
                        <div class="card-body">
                            <h6 class="card-title">${file.originalName}</h6>
                            <p class="card-text text-muted small">Uploaded: ${new Date(file.uploadedAt).toLocaleDateString()}</p>
                            <div class="btn-group w-100">
                                <button class="btn btn-sm btn-outline-primary" onclick="app.downloadResumeFile('${file.filename}', '${file.originalName}')">
                                    <i class="fas fa-download"></i> Download
                                </button>
                                <button class="btn btn-sm btn-outline-secondary" onclick="app.reimportResumeFile('${file.filename}')">
                                    <i class="fas fa-sync"></i> Re-import
                                </button>
                                <button class="btn btn-sm btn-outline-danger" onclick="app.deleteResumeFile(${index})">
                                    <i class="fas fa-trash"></i> Delete
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
    });

    html += '</div>';
    container.innerHTML = html;
  }

  downloadResumeFile(filename, originalName) {
    const link = document.createElement('a');
    link.href = `/download-resume-file/${filename}`;
    link.download = originalName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  reimportResumeFile(filename) {
    fetch(`/reimport-resume-file/${filename}`, {
      method: 'POST',
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.success) {
          // Show preview of the re-imported data
          this.displayExtractedDataPreview(data.data);
          this.showToast('Resume data re-imported successfully!', 'success');
        } else {
          this.showToast('Failed to re-import resume data', 'error');
        }
      })
      .catch((error) => {
        console.error('Re-import error:', error);
        this.showToast('Re-import failed. Please try again.', 'error');
      });
  }

  deleteResumeFile(index) {
    if (!this.currentProfile || !this.profiles[this.currentProfile].resumeFiles) {
      return;
    }

    const file = this.profiles[this.currentProfile].resumeFiles[index];
    const confirmDelete = confirm(`Are you sure you want to delete "${file.originalName}"?`);
    if (!confirmDelete) {
      return;
    }

    // Remove from server
    fetch(`/delete-resume-file/${file.filename}`, {
      method: 'DELETE',
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.success) {
          // Remove from profile
          this.profiles[this.currentProfile].resumeFiles.splice(index, 1);
          this.saveToLocalStorage();
          this.renderResumeFiles();
          this.updateProfileStats();

          this.showToast('Resume file deleted successfully!', 'success');
        } else {
          this.showToast('Failed to delete resume file', 'error');
        }
      })
      .catch((error) => {
        console.error('Delete error:', error);
        this.showToast('Delete failed. Please try again.', 'error');
      });
  }

  // Profile import functionality
  importProfileData(event) {
    const file = event.target.files[0];

    if (!file) {
      return;
    }

    if (!file.name.toLowerCase().endsWith('.json')) {
      alert('Please select a JSON file');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        console.log('Imported resume data:', data); // Debug: log imported data

        console.log('Importing profile data:', data);

        // Handle different data formats
        if (data.profiles && typeof data.profiles === 'object') {
          // Full data export with multiple profiles
          console.log('Importing multiple profiles:', Object.keys(data.profiles));

          // Merge profiles
          Object.entries(data.profiles).forEach(([profileName, profileData]) => {
            // Ensure unique profile name
            let uniqueName = profileName;
            let counter = 1;
            while (this.profiles[uniqueName]) {
              uniqueName = `${profileName} (${counter})`;
              counter++;
            }

            this.profiles[uniqueName] = {
              name: uniqueName,
              experience: profileData.experience || [],
              skills: profileData.skills || {},
              professionalSummary: profileData.professionalSummary || '',
              description: profileData.description || '',
              resumeFiles: profileData.resumeFiles || [],
              createdAt: profileData.createdAt || new Date().toISOString(),
              lastModified: new Date().toISOString(),
            };
          });

          // Import shared data
          if (data.sharedData) {
            if (data.sharedData.personal)
              this.data.personal = { ...this.data.personal, ...data.sharedData.personal };
            if (data.sharedData.education)
              this.data.education = [
                ...(this.data.education || []),
                ...(data.sharedData.education || []),
              ];
            if (data.sharedData.government)
              this.data.government = { ...this.data.government, ...data.sharedData.government };
            if (data.sharedData.unemployment)
              this.data.unemployment = {
                ...this.data.unemployment,
                ...data.sharedData.unemployment,
              };
            if (data.sharedData.customFields)
              this.customFields = { ...this.customFields, ...data.sharedData.customFields };
            if (data.sharedData.custom)
              this.data.custom = { ...this.data.custom, ...data.sharedData.custom };
          }

          // Import other data
          if (data.customFields) this.customFields = { ...this.customFields, ...data.customFields };
          if (data.custom) this.data.custom = { ...this.data.custom, ...data.custom };
          if (data.coverLetters) this.coverLetters = { ...this.coverLetters, ...data.coverLetters };
          if (data.coverLetterTemplates)
            this.coverLetterTemplates = {
              ...this.coverLetterTemplates,
              ...data.coverLetterTemplates,
            };

          // Switch to first imported profile if no current profile
          if (!this.currentProfile || !this.profiles[this.currentProfile]) {
            const profileNames = Object.keys(data.profiles);
            if (profileNames.length > 0) {
              this.currentProfile = profileNames[0];
            }
          }

          this.showToast(
            `Imported ${Object.keys(data.profiles).length} profiles successfully!`,
            'success',
          );
        } else if (data.profile && typeof data.profile === 'object') {
          // Support for single profile under 'profile' key (custom user format)
          console.log('Importing single profile (profile key)');

          // Merge profile fields with root-level shared data
          const profileData = data.profile;
          const profileName = profileData.name || 'Imported Profile';

          // Ensure unique profile name
          let uniqueName = profileName;
          let counter = 1;
          while (this.profiles[uniqueName]) {
            uniqueName = `${profileName} (${counter})`;
            counter++;
          }

          this.profiles[uniqueName] = {
            name: uniqueName,
            experience: profileData.experience || [],
            skills: profileData.skills || {},
            professionalSummary: profileData.professionalSummary || '',
            description: profileData.description || '',
            resumeFiles: profileData.resumeFiles || [],
            createdAt: profileData.createdAt || new Date().toISOString(),
            lastModified: new Date().toISOString(),
          };

          // Import shared data if available (from root)
          if (data.personal) this.data.personal = { ...this.data.personal, ...data.personal };
          if (data.education) {
            const existingEducation = this.data.education || [];
            const newEducation = data.education || [];
            this.data.education = [...existingEducation, ...newEducation];
          }
          if (data.government)
            this.data.government = { ...this.data.government, ...data.government };
          if (data.unemployment)
            this.data.unemployment = { ...this.data.unemployment, ...data.unemployment };
          if (data.customFields) this.customFields = { ...this.customFields, ...data.customFields };
          if (data.custom) this.data.custom = { ...this.data.custom, ...data.custom };
          if (data.coverLetters) this.coverLetters = { ...this.coverLetters, ...data.coverLetters };
          if (data.coverLetterTemplates)
            this.coverLetterTemplates = {
              ...this.coverLetterTemplates,
              ...data.coverLetterTemplates,
            };

          // Switch to the imported profile
          this.currentProfile = uniqueName;

          this.showToast(`Profile "${uniqueName}" imported successfully!`, 'success');
        } else if (data.profileName || data.name || data.experience || data.skills) {
          // Single profile export or legacy format
          console.log('Importing single profile');

          const profileName = data.profileName || data.name || 'Imported Profile';

          // Ensure unique profile name
          let uniqueName = profileName;
          let counter = 1;
          while (this.profiles[uniqueName]) {
            uniqueName = `${profileName} (${counter})`;
            counter++;
          }

          this.profiles[uniqueName] = {
            name: uniqueName,
            experience: data.experience || [],
            skills: data.skills || {},
            professionalSummary: data.professionalSummary || '',
            description: data.description || '',
            resumeFiles: data.resumeFiles || [],
            createdAt: new Date().toISOString(),
            lastModified: new Date().toISOString(),
          };

          // Import shared data if available
          if (data.personal) this.data.personal = { ...this.data.personal, ...data.personal };
          if (data.education) {
            // Merge education arrays, avoiding duplicates
            const existingEducation = this.data.education || [];
            const newEducation = data.education || [];
            this.data.education = [...existingEducation, ...newEducation];
          }
          if (data.government)
            this.data.government = { ...this.data.government, ...data.government };
          if (data.unemployment)
            this.data.unemployment = { ...this.data.unemployment, ...data.unemployment };
          if (data.customFields) this.customFields = { ...this.customFields, ...data.customFields };
          if (data.custom) this.data.custom = { ...this.data.custom, ...data.custom };
          if (data.coverLetters) this.coverLetters = { ...this.coverLetters, ...data.coverLetters };
          if (data.coverLetterTemplates)
            this.coverLetterTemplates = {
              ...this.coverLetterTemplates,
              ...data.coverLetterTemplates,
            };

          // Switch to the imported profile
          this.currentProfile = uniqueName;

          this.showToast(`Profile "${uniqueName}" imported successfully!`, 'success');
        } else {
          throw new Error('Invalid data format - no profiles or profile data found');
        }

        // Load profile data if current profile is set
        if (this.currentProfile && this.profiles[this.currentProfile]) {
          this.loadProfileData();
        }

        // Ensure all required sub-objects in this.data are defined
        this.data.personal = this.data.personal || {};
        this.data.experience = this.data.experience || [];
        this.data.education = this.data.education || [];
        this.data.skills = this.data.skills || {};
        this.data.compliance = this.data.compliance || {};
        this.data.government = this.data.government || {};
        this.data.unemployment = this.data.unemployment || {};
        this.data.custom = this.data.custom || {};

        // Save and refresh UI
        this.saveToLocalStorage();
        this.populateFields();
        this.populateProfileSelector();
        this.loadCustomFields();
        this.loadCoverLetters();
        this.loadCoverLetterTemplates();
        this.updateDataPreview();
        this.updateExportPreview();
        this.updateProfileStats();
        this.updateProfileDisplay();

        // Force UI refresh
        setTimeout(() => {
          this.addCopyButtonsToTextareas();
          // Redirect to profile page/tab
          this.switchTab('profiles');
        }, 200);
      } catch (error) {
        console.error('Import error:', error);
        alert(
          'Error importing profile. Please check that this is a valid JSON file exported from this application.',
        );
      }
    };

    reader.readAsText(file);
    event.target.value = '';
  }

  // Import/Export functionality
  uploadData(event) {
    const file = event ? event.target.files[0] : null;

    if (!file) {
      alert('Please select a file to upload');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);

        // If this is a resume import (not a full backup), create a new profile named after job title
        if (!data.profiles) {
          // If importing into an existing profile, do not set name/description
          if (this.currentProfile && this.profiles[this.currentProfile]) {
            // ... existing code ...
            this.loadProfileData();
            this.updateProfileDisplay();
          } else {
            // Use job title from resume header or fallback
            let profileName =
              data.personal && data.personal.title ? data.personal.title : 'Imported Profile';
            // Ensure unique profile name
            let baseName = profileName;
            let counter = 2;
            while (this.profiles[profileName]) {
              profileName = `${baseName} (${counter})`;
              counter++;
            }
            const profileDescription = data.professionalSummary || '';
            this.profiles[profileName] = {
              name: profileName,
              description: profileDescription,
              experience: data.experience || [],
              skills: data.skills || {},
              professionalSummary: data.professionalSummary || '',
              createdAt: new Date().toISOString(),
              lastModified: new Date().toISOString(),
            };
            if (data.professionalSummary) {
              this.profiles[profileName].description = data.professionalSummary;
            }
            this.currentProfile = profileName;
            this.loadProfileData();
            this.updateProfileDisplay();
            // ... existing code ...
            // Add this after setting this.currentProfile = profileName;
            if (data.professionalSummary) {
              this.profiles[profileName].description = data.professionalSummary;
            }
            // ... existing code ...
          }
        } else {
          // Full data export
          this.profiles = data.profiles;
          this.data = data.sharedData || {};
          this.customFields = data.customFields || {};
          this.coverLetters = data.coverLetters || {};
          this.coverLetterTemplates = data.coverLetterTemplates || {};

          // Set current profile to first available
          const profileNames = Object.keys(this.profiles);
          if (profileNames.length > 0) {
            this.currentProfile = profileNames[0];
            this.loadProfileData();
          }
        }

        this.saveToLocalStorage();
        this.populateFields();
        this.populateProfileSelector();
        this.loadCustomFields();
        this.loadCoverLetters();
        this.loadCoverLetterTemplates();
        this.updateDataPreview();
        this.updateExportPreview();
        this.updateProfileStats();
        this.updateProfileDisplay();

        this.showToast('Data imported successfully!', 'success');

        // Redirect to profile page/tab
        setTimeout(() => {
          this.switchTab('profiles');
        }, 100);
      } catch (error) {
        console.error('Import error:', error);
        alert('Error importing data. Please check the file format.');
      }
    };

    reader.readAsText(file);
    if (event) {
      event.target.value = '';
    }
  }

  displayExtractedDataPreview(extractedData) {
    // Find or create preview container
    let previewContainer = document.getElementById('extractedDataPreview');
    if (!previewContainer) {
      previewContainer = document.createElement('div');
      previewContainer.id = 'extractedDataPreview';
      previewContainer.className = 'extracted-data-preview mt-4';

      const importTab = document.getElementById('import-tab');
      if (importTab) {
        importTab.appendChild(previewContainer);
      }
    }

    let html = `
            <div class="card">
                <div class="card-header bg-success text-white">
                    <h5 class="mb-0"><i class="fas fa-eye"></i> Extracted Resume Data Preview</h5>
                </div>
                <div class="card-body">
                    <div class="alert alert-info">
                        <strong>Preview Only:</strong> This data has been extracted from your resume. Review it below and use the "Apply" buttons to import sections you want to keep.
                    </div>
        `;

    // Personal Information
    if (extractedData.personal && Object.keys(extractedData.personal).length > 0) {
      html += `
                <div class="mb-4">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <h6 class="mb-0"><i class="fas fa-user"></i> Personal Information</h6>
                        <button class="btn btn-sm btn-primary" onclick="app.applyExtractedData('personal')">Apply Personal Info</button>
                    </div>
                    <div class="row">
            `;

      Object.entries(extractedData.personal).forEach(([key, value]) => {
        if (value) {
          html += `
                        <div class="col-md-6">
                            <strong>${key.charAt(0).toUpperCase() + key.slice(1)}:</strong> ${value}
                        </div>
                    `;
        }
      });

      html += `</div></div>`;
    }

    // Work Experience
    if (extractedData.experience && extractedData.experience.length > 0) {
      html += `
                <div class="mb-4">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <h6 class="mb-0"><i class="fas fa-briefcase"></i> Work Experience (${extractedData.experience.length} entries)</h6>
                        <button class="btn btn-sm btn-primary" onclick="app.applyExtractedData('experience')">Apply Work Experience</button>
                    </div>
            `;

      extractedData.experience.forEach((exp, index) => {
        html += `
                    <div class="card mb-2">
                        <div class="card-body py-2">
                            <h6 class="card-title mb-1">${exp.jobTitle || 'N/A'} at ${exp.company || 'N/A'}</h6>
                            <p class="card-text text-muted small mb-1">${exp.startDate || 'N/A'} - ${exp.endDate || 'N/A'}</p>
                            ${exp.description ? `<p class="card-text small">${exp.description.substring(0, 200)}${exp.description.length > 200 ? '...' : ''}</p>` : ''}
                        </div>
                    </div>
                `;
      });

      html += `</div>`;
    }

    // Education
    if (extractedData.education && extractedData.education.length > 0) {
      html += `
                <div class="mb-4">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <h6 class="mb-0"><i class="fas fa-graduation-cap"></i> Education (${extractedData.education.length} entries)</h6>
                        <button class="btn btn-sm btn-primary" onclick="app.applyExtractedData('education')">Apply Education</button>
                    </div>
            `;

      extractedData.education.forEach((edu, index) => {
        html += `
                    <div class="card mb-2">
                        <div class="card-body py-2">
                            <h6 class="card-title mb-1">${edu.degree || 'N/A'}</h6>
                            <p class="card-text text-muted small">${edu.school || 'N/A'} - ${edu.graduationDate || 'N/A'}</p>
                        </div>
                    </div>
                `;
      });

      html += `</div>`;
    }

    // Skills
    if (extractedData.skills && Object.keys(extractedData.skills).length > 0) {
      html += `
                <div class="mb-4">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <h6 class="mb-0"><i class="fas fa-cogs"></i> Skills (${Object.keys(extractedData.skills).length} categories)</h6>
                        <button class="btn btn-sm btn-primary" onclick="app.applyExtractedData('skills')">Apply Skills</button>
                    </div>
            `;

      Object.entries(extractedData.skills).forEach(([category, skills]) => {
        const skillsList = Array.isArray(skills) ? skills.join(', ') : skills;
        html += `
                    <div class="mb-2">
                        <strong>${category}:</strong> ${skillsList}
                    </div>
                `;
      });

      html += `</div>`;
    }

    // Professional Summary
    if (extractedData.professionalSummary) {
      html += `
                <div class="mb-4">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <h6 class="mb-0"><i class="fas fa-file-alt"></i> Professional Summary</h6>
                        <button class="btn btn-sm btn-primary" onclick="app.applyExtractedData('professionalSummary')">Apply Summary</button>
                    </div>
                    <p class="text-muted">${extractedData.professionalSummary}</p>
                </div>
            `;
    }

    html += `
                    <div class="mt-4">
                        <button class="btn btn-success me-2" onclick="app.applyAllExtractedData()">
                            <i class="fas fa-check-double"></i> Apply All Data
                        </button>
                        <button class="btn btn-secondary" onclick="app.clearExtractedDataPreview()">
                            <i class="fas fa-times"></i> Clear Preview
                        </button>
                    </div>
                </div>
            </div>
        `;

    previewContainer.innerHTML = html;

    // Store extracted data for applying
    this.extractedResumeData = extractedData;

    // Scroll to preview
    previewContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  applyExtractedData(section) {
    if (!this.extractedResumeData) return;

    switch (section) {
      case 'personal':
        if (this.extractedResumeData.personal) {
          this.data.personal = { ...this.data.personal, ...this.extractedResumeData.personal };
          this.populateFields();
          this.showToast('Personal information applied!', 'success');
        }
        break;

      case 'experience':
        if (this.extractedResumeData.experience) {
          this.data.experience = [...this.extractedResumeData.experience];
          this.renderExperienceEntries();
          this.showToast('Work experience applied!', 'success');
        }
        break;

      case 'education':
        if (this.extractedResumeData.education) {
          this.data.education = [...this.extractedResumeData.education];
          this.renderEducationEntries();
          this.showToast('Education applied!', 'success');
        }
        break;

      case 'skills':
        if (this.extractedResumeData.skills) {
          this.data.skills = { ...this.extractedResumeData.skills };
          this.renderSkillsEntries();
          this.showToast('Skills applied!', 'success');
        }
        break;

      // case 'professionalSummary':
      //   if (this.extractedResumeData.professionalSummary) {
      //     this.data.professionalSummary = this.extractedResumeData.professionalSummary;

      //     // Add to custom fields if not already there
      //     const summaryFieldId = 'professional_summary';
      //     if (!this.customFields[summaryFieldId]) {
      //       this.customFields[summaryFieldId] = {
      //         name: 'Professional Summary',
      //         description:
      //           'A brief overview of your professional background and key qualifications',
      //         createdAt: new Date().toISOString(),
      //       };
      //     }
      //     this.data.custom[summaryFieldId] = this.extractedResumeData.professionalSummary;

      //     this.renderCustomFields();
      //     this.populateFields();
      //     this.showToast('Professional summary applied!', 'success');
      //   }
      // break;
    }

    this.collectData();
    this.saveToLocalStorage();
    this.updateDataPreview();
    this.updateExportPreview();
  }

  applyAllExtractedData() {
    if (!this.extractedResumeData) return;

    this.applyExtractedData('personal');
    this.applyExtractedData('experience');
    this.applyExtractedData('education');
    this.applyExtractedData('skills');
    this.applyExtractedData('professionalSummary');

    this.showToast('All extracted data applied successfully!', 'success');
  }

  clearExtractedDataPreview() {
    const previewContainer = document.getElementById('extractedDataPreview');
    if (previewContainer) {
      previewContainer.remove();
    }
    this.extractedResumeData = null;
  }

  saveDataToServer() {
    this.collectData();

    const dataToSave = {
      profiles: this.profiles,
      currentProfile: this.currentProfile,
      sharedData: {
        personal: this.data.personal,
        education: this.data.education,
        government: this.data.government,
        unemployment: this.data.unemployment,
      },
      customFields: this.customFields,
      custom: this.data.custom,
      coverLetters: this.coverLetters,
      coverLetterTemplates: this.coverLetterTemplates,
      timestamp: new Date().toISOString(),
    };

    fetch('/api/save-data', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(dataToSave),
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.success) {
          this.showToast('Data saved to server successfully!', 'success');
        } else {
          this.showToast('Failed to save data to server', 'error');
        }
      })
      .catch((error) => {
        console.error('Save error:', error);
        this.showToast('Error saving data to server', 'error');
      });
  }

  loadDataFromServer() {
    // Show file picker for server files
    fetch('/api/list-files')
      .then((response) => response.json())
      .then((data) => {
        if (data.files && data.files.length > 0) {
          let fileList = 'Select a file to load:\n\n';
          data.files.forEach((file, index) => {
            fileList += `${index + 1}. ${file.name} (${new Date(file.modified).toLocaleString()})\n`;
          });

          const selection = prompt(fileList + '\nEnter the number of the file to load:');
          if (selection) {
            const fileIndex = parseInt(selection) - 1;
            if (fileIndex >= 0 && fileIndex < data.files.length) {
              this.loadSpecificFile(data.files[fileIndex].name);
            }
          }
        } else {
          alert('No saved files found on server');
        }
      })
      .catch((error) => {
        console.error('List files error:', error);
        this.showToast('Error loading file list', 'error');
      });
  }

  loadSpecificFile(filename) {
    fetch(`/api/load-data/${filename}`)
      .then((response) => response.json())
      .then((data) => {
        if (data.success && data.data) {
          // Import the loaded data
          const importedData = data.data;

          this.profiles = importedData.profiles || {};
          this.currentProfile = importedData.currentProfile || null;
          this.data = importedData.sharedData || {};
          this.customFields = importedData.customFields || {};
          this.data.custom = importedData.custom || {};
          this.coverLetters = importedData.coverLetters || {};
          this.coverLetterTemplates = importedData.coverLetterTemplates || {};

          // Load profile data if current profile exists
          if (this.currentProfile && this.profiles[this.currentProfile]) {
            this.loadProfileData();
          }

          this.saveToLocalStorage();
          this.populateFields();
          this.populateProfileSelector();
          this.loadCustomFields();
          this.loadCoverLetters();
          this.loadCoverLetterTemplates();
          this.updateDataPreview();
          this.updateExportPreview();
          this.updateProfileStats();
          this.updateProfileDisplay();

          this.showToast('Data loaded from server successfully!', 'success');
        } else {
          this.showToast('Failed to load data from server', 'error');
        }
      })
      .catch((error) => {
        console.error('Load error:', error);
        this.showToast('Error loading data from server', 'error');
      });
  }

  exportData() {
    this.collectData();

    const exportOptions = {
      personal: document.getElementById('exportPersonal')?.checked ?? true,
      experience: document.getElementById('exportExperience')?.checked ?? true,
      education: document.getElementById('exportEducation')?.checked ?? true,
      skills: document.getElementById('exportSkills')?.checked ?? true,
      government: document.getElementById('exportGovernment')?.checked ?? true,
      unemployment: document.getElementById('exportUnemployment')?.checked ?? true,
      customFields: document.getElementById('exportCustomFields')?.checked ?? true,
      coverLetters: document.getElementById('exportCoverLetters')?.checked ?? true,
      templates: document.getElementById('exportTemplates')?.checked ?? true,
    };

    const profileSelector = document.getElementById('exportProfileSelector');
    const selectedProfiles = Array.from(profileSelector?.selectedOptions || []).map(
      (option) => option.value,
    );

    let dataToExport = {};

    if (selectedProfiles.includes('all') || selectedProfiles.length === 0) {
      // Export all profiles
      dataToExport = {
        profiles: this.profiles,
        currentProfile: this.currentProfile,
        sharedData: {},
        customFields: exportOptions.customFields ? this.customFields : {},
        custom: exportOptions.customFields ? this.data.custom : {},
        coverLetters: exportOptions.coverLetters ? this.coverLetters : {},
        coverLetterTemplates: exportOptions.templates ? this.coverLetterTemplates : {},
        exportedAt: new Date().toISOString(),
      };

      // Add shared data based on options (remove personal)
      if (exportOptions.education) dataToExport.sharedData.education = this.data.education;
      if (exportOptions.government) dataToExport.sharedData.government = this.data.government;
      if (exportOptions.unemployment) dataToExport.sharedData.unemployment = this.data.unemployment;
    } else {
      // Export selected profiles only
      const selectedProfilesData = {};
      selectedProfiles.forEach((profileName) => {
        if (this.profiles[profileName]) {
          const profile = this.profiles[profileName];
          selectedProfilesData[profileName] = {
            ...profile,
            experience: exportOptions.experience ? profile.experience : [],
            skills: exportOptions.skills ? profile.skills : {},
          };
        }
      });

      dataToExport = {
        profileName: selectedProfiles.length === 1 ? selectedProfiles[0] : 'Multiple Profiles',
        profiles: selectedProfilesData,
        exportedAt: new Date().toISOString(),
      };

      // Add shared data (remove personal)
      if (exportOptions.education) dataToExport.education = this.data.education;
      if (exportOptions.government) dataToExport.government = this.data.government;
      if (exportOptions.unemployment) dataToExport.unemployment = this.data.unemployment;
      if (exportOptions.customFields) {
        dataToExport.customFields = this.customFields;
        dataToExport.custom = this.data.custom;
      }
      if (exportOptions.coverLetters) dataToExport.coverLetters = this.coverLetters;
      if (exportOptions.templates) dataToExport.coverLetterTemplates = this.coverLetterTemplates;
    }

    // Create and download file
    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `job-auto-filler-data-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    URL.revokeObjectURL(url);
    document.body.removeChild(a);

    this.showToast('Data exported successfully!', 'success');
  }

  exportChromeExtensionData() {
    this.collectData();

    // Format data for Chrome Extension
    const chromeExtensionData = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      profiles: {},
      sharedData: {
        personal: this.data.personal || {},
        education: this.data.education || [],
        government: this.data.government || {},
        unemployment: this.data.unemployment || {},
        customFields: this.customFields || {},
        custom: this.data.custom || {},
      },
      coverLetters: this.coverLetters || {},
      coverLetterTemplates: this.coverLetterTemplates || {},
    };

    // Add all profiles with their specific data
    Object.entries(this.profiles).forEach(([profileName, profile]) => {
      chromeExtensionData.profiles[profileName] = {
        name: profile.name,
        description: profile.description || '',
        experience: profile.experience || [],
        skills: profile.skills || {},
        professionalSummary: profile.professionalSummary || '',
        resumeFiles: profile.resumeFiles
          ? profile.resumeFiles.map((file) => ({
              filename: file.filename,
              originalName: file.originalName,
              downloadUrl: `/download-resume-file/${file.filename}`,
            }))
          : [],
        createdAt: profile.createdAt,
        lastModified: profile.lastModified,
      };
    });

    // Create and download file
    const blob = new Blob([JSON.stringify(chromeExtensionData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chrome-extension-data-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    URL.revokeObjectURL(url);
    document.body.removeChild(a);

    this.showToast('Chrome Extension data exported successfully!', 'success');
  }

  exportResume(format, event) {
    this.collectData();

    if (!this.currentProfile || !this.profiles[this.currentProfile]) {
      this.showToast('Please select a profile to export resume', 'error');
      return;
    }

    const profile = this.profiles[this.currentProfile];

    // Ensure skills are sent as newline-separated strings
    const skills = {};
    Object.entries(profile.skills || {}).forEach(([category, value]) => {
      skills[category] = Array.isArray(value) ? value.join('\n') : value;
    });

    // Prepare data for export including professional summary
    const exportData = {
      personal: this.data.personal || {},
      experience: profile.experience || [],
      education: this.data.education || [],
      skills: skills,
      professionalSummary: profile.professionalSummary || '',
      government: this.data.government || {},
      unemployment: this.data.unemployment || {},
      custom: this.data.custom || {},
    };

    // Set loading state for the button
    const button = event ? event.target : document.getElementById(`export${format.toUpperCase()}`);
    if (button) {
      const originalText = button.innerHTML;
      button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Exporting...';
      button.disabled = true;

      // Reset button after export
      setTimeout(() => {
        button.innerHTML = originalText;
        button.disabled = false;
      }, 3000);
    }

    // Send to server for processing
    fetch(`/api/export/${format}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(exportData),
    })
      .then((response) => {
        if (response.ok) {
          // Try to get filename from Content-Disposition header
          const disposition = response.headers.get('Content-Disposition');
          let filename = '';
          if (disposition && disposition.indexOf('filename=') !== -1) {
            filename = disposition.split('filename=')[1].replace(/['";]/g, '').trim();
          }
          return response.blob().then((blob) => ({ blob, filename }));
        }
        throw new Error('Export failed');
      })
      .then(({ blob, filename }) => {
        // Create download link
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename || 'resume.pdf';
        document.body.appendChild(a);
        a.click();
        URL.revokeObjectURL(url);
        document.body.removeChild(a);
        this.showToast(`Resume exported as ${format.toUpperCase()} successfully!`, 'success');
      })
      .catch((error) => {
        console.error('Export error:', error);
        this.showToast('Failed to export resume. Please try again.', 'error');
      });
  }

  populateExportProfileSelector() {
    const selector = document.getElementById('exportProfileSelector');
    if (!selector) return;

    selector.innerHTML = '';
    // Add 'All Profiles' option
    const allOption = document.createElement('option');
    allOption.value = 'all';
    allOption.textContent = 'All Profiles & Data';
    selector.appendChild(allOption);
    // Add each profile
    Object.keys(this.profiles).forEach((profileName) => {
      const option = document.createElement('option');
      option.value = profileName;
      option.textContent = profileName;
      selector.appendChild(option);
    });
    // Set default selection to current profile if available, else 'all'
    if (this.currentProfile && this.profiles[this.currentProfile]) {
      selector.value = this.currentProfile;
    } else {
      selector.value = 'all';
    }
  }

  updateDataPreview() {
    this.collectData();
    const previewElement = document.getElementById('jsonDataPreview');
    if (!previewElement) return;
    previewElement.innerHTML = '';
    // Get selected profile(s)
    const profileSelector = document.getElementById('exportProfileSelector');
    let selected = profileSelector ? profileSelector.value : 'all';
    let profilesToShow = [];
    if (selected === 'all') {
      profilesToShow = Object.keys(this.profiles);
    } else if (this.profiles[selected]) {
      profilesToShow = [selected];
    }
    if (profilesToShow.length === 0) {
      previewElement.textContent = 'No profile selected.';
      this.lastJsonTree = null;
      return;
    }
    // Government and unemployment field lists
    const governmentFields = [
      'workAuthorization',
      'visaSponsorship',
      'veteranStatus',
      'disabilityStatus',
      'race',
      'gender',
      'securityClearance',
      'clearanceLevel',
      'currentCompany',
      'remoteWork',
      'willingToRelocate',
      'salaryRange',
      'startDate',
    ];
    const unemploymentFields = [
      'workSearchActivities',
      'availableForWork',
      'refusedWork',
      'earnedIncome',
      'selfEmploymentIncome',
      'pensionIncome',
      'workDuringWeek',
      'schoolAttendance',
    ];
    // Build complete government/unemployment objects
    const fullGovernment = {};
    governmentFields.forEach((field) => {
      fullGovernment[field] =
        this.data.government && this.data.government[field] !== undefined
          ? this.data.government[field]
          : '';
    });
    const fullUnemployment = {};
    unemploymentFields.forEach((field) => {
      fullUnemployment[field] =
        this.data.unemployment && this.data.unemployment[field] !== undefined
          ? this.data.unemployment[field]
          : '';
    });
    // Build combined data object (remove top-level personal)
    let combinedData = {
      profiles: {},
      education: this.data.education,
      government: fullGovernment,
      unemployment: fullUnemployment,
      customFields: this.customFields,
      custom: this.data.custom,
      coverLetters: this.coverLetters,
      coverLetterTemplates: this.coverLetterTemplates,
    };
    profilesToShow.forEach((key) => {
      combinedData.profiles[key] = this.profiles[key];
    });
    const tree = jsonview.create(combinedData);
    jsonview.render(tree, previewElement);
    jsonview.expand(tree);
    this.lastJsonTree = tree;
  }

  updateExportPreview() {
    const checkboxes = document.querySelectorAll('#export-tab input[type="checkbox"]');
    if (checkboxes.length === 0) return;
    const previewElement = document.getElementById('exportDataPreview');
    if (!previewElement) return;
    let preview = '';

    const profileSelector = document.getElementById('exportProfileSelector');
    let selected = profileSelector ? profileSelector.value : 'all';
    let profilesToShow = [];
    if (selected === 'all') {
      profilesToShow = Object.keys(this.profiles);
    } else if (selected && this.profiles[selected]) {
      profilesToShow = [selected];
    }

    // Government and unemployment field lists
    const governmentFields = [
      'workAuthorization',
      'visaSponsorship',
      'veteranStatus',
      'disabilityStatus',
      'race',
      'gender',
      'securityClearance',
      'clearanceLevel',
      'currentCompany',
      'remoteWork',
      'willingToRelocate',
      'salaryRange',
      'startDate',
    ];
    const unemploymentFields = [
      'workSearchActivities',
      'availableForWork',
      'refusedWork',
      'earnedIncome',
      'selfEmploymentIncome',
      'pensionIncome',
      'workDuringWeek',
      'schoolAttendance',
    ];

    // Render all profiles (profile-specific data only)
    profilesToShow.forEach((profileKey, idx) => {
      const profile = this.profiles[profileKey];
      if (profilesToShow.length > 1) {
        preview += `<hr/><h5><i class='fas fa-user-tie'></i> Profile: ${profileKey}</h5>`;
      }
      // 1. Personal Information (profile-specific)
      const personalChecked = Array.from(checkboxes).find(
        (cb) => cb.id === 'exportPersonal' && cb.checked,
      );
      if (personalChecked) {
        if (profile.personal && Object.keys(profile.personal).length > 0) {
          preview += '<h6><i class="fas fa-user"></i> Personal Information</h6>';
          Object.entries(profile.personal).forEach(([key, value]) => {
            if (value) {
              preview += `<p><strong>${key}:</strong> ${value}</p>`;
            }
          });
        } else {
          preview +=
            '<h6><i class="fas fa-user"></i> Personal Information</h6><p class="text-muted">No data available</p>';
        }
      }
      // 2. Professional Summary
      const summary = profile.professionalSummary;
      if (summary && summary.trim()) {
        preview += '<h6><i class="fas fa-info-circle"></i> Professional Summary</h6>';
        preview += `<p>${summary}</p>`;
      }
      // 3. Work Experience
      const experienceChecked = Array.from(checkboxes).find(
        (cb) => cb.id === 'exportExperience' && cb.checked,
      );
      if (experienceChecked) {
        if (profile && profile.experience && profile.experience.length > 0) {
          preview += `<h6><i class="fas fa-briefcase"></i> Work Experience (${profile.experience.length} entries)</h6>`;
          profile.experience.forEach((exp) => {
            preview += `<p><strong>${exp.jobTitle}</strong> at ${exp.company} (${exp.startDate} - ${exp.endDate})</p>`;
          });
        } else {
          preview +=
            '<h6><i class="fas fa-briefcase"></i> Work Experience</h6><p class="text-muted">No data available</p>';
        }
      }
      // 4. Skills
      const skillsChecked = Array.from(checkboxes).find(
        (cb) => cb.id === 'exportSkills' && cb.checked,
      );
      if (skillsChecked) {
        if (profile && profile.skills && Object.keys(profile.skills).length > 0) {
          preview += `<h6><i class="fas fa-cogs"></i> Skills (${Object.keys(profile.skills).length} categories)</h6>`;
          Object.entries(profile.skills).forEach(([category, skills]) => {
            preview += `<p><strong>${category}:</strong> ${skills}</p>`;
          });
        } else {
          preview +=
            '<h6><i class="fas fa-cogs"></i> Skills</h6><p class="text-muted">No data available</p>';
        }
      }
      // 5. Education
      const educationChecked = Array.from(checkboxes).find(
        (cb) => cb.id === 'exportEducation' && cb.checked,
      );
      if (educationChecked) {
        if (this.data.education && this.data.education.length > 0) {
          preview += `<h6><i class="fas fa-graduation-cap"></i> Education (${this.data.education.length} entries)</h6>`;
          this.data.education.forEach((edu) => {
            preview += `<p><strong>${edu.degree}</strong> from ${edu.school} (${edu.graduationDate})</p>`;
          });
        } else {
          preview +=
            '<h6><i class="fas fa-graduation-cap"></i> Education</h6><p class="text-muted">No data available</p>';
        }
      }
    });
    // After all profiles, render person-level data once
    checkboxes.forEach((checkbox) => {
      if (checkbox.checked) {
        const section = checkbox.id.replace('export', '').toLowerCase();
        switch (section) {
          case 'government': {
            // Always show all government fields
            const fullGovernment = {};
            governmentFields.forEach((field) => {
              fullGovernment[field] =
                this.data.government && this.data.government[field] !== undefined
                  ? this.data.government[field]
                  : '';
            });
            preview += `<h6><i class="fas fa-building"></i> Government Compliance</h6>`;
            Object.entries(fullGovernment).forEach(([key, value]) => {
              preview += `<p><strong>${key}:</strong> ${value}</p>`;
            });
            break;
          }
          case 'unemployment': {
            // Always show all unemployment fields
            const fullUnemployment = {};
            unemploymentFields.forEach((field) => {
              fullUnemployment[field] =
                this.data.unemployment && this.data.unemployment[field] !== undefined
                  ? this.data.unemployment[field]
                  : '';
            });
            preview += `<h6><i class="fas fa-hand-holding-usd"></i> Unemployment Benefits</h6>`;
            Object.entries(fullUnemployment).forEach(([key, value]) => {
              preview += `<p><strong>${key}:</strong> ${value}</p>`;
            });
            break;
          }
          case 'customfields':
            if (Object.keys(this.customFields).length > 0) {
              preview += `<h6><i class="fas fa-pencil-alt"></i> Custom Fields</h6>`;
              Object.entries(this.customFields).forEach(([fieldId, field]) => {
                preview += `<p><strong>${field.name}:</strong> ${field.description}</p>`;
              });
            } else {
              preview +=
                '<h6><i class="fas fa-pencil-alt"></i> Custom Fields</h6><p class="text-muted">No data available</p>';
            }
            break;
          case 'coverletters':
            if (Object.keys(this.coverLetters).length > 0) {
              preview += `<h6><i class="fas fa-envelope"></i> Cover Letters</h6>`;
              Object.entries(this.coverLetters).forEach(([letterId, letter]) => {
                preview += `<p><strong>${letter.name}:</strong> ${letter.description}</p>`;
              });
            } else {
              preview +=
                '<h6><i class="fas fa-envelope"></i> Cover Letters</h6><p class="text-muted">No data available</p>';
            }
            break;
          case 'templates':
            if (Object.keys(this.coverLetterTemplates).length > 0) {
              preview += `<h6><i class="fas fa-file-alt"></i> Cover Letter Templates</h6>`;
              Object.entries(this.coverLetterTemplates).forEach(([templateId, template]) => {
                preview += `<p><strong>${template.name}:</strong> ${template.description}</p>`;
              });
            } else {
              preview +=
                '<h6><i class="fas fa-file-alt"></i> Cover Letter Templates</h6><p class="text-muted">No data available</p>';
            }
            break;
        }
      }
    });
    if (profilesToShow.length === 0) {
      preview = '<p class="text-muted">No profile selected or available for preview.</p>';
    }
    previewElement.innerHTML = preview;
    console.log('[ExportPreview] Preview HTML set:', preview);
  }

  // Utility functions
  showToast(message, type = 'info') {
    // Create toast container if it doesn't exist
    let toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) {
      toastContainer = document.createElement('div');
      toastContainer.id = 'toastContainer';
      toastContainer.className = 'position-fixed top-0 end-0 p-3';
      toastContainer.style.zIndex = '1055';
      document.body.appendChild(toastContainer);
    }

    // Create toast element
    const toastId = 'toast-' + Date.now();
    const toastHtml = `
            <div id="${toastId}" class="toast" role="alert" aria-live="assertive" aria-atomic="true">
                <div class="toast-header bg-${type === 'error' ? 'danger' : type === 'success' ? 'success' : type === 'warning' ? 'warning' : 'primary'} text-white">
                    <i class="fas fa-${type === 'error' ? 'exclamation-triangle' : type === 'success' ? 'check' : type === 'warning' ? 'exclamation-triangle' : 'info-circle'} me-2"></i>
                    <strong class="me-auto">${type === 'error' ? 'Error' : type === 'success' ? 'Success' : type === 'warning' ? 'Warning' : 'Info'}</strong>
                    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="toast" aria-label="Close"></button>
                </div>
                <div class="toast-body">
                    ${message}
                </div>
            </div>
        `;

    toastContainer.insertAdjacentHTML('beforeend', toastHtml);

    // Initialize and show toast
    const toastElement = document.getElementById(toastId);
    const toast = new bootstrap.Toast(toastElement, { delay: 4000 });
    toast.show();

    // Remove toast element after it's hidden
    toastElement.addEventListener('hidden.bs.toast', () => {
      toastElement.remove();
    });
  }

  // Add a new method to apply all extracted data at once:
  applyExtractedResumeData(extractedData) {
    console.log('applyExtractedResumeData called with:', extractedData);
    if (!extractedData) return;
    // Personal Info
    const allPersonalFields = [
      'firstName',
      'lastName',
      'email',
      'phone',
      'address',
      'city',
      'state',
      'zipCode',
      'linkedin',
      'website',
    ];
    const extractedPersonal = { ...(extractedData.personal || {}) };
    if (extractedPersonal.portfolio && !extractedPersonal.website) {
      extractedPersonal.website = extractedPersonal.portfolio;
    }
    const newPersonal = {};
    allPersonalFields.forEach((field) => {
      newPersonal[field] =
        extractedPersonal && extractedPersonal[field] !== undefined ? extractedPersonal[field] : '';
    });
    this.data.personal = newPersonal;
    if (this.currentProfile && this.profiles[this.currentProfile]) {
      this.profiles[this.currentProfile].personal = { ...newPersonal };
    }
    if (
      extractedData.personal &&
      extractedData.personal.title &&
      this.currentProfile &&
      this.profiles[this.currentProfile]
    ) {
      this.profiles[this.currentProfile].name = extractedData.personal.title;
      // Update all UI elements that show the profile title
      const profileTitleElement = document.getElementById('profileTitle');
      if (profileTitleElement) profileTitleElement.value = extractedData.personal.title;
      const profileSelector = document.getElementById('profileSelector');
      if (profileSelector) {
        const options = profileSelector.options;
        for (let i = 0; i < options.length; i++) {
          if (options[i].value === this.currentProfile) {
            options[i].text = extractedData.personal.title;
          }
        }
      }
      const currentProfileName = document.getElementById('currentProfileName');
      if (currentProfileName) currentProfileName.textContent = extractedData.personal.title;
      console.log('Profile name set to:', extractedData.personal.title);
    }
    // Experience
    if (extractedData.experience) {
      this.data.experience = [...extractedData.experience];
      if (this.currentProfile && this.profiles[this.currentProfile]) {
        this.profiles[this.currentProfile].experience = [...extractedData.experience];
      }
    }
    // Education
    if (extractedData.education) {
      this.data.education = [...extractedData.education];
      if (this.currentProfile && this.profiles[this.currentProfile]) {
        this.profiles[this.currentProfile].education = [...extractedData.education];
      }
    }
    // Skills
    if (extractedData.skills) {
      this.data.skills = { ...extractedData.skills };
      if (this.currentProfile && this.profiles[this.currentProfile]) {
        this.profiles[this.currentProfile].skills = { ...extractedData.skills };
      }
    }
    // Professional Summary (if present)
    if (extractedData.professionalSummary) {
      this.data.professionalSummary = extractedData.professionalSummary;
      if (this.currentProfile && this.profiles[this.currentProfile]) {
        this.profiles[this.currentProfile].professionalSummary = extractedData.professionalSummary;
        console.log('Profile professionalSummary set to:', extractedData.professionalSummary);
      }
      // // Optionally add to custom fields if you want
      // const summaryFieldId = 'professional_summary';
      // if (!this.customFields[summaryFieldId]) {
      //   this.customFields[summaryFieldId] = {
      //     name: 'Professional Summary',
      //     value: extractedData.professionalSummary,
      //   };
      // } else {
      //   this.customFields[summaryFieldId].value = extractedData.professionalSummary;
      // }
    }
    // Save and update UI
    this.saveToLocalStorage();
    this.populateFields();
    this.updateProfileStats();
    this.updateProfileDisplay();
    if (
      extractedData.professionalSummary &&
      this.currentProfile &&
      this.profiles[this.currentProfile]
    ) {
      this.profiles[this.currentProfile].description = extractedData.professionalSummary;
    }
    // Ensure all section pages are updated
    this.renderExperienceEntries();
    this.renderEducationEntries();
    this.renderSkillsEntries();
  }

  // New method to update only specific sections without replacing the entire profile
  updateProfileWithResumeData(extractedData) {
    console.log('updateProfileWithResumeData called with:', extractedData);
    if (!extractedData || !this.currentProfile || !this.profiles[this.currentProfile]) return;

    const profile = this.profiles[this.currentProfile];
    let hasChanges = false;

    // Update Personal Information (only if data exists)
    if (extractedData.personal) {
      const extractedPersonal = { ...extractedData.personal };
      if (extractedPersonal.portfolio && !extractedPersonal.website) {
        extractedPersonal.website = extractedPersonal.portfolio;
      }

      // Only update fields that have data in the extracted resume
      Object.entries(extractedPersonal).forEach(([key, value]) => {
        if (value && value.trim() !== '') {
          if (!this.data.personal) this.data.personal = {};
          this.data.personal[key] = value;
          if (!profile.personal) profile.personal = {};
          profile.personal[key] = value;
          hasChanges = true;
        }
      });
    }

    // Update Experience (replace if data exists)
    if (extractedData.experience && extractedData.experience.length > 0) {
      this.data.experience = [...extractedData.experience];
      profile.experience = [...extractedData.experience];
      hasChanges = true;
    }

    // Update Education (replace if data exists)
    if (extractedData.education && extractedData.education.length > 0) {
      this.data.education = [...extractedData.education];
      profile.education = [...extractedData.education];
      hasChanges = true;
    }

    // Update Skills (replace if data exists)
    if (extractedData.skills && Object.keys(extractedData.skills).length > 0) {
      this.data.skills = { ...extractedData.skills };
      profile.skills = { ...extractedData.skills };
      hasChanges = true;
    }

    // Update Professional Summary (only if data exists)
    if (extractedData.professionalSummary && extractedData.professionalSummary.trim() !== '') {
      this.data.professionalSummary = extractedData.professionalSummary;
      profile.professionalSummary = extractedData.professionalSummary;
      profile.description = extractedData.professionalSummary;
      hasChanges = true;
    }

    if (hasChanges) {
      // Update last modified timestamp
      profile.lastModified = new Date().toISOString();

      // Save and update UI
      this.saveToLocalStorage();
      this.populateFields();
      this.updateProfileStats();
      this.updateProfileDisplay();

      // Ensure all section pages are updated
      this.renderExperienceEntries();
      this.renderEducationEntries();
      this.renderSkillsEntries();
      this.updateDataPreview();
      this.updateExportPreview();
    }
  }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.app = new JobAutoFiller();
});

// Global functions for onclick handlers in HTML
function addExperienceEntry() {
  if (window.app) {
    window.app.addExperienceEntry();
  }
}

function addEducationEntry() {
  if (window.app) {
    window.app.addEducationEntry();
  }
}

function addSkillCategory() {
  if (window.app) {
    window.app.addSkillCategory();
  }
}

function uploadFile() {
  if (window.app) {
    window.app.uploadFile();
  }
}

function createCoverLetter() {
  if (window.app) {
    window.app.createCoverLetter();
  }
}

function exportResume(format) {
  if (window.app) {
    window.app.exportResume(format);
  }
}

function removeSkillCategory(categoryKey) {
  if (window.app) {
    window.app.removeSkillCategory(categoryKey);
  }
}

// Add global handlers for modal buttons (replace or create new)
window.handleResumeImportChoice = (action) => {
  if (action === 'replace') {
    if (window.app && window.app._pendingExtractedData) {
      window.app.updateProfileWithResumeData(window.app._pendingExtractedData);
      window.app.showToast('Resume data updated in current profile.', 'success');
    }
  } else if (action === 'new') {
    if (window.app && window.app._pendingExtractedData && window.app._pendingResumeFile) {
      // Use extracted job title header if available
      const baseName = window.app._pendingResumeFile.name.replace(/\.[^/.]+$/, '');
      const timestamp = new Date().toLocaleString();
      let suggestedName = `${baseName} (${timestamp})`;
      let uniqueName = getProfileTitleFromExtractedData(
        window.app._pendingExtractedData,
        suggestedName,
      );
      let counter = 1;
      while (window.app.profiles && window.app.profiles[uniqueName]) {
        uniqueName = `${getProfileTitleFromExtractedData(window.app._pendingExtractedData, suggestedName)} (${counter})`;
        counter++;
      }
      // Initialize new profile with extracted data if available
      const extractedPersonal = { ...(window.app._pendingExtractedData.personal || {}) };
      if (extractedPersonal.portfolio && !extractedPersonal.website) {
        extractedPersonal.website = extractedPersonal.portfolio;
      }
      const allPersonalFields = [
        'firstName',
        'lastName',
        'email',
        'phone',
        'address',
        'city',
        'state',
        'zipCode',
        'linkedin',
        'website',
      ];
      const personal = {};
      allPersonalFields.forEach((field) => {
        personal[field] =
          extractedPersonal && extractedPersonal[field] !== undefined
            ? extractedPersonal[field]
            : '';
      });
      window.app.profiles[uniqueName] = {
        name: uniqueName,
        personal,
        experience: window.app._pendingExtractedData.experience
          ? [...window.app._pendingExtractedData.experience]
          : [],
        education: window.app._pendingExtractedData.education
          ? [...window.app._pendingExtractedData.education]
          : [],
        skills: window.app._pendingExtractedData.skills
          ? { ...window.app._pendingExtractedData.skills }
          : {},
        professionalSummary: window.app._pendingExtractedData.professionalSummary || '',
        createdAt: new Date().toISOString(),
        lastModified: new Date().toISOString(),
      };
      window.app.currentProfile = uniqueName;
      window.app.storeResumeFile(window.app._pendingResumeFile, window.app._pendingExtractedData);
      window.app.populateProfileSelector();
      window.app.updateProfileDisplay();
      window.app.applyExtractedResumeData(window.app._pendingExtractedData);
      window.app.loadProfileData();
      window.app.updateProfileDisplay();

      // Ensure all sections reflect the new profile data
      window.app.renderExperienceEntries();
      window.app.renderEducationEntries();
      window.app.renderSkillsEntries();
      window.app.updateExportPreview();

      // Use the final profile title after extraction for the toast
      const finalProfileName = window.app.profiles[window.app.currentProfile]?.name || uniqueName;
      window.app.showToast(
        `Added resume as new profile and applied extracted data: ${finalProfileName}`,
        'success',
      );
    }
  }
  // Hide the modal
  const modalEl = document.getElementById('resumeImportProfileModal');
  if (modalEl) {
    const modalInstance = bootstrap.Modal.getInstance(modalEl);
    if (modalInstance) modalInstance.hide();
  }
  // Clear pending data
  if (window.app) {
    window.app._pendingResumeFile = null;
    window.app._pendingExtractedData = null;
  }
};

// Helper to get profile title from extracted data
function getProfileTitleFromExtractedData(extractedData, fallbackName) {
  if (extractedData && extractedData.personal && extractedData.personal.title) {
    return extractedData.personal.title;
  }
  return fallbackName;
}
