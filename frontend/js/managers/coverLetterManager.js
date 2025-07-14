import { PlaceholderAutocomplete } from '../utils/autocomplete.js';
import { showToast } from '../utils/ui.js';
import { getCurrentIsoTimestamp } from '../utils/utils.js';

export class CoverLetterManager {
  constructor(app) {
    this.app = app;
    this.coverLetters = {};
    this.coverLetterTemplates = {};
    this.autocomplete = new PlaceholderAutocomplete(this);
    this.loadFromLocalStorage();
    // MIGRATION: Ensure all templates use placeholders
    let changed = false;
    Object.entries(this.coverLetterTemplates).forEach(([id, template]) => {
      if (!this.hasPlaceholders(template.content)) {
        this.coverLetterTemplates[id].content = this.restorePlaceholders(template.content);
        changed = true;
      }
    });
    if (changed) {
      this.saveToLocalStorage();
    }
    // Ensure template options are populated on load
    this.populateTemplateOptions();
  }

  loadFromLocalStorage() {
    try {
      this.coverLetters = this.app.managers.unifiedStorage.getCoverLetters();
      this.coverLetterTemplates = this.app.managers.unifiedStorage.getCoverLetterTemplates();
    } catch (error) {
      console.error('Error loading cover letters from localStorage:', error);
    }
  }

  saveToLocalStorage() {
    this.app.managers.unifiedStorage.setCoverLetters(this.coverLetters);
    this.app.managers.unifiedStorage.setCoverLetterTemplates(this.coverLetterTemplates);
  }

  renderCoverLetters() {
    const container = document.getElementById('coverLettersTableBody');
    if (!container) return;

    container.innerHTML = '';

    if (Object.keys(this.coverLetters).length === 0) {
      container.innerHTML =
        '<tr><td colspan="5" class="text-center text-muted">No cover letters created yet. Click "New Cover Letter" to create one.</td></tr>';
      return;
    }

    Object.entries(this.coverLetters).forEach(([letterId, letter]) => {
      const row = document.createElement('tr');
      row.className = 'cover-letter-row';
      row.setAttribute('data-letter-id', letterId);

      const preview = letter.placeholderContent
        ? letter.placeholderContent.substring(0, 100) + '...'
        : 'No content';
      const createdDate = new Date(letter.createdAt).toLocaleDateString();
      const modifiedDate = new Date(letter.lastModified).toLocaleDateString();

      row.innerHTML = `
        <td style="text-align:center;">
          <!-- Drag handle removed -->
        </td>
        <td>
          <div class="d-flex align-items-center">
            <div>
              <strong>${letter.name}</strong>
            </div>
          </div>
        </td>
        <td>
          <small class="text-muted">${preview}</small>
        </td>
        <td>
          <small class="text-muted">${createdDate}</small>
        </td>
        <td>
          <small class="text-muted">${modifiedDate}</small>
        </td>
        <td>
          <div class="btn-group btn-group-sm">
            <button type="button" class="btn btn-outline-secondary btn-sm" onclick="app.moveCoverLetterUp('${letterId}')" title="Move Up">
              <i class="fas fa-arrow-up"></i>
            </button>
            <button type="button" class="btn btn-outline-secondary btn-sm" onclick="app.moveCoverLetterDown('${letterId}')" title="Move Down">
              <i class="fas fa-arrow-down"></i>
            </button>
            <button type="button" class="btn btn-outline-primary btn-sm" onclick="app.editItem('coverletter', '${letterId}')" title="Edit">
              <i class="fas fa-edit"></i>
            </button>
            <button type="button" class="btn btn-outline-secondary btn-sm" onclick="app.duplicateItem('coverletter', '${letterId}')" title="Duplicate">
              <i class="fas fa-copy"></i>
            </button>
            <button type="button" class="btn btn-outline-success btn-sm" onclick="app.saveAsTemplate('${letterId}')" title="Save as Template">
              <i class="fas fa-bookmark"></i>
            </button>
            <button type="button" class="btn btn-outline-danger btn-sm" onclick="app.removeCoverLetter('${letterId}')" title="Delete">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </td>
      `;
      container.appendChild(row);
    });

    // Remove drag-and-drop initialization
    // setTimeout(() => {
    //   dragAndDropManager.initializeContainer('#coverLettersTableBody', '.cover-letter-row', {
    //     handleSelector: '.drag-handle',
    //     onReorder: (draggedElement, dropTarget) => {
    //       this.updateCoverLetterOrderFromDOM();
    //       this.saveToLocalStorage();
    //       showToast('Cover letters reordered!', 'success');
    //     },
    //     canDrag: (el, e) => {
    //       return e.target.closest('input, textarea, .btn-outline-danger') === null;
    //     },
    //   });
    // }, 100);
  }

  /**
   * Update cover letter order based on current DOM position
   */
  updateCoverLetterOrderFromDOM() {
    const rows = document.querySelectorAll('#coverLettersTableBody .cover-letter-row');
    const newOrder = {};

    rows.forEach((row, index) => {
      const letterId = row.getAttribute('data-letter-id');
      if (letterId && this.coverLetters[letterId]) {
        newOrder[letterId] = this.coverLetters[letterId];
        newOrder[letterId].order = index;
      }
    });

    this.coverLetters = newOrder;
  }

  /**
   * Move cover letter up
   */
  moveCoverLetterUp(letterId) {
    const rows = document.querySelectorAll('#coverLettersTableBody .cover-letter-row');
    const currentRow = document.querySelector(`[data-letter-id="${letterId}"]`);
    if (!currentRow) return;

    const previousRow = currentRow.previousElementSibling;
    if (previousRow) {
      currentRow.parentNode.insertBefore(currentRow, previousRow);
      this.updateCoverLetterOrderFromDOM();
      this.saveToLocalStorage();
      showToast('Cover letter moved up!', 'success');
    }
  }

  /**
   * Move cover letter down
   */
  moveCoverLetterDown(letterId) {
    const rows = document.querySelectorAll('#coverLettersTableBody .cover-letter-row');
    const currentRow = document.querySelector(`[data-letter-id="${letterId}"]`);
    if (!currentRow) return;

    const nextRow = currentRow.nextElementSibling;
    if (nextRow) {
      currentRow.parentNode.insertBefore(nextRow, currentRow);
      this.updateCoverLetterOrderFromDOM();
      this.saveToLocalStorage();
      showToast('Cover letter moved down!', 'success');
    }
  }

  createCoverLetter() {
    let placeholderContent = '';
    let name = 'Untitled Cover Letter';

    // Check for a default template
    const defaultTemplateEntry = Object.entries(this.coverLetterTemplates).find(
      ([, t]) => t.isDefault,
    );
    if (defaultTemplateEntry) {
      const [defaultTemplateId, defaultTemplate] = defaultTemplateEntry;
      placeholderContent = defaultTemplate.content;
      name = `Cover Letter from ${defaultTemplate.name}`;
    }

    // Always store both contents
    const letterId = 'letter_' + Date.now();
    this.coverLetters[letterId] = {
      name: name,
      placeholderContent: placeholderContent,
      valueContent: '', // Defer placeholder replacement
      createdAt: getCurrentIsoTimestamp(),
      lastModified: getCurrentIsoTimestamp(),
    };

    this.saveToLocalStorage();
    this.renderCoverLetters();

    // Defer expensive placeholder replacement to improve performance
    setTimeout(() => {
      this.coverLetters[letterId].valueContent = this.replacePlaceholders(placeholderContent);
      this.saveToLocalStorage();
    }, 0);

    // Open the new cover letter in the modal for editing
    setTimeout(() => {
      this.editItem('coverletter', letterId);
    }, 100);

    showToast('Cover letter created!', 'success');
  }

  duplicateCoverLetter(letterId) {
    const originalLetter = this.coverLetters[letterId];
    if (!originalLetter) return;

    const newLetterId = 'letter_' + Date.now();
    this.coverLetters[newLetterId] = {
      ...originalLetter,
      name: `${originalLetter.name} (Copy)`,
      createdAt: getCurrentIsoTimestamp(),
      lastModified: getCurrentIsoTimestamp(),
    };

    this.saveToLocalStorage();
    this.renderCoverLetters();

    showToast('Cover letter duplicated!', 'success');
  }

  removeCoverLetter(letterId) {
    if (confirm('Are you sure you want to delete this cover letter?')) {
      delete this.coverLetters[letterId];
      this.saveToLocalStorage();
      this.renderCoverLetters();
      showToast('Cover letter deleted!', 'success');
    }
  }

  editCoverLetterName(letterId) {
    const currentName = this.coverLetters[letterId]?.name;
    const newName = prompt('Enter new cover letter name:', currentName);
    if (!newName || !newName.trim() || newName.trim() === currentName) {
      return;
    }

    this.coverLetters[letterId].name = newName.trim();
    this.coverLetters[letterId].lastModified = getCurrentIsoTimestamp();
    this.saveToLocalStorage();
    this.renderCoverLetters();

    showToast('Cover letter name updated!', 'success');
  }

  saveAsTemplate(letterId) {
    const letter = this.coverLetters[letterId];
    if (!letter) return;

    const templateName = prompt('Enter template name:', `${letter.name} Template`);
    if (!templateName || !templateName.trim()) {
      return;
    }

    const templateId = 'template_' + Date.now();
    // Always store with placeholders
    this.coverLetterTemplates[templateId] = {
      name: templateName.trim(),
      content: this.restorePlaceholders(letter.placeholderContent),
      createdAt: getCurrentIsoTimestamp(),
    };

    this.saveToLocalStorage();
    this.renderCoverLetterTemplates();
    this.populateTemplateSelector();

    showToast(`Template "${templateName}" saved!`, 'success');
  }

  replacePlaceholders(content) {
    // Get personal data from the current profile if available, otherwise use shared data
    let personalData = this.app.data.personal;
    if (
      this.app.currentProfile &&
      this.app.profiles[this.app.currentProfile] &&
      this.app.profiles[this.app.currentProfile].personal
    ) {
      personalData = this.app.profiles[this.app.currentProfile].personal;
    }

    // Build replacements object with both hardcoded and generic placeholders
    const replacements = {
      '[Date]': new Date().toLocaleDateString(),
      '[Your Name]': `${personalData.firstName || ''} ${personalData.lastName || ''}`.trim(),
      '[your phone number]': personalData.phone || '',
      '[your email]': personalData.email || '',
    };

    // Add generic placeholders for any JSON field
    const genericReplacements = this.getGenericPlaceholderReplacements();
    Object.assign(replacements, genericReplacements);

    // Add custom placeholders
    const customReplacements = this.getCustomPlaceholders();
    Object.assign(replacements, customReplacements);

    // Add custom fields
    if (this.app && this.app.managers.customFields) {
      Object.assign(replacements, this.app.managers.customFields.getCustomFieldValues());
    }

    // Use a more robust replacement approach to avoid infinite loops
    let result = content;
    // Replace in reverse order to avoid conflicts
    const sortedReplacements = Object.entries(replacements).sort(
      (a, b) => b[0].length - a[0].length,
    );

    for (const [placeholder, value] of sortedReplacements) {
      // Use a temporary marker to avoid conflicts
      const tempMarker = `__TEMP_${Date.now()}_${Math.random().toString(36).substr(2, 9)}__`;
      result = result.replace(
        new RegExp(placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'),
        tempMarker,
      );
      result = result.replace(new RegExp(tempMarker, 'g'), value);
    }

    return result;
  }

  getGenericPlaceholderReplacements() {
    const replacements = {};

    // Aggregate all profiles for skills
    let allProfiles = this.app.profiles || {};
    let allSkills = [];
    let categoryMap = {};
    Object.entries(allProfiles).forEach(([profileName, profile]) => {
      if (profile.skills && Array.isArray(profile.skills)) {
        profile.skills.forEach((skillCategory) => {
          if (skillCategory && skillCategory.category && skillCategory.skills) {
            // Normalize category and profile name
            const categoryName = skillCategory.category;
            const normalizedCategory = categoryName.toLowerCase().replace(/\s+/g, '_');
            const normalizedProfile = profileName
              .toLowerCase()
              .replace(/\s+|\|/g, '_')
              .replace(/[^a-z0-9_]/g, '');
            const categoryKey = `skills.${normalizedCategory}.${normalizedProfile}`;
            // Extract skills
            const extractedSkills = this.extractSkillsFromCategory(skillCategory);
            // Add category+profile-specific placeholder
            if (extractedSkills.length > 0) {
              const placeholder = `[${categoryKey}]`;
              replacements[placeholder] = Array.from(new Set(extractedSkills)).join(', ');
            }
            // Also aggregate by category (across all profiles)
            const globalCategoryKey = `skills.${normalizedCategory}`;
            if (!categoryMap[globalCategoryKey]) categoryMap[globalCategoryKey] = [];
            categoryMap[globalCategoryKey].push(...extractedSkills);
            allSkills.push(...extractedSkills);
          }
        });
      }
    });

    // Add category-specific placeholders (across all profiles)
    Object.entries(categoryMap).forEach(([categoryKey, skillsArr]) => {
      if (skillsArr.length > 0) {
        const placeholder = `[${categoryKey}]`;
        replacements[placeholder] = Array.from(new Set(skillsArr)).join(', ');
      }
    });

    // Get the current profile data or fall back to shared data for other fields
    let profileData = this.app.data;
    if (this.app.currentProfile && this.app.profiles[this.app.currentProfile]) {
      profileData = this.app.profiles[this.app.currentProfile];
    }

    // Helper function to recursively find all string values in an object
    const findStringValues = (obj, prefix = '') => {
      for (const [key, value] of Object.entries(obj)) {
        const currentPath = prefix ? `${prefix}.${key}` : key;
        if (typeof value === 'string' && value.trim()) {
          const placeholder = `[${currentPath}]`;
          replacements[placeholder] = value;
        } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
          findStringValues(value, currentPath);
        } else if (Array.isArray(value)) {
          const stringValues = value.filter((item) => typeof item === 'string' && item.trim());
          if (stringValues.length > 0) {
            const placeholder = `[${currentPath}]`;
            replacements[placeholder] = stringValues.join(', ');
          }
        }
      }
    };

    // Process all data sections except skills (handled above)
    const { skills, ...otherData } = profileData;
    findStringValues(otherData);

    // Add advanced dynamic content placeholders (from current profile)
    const advancedReplacements = this.getAdvancedDynamicReplacements(profileData);
    Object.assign(replacements, advancedReplacements);

    return replacements;
  }

  /**
   * Helper function to extract skills from a category
   * @param {Object} category - The skill category object
   * @returns {Array} Array of individual skills
   */
  extractSkillsFromCategory(category) {
    if (!category || !category.skills) return [];

    // If skills is an array, return it directly
    if (Array.isArray(category.skills)) {
      return category.skills.map((skill) => skill.trim()).filter((skill) => skill);
    }

    // If skills is a string, split by commas
    if (typeof category.skills === 'string') {
      return category.skills
        .split(',')
        .map((skill) => skill.trim())
        .filter((skill) => skill);
    }

    return [];
  }

  getAdvancedDynamicReplacements(profileData) {
    const replacements = {};

    // Dynamic experience summaries
    if (profileData.experience && Array.isArray(profileData.experience)) {
      const recentExperience = profileData.experience.slice(0, 3); // Get last 3 experiences
      const experienceSummary = recentExperience
        .map((exp) => `${exp.jobTitle || 'Position'} at ${exp.company || 'Company'}`)
        .join(', ');

      replacements['[experience.summary]'] = experienceSummary;
      replacements['[experience.count]'] = profileData.experience.length.toString();

      // Most recent job
      if (profileData.experience.length > 0) {
        const latest = profileData.experience[0];
        replacements['[experience.latest.title]'] = latest.jobTitle || '';
        replacements['[experience.latest.company]'] = latest.company || '';
        replacements['[experience.latest.duration]'] = this.calculateDuration(
          latest.startDate,
          latest.endDate,
        );
      }
    }

    // Dynamic education summaries
    if (profileData.education && Array.isArray(profileData.education)) {
      const educationSummary = profileData.education
        .map((edu) => `${edu.degree || 'Degree'} from ${edu.school || 'School'}`)
        .join(', ');

      replacements['[education.summary]'] = educationSummary;
      replacements['[education.count]'] = profileData.education.length.toString();

      // Highest degree
      if (profileData.education.length > 0) {
        const highestDegree = profileData.education[0]; // Assuming sorted by importance
        replacements['[education.highest.degree]'] = highestDegree.degree || '';
        replacements['[education.highest.school]'] = highestDegree.school || '';
        replacements['[education.highest.gpa]'] = highestDegree.gpa || '';
      }
    }

    // Dynamic skills summaries
    if (profileData.skills && Array.isArray(profileData.skills)) {
      const allSkills = profileData.skills.flatMap((category) =>
        this.extractSkillsFromCategory(category),
      );

      // Top skills (first 5)
    }

    // Personal information summaries
    if (profileData.personal) {
      const personal = profileData.personal;
      replacements['[personal.fullName]'] =
        `${personal.firstName || ''} ${personal.lastName || ''}`.trim();
      replacements['[personal.fullAddress]'] = this.formatAddress(personal);
      replacements['[personal.contact]'] = this.formatContact(personal);
    }

    // Years of experience calculation
    if (profileData.experience && Array.isArray(profileData.experience)) {
      const totalYears = this.calculateTotalExperience(profileData.experience);
      replacements['[experience.totalYears]'] = totalYears.toString();
      replacements['[experience.yearsText]'] = this.formatYearsText(totalYears);
    }

    return replacements;
  }

  calculateDuration(startDate, endDate) {
    if (!startDate) return '';

    const start = new Date(startDate);
    const end = endDate ? new Date(endDate) : new Date();

    const years = end.getFullYear() - start.getFullYear();
    const months = end.getMonth() - start.getMonth();

    let duration = '';
    if (years > 0) {
      duration += `${years} year${years > 1 ? 's' : ''}`;
      if (months > 0) duration += ` ${months} month${months > 1 ? 's' : ''}`;
    } else if (months > 0) {
      duration += `${months} month${months > 1 ? 's' : ''}`;
    } else {
      duration = 'Less than 1 month';
    }

    return duration;
  }

  calculateTotalExperience(experiences) {
    let totalMonths = 0;

    experiences.forEach((exp) => {
      if (exp.startDate) {
        const start = new Date(exp.startDate);
        const end = exp.endDate ? new Date(exp.endDate) : new Date();

        const months =
          (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
        totalMonths += Math.max(0, months);
      }
    });

    return Math.floor(totalMonths / 12);
  }

  formatYearsText(years) {
    if (years === 0) return 'less than a year';
    if (years === 1) return '1 year';
    return `${years} years`;
  }

  formatAddress(personal) {
    const parts = [personal.address, personal.city, personal.state, personal.zip].filter(
      (part) => part && part.trim(),
    );

    return parts.join(', ');
  }

  formatContact(personal) {
    const parts = [];
    if (personal.phone) parts.push(personal.phone);
    if (personal.email) parts.push(personal.email);
    return parts.join(' | ');
  }

  generateDynamicCoverLetter(jobTitle, companyName, jobDescription = '') {
    // Get current profile data
    let profileData = this.app.data;
    if (this.app.currentProfile && this.app.profiles[this.app.currentProfile]) {
      profileData = this.app.profiles[this.app.currentProfile];
    }

    // Analyze job description for key skills/requirements
    const jobKeywords = this.extractJobKeywords(jobDescription);
    const matchingSkills = this.findMatchingSkills(profileData.skills, jobKeywords);

    // Generate personalized content
    const template = this.buildDynamicTemplate(jobTitle, companyName, matchingSkills, profileData);

    return template;
  }

  extractJobKeywords(jobDescription) {
    if (!jobDescription) return [];

    // Common job keywords to look for
    const keywords = [
      'javascript',
      'python',
      'react',
      'node.js',
      'java',
      'c++',
      'sql',
      'aws',
      'docker',
      'kubernetes',
      'agile',
      'scrum',
      'leadership',
      'management',
      'communication',
      'analytics',
      'data',
      'machine learning',
      'ai',
      'frontend',
      'backend',
      'full stack',
      'devops',
      'testing',
      'qa',
      'design',
      'ux',
      'ui',
      'mobile',
      'ios',
      'android',
    ];

    const foundKeywords = [];
    const lowerDesc = jobDescription.toLowerCase();

    keywords.forEach((keyword) => {
      if (lowerDesc.includes(keyword)) {
        foundKeywords.push(keyword);
      }
    });

    return foundKeywords;
  }

  findMatchingSkills(skills, jobKeywords) {
    if (!skills || !Array.isArray(skills)) return [];

    const allSkills = skills.flatMap((category) =>
      this.extractSkillsFromCategory(category).map((skill) => skill.toLowerCase()),
    );

    return allSkills.filter((skill) =>
      jobKeywords.some((keyword) => skill.includes(keyword) || keyword.includes(skill)),
    );
  }

  buildDynamicTemplate(jobTitle, companyName, matchingSkills, profileData) {
    const personal = profileData.personal || {};
    const experience = profileData.experience || [];
    const education = profileData.education || [];

    let template = `Dear Hiring Manager,

I am writing to express my strong interest in the ${jobTitle} position at ${companyName}.`;

    // Add experience-based paragraph
    if (experience.length > 0) {
      const latestExp = experience[0];
      template += ` With my background as a ${latestExp.jobTitle || 'professional'} at ${latestExp.company || 'various companies'}, I bring ${this.calculateTotalExperience(experience)} years of relevant experience to this role.`;
    }

    // Add skills-based paragraph
    if (matchingSkills.length > 0) {
      template += ` My expertise in ${matchingSkills.slice(0, 3).join(', ')} aligns perfectly with the requirements for this position.`;
    }

    // Add education if relevant
    if (education.length > 0) {
      const highestDegree = education[0];
      template += ` I hold a ${highestDegree.degree || 'degree'} from ${highestDegree.school || 'a reputable institution'}, which has provided me with a strong foundation in this field.`;
    }

    // Add closing
    template += `

I am excited about the opportunity to contribute to ${companyName}'s success and would welcome the chance to discuss how my skills and experience can benefit your team.

[personal.fullName]
[personal.contact]
[personal.fullAddress]

[Date]`;

    return template;
  }

  createSmartTemplate() {
    return `Dear Hiring Manager,

I am writing to express my strong interest in the [Position] role at [Company Name]. With my background in [Your Field] and experience in [Relevant Skills], I am confident in my ability to contribute effectively to your team.

Throughout my career, I have developed expertise in [Key Skill 1] and [Key Skill 2], which I believe align perfectly with the requirements of this position. My experience includes [Brief Description of Relevant Experience].

I am particularly drawn to [Company Name] because of [Specific Reason - Company's Mission/Values/Projects]. I am excited about the opportunity to bring my skills and enthusiasm to your organization.

Thank you for considering my application. I look forward to discussing how my background, skills, and enthusiasm can contribute to [Company Name].

Sincerely,
[Your Name]
[Your Phone Number]
[Your Email]`;
  }

  restorePlaceholders(content) {
    // Get personal data from the current profile if available, otherwise use shared data
    let personalData = this.app.data.personal;
    if (
      this.app.currentProfile &&
      this.app.profiles[this.app.currentProfile] &&
      this.app.profiles[this.app.currentProfile].personal
    ) {
      personalData = this.app.profiles[this.app.currentProfile].personal;
    }

    const currentDate = new Date().toLocaleDateString();
    const fullName = `${personalData.firstName || ''} ${personalData.lastName || ''}`.trim();
    const phone = personalData.phone || '';
    const email = personalData.email || '';

    // Use a more robust restoration approach to avoid conflicts
    let result = content;
    const restorations = [
      { value: currentDate, placeholder: '[Date]' },
      { value: fullName, placeholder: '[Your Name]' },
      { value: phone, placeholder: '[your phone number]' },
      { value: email, placeholder: '[your email]' },
    ];

    // Add generic placeholders restoration
    const genericRestorations = this.getGenericPlaceholderRestorations();
    restorations.push(...genericRestorations);

    // Add custom placeholders restoration
    const customPlaceholders = this.getCustomPlaceholders();
    Object.entries(customPlaceholders).forEach(([placeholder, value]) => {
      if (value) {
        restorations.push({ value, placeholder });
      }
    });

    // Sort by value length (longest first) to avoid partial matches
    restorations.sort((a, b) => (b.value || '').length - (a.value || '').length);

    for (const { value, placeholder } of restorations) {
      if (value) {
        // Use a temporary marker to avoid conflicts
        const tempMarker = `__TEMP_RESTORE_${Date.now()}_${Math.random().toString(36).substr(2, 9)}__`;
        result = result.replace(
          new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'),
          tempMarker,
        );
        result = result.replace(new RegExp(tempMarker, 'g'), placeholder);
      }
    }

    return result;
  }

  getGenericPlaceholderRestorations() {
    const restorations = [];

    // Get the current profile data or fall back to shared data
    let profileData = this.app.data;
    if (this.app.currentProfile && this.app.profiles[this.app.currentProfile]) {
      profileData = this.app.profiles[this.app.currentProfile];
    }

    // Helper function to recursively find all string values in an object
    const findStringValues = (obj, prefix = '') => {
      for (const [key, value] of Object.entries(obj)) {
        const currentPath = prefix ? `${prefix}.${key}` : key;

        if (typeof value === 'string' && value.trim()) {
          // Create restoration entry for this field
          const placeholder = `[${currentPath}]`;
          restorations.push({ value, placeholder });
        } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
          // Recursively process nested objects
          findStringValues(value, currentPath);
        } else if (Array.isArray(value)) {
          // Handle arrays - join with commas for display
          const stringValues = value.filter((item) => typeof item === 'string' && item.trim());
          if (stringValues.length > 0) {
            const placeholder = `[${currentPath}]`;
            restorations.push({ value: stringValues.join(', '), placeholder });
          }
        }
      }
    };

    // Process all data sections
    findStringValues(profileData);

    return restorations;
  }

  getAvailablePlaceholders() {
    const placeholders = ['[Date]', '[Your Name]', '[your phone number]', '[your email]'];

    // Get generic placeholders
    const genericReplacements = this.getGenericPlaceholderReplacements();
    placeholders.push(...Object.keys(genericReplacements));

    // Get custom placeholders (user-defined)
    const customPlaceholders = this.getCustomPlaceholders();
    placeholders.push(...Object.keys(customPlaceholders));

    // Get custom fields
    if (this.app && this.app.managers.customFields) {
      placeholders.push(...this.app.managers.customFields.getCustomFieldPlaceholders());
    }

    // Debug: Log the placeholders to see what's available
    console.log('Available placeholders:', placeholders);
    console.log('Generic replacements:', genericReplacements);

    return placeholders.sort();
  }

  showPlaceholderHelp() {
    const placeholders = this.getAvailablePlaceholders();
    const placeholderValues = this.getPlaceholderValues();

    let helpText = '<h6>Available Placeholders:</h6><ul>';
    placeholders.forEach((placeholder) => {
      const value = placeholderValues[placeholder] || '(no data)';
      helpText += `<li><code>${placeholder}</code> → ${value}</li>`;
    });
    helpText += '</ul>';

    alert(helpText);
  }

  getPlaceholderValues() {
    const values = {};

    // Get current replacements (this includes all placeholders and their values)
    const replacements = this.getGenericPlaceholderReplacements();

    // Add basic placeholders
    let personalData = this.app.data.personal;
    if (
      this.app.currentProfile &&
      this.app.profiles[this.app.currentProfile] &&
      this.app.profiles[this.app.currentProfile].personal
    ) {
      personalData = this.app.profiles[this.app.currentProfile].personal;
    }

    values['[Date]'] = new Date().toLocaleDateString();
    values['[Your Name]'] = `${personalData.firstName || ''} ${personalData.lastName || ''}`.trim();
    values['[your phone number]'] = personalData.phone || '';
    values['[your email]'] = personalData.email || '';

    // Add generic placeholders
    Object.assign(values, replacements);

    // Add custom placeholders (user-defined)
    const customPlaceholders = this.getCustomPlaceholders();
    Object.assign(values, customPlaceholders);

    // Add custom fields
    if (this.app && this.app.managers.customFields) {
      Object.assign(values, this.app.managers.customFields.getCustomFieldValues());
    }

    return values;
  }

  showPlaceholderPreview() {
    const placeholderValues = this.getPlaceholderValues();
    let previewText = 'Current placeholder values:\n\n';

    Object.entries(placeholderValues).forEach(([placeholder, value]) => {
      previewText += `${placeholder}: ${value}\n`;
    });

    alert(previewText);
  }

  previewTemplateWithData(templateId) {
    // Find the template entry and textarea
    const templateEntries = document.querySelectorAll('.template-entry');
    let templateEntry = null;

    for (const entry of templateEntries) {
      const nameDisplay = entry.querySelector('.template-name-display');
      if (
        nameDisplay &&
        nameDisplay.getAttribute('onclick') &&
        nameDisplay.getAttribute('onclick').includes(templateId)
      ) {
        templateEntry = entry;
        break;
      }
    }

    if (!templateEntry) {
      console.error('Template entry not found for ID:', templateId);
      return;
    }

    const contentEditor = templateEntry.querySelector('.template-content-editor');
    if (!contentEditor) return;

    // Toggle between placeholder view and value view
    const isShowingPlaceholders = contentEditor.dataset.showingPlaceholders === 'true';

    if (isShowingPlaceholders) {
      // Switch to showing values - only replace actual placeholders
      const content = contentEditor.value;
      const placeholderValues = this.getPlaceholderValues();
      const replacements = [];

      // Find all placeholders in the content and create a mapping
      const placeholderRegex = /\[([^\]]+)\]/g;
      let match;
      while ((match = placeholderRegex.exec(content)) !== null) {
        const placeholder = match[0];
        const value = placeholderValues[placeholder];
        if (value) {
          replacements.push({ placeholder, value, index: match.index });
        }
      }

      // Store the replacement mapping in the textarea's dataset
      contentEditor.dataset.placeholderMappings = JSON.stringify(replacements);

      // Replace placeholders with values
      let newContent = content;
      replacements.forEach(({ placeholder, value }) => {
        newContent = newContent.replace(new RegExp(this.escapeRegex(placeholder), 'g'), value);
      });

      contentEditor.value = newContent;
      contentEditor.dataset.showingPlaceholders = 'false';
      // Update the preview button text
      const previewButton = templateEntry.querySelector('[onclick*="previewTemplateWithData"]');
      if (previewButton) {
        previewButton.innerHTML = '<i class="fas fa-eye"></i> Show Placeholders';
        previewButton.title = 'Show placeholders';
      }
    } else {
      // Switch to showing placeholders - only restore if we have stored mappings
      const mappings = contentEditor.dataset.placeholderMappings;
      if (mappings) {
        const replacements = JSON.parse(mappings);
        let newContent = contentEditor.value;

        // Restore placeholders using the stored mapping (reverse order to avoid conflicts)
        replacements.sort((a, b) => b.index - a.index);
        replacements.forEach(({ placeholder, value }) => {
          newContent = newContent.replace(new RegExp(this.escapeRegex(value), 'g'), placeholder);
        });

        contentEditor.value = newContent;
        contentEditor.removeAttribute('data-placeholder-mappings');
      }

      contentEditor.dataset.showingPlaceholders = 'true';
      // Update the preview button text
      const previewButton = templateEntry.querySelector('[onclick*="previewTemplateWithData"]');
      if (previewButton) {
        previewButton.innerHTML = '<i class="fas fa-eye"></i> Preview';
        previewButton.title = 'Preview template with current data';
      }
    }

    contentEditor.focus();
  }

  handleTemplateEditorInput(event, templateId) {
    this.autocomplete.handleInput(event, templateId);
  }

  handleTemplateEditorKeyup(event, templateId) {
    this.autocomplete.handleKeyup(event, templateId);
  }

  insertSmartTemplate(templateId) {
    const smartTemplate = this.createSmartTemplate();

    // Find the template entry and textarea
    const templateEntries = document.querySelectorAll('.template-entry');
    let templateEntry = null;

    for (const entry of templateEntries) {
      const nameDisplay = entry.querySelector('.template-name-display');
      if (
        nameDisplay &&
        nameDisplay.getAttribute('onclick') &&
        nameDisplay.getAttribute('onclick').includes(templateId)
      ) {
        templateEntry = entry;
        break;
      }
    }

    if (!templateEntry) {
      console.error('Template entry not found for ID:', templateId);
      return;
    }

    const contentEditor = templateEntry.querySelector('.template-content-editor');
    if (!contentEditor) return;

    // Insert the smart template
    contentEditor.value = smartTemplate;
    contentEditor.focus();

    // Trigger input event to update any listeners
    contentEditor.dispatchEvent(new Event('input'));

    showToast('Smart template inserted! Edit the placeholders to customize.', 'success');
  }

  generateCoverLetterFromJob(jobTitle, companyName, jobDescription) {
    const dynamicContent = this.generateDynamicCoverLetter(jobTitle, companyName, jobDescription);

    // Create a new cover letter with the generated content
    const letterId = 'letter_' + Date.now();
    this.coverLetters[letterId] = {
      name: `Cover Letter for ${jobTitle} at ${companyName}`,
      placeholderContent: dynamicContent,
      valueContent: dynamicContent, // Initially, valueContent is the same as placeholderContent
      createdAt: getCurrentIsoTimestamp(),
      lastModified: getCurrentIsoTimestamp(),
    };

    this.saveToLocalStorage();
    this.renderCoverLetters();

    showToast(`Dynamic cover letter created for ${jobTitle} position!`, 'success');

    return letterId;
  }

  refreshCoverLetterData(letterId) {
    const letter = this.coverLetters[letterId];
    if (!letter) {
      console.error('Cover letter not found:', letterId);
      return false;
    }

    // First, restore any placeholders that might have been replaced
    let contentWithPlaceholders = this.restorePlaceholders(letter.placeholderContent);

    // Then replace with current data
    const updatedContent = this.replacePlaceholders(contentWithPlaceholders);

    // Update the cover letter
    this.coverLetters[letterId].placeholderContent = updatedContent;
    this.coverLetters[letterId].lastModified = getCurrentIsoTimestamp();
    this.coverLetters[letterId].valueContent = updatedContent; // Also update valueContent

    this.saveToLocalStorage();
    this.renderCoverLetters();

    showToast('Cover letter data refreshed with current profile information!', 'success');
    return true;
  }

  refreshAllCoverLetters() {
    this.renderCoverLetters();
    this.renderCoverLetterTemplates();
    showToast('All cover letters refreshed!', 'success');
  }

  addCustomPlaceholder(placeholder, value) {
    // Add a custom placeholder that will be available for all future replacements
    if (!this.customPlaceholders) {
      this.customPlaceholders = {};
    }

    this.customPlaceholders[placeholder] = value;
    this.saveToLocalStorage();

    showToast(`Custom placeholder "${placeholder}" added!`, 'success');
  }

  removeCustomPlaceholder(placeholder) {
    if (this.customPlaceholders && this.customPlaceholders[placeholder]) {
      delete this.customPlaceholders[placeholder];
      this.saveToLocalStorage();
      showToast(`Custom placeholder "${placeholder}" removed!`, 'success');
    }
  }

  getCustomPlaceholders() {
    return this.customPlaceholders || {};
  }

  renderCoverLetterTemplates() {
    const container = document.getElementById('templatesTableBody');
    if (!container) return;

    container.innerHTML = '';

    if (Object.keys(this.coverLetterTemplates).length === 0) {
      container.innerHTML =
        '<tr><td colspan="5" class="text-center text-muted">No templates saved yet. Create cover letters and save them as templates for reuse.</td></tr>';
      return;
    }

    Object.entries(this.coverLetterTemplates).forEach(([templateId, template]) => {
      const row = document.createElement('tr');
      row.className = 'template-row';
      row.setAttribute('data-template-id', templateId);

      const preview = template.content ? template.content.substring(0, 100) + '...' : 'No content';
      const createdDate = new Date(template.createdAt).toLocaleDateString();
      const isDefault = template.isDefault ? 'Yes' : 'No';

      row.innerHTML = `
        <td style="text-align:center;">
          <!-- Drag handle removed -->
        </td>
        <td>
          <div class="d-flex align-items-center">
            <div>
              <strong>${template.name}</strong>
              ${template.isDefault ? ' <span class="badge bg-primary">Default</span>' : ''}
            </div>
          </div>
        </td>
        <td>
          <small class="text-muted">${preview}</small>
        </td>
        <td>
          <small class="text-muted">${createdDate}</small>
        </td>
        <td>
          <small class="text-muted">${isDefault}</small>
        </td>
        <td>
          <div class="btn-group btn-group-sm">
            <button type="button" class="btn btn-outline-secondary btn-sm" onclick="app.moveTemplateUp('${templateId}')" title="Move Up">
              <i class="fas fa-arrow-up"></i>
            </button>
            <button type="button" class="btn btn-outline-secondary btn-sm" onclick="app.moveTemplateDown('${templateId}')" title="Move Down">
              <i class="fas fa-arrow-down"></i>
            </button>
            <button type="button" class="btn btn-outline-primary btn-sm" onclick="app.editItem('template', '${templateId}')" title="Edit">
              <i class="fas fa-edit"></i>
            </button>
            <button type="button" class="btn btn-outline-secondary btn-sm" onclick="app.duplicateItem('template', '${templateId}')" title="Duplicate">
              <i class="fas fa-copy"></i>
            </button>
            <button type="button" class="btn btn-outline-success btn-sm" onclick="app.toggleDefaultTemplate('${templateId}')" title="Toggle Default">
              <i class="fas fa-star"></i>
            </button>
            <button type="button" class="btn btn-outline-danger btn-sm" onclick="app.removeTemplate('${templateId}')" title="Delete">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </td>
      `;
      container.appendChild(row);
    });

    // Remove drag-and-drop initialization
    // setTimeout(() => {
    //   dragAndDropManager.initializeContainer('#templatesTableBody', '.template-row', {
    //     handleSelector: '.drag-handle',
    //     onReorder: (draggedElement, dropTarget) => {
    //       this.updateTemplateOrderFromDOM();
    //       this.saveToLocalStorage();
    //       showToast('Templates reordered!', 'success');
    //     },
    //     canDrag: (el, e) => {
    //       return e.target.closest('input, textarea, .btn-outline-danger') === null;
    //     },
    //   });
    // }, 100);
  }

  /**
   * Update template order based on current DOM position
   */
  updateTemplateOrderFromDOM() {
    const rows = document.querySelectorAll('#templatesTableBody .template-row');
    const newOrder = {};

    rows.forEach((row, index) => {
      const templateId = row.getAttribute('data-template-id');
      if (templateId && this.coverLetterTemplates[templateId]) {
        newOrder[templateId] = this.coverLetterTemplates[templateId];
        newOrder[templateId].order = index;
      }
    });

    this.coverLetterTemplates = newOrder;
  }

  /**
   * Move template up
   */
  moveTemplateUp(templateId) {
    const currentRow = document.querySelector(`[data-template-id="${templateId}"]`);
    if (!currentRow) return;

    const previousRow = currentRow.previousElementSibling;
    if (previousRow) {
      currentRow.parentNode.insertBefore(currentRow, previousRow);
      this.updateTemplateOrderFromDOM();
      this.saveToLocalStorage();
      showToast('Template moved up!', 'success');
    }
  }

  /**
   * Move template down
   */
  moveTemplateDown(templateId) {
    const currentRow = document.querySelector(`[data-template-id="${templateId}"]`);
    if (!currentRow) return;

    const nextRow = currentRow.nextElementSibling;
    if (nextRow) {
      currentRow.parentNode.insertBefore(nextRow, currentRow);
      this.updateTemplateOrderFromDOM();
      this.saveToLocalStorage();
      showToast('Template moved down!', 'success');
    }
  }

  createCoverLetterFromTemplate(templateId) {
    const template = this.coverLetterTemplates[templateId];
    if (!template) return;

    const letterId = 'letter_' + Date.now();
    this.coverLetters[letterId] = {
      name: `Cover Letter from ${template.name}`,
      placeholderContent: template.content,
      valueContent: this.replacePlaceholders(template.content),
      createdAt: getCurrentIsoTimestamp(),
      lastModified: getCurrentIsoTimestamp(),
    };

    this.saveToLocalStorage();
    this.renderCoverLetters();

    // Open the new cover letter in the modal for editing
    setTimeout(() => {
      this.editItem('coverletter', letterId);
    }, 100);

    showToast(`Cover letter created from template "${template.name}"!`, 'success');
  }

  editTemplate(templateId) {
    // Find the template entry by looking for the card that contains the template name with this ID
    const templateEntries = document.querySelectorAll('.template-entry');
    let templateEntry = null;

    for (const entry of templateEntries) {
      const nameDisplay = entry.querySelector('.template-name-display');
      if (
        nameDisplay &&
        nameDisplay.getAttribute('onclick') &&
        nameDisplay.getAttribute('onclick').includes(templateId)
      ) {
        templateEntry = entry;
        break;
      }
    }

    if (!templateEntry) {
      console.error('Template entry not found for ID:', templateId);
      return;
    }

    const editArea = templateEntry.querySelector('.template-edit-area');
    const previewArea = templateEntry.querySelector('.template-preview-area');

    if (editArea && previewArea) {
      editArea.style.display = 'block';
      previewArea.style.display = 'none';
    }
  }

  saveTemplateEdit(templateId) {
    // Find the template entry by looking for the card that contains the template name with this ID
    const templateEntries = document.querySelectorAll('.template-entry');
    let templateEntry = null;

    for (const entry of templateEntries) {
      const nameDisplay = entry.querySelector('.template-name-display');
      if (
        nameDisplay &&
        nameDisplay.getAttribute('onclick') &&
        nameDisplay.getAttribute('onclick').includes(templateId)
      ) {
        templateEntry = entry;
        break;
      }
    }

    if (!templateEntry) {
      console.error('Template entry not found for ID:', templateId);
      return;
    }

    const contentEditor = templateEntry.querySelector('.template-content-editor');
    if (!contentEditor) return;

    this.coverLetterTemplates[templateId].content = contentEditor.value;
    this.saveToLocalStorage();
    this.renderCoverLetterTemplates();

    showToast('Template updated!', 'success');
  }

  cancelTemplateEdit(templateId) {
    // Find the template entry by looking for the card that contains the template name with this ID
    const templateEntries = document.querySelectorAll('.template-entry');
    let templateEntry = null;

    for (const entry of templateEntries) {
      const nameDisplay = entry.querySelector('.template-name-display');
      if (
        nameDisplay &&
        nameDisplay.getAttribute('onclick') &&
        nameDisplay.getAttribute('onclick').includes(templateId)
      ) {
        templateEntry = entry;
        break;
      }
    }

    if (!templateEntry) {
      console.error('Template entry not found for ID:', templateId);
      return;
    }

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

    showToast('Template name updated!', 'success');
  }

  toggleDefaultTemplate(templateId) {
    const template = this.coverLetterTemplates[templateId];
    if (!template) return;

    if (template.isDefault) {
      // Remove default status
      template.isDefault = false;
      showToast('Default template removed!', 'info');
    } else {
      // Remove default from all other templates
      Object.values(this.coverLetterTemplates).forEach((t) => (t.isDefault = false));
      // Set this template as default
      template.isDefault = true;
      showToast(`"${template.name}" set as default template!`, 'success');
    }

    // Defer expensive operations to avoid blocking the UI
    setTimeout(() => {
      this.saveToLocalStorage();
      this.renderCoverLetterTemplates();
      this.populateTemplateSelector();
    }, 0);
  }

  removeTemplate(templateId) {
    if (confirm('Are you sure you want to delete this template?')) {
      delete this.coverLetterTemplates[templateId];
      // Defer expensive operations to avoid blocking the UI
      setTimeout(() => {
        this.saveToLocalStorage();
        this.renderCoverLetterTemplates();
        this.populateTemplateSelector();
      }, 0);
      showToast('Template deleted!', 'success');
    }
  }

  populateTemplateSelector() {
    const selector = document.getElementById('templateSelect');
    if (!selector) {
      // Template selector doesn't exist in the new table layout
      return;
    }

    // Clear existing options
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
    let exportButtons = null,
      originalTexts = null;
    const letter = this.coverLetters[letterId];
    if (!letter) return;

    // Show loading state
    exportButtons = document.querySelectorAll(`[onclick*="exportCoverLetter('${letterId}'"]`);
    originalTexts = [];

    if (exportButtons && exportButtons.length) {
      exportButtons.forEach((btn, index) => {
        originalTexts[index] = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Exporting...';
        btn.disabled = true;
      });
    }

    const data = {
      name: letter.name,
      content: this.replacePlaceholders(letter.placeholderContent || ''),
      personal_data: this.app.data.personal,
    };

    fetch(`/api/export-cover-letter/${format}`, {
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

        showToast(`Cover letter exported as ${format.toUpperCase()}!`, 'success');
      })
      .catch((error) => {
        console.error('Export error:', error);
        showToast('Export failed. Please try again.', 'error');
      })
      .finally(() => {
        if (Array.isArray(exportButtons) && Array.isArray(originalTexts)) {
          exportButtons.forEach((btn, index) => {
            btn.innerHTML = originalTexts[index];
            btn.disabled = false;
          });
        }
      });
  }

  copyToClipboard(element) {
    let value = '';
    if (element.tagName === 'TEXTAREA' || element.tagName === 'INPUT') {
      value = element.value;
    } else {
      value = element.textContent;
    }
    // If this is a cover letter textarea, always use valueContent
    if (element.classList.contains('cover-letter-content')) {
      const letterId = element.id.split('-').pop();
      const letter = this.coverLetters[letterId];
      if (letter) {
        value = this.replacePlaceholders(letter.placeholderContent || '');
      }
    }
    navigator.clipboard.writeText(value).then(
      () => {
        showToast('Copied to clipboard!', 'success');
      },
      () => {
        showToast('Failed to copy.', 'error');
      },
    );
  }

  getAllCoverLetters() {
    return this.coverLetters;
  }

  getAllCoverLetterTemplates() {
    return this.coverLetterTemplates;
  }

  setCoverLetters(coverLetters) {
    this.coverLetters = coverLetters || {};
  }

  setCoverLetterTemplates(templates) {
    this.coverLetterTemplates = templates || {};
  }

  createTemplate() {
    const templateName = prompt('Enter template name:', 'New Template');
    if (!templateName || !templateName.trim()) {
      showToast('Please enter a template name', 'warning');
      return;
    }

    // Check if template name already exists
    const existingTemplate = Object.values(this.coverLetterTemplates).find(
      (template) => template.name === templateName,
    );
    if (existingTemplate) {
      showToast('A template with this name already exists', 'warning');
      return;
    }

    const templateId = 'template_' + Date.now();
    // Use smart template content by default - all templates are now smart templates
    const smartTemplate = this.createSmartTemplate();

    this.coverLetterTemplates[templateId] = {
      name: templateName,
      content: smartTemplate,
      createdAt: getCurrentIsoTimestamp(),
    };

    this.saveToLocalStorage();
    this.renderCoverLetterTemplates();
    this.populateTemplateSelector();
    this.populateTemplateOptions();

    // Open the new template in the modal for editing
    setTimeout(() => {
      this.editItem('template', templateId);
    }, 100);

    showToast('Smart template created! Edit the placeholders to customize.', 'success');
  }

  // Helper to check if content has placeholders
  hasPlaceholders(content) {
    return /\[(Your Name|Date|your phone number|your email)\]/.test(content);
  }

  // Add toggle view functionality for placeholders vs values
  togglePlaceholderView(letterId, isTemplate = false) {
    const textareaPlaceholder = document.getElementById(
      `cover-letter-content-placeholder-${letterId}`,
    );
    const textareaValue = document.getElementById(`cover-letter-content-value-${letterId}`);
    const toggleButton = document.querySelector(`[data-toggle-for="${letterId}"]`);
    if (!textareaPlaceholder || !textareaValue) return;

    const isShowingPlaceholders = textareaPlaceholder.style.display !== 'none';

    if (isShowingPlaceholders) {
      // Switch to value mode
      textareaPlaceholder.style.display = 'none';
      textareaValue.style.display = 'block';
      if (toggleButton) {
        toggleButton.textContent = 'Show Placeholders';
        toggleButton.classList.remove('btn-secondary');
        toggleButton.classList.add('btn-primary');
      }
      // Generate valueContent from placeholderContent
      const letter = this.coverLetters[letterId];
      if (letter) {
        textareaValue.value = this.replacePlaceholders(letter.placeholderContent || '');
      }
    } else {
      // Switch to placeholder mode
      textareaPlaceholder.style.display = 'block';
      textareaValue.style.display = 'none';
      if (toggleButton) {
        toggleButton.textContent = 'Show Values';
        toggleButton.classList.remove('btn-primary');
        toggleButton.classList.add('btn-secondary');
      }
    }
  }

  // Enhanced restorePlaceholders to handle all placeholder types
  restorePlaceholders(content) {
    if (!content) return content;

    let restored = content;
    const placeholderValues = this.getPlaceholderValues();

    // Replace actual values with placeholders
    Object.entries(placeholderValues).forEach(([placeholder, value]) => {
      if (value && typeof value === 'string' && value.trim()) {
        // Use regex to match whole words/phrases to avoid partial matches
        const regex = new RegExp(`\\b${this.escapeRegex(value)}\\b`, 'g');
        restored = restored.replace(regex, placeholder);
      }
    });

    return restored;
  }

  // Helper to escape regex special characters
  escapeRegex(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // Helper to get current timestamp for autocomplete module
  getCurrentIsoTimestamp() {
    return getCurrentIsoTimestamp();
  }

  // Only save placeholderContent
  saveCoverLetter(letterId, isTemplate = false) {
    if (!isTemplate && letterId && this.coverLetters[letterId]) {
      const textarea = document.getElementById(`cover-letter-content-placeholder-${letterId}`);
      if (textarea) {
        this.coverLetters[letterId].placeholderContent = textarea.value;
        this.coverLetters[letterId].lastModified = getCurrentIsoTimestamp();
        this.saveToLocalStorage();
        showToast('Cover letter saved!', 'success');
      }
    }
    // Template logic unchanged
  }

  // Update createCoverLetterEditor to use dual textarea logic
  // Update createCoverLetterEditor to include all necessary buttons
  createCoverLetterEditor(letter, isTemplate = false, letterId = null) {
    const editorId = isTemplate ? 'template-editor' : `cover-letter-editor-${letterId}`;
    const textareaId = `cover-letter-content-placeholder-${letterId}`;
    const previewId = `cover-letter-preview-${letterId}`;

    const editorHtml = `
      <div class="cover-letter-editor" id="${editorId}">
        <div class="editor-header">
          <div class="d-flex justify-content-between align-items-start mb-3">
            <h3>${isTemplate ? 'Template Editor' : 'Cover Letter Editor'}</h3>
            <div class="btn-group">
              ${
                !isTemplate
                  ? `
                <button type="button" class="btn btn-sm btn-outline-secondary" onclick="app.duplicateCoverLetter('${letterId}')" title="Duplicate">
                  <i class="fas fa-copy"></i>
                </button>
                <button type="button" class="btn btn-sm btn-outline-primary" onclick="app.saveAsTemplate('${letterId}')" title="Save as Template">
                  <i class="fas fa-bookmark"></i>
                </button>
                <button type="button" class="btn btn-sm btn-outline-success" onclick="app.refreshCoverLetterData('${letterId}')" title="Refresh with current data">
                  <i class="fas fa-sync-alt"></i>
                </button>
                <button type="button" class="btn btn-sm btn-outline-danger" onclick="app.removeCoverLetter('${letterId}')" title="Remove">
                  <i class="fas fa-times"></i>
                </button>
              `
                  : ''
              }
            </div>
          </div>
          <div class="editor-controls mb-2" id="cover-letter-controls-${letterId}">
            <button class="btn btn-sm btn-primary" onclick="app.showPreview('${letterId}')" id="preview-btn-${letterId}">
              Preview
            </button>
            <button class="btn btn-sm btn-secondary" onclick="app.showEdit('${letterId}')" id="edit-btn-${letterId}" style="display:none;">
              Edit
            </button>
            <button class="btn btn-sm btn-outline-primary" onclick="app.copyToClipboard(document.getElementById('${previewId}'))">
              Copy
            </button>
            <button class="btn btn-sm btn-outline-info" onclick="app.showPlaceholderPreview()">
              Show Available Placeholders
            </button>
          </div>
          <small class="text-muted">All changes are <b>auto-saved</b> as you type. Use placeholders like [Your Name].</small>
        </div>
        <div class="position-relative">
          <textarea 
            id="${textareaId}"
            class="form-control cover-letter-content" 
            rows="15" 
            style="display:block;"
            placeholder="Write your cover letter here... Use [placeholder] syntax for dynamic content."
            onkeydown="app.handleCoverLetterEditorKeydown(event, '${letterId}')"
            oninput="app.handleCoverLetterEditorInput(event, '${letterId}')"
            onkeyup="app.handleCoverLetterEditorKeyup(event, '${letterId}')"
          >${letter.placeholderContent || ''}</textarea>
          <textarea 
            id="${previewId}"
            class="form-control cover-letter-preview" 
            rows="15" 
            style="display:none;"
            placeholder="Preview will appear here."
            readonly
          >${this.replacePlaceholders(letter.placeholderContent || '')}</textarea>
          <div class="placeholder-autocomplete" id="autocomplete-coverletter-${letterId}" style="display: none;"></div>
        </div>
      </div>
    `;
    return editorHtml;
  }

  showPreview(letterId) {
    const textarea = document.getElementById(`cover-letter-content-placeholder-${letterId}`);
    const preview = document.getElementById(`cover-letter-preview-${letterId}`);
    const previewBtn = document.getElementById(`preview-btn-${letterId}`);
    const editBtn = document.getElementById(`edit-btn-${letterId}`);
    if (textarea && preview) {
      preview.value = this.replacePlaceholders(textarea.value);
      textarea.style.display = 'none';
      preview.style.display = 'block';
      if (previewBtn) previewBtn.style.display = 'none';
      if (editBtn) editBtn.style.display = 'inline-block';
    }
  }

  showEdit(letterId) {
    const textarea = document.getElementById(`cover-letter-content-placeholder-${letterId}`);
    const preview = document.getElementById(`cover-letter-preview-${letterId}`);
    const previewBtn = document.getElementById(`preview-btn-${letterId}`);
    const editBtn = document.getElementById(`edit-btn-${letterId}`);
    if (textarea && preview) {
      textarea.style.display = 'block';
      preview.style.display = 'none';
      if (previewBtn) previewBtn.style.display = 'inline-block';
      if (editBtn) editBtn.style.display = 'none';
    }
  }

  // Only update placeholderContent on edit
  handleCoverLetterEditorInput(event, letterId) {
    const textarea = event.target;
    if (letterId && this.coverLetters[letterId]) {
      this.coverLetters[letterId].placeholderContent = textarea.value;
      this.coverLetters[letterId].lastModified = getCurrentIsoTimestamp();
      this.saveToLocalStorage();
    }
    this.autocomplete.handleInput(event, `coverletter-${letterId}`);
  }

  handleCoverLetterEditorKeyup(event, letterId) {
    this.autocomplete.handleKeyup(event, `coverletter-${letterId}`);
  }

  handleCoverLetterEditorKeydown(event, letterId) {
    // No toggle shortcut needed in this mode
    this.autocomplete.handleKeydown(event, `coverletter-${letterId}`);
  }

  // Only save placeholderContent
  saveCoverLetter(letterId, isTemplate = false) {
    if (!isTemplate && letterId && this.coverLetters[letterId]) {
      const textarea = document.getElementById(`cover-letter-content-placeholder-${letterId}`);
      if (textarea) {
        this.coverLetters[letterId].placeholderContent = textarea.value;
        this.coverLetters[letterId].lastModified = getCurrentIsoTimestamp();
        this.saveToLocalStorage();
        showToast('Cover letter saved!', 'success');
      }
    }
    // Template logic unchanged
  }

  // When exporting or copying, always use the preview (value) version
  copyToClipboard(element) {
    let value = '';
    if (element.tagName === 'TEXTAREA' || element.tagName === 'INPUT') {
      value = element.value;
    } else {
      value = element.textContent;
    }
    // If this is a cover letter preview textarea, always use the value version
    if (element.classList.contains('cover-letter-preview')) {
      value = element.value;
    }
    navigator.clipboard.writeText(value).then(
      () => {
        showToast('Copied to clipboard!', 'success');
      },
      () => {
        showToast('Failed to copy.', 'error');
      },
    );
  }

  exportCoverLetter(letterId, format) {
    let exportButtons = null,
      originalTexts = null;
    const letter = this.coverLetters[letterId];
    if (!letter) return;

    // Show loading state
    exportButtons = document.querySelectorAll(`[onclick*="exportCoverLetter('${letterId}'"]`);
    originalTexts = [];

    if (exportButtons && exportButtons.length) {
      exportButtons.forEach((btn, index) => {
        originalTexts[index] = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Exporting...';
        btn.disabled = true;
      });
    }

    const data = {
      name: letter.name,
      content: this.replacePlaceholders(letter.placeholderContent || ''),
      personal_data: this.app.data.personal,
    };

    fetch(`/api/export-cover-letter/${format}`, {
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

        showToast(`Cover letter exported as ${format.toUpperCase()}!`, 'success');
      })
      .catch((error) => {
        console.error('Export error:', error);
        showToast('Export failed. Please try again.', 'error');
      })
      .finally(() => {
        if (Array.isArray(exportButtons) && Array.isArray(originalTexts)) {
          exportButtons.forEach((btn, index) => {
            btn.innerHTML = originalTexts[index];
            btn.disabled = false;
          });
        }
      });
  }

  // New modal editing functionality
  editItem(type, itemId) {
    const modal = new bootstrap.Modal(document.getElementById('coverLetterEditModal'));
    const modalTitle = document.getElementById('coverLetterEditModalLabel');
    const editName = document.getElementById('editName');
    const editType = document.getElementById('editType');
    const editContent = document.getElementById('editContent');
    const editPreview = document.getElementById('editPreview');
    const togglePreviewBtn = document.getElementById('togglePreviewBtn');
    const saveAsTemplateBtn = document.getElementById('saveAsTemplateBtn');
    const duplicateBtn = document.getElementById('duplicateBtn');
    const exportPdfBtn = document.getElementById('exportPdfBtn');
    const exportWordBtn = document.getElementById('exportWordBtn');
    const saveChangesBtn = document.getElementById('saveChangesBtn');

    // Set modal data based on type
    if (type === 'template') {
      const template = this.coverLetterTemplates[itemId];
      if (!template) return;

      modalTitle.textContent = 'Edit Template';
      editType.textContent = 'Template';
      editName.value = template.name;
      editContent.value = template.content || '';
      editPreview.value = this.replacePlaceholders(template.content || '');

      // Show/hide buttons based on type
      saveAsTemplateBtn.style.display = 'none';
      exportPdfBtn.style.display = 'none';
      exportWordBtn.style.display = 'none';
      duplicateBtn.style.display = 'inline-block';
    } else {
      const letter = this.coverLetters[itemId];
      if (!letter) return;

      modalTitle.textContent = 'Edit Cover Letter';
      editType.textContent = 'Cover Letter';
      editName.value = letter.name;
      editContent.value = letter.placeholderContent || '';
      editPreview.value = this.replacePlaceholders(letter.placeholderContent || '');

      // Show/hide buttons based on type
      saveAsTemplateBtn.style.display = 'inline-block';
      exportPdfBtn.style.display = 'inline-block';
      exportWordBtn.style.display = 'inline-block';
      duplicateBtn.style.display = 'inline-block';
    }

    // Store current item info for save operations
    this.currentEditItem = { type, itemId };

    // Set up event handlers
    this.setupModalEventHandlers();

    modal.show();
  }

  setupModalEventHandlers() {
    const editName = document.getElementById('editName');
    const editContent = document.getElementById('editContent');
    const editPreview = document.getElementById('editPreview');
    const togglePreviewBtn = document.getElementById('togglePreviewBtn');
    const showPlaceholdersBtn = document.getElementById('showPlaceholdersBtn');
    const saveChangesBtn = document.getElementById('saveChangesBtn');
    const duplicateBtn = document.getElementById('duplicateBtn');
    const saveAsTemplateBtn = document.getElementById('saveAsTemplateBtn');
    const exportPdfBtn = document.getElementById('exportPdfBtn');
    const exportWordBtn = document.getElementById('exportWordBtn');

    // Remove existing event listeners to prevent duplicates
    const newEditName = editName.cloneNode(true);
    const newEditContent = editContent.cloneNode(true);
    const newTogglePreviewBtn = togglePreviewBtn.cloneNode(true);
    const newShowPlaceholdersBtn = showPlaceholdersBtn.cloneNode(true);
    const newSaveChangesBtn = saveChangesBtn.cloneNode(true);
    const newDuplicateBtn = duplicateBtn.cloneNode(true);
    const newSaveAsTemplateBtn = saveAsTemplateBtn.cloneNode(true);
    const newExportPdfBtn = exportPdfBtn.cloneNode(true);
    const newExportWordBtn = exportWordBtn.cloneNode(true);

    editName.parentNode.replaceChild(newEditName, editName);
    editContent.parentNode.replaceChild(newEditContent, editContent);
    togglePreviewBtn.parentNode.replaceChild(newTogglePreviewBtn, togglePreviewBtn);
    showPlaceholdersBtn.parentNode.replaceChild(newShowPlaceholdersBtn, showPlaceholdersBtn);
    saveChangesBtn.parentNode.replaceChild(newSaveChangesBtn, saveChangesBtn);
    duplicateBtn.parentNode.replaceChild(newDuplicateBtn, duplicateBtn);
    saveAsTemplateBtn.parentNode.replaceChild(newSaveAsTemplateBtn, saveAsTemplateBtn);
    exportPdfBtn.parentNode.replaceChild(newExportPdfBtn, exportPdfBtn);
    exportWordBtn.parentNode.replaceChild(newExportWordBtn, exportWordBtn);

    // Auto-save on input
    newEditName.addEventListener('input', () => {
      this.autoSaveCurrentItem();
    });

    newEditContent.addEventListener('input', () => {
      this.autoSaveCurrentItem();
      this.autocomplete.handleInput({ target: newEditContent }, 'edit');
    });

    newEditContent.addEventListener('keyup', (event) => {
      this.autocomplete.handleKeyup(event, 'edit');
    });

    newEditContent.addEventListener('keydown', (event) => {
      this.autocomplete.handleKeydown(event, 'edit');
    });

    // Toggle preview
    newTogglePreviewBtn.addEventListener('click', () => {
      const isShowingPreview = editPreview.style.display !== 'none';
      if (isShowingPreview) {
        newEditContent.style.display = 'block';
        editPreview.style.display = 'none';
        newTogglePreviewBtn.innerHTML = '<i class="fas fa-eye"></i> Preview';
      } else {
        editPreview.value = this.replacePlaceholders(newEditContent.value);
        newEditContent.style.display = 'none';
        editPreview.style.display = 'block';
        newTogglePreviewBtn.innerHTML = '<i class="fas fa-edit"></i> Edit';
      }
    });

    // Show placeholders help
    newShowPlaceholdersBtn.addEventListener('click', () => {
      this.showPlaceholderHelp();
    });

    // Save changes
    newSaveChangesBtn.addEventListener('click', () => {
      this.saveCurrentItem();
      bootstrap.Modal.getInstance(document.getElementById('coverLetterEditModal')).hide();
    });

    // Duplicate item
    newDuplicateBtn.addEventListener('click', () => {
      this.duplicateCurrentItem();
    });

    // Save as template (only for cover letters)
    newSaveAsTemplateBtn.addEventListener('click', () => {
      if (this.currentEditItem && this.currentEditItem.type === 'coverletter') {
        this.saveCurrentItemAsTemplate();
      }
    });

    // Export buttons (only for cover letters)
    newExportPdfBtn.addEventListener('click', () => {
      if (this.currentEditItem && this.currentEditItem.type === 'coverletter') {
        this.exportCurrentItem('pdf');
      }
    });

    newExportWordBtn.addEventListener('click', () => {
      if (this.currentEditItem && this.currentEditItem.type === 'coverletter') {
        this.exportCurrentItem('docx');
      }
    });
  }

  autoSaveCurrentItem() {
    if (!this.currentEditItem) return;

    const editName = document.getElementById('editName');
    const editContent = document.getElementById('editContent');

    if (this.currentEditItem.type === 'template') {
      const template = this.coverLetterTemplates[this.currentEditItem.itemId];
      if (template) {
        template.name = editName.value;
        template.content = editContent.value;
        template.lastModified = getCurrentIsoTimestamp();
      }
    } else {
      const letter = this.coverLetters[this.currentEditItem.itemId];
      if (letter) {
        letter.name = editName.value;
        letter.placeholderContent = editContent.value;
        letter.lastModified = getCurrentIsoTimestamp();
      }
    }

    this.saveToLocalStorage();
  }

  saveCurrentItem() {
    this.autoSaveCurrentItem();
    this.renderCoverLetters();
    this.renderCoverLetterTemplates();
    this.populateTemplateOptions();
    showToast('Changes saved!', 'success');
  }

  duplicateCurrentItem() {
    if (!this.currentEditItem) return;

    const editName = document.getElementById('editName');
    const editContent = document.getElementById('editContent');

    if (this.currentEditItem.type === 'template') {
      const newTemplateId = 'template_' + Date.now();
      this.coverLetterTemplates[newTemplateId] = {
        name: editName.value + ' (Copy)',
        content: editContent.value,
        createdAt: getCurrentIsoTimestamp(),
        lastModified: getCurrentIsoTimestamp(),
      };
      this.populateTemplateOptions();
    } else {
      const letter = this.coverLetters[this.currentEditItem.itemId];
      if (!letter) return;

      const newLetterId = 'letter_' + Date.now();
      this.coverLetters[newLetterId] = {
        name: editName.value + ' (Copy)',
        placeholderContent: editContent.value,
        valueContent: letter.valueContent,
        createdAt: getCurrentIsoTimestamp(),
        lastModified: getCurrentIsoTimestamp(),
      };
    }

    this.saveToLocalStorage();
    this.renderCoverLetters();
    this.renderCoverLetterTemplates();
    showToast('Item duplicated!', 'success');
  }

  saveCurrentItemAsTemplate() {
    if (!this.currentEditItem || this.currentEditItem.type !== 'coverletter') return;

    const editName = document.getElementById('editName');
    const editContent = document.getElementById('editContent');
    const templateName = editName.value + ' Template';

    const templateId = 'template_' + Date.now();
    this.coverLetterTemplates[templateId] = {
      name: templateName,
      content: editContent.value,
      createdAt: getCurrentIsoTimestamp(),
    };

    this.saveToLocalStorage();
    this.renderCoverLetterTemplates();
    this.populateTemplateSelector();
    this.populateTemplateOptions();
    showToast(`Template "${templateName}" saved!`, 'success');
  }

  exportCurrentItem(format) {
    if (!this.currentEditItem || this.currentEditItem.type !== 'coverletter') return;

    const editName = document.getElementById('editName');
    const editContent = document.getElementById('editContent');
    const letter = this.coverLetters[this.currentEditItem.itemId];

    if (!letter) return;

    // Update the letter with current content before exporting
    letter.name = editName.value;
    letter.placeholderContent = editContent.value;

    this.exportCoverLetter(this.currentEditItem.itemId, format);
  }

  duplicateItem(type, itemId) {
    if (type === 'template') {
      const template = this.coverLetterTemplates[itemId];
      if (!template) return;

      const newTemplateId = 'template_' + Date.now();
      this.coverLetterTemplates[newTemplateId] = {
        name: template.name + ' (Copy)',
        content: template.content,
        createdAt: getCurrentIsoTimestamp(),
        lastModified: getCurrentIsoTimestamp(),
      };
      this.populateTemplateOptions();
    } else {
      const letter = this.coverLetters[itemId];
      if (!letter) return;

      const newLetterId = 'letter_' + Date.now();
      this.coverLetters[newLetterId] = {
        name: letter.name + ' (Copy)',
        placeholderContent: letter.placeholderContent,
        valueContent: letter.valueContent,
        createdAt: getCurrentIsoTimestamp(),
        lastModified: getCurrentIsoTimestamp(),
      };
    }

    this.saveToLocalStorage();
    this.renderCoverLetters();
    this.renderCoverLetterTemplates();
    showToast('Item duplicated!', 'success');
  }

  populateTemplateOptions() {
    const templateOptions = document.getElementById('templateOptions');
    if (!templateOptions) return;

    templateOptions.innerHTML = '';

    if (Object.keys(this.coverLetterTemplates).length === 0) {
      templateOptions.innerHTML =
        '<li><span class="dropdown-item-text text-muted">No templates available</span></li>';
      return;
    }

    Object.entries(this.coverLetterTemplates).forEach(([templateId, template]) => {
      const li = document.createElement('li');
      const defaultIcon = template.isDefault ? '<i class="fas fa-star text-warning"></i> ' : '';
      li.innerHTML = `
        <a class="dropdown-item" href="#" onclick="app.createCoverLetterFromTemplate('${templateId}')">
          ${defaultIcon}${template.name}
        </a>
      `;
      templateOptions.appendChild(li);
    });
  }
}
