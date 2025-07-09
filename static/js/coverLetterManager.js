import { getCurrentIsoTimestamp } from './utils.js';
import { showToast } from './ui.js';

export class CoverLetterManager {
  constructor(app) {
    this.app = app;
    this.coverLetters = {};
    this.coverLetterTemplates = {};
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
  }

  loadFromLocalStorage() {
    try {
      const savedCoverLetters = localStorage.getItem('jobAutoFillerCoverLetters');
      if (savedCoverLetters) {
        this.coverLetters = JSON.parse(savedCoverLetters);
      }

      const savedTemplates = localStorage.getItem('jobAutoFillerCoverLetterTemplates');
      if (savedTemplates) {
        this.coverLetterTemplates = JSON.parse(savedTemplates);
      }
    } catch (error) {
      console.error('Error loading cover letters from localStorage:', error);
    }
  }

  saveToLocalStorage() {
    localStorage.setItem('jobAutoFillerCoverLetters', JSON.stringify(this.coverLetters));
    localStorage.setItem(
      'jobAutoFillerCoverLetterTemplates',
      JSON.stringify(this.coverLetterTemplates),
    );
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
      letterDiv.innerHTML = this.createCoverLetterEditor(letter, false, letterId);
      container.appendChild(letterDiv);
    });
  }

  createCoverLetter() {
    const templateSelect = document.getElementById('templateSelect');
    const selectedTemplate = templateSelect ? templateSelect.value : '';

    let content = '';
    let name = 'Untitled Cover Letter';

    // If a template is selected, use it
    if (selectedTemplate && this.coverLetterTemplates[selectedTemplate]) {
      const template = this.coverLetterTemplates[selectedTemplate];
      console.log('[DEBUG] Template content before replacement:', template.content);
      if (this.hasPlaceholders(template.content)) {
        content = this.replacePlaceholders(template.content);
      } else {
        content = template.content;
      }
      console.log('[DEBUG] Content after replacement:', content);
      name = `Cover Letter from ${template.name}`;
    } else {
      // If no template is selected, check for a default template
      const defaultTemplateEntry = Object.entries(this.coverLetterTemplates).find(
        ([, t]) => t.isDefault,
      );
      if (defaultTemplateEntry) {
        const [defaultTemplateId, defaultTemplate] = defaultTemplateEntry;
        console.log(
          '[DEBUG] Default template content before replacement:',
          defaultTemplate.content,
        );
        if (this.hasPlaceholders(defaultTemplate.content)) {
          content = this.replacePlaceholders(defaultTemplate.content);
        } else {
          content = defaultTemplate.content;
        }
        console.log('[DEBUG] Content after replacement:', content);
        name = `Cover Letter from ${defaultTemplate.name}`;
      }
    }

    const letterId = 'letter_' + Date.now();
    this.coverLetters[letterId] = {
      name: name,
      content: content,
      createdAt: getCurrentIsoTimestamp(),
      lastModified: getCurrentIsoTimestamp(),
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
    const letterName = this.coverLetters[letterId]?.name;
    const confirmDelete = confirm(`Are you sure you want to delete "${letterName}"?`);
    if (!confirmDelete) {
      return;
    }

    delete this.coverLetters[letterId];
    this.saveToLocalStorage();
    this.renderCoverLetters();

    showToast('Cover letter deleted!', 'success');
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
      content: this.restorePlaceholders(letter.content),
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

    console.log('[DEBUG] Replacements to apply:', replacements);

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
          // Create placeholder for this field
          const placeholder = `[${currentPath}]`;
          replacements[placeholder] = value;
        } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
          // Recursively process nested objects
          findStringValues(value, currentPath);
        } else if (Array.isArray(value)) {
          // Handle arrays - join with commas for display
          const stringValues = value.filter((item) => typeof item === 'string' && item.trim());
          if (stringValues.length > 0) {
            const placeholder = `[${currentPath}]`;
            replacements[placeholder] = stringValues.join(', ');
          }
        }
      }
    };

    // Process all data sections
    findStringValues(profileData);

    // Add advanced dynamic content placeholders
    const advancedReplacements = this.getAdvancedDynamicReplacements(profileData);
    Object.assign(replacements, advancedReplacements);

    return replacements;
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
        category.skills ? category.skills.split(',').map((s) => s.trim()) : [],
      );

      replacements['[skills.all]'] = allSkills.join(', ');
      replacements['[skills.count]'] = allSkills.length.toString();

      // Top skills (first 5)
      const topSkills = allSkills.slice(0, 5);
      replacements['[skills.top]'] = topSkills.join(', ');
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
      category.skills ? category.skills.split(',').map((s) => s.trim().toLowerCase()) : [],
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
    const template = `Dear Hiring Manager,

I am writing to express my strong interest in the [Position] role at [Company Name]. With my background as a [experience.latest.title] at [experience.latest.company], I bring [experience.totalYears] years of experience to this position.

My expertise in [skills.top] has enabled me to [achievement placeholder]. I am particularly excited about this opportunity because [motivation placeholder].

I hold a [education.highest.degree] from [education.highest.school] and have consistently demonstrated [key strength] throughout my career.

I am confident that my combination of technical skills, [experience.summary], and passion for [industry/field] makes me an ideal candidate for this role.

I would welcome the opportunity to discuss how my background, skills, and enthusiasm would make me a valuable addition to your team.

Sincerely,
[personal.fullName]
[personal.contact]
[personal.fullAddress]

[Date]`;

    return template;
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

    // Get custom placeholders
    const customPlaceholders = this.getCustomPlaceholders();
    placeholders.push(...Object.keys(customPlaceholders));

    return placeholders.sort();
  }

  showPlaceholderHelp() {
    const placeholders = this.getAvailablePlaceholders();
    const placeholderValues = this.getPlaceholderValues();

    let helpText = 'Available placeholders with current values:\n\n';

    placeholders.forEach((placeholder) => {
      const value = placeholderValues[placeholder] || '(no data)';
      helpText += `${placeholder} = "${value}"\n`;
    });

    helpText +=
      '\nYou can use any of these placeholders in your cover letter templates. They will be automatically replaced with your profile data when creating a new cover letter.';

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

    // Add custom placeholders
    const customPlaceholders = this.getCustomPlaceholders();
    Object.assign(values, customPlaceholders);

    return values;
  }

  showPlaceholderPreview() {
    const placeholderValues = this.getPlaceholderValues();
    const placeholders = this.getAvailablePlaceholders();

    // Group placeholders by category
    const categories = {
      'Basic Information': [],
      'Personal Details': [],
      Experience: [],
      Education: [],
      Skills: [],
      'Custom Placeholders': [],
    };

    placeholders.forEach((placeholder) => {
      const value = placeholderValues[placeholder] || '(no data)';

      if (placeholder.includes('personal.')) {
        categories['Personal Details'].push({ placeholder, value });
      } else if (placeholder.includes('experience.')) {
        categories['Experience'].push({ placeholder, value });
      } else if (placeholder.includes('education.')) {
        categories['Education'].push({ placeholder, value });
      } else if (placeholder.includes('skills.')) {
        categories['Skills'].push({ placeholder, value });
      } else if (
        placeholder.startsWith('[Date]') ||
        placeholder.startsWith('[Your Name]') ||
        placeholder.startsWith('[your phone') ||
        placeholder.startsWith('[your email')
      ) {
        categories['Basic Information'].push({ placeholder, value });
      } else {
        categories['Custom Placeholders'].push({ placeholder, value });
      }
    });

    // Build the preview message
    let previewText = '📋 PLACEHOLDER DATA PREVIEW\n';
    previewText += 'Current profile data that will be used in cover letters:\n\n';

    Object.entries(categories).forEach(([category, items]) => {
      if (items.length > 0) {
        previewText += `\n🔹 ${category.toUpperCase()}:\n`;
        items.forEach(({ placeholder, value }) => {
          const displayValue = value.length > 50 ? value.substring(0, 50) + '...' : value;
          previewText += `  ${placeholder} = "${displayValue}"\n`;
        });
      }
    });

    // Add summary
    const totalPlaceholders = placeholders.length;
    const filledPlaceholders = Object.values(placeholderValues).filter(
      (v) => v && v !== '(no data)',
    ).length;

    previewText += `\n📊 SUMMARY:\n`;
    previewText += `  • Total placeholders: ${totalPlaceholders}\n`;
    previewText += `  • Placeholders with data: ${filledPlaceholders}\n`;
    previewText += `  • Empty placeholders: ${totalPlaceholders - filledPlaceholders}\n`;

    if (this.app.currentProfile) {
      previewText += `  • Current profile: ${this.app.currentProfile}\n`;
    }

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
    const textarea = event.target;
    const autocompleteDiv = document.getElementById(`autocomplete-${templateId}`);
    const cursorPos = textarea.selectionStart;
    const text = textarea.value;

    // Check if we're typing a placeholder (starting with [)
    const beforeCursor = text.substring(0, cursorPos);
    const match = beforeCursor.match(/\[([^\]]*)$/);

    if (match) {
      const partialPlaceholder = match[1];
      this.showPlaceholderAutocomplete(templateId, partialPlaceholder, textarea, cursorPos);
    } else {
      this.hidePlaceholderAutocomplete(templateId);
    }
  }

  handleTemplateEditorKeyup(event, templateId) {
    const textarea = event.target;
    const autocompleteDiv = document.getElementById(`autocomplete-${templateId}`);

    if (event.key === 'Escape') {
      this.hidePlaceholderAutocomplete(templateId);
      return;
    }

    if (
      (event.key === 'Enter' || event.key === 'Tab') &&
      autocompleteDiv.style.display !== 'none'
    ) {
      event.preventDefault();
      const selectedItem = autocompleteDiv.querySelector('.autocomplete-item.selected');
      if (selectedItem) {
        const placeholderName = selectedItem.querySelector('.placeholder-name').textContent;
        this.selectPlaceholder(templateId, placeholderName, textarea);
      }
      return;
    }

    if (event.key === 'ArrowDown' && autocompleteDiv.style.display !== 'none') {
      event.preventDefault();
      this.navigateAutocomplete(templateId, 1);
      return;
    }

    if (event.key === 'ArrowUp' && autocompleteDiv.style.display !== 'none') {
      event.preventDefault();
      this.navigateAutocomplete(templateId, -1);
      return;
    }
  }

  showPlaceholderAutocomplete(templateId, partialPlaceholder, textarea, cursorPos) {
    const autocompleteDiv = document.getElementById(`autocomplete-${templateId}`);
    const allPlaceholders = this.getAvailablePlaceholders();
    const placeholderValues = this.getPlaceholderValues();

    // Filter placeholders that match the partial input
    const matchingPlaceholders = allPlaceholders.filter((placeholder) =>
      placeholder.toLowerCase().includes(partialPlaceholder.toLowerCase()),
    );

    if (matchingPlaceholders.length === 0) {
      this.hidePlaceholderAutocomplete(templateId);
      return;
    }

    // Build autocomplete dropdown
    autocompleteDiv.innerHTML = '';
    matchingPlaceholders.forEach((placeholder, index) => {
      const item = document.createElement('div');
      item.className = `autocomplete-item p-2 ${index === 0 ? 'selected' : ''}`;
      item.style.cursor = 'pointer';

      // Get the value for this placeholder
      const value = placeholderValues[placeholder] || '(no data)';
      const displayValue = value.length > 30 ? value.substring(0, 30) + '...' : value;

      // Create the display content with placeholder and preview
      item.innerHTML = `
        <div class="placeholder-name">${placeholder}</div>
        <div class="placeholder-preview text-muted small">${displayValue}</div>
      `;

      // Check if this is a cover letter autocomplete (templateId starts with 'coverletter-')
      if (templateId.startsWith('coverletter-')) {
        const letterId = templateId.replace('coverletter-', '');
        item.onclick = () =>
          this.selectPlaceholder(templateId, placeholder, textarea, true, letterId);
      } else {
        item.onclick = () => this.selectPlaceholder(templateId, placeholder, textarea);
      }
      item.onmouseenter = () => this.selectAutocompleteItem(templateId, index);
      autocompleteDiv.appendChild(item);
    });

    // Position the autocomplete dropdown at the cursor position
    this.positionAutocompleteAtCursor(autocompleteDiv, textarea, cursorPos);
    autocompleteDiv.style.display = 'block';
  }

  positionAutocompleteAtCursor(autocompleteDiv, textarea, cursorPos) {
    // Get the textarea's computed styles
    const textareaStyles = getComputedStyle(textarea);
    const lineHeight =
      parseInt(textareaStyles.lineHeight) || parseInt(textareaStyles.fontSize) * 1.2;

    // Get the text before the cursor
    const textBeforeCursor = textarea.value.substring(0, cursorPos);
    const lines = textBeforeCursor.split('\n');
    const currentLine = lines[lines.length - 1];
    const currentLineNumber = lines.length - 1;

    // Calculate the position relative to the textarea
    const textareaRect = textarea.getBoundingClientRect();

    // Calculate horizontal position (approximate)
    const charWidth = this.getCharacterWidth(textarea);
    const horizontalOffset = currentLine.length * charWidth;

    // Calculate vertical position
    const verticalOffset = currentLineNumber * lineHeight;

    // Position the autocomplete dropdown
    let left = textareaRect.left + horizontalOffset;
    let top = textareaRect.top + verticalOffset + lineHeight;

    // Ensure the dropdown doesn't go off-screen
    const dropdownWidth = 300;
    const dropdownHeight = Math.min(200, autocompleteDiv.scrollHeight);
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;

    // Adjust horizontal position if it would go off-screen
    if (left + dropdownWidth > windowWidth) {
      left = windowWidth - dropdownWidth - 10;
    }

    // Adjust vertical position if it would go off-screen
    if (top + dropdownHeight > windowHeight) {
      top = top - dropdownHeight - lineHeight;
    }

    // Set the position
    autocompleteDiv.style.position = 'fixed';
    autocompleteDiv.style.left = left + 'px';
    autocompleteDiv.style.top = top + 'px';
    autocompleteDiv.style.width = dropdownWidth + 'px';
    autocompleteDiv.style.maxHeight = '200px';
    autocompleteDiv.style.overflowY = 'auto';
    autocompleteDiv.style.zIndex = '1000';
    autocompleteDiv.style.backgroundColor = 'white';
    autocompleteDiv.style.border = '1px solid #ccc';
    autocompleteDiv.style.borderRadius = '4px';
    autocompleteDiv.style.boxShadow = '0 2px 8px rgba(0,0,0,0.15)';

    // Add some padding for better visual appearance
    autocompleteDiv.style.padding = '4px 0';
  }

  getCharacterWidth(textarea) {
    // Create a temporary span to measure character width
    const tempSpan = document.createElement('span');
    tempSpan.style.position = 'absolute';
    tempSpan.style.visibility = 'hidden';
    tempSpan.style.fontFamily = getComputedStyle(textarea).fontFamily;
    tempSpan.style.fontSize = getComputedStyle(textarea).fontSize;
    tempSpan.style.whiteSpace = 'pre';

    document.body.appendChild(tempSpan);

    // Measure the width of a single character
    tempSpan.textContent = 'a';
    const singleCharWidth = tempSpan.offsetWidth;

    // Clean up
    document.body.removeChild(tempSpan);

    return singleCharWidth;
  }

  hidePlaceholderAutocomplete(templateId) {
    const autocompleteDiv = document.getElementById(`autocomplete-${templateId}`);
    if (autocompleteDiv) {
      autocompleteDiv.style.display = 'none';
    }
  }

  selectPlaceholder(templateId, placeholder, textarea) {
    const cursorPos = textarea.selectionStart;
    const text = textarea.value;
    const beforeCursor = text.substring(0, cursorPos);
    const afterCursor = text.substring(cursorPos);

    // Find the start of the current placeholder
    const placeholderStart = beforeCursor.lastIndexOf('[');
    if (placeholderStart === -1) return;

    // Replace the partial placeholder with the full one
    const newText = beforeCursor.substring(0, placeholderStart) + placeholder + afterCursor;
    textarea.value = newText;

    // Set cursor position after the placeholder
    const newCursorPos = placeholderStart + placeholder.length;
    textarea.setSelectionRange(newCursorPos, newCursorPos);
    textarea.focus();

    this.hidePlaceholderAutocomplete(templateId);
  }

  navigateAutocomplete(templateId, direction) {
    const autocompleteDiv = document.getElementById(`autocomplete-${templateId}`);
    const items = autocompleteDiv.querySelectorAll('.autocomplete-item');
    const currentSelected = autocompleteDiv.querySelector('.autocomplete-item.selected');
    let currentIndex = Array.from(items).indexOf(currentSelected);

    if (currentIndex === -1) currentIndex = 0;

    // Remove current selection
    if (currentSelected) {
      currentSelected.classList.remove('selected');
    }

    // Calculate new index
    let newIndex = currentIndex + direction;
    if (newIndex < 0) newIndex = items.length - 1;
    if (newIndex >= items.length) newIndex = 0;

    // Add selection to new item
    items[newIndex].classList.add('selected');
  }

  selectAutocompleteItem(templateId, index) {
    const autocompleteDiv = document.getElementById(`autocomplete-${templateId}`);
    const items = autocompleteDiv.querySelectorAll('.autocomplete-item');

    // Remove all selections
    items.forEach((item) => item.classList.remove('selected'));

    // Add selection to specified item
    if (items[index]) {
      items[index].classList.add('selected');
    }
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
      content: dynamicContent,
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
    let contentWithPlaceholders = this.restorePlaceholders(letter.content);

    // Then replace with current data
    const updatedContent = this.replacePlaceholders(contentWithPlaceholders);

    // Update the cover letter
    this.coverLetters[letterId].content = updatedContent;
    this.coverLetters[letterId].lastModified = getCurrentIsoTimestamp();

    this.saveToLocalStorage();
    this.renderCoverLetters();

    showToast('Cover letter data refreshed with current profile information!', 'success');
    return true;
  }

  refreshAllCoverLetters() {
    let updatedCount = 0;

    Object.keys(this.coverLetters).forEach((letterId) => {
      if (this.refreshCoverLetterData(letterId)) {
        updatedCount++;
      }
    });

    if (updatedCount > 0) {
      showToast(`Refreshed ${updatedCount} cover letter(s) with current data!`, 'success');
    } else {
      showToast('No cover letters needed updating.', 'info');
    }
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
    const container = document.getElementById('coverLetterTemplatesContainer');
    console.log('[TEMPLATE] renderCoverLetterTemplates called');
    if (!container) {
      console.error('[TEMPLATE] No container found for templates!');
      return;
    }

    container.innerHTML = '';
    console.log('[TEMPLATE] Current templates:', this.coverLetterTemplates);

    if (Object.keys(this.coverLetterTemplates).length === 0) {
      container.innerHTML =
        '<p class="text-muted">No templates saved yet. Create cover letters and save them as templates for reuse.</p>';
      console.log('[TEMPLATE] No templates to render.');
      return;
    }

    Object.entries(this.coverLetterTemplates).forEach(([templateId, template]) => {
      console.log('[TEMPLATE] Rendering template:', templateId, template);
      const templateDiv = document.createElement('div');
      templateDiv.className = 'template-entry card mb-3';
      templateDiv.innerHTML = `
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start mb-3">
                        <h6 class="card-title mb-0 template-name-display" onclick="app.coverLetterManager.editTemplateName('${templateId}')">${template.name}</h6>
                        <div class="btn-group">
                            <button type="button" class="btn btn-sm ${template.isDefault ? 'btn-warning' : 'btn-outline-warning'}" onclick="app.coverLetterManager.toggleDefaultTemplate('${templateId}')" title="${template.isDefault ? 'Remove Default' : 'Set as Default'}">
                                <i class="fas fa-star"></i> ${template.isDefault ? 'Default' : 'Set Default'}
                            </button>
                            <button type="button" class="btn btn-sm btn-outline-danger" onclick="app.coverLetterManager.removeTemplate('${templateId}')" title="Delete Template">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    </div>
                    <div class="template-edit-area" style="display: none;">
                        <div class="position-relative">
                            <textarea class="form-control template-content-editor" rows="8" data-showing-placeholders="true" onkeyup="app.coverLetterManager.handleTemplateEditorKeyup(event, '${templateId}')" oninput="app.coverLetterManager.handleTemplateEditorInput(event, '${templateId}')">${template.content || ''}</textarea>
                            <div class="placeholder-autocomplete" id="autocomplete-${templateId}" style="display: none;"></div>
                        </div>
                        <div class="mt-2">
                            <button type="button" class="btn btn-sm btn-success" onclick="app.coverLetterManager.saveTemplateEdit('${templateId}')">Save</button>
                            <button type="button" class="btn btn-sm btn-secondary" onclick="app.coverLetterManager.cancelTemplateEdit('${templateId}')">Cancel</button>
                            <button type="button" class="btn btn-sm btn-outline-info" onclick="app.coverLetterManager.showPlaceholderHelp()" title="Show available placeholders">
                                <i class="fas fa-question-circle"></i> Placeholders
                            </button>
                            <button type="button" class="btn btn-sm btn-outline-info" onclick="app.coverLetterManager.previewTemplateWithData('${templateId}')" title="Preview template with current data">
                                <i class="fas fa-eye"></i> Preview
                            </button>
                        </div>
                    </div>
                    <div class="template-preview-area">
                        <p class="text-muted small">${template.content ? template.content.substring(0, 150) + '...' : 'No content'}</p>
                        <button type="button" class="btn btn-sm btn-outline-primary" onclick="app.coverLetterManager.editTemplate('${templateId}')">Edit Template</button>
                    </div>
                </div>
            `;
      container.appendChild(templateDiv);
    });

    this.populateTemplateSelector();
    console.log('[TEMPLATE] Container after render:', container, container.innerHTML);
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
    // If the clicked template is already default, unset all templates (no default)
    if (this.coverLetterTemplates[templateId].isDefault) {
      Object.keys(this.coverLetterTemplates).forEach((id) => {
        this.coverLetterTemplates[id].isDefault = false;
      });
      this.saveToLocalStorage();
      this.renderCoverLetterTemplates();
      showToast('Default template removed!', 'success');
      return;
    }
    // Otherwise, set this template as default and unset all others
    Object.keys(this.coverLetterTemplates).forEach((id) => {
      this.coverLetterTemplates[id].isDefault = false;
    });
    this.coverLetterTemplates[templateId].isDefault = true;
    this.saveToLocalStorage();
    this.renderCoverLetterTemplates();
    showToast('Default template updated!', 'success');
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

    showToast('Template deleted!', 'success');
  }

  populateTemplateSelector() {
    const selector = document.getElementById('templateSelect');
    if (!selector) return;

    console.log('Populating template selector with templates:', this.coverLetterTemplates);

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

    console.log('Template selector populated with options:', selector.options.length);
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
      personal_data: this.app.data.personal,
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

        showToast(`Cover letter exported as ${format.toUpperCase()}!`, 'success');
      })
      .catch((error) => {
        console.error('Export error:', error);
        showToast('Export failed. Please try again.', 'error');
      })
      .finally(() => {
        // Restore button states
        exportButtons.forEach((btn, index) => {
          btn.innerHTML = originalTexts[index];
          btn.disabled = false;
        });
      });
  }

  copyToClipboard(element) {
    let value = '';
    if (element.tagName === 'TEXTAREA' || element.tagName === 'INPUT') {
      value = element.value;
    } else {
      value = element.textContent;
    }
    // If this is a cover letter textarea, replace placeholders before copying
    if (element.classList.contains('cover-letter-content')) {
      value = this.replacePlaceholders(value);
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
    const templateNameInput = document.getElementById('newTemplateName');
    const templateName = templateNameInput ? templateNameInput.value.trim() : '';

    if (!templateName) {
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

    // Clear the input
    if (templateNameInput) {
      templateNameInput.value = '';
    }

    showToast('Smart template created! Edit the placeholders to customize.', 'success');
  }

  // Helper to check if content has placeholders
  hasPlaceholders(content) {
    return /\[(Your Name|Date|your phone number|your email)\]/.test(content);
  }

  // Add toggle view functionality for placeholders vs values
  togglePlaceholderView(textareaId, isTemplate = false) {
    const textarea = document.getElementById(textareaId);
    if (!textarea) return;

    const toggleButton = document.querySelector(`[data-toggle-for="${textareaId}"]`);
    const isShowingPlaceholders = textarea.dataset.showingPlaceholders === 'true';

    if (isShowingPlaceholders) {
      // Switch to showing values - only replace actual placeholders
      const content = textarea.value;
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
      textarea.dataset.placeholderMappings = JSON.stringify(replacements);

      // Replace placeholders with values
      let newContent = content;
      replacements.forEach(({ placeholder, value }) => {
        newContent = newContent.replace(new RegExp(this.escapeRegex(placeholder), 'g'), value);
      });

      textarea.value = newContent;
      textarea.dataset.showingPlaceholders = 'false';
      if (toggleButton) {
        toggleButton.textContent = 'Show Placeholders';
        toggleButton.classList.remove('btn-secondary');
        toggleButton.classList.add('btn-primary');
      }
    } else {
      // Switch to showing placeholders - only restore if we have stored mappings
      const mappings = textarea.dataset.placeholderMappings;
      if (mappings) {
        const replacements = JSON.parse(mappings);
        let newContent = textarea.value;

        // Restore placeholders using the stored mapping (reverse order to avoid conflicts)
        replacements.sort((a, b) => b.index - a.index);
        replacements.forEach(({ placeholder, value }) => {
          newContent = newContent.replace(new RegExp(this.escapeRegex(value), 'g'), placeholder);
        });

        textarea.value = newContent;
        textarea.removeAttribute('data-placeholder-mappings');
      }

      textarea.dataset.showingPlaceholders = 'true';
      if (toggleButton) {
        toggleButton.textContent = 'Show Values';
        toggleButton.classList.remove('btn-primary');
        toggleButton.classList.add('btn-secondary');
      }
    }

    // Update the stored content
    if (!isTemplate) {
      const letterId = textareaId.replace('cover-letter-content-', '');
      if (letterId && this.coverLetters[letterId]) {
        this.coverLetters[letterId].content = textarea.value;
        this.coverLetters[letterId].lastModified = getCurrentIsoTimestamp();
        this.saveToLocalStorage();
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

  // Add missing saveCoverLetter method
  saveCoverLetter(letterId, isTemplate = false) {
    if (isTemplate) {
      // Save template logic
      const templateId = letterId;
      const textarea = document.getElementById('template-content');
      if (textarea) {
        this.coverLetterTemplates[templateId].content = textarea.value;
        this.coverLetterTemplates[templateId].lastModified = getCurrentIsoTimestamp();
        this.saveToLocalStorage();
        this.renderCoverLetterTemplates();
        showToast('Template saved!', 'success');
      }
    } else {
      // Save cover letter logic
      const textarea = document.getElementById(`cover-letter-content-${letterId}`);
      if (textarea && this.coverLetters[letterId]) {
        this.coverLetters[letterId].content = textarea.value;
        this.coverLetters[letterId].lastModified = getCurrentIsoTimestamp();
        this.saveToLocalStorage();
        showToast('Cover letter saved!', 'success');
      }
    }
  }

  // Update createCoverLetterEditor to include all necessary buttons
  createCoverLetterEditor(letter, isTemplate = false, letterId = null) {
    const editorId = isTemplate ? 'template-editor' : `cover-letter-editor-${letterId}`;
    const textareaId = isTemplate ? 'template-content' : `cover-letter-content-${letterId}`;

    const editorHtml = `
      <div class="cover-letter-editor" id="${editorId}">
        <div class="editor-header">
          <div class="d-flex justify-content-between align-items-start mb-3">
            <h3>${isTemplate ? 'Template Editor' : 'Cover Letter Editor'}</h3>
            <div class="btn-group">
              ${
                !isTemplate
                  ? `
                <button type="button" class="btn btn-sm btn-outline-secondary" onclick="app.coverLetterManager.duplicateCoverLetter('${letterId}')" title="Duplicate">
                  <i class="fas fa-copy"></i>
                </button>
                <button type="button" class="btn btn-sm btn-outline-primary" onclick="app.coverLetterManager.saveAsTemplate('${letterId}')" title="Save as Template">
                  <i class="fas fa-bookmark"></i>
                </button>
                <button type="button" class="btn btn-sm btn-outline-success" onclick="app.coverLetterManager.refreshCoverLetterData('${letterId}')" title="Refresh with current data">
                  <i class="fas fa-sync-alt"></i>
                </button>
                <button type="button" class="btn btn-sm btn-outline-danger" onclick="app.coverLetterManager.removeCoverLetter('${letterId}')" title="Remove">
                  <i class="fas fa-times"></i>
                </button>
              `
                  : ''
              }
            </div>
          </div>
          <div class="editor-controls mb-2">
            <button class="btn btn-sm btn-outline-secondary" onclick="app.coverLetterManager.togglePlaceholderView('${textareaId}', ${isTemplate})" data-toggle-for="${textareaId}">
              Show Values
            </button>
            <button class="btn btn-sm btn-primary" onclick="app.coverLetterManager.saveCoverLetter('${letterId}', ${isTemplate})">
              ${isTemplate ? 'Save Template' : 'Save Letter'}
            </button>
            <button class="btn btn-sm btn-outline-primary" onclick="app.coverLetterManager.copyToClipboard(document.getElementById('${textareaId}'))">
              Copy
            </button>
            <button class="btn btn-sm btn-outline-info" onclick="app.coverLetterManager.showPlaceholderPreview()">
              Show Available Placeholders
            </button>
            <button class="btn btn-sm btn-outline-info" onclick="app.coverLetterManager.previewPlaceholderData()">
              Preview Placeholder Data
            </button>
          </div>
          <small class="text-muted">Press Ctrl+Shift+P to toggle view</small>
        </div>
        <div class="position-relative">
          <textarea 
            id="${textareaId}" 
            class="form-control cover-letter-content" 
            rows="15" 
            placeholder="Write your cover letter here... Use [placeholder] syntax for dynamic content. Press Ctrl+Shift+P to toggle between placeholder and value views."
            data-showing-placeholders="true"
            onkeydown="app.coverLetterManager.handleCoverLetterEditorKeydown(event, '${letterId}')"
            oninput="app.coverLetterManager.handleCoverLetterEditorInput(event, '${letterId}')"
            onkeyup="app.coverLetterManager.handleCoverLetterEditorKeyup(event, '${letterId}')"
          >${letter.content || ''}</textarea>
          <div class="placeholder-autocomplete" id="autocomplete-coverletter-${letterId}" style="display: none;"></div>
        </div>
      </div>
    `;

    return editorHtml;
  }

  // Update the input handler to work with toggle view
  handleCoverLetterEditorInput(event, letterId) {
    const textarea = event.target;
    const autocompleteDiv = document.getElementById(`autocomplete-coverletter-${letterId}`);
    const cursorPos = textarea.selectionStart;
    const text = textarea.value;
    const isShowingPlaceholders = textarea.dataset.showingPlaceholders === 'true';

    // Only show autocomplete when in placeholder view
    if (isShowingPlaceholders) {
      const match = text.substring(0, cursorPos).match(/\[([^\]]*)$/);
      if (match) {
        const partialPlaceholder = match[1];
        this.showPlaceholderAutocomplete(
          `coverletter-${letterId}`,
          partialPlaceholder,
          textarea,
          cursorPos,
          true,
        );
      } else {
        this.hidePlaceholderAutocomplete(`coverletter-${letterId}`);
      }
    } else {
      this.hidePlaceholderAutocomplete(`coverletter-${letterId}`);
    }

    // Post-processing only when showing placeholders
    if (isShowingPlaceholders) {
      const allPlaceholders = this.getAvailablePlaceholders();
      let updated = false;
      let newValue = textarea.value;
      let cursorOffset = 0;
      allPlaceholders.forEach((placeholder) => {
        if (newValue.includes(placeholder)) {
          const value = this.getPlaceholderValues()[placeholder] || '';
          const placeholderLength = placeholder.length;
          const valueLength = value.length;
          const lengthDiff = valueLength - placeholderLength;
          if (cursorPos > newValue.indexOf(placeholder) + placeholderLength) {
            cursorOffset += lengthDiff;
          } else if (cursorPos > newValue.indexOf(placeholder)) {
            cursorOffset += lengthDiff;
          }
          newValue = newValue.split(placeholder).join(value);
          updated = true;
        }
      });
      if (updated) {
        const newCursorPos = Math.max(0, cursorPos + cursorOffset);
        textarea.value = newValue;
        textarea.setSelectionRange(newCursorPos, newCursorPos);
        if (letterId && this.coverLetters[letterId]) {
          this.coverLetters[letterId].content = textarea.value;
          this.coverLetters[letterId].lastModified = getCurrentIsoTimestamp();
          this.saveToLocalStorage();
        }
      }
    }
  }

  handleCoverLetterEditorKeyup(event, letterId) {
    const textarea = event.target;
    const autocompleteDiv = document.getElementById(`autocomplete-coverletter-${letterId}`);
    if (event.key === 'Escape') {
      this.hidePlaceholderAutocomplete(`coverletter-${letterId}`);
      return;
    }
    if (
      (event.key === 'Enter' || event.key === 'Tab') &&
      autocompleteDiv.style.display !== 'none'
    ) {
      event.preventDefault();
      const selectedItem = autocompleteDiv.querySelector('.autocomplete-item.selected');
      if (selectedItem) {
        const placeholderName = selectedItem.querySelector('.placeholder-name').textContent;
        this.selectPlaceholder(
          `coverletter-${letterId}`,
          placeholderName,
          textarea,
          true,
          letterId,
        );
      }
      return;
    }
    if (event.key === 'ArrowDown' && autocompleteDiv.style.display !== 'none') {
      event.preventDefault();
      this.navigateAutocomplete(`coverletter-${letterId}`, 1);
      return;
    }
    if (event.key === 'ArrowUp' && autocompleteDiv.style.display !== 'none') {
      event.preventDefault();
      this.navigateAutocomplete(`coverletter-${letterId}`, -1);
      return;
    }
    // Auto-complete on closing bracket
    if (event.key === ']' && autocompleteDiv.style.display !== 'none') {
      event.preventDefault();
      const selectedItem = autocompleteDiv.querySelector('.autocomplete-item.selected');
      if (selectedItem) {
        const placeholderName = selectedItem.querySelector('.placeholder-name').textContent;
        this.selectPlaceholder(
          `coverletter-${letterId}`,
          placeholderName,
          textarea,
          true,
          letterId,
        );
      }
      return;
    }
  }

  // Add keyboard shortcut for toggling view
  handleCoverLetterEditorKeydown(event, letterId) {
    // Ctrl+Shift+P to toggle placeholder/value view
    if (event.ctrlKey && event.shiftKey && event.key === 'P') {
      event.preventDefault();
      const textarea = event.target;
      const textareaId = textarea.id;
      const isTemplate = textareaId === 'template-content';
      this.togglePlaceholderView(textareaId, isTemplate);
    }
  }

  // Overload selectPlaceholder to support auto-replace in cover letters
  selectPlaceholder(templateId, placeholder, textarea, autoReplace = false, letterId = null) {
    const cursorPos = textarea.selectionStart;
    const text = textarea.value;
    const beforeCursor = text.substring(0, cursorPos);
    const afterCursor = text.substring(cursorPos);
    // Find the start of the current placeholder
    const placeholderStart = beforeCursor.lastIndexOf('[');
    if (placeholderStart === -1) return;
    // Replace the partial placeholder with the full one
    const newText = beforeCursor.substring(0, placeholderStart) + placeholder + afterCursor;
    textarea.value = newText;
    // Set cursor position after the placeholder
    const newCursorPos = placeholderStart + placeholder.length;
    textarea.setSelectionRange(newCursorPos, newCursorPos);
    textarea.focus();
    this.hidePlaceholderAutocomplete(templateId);
    // If autoReplace is true (for cover letters), immediately replace with value
    if (autoReplace) {
      const value = this.getPlaceholderValues()[placeholder] || '';
      textarea.value = beforeCursor.substring(0, placeholderStart) + value + afterCursor;
      textarea.setSelectionRange(placeholderStart + value.length, placeholderStart + value.length);
      textarea.focus();
      // Optionally, update the cover letter content in memory
      if (letterId && this.coverLetters[letterId]) {
        this.coverLetters[letterId].content = textarea.value;
        this.coverLetters[letterId].lastModified = getCurrentIsoTimestamp();
        this.saveToLocalStorage();
      }
    }
  }
}

// === TEST HARNESS FOR PLACEHOLDER REPLACEMENT ===
if (
  typeof window !== 'undefined' &&
  window.location &&
  window.location.search.includes('testCoverLetterManager')
) {
  (function () {
    console.log('--- CoverLetterManager Placeholder Replacement Test ---');
    // Mock app and profile data with more fields to test generic placeholders
    const mockApp = {
      data: {
        personal: {
          firstName: 'Alice',
          lastName: 'Smith',
          phone: '555-1234',
          email: 'alice@example.com',
          address: '123 Main St',
          city: 'Anytown',
          state: 'CA',
          zip: '90210',
        },
        education: {
          degree: 'Bachelor of Science',
          school: 'University of Technology',
          gpa: '3.8',
        },
        experience: {
          jobTitle: 'Software Engineer',
          company: 'Tech Corp',
          skills: ['JavaScript', 'Python', 'React'],
        },
      },
      currentProfile: 'profile1',
      profiles: {
        profile1: {
          personal: {
            firstName: 'Alice',
            lastName: 'Smith',
            phone: '555-1234',
            email: 'alice@example.com',
            address: '123 Main St',
            city: 'Anytown',
            state: 'CA',
            zip: '90210',
          },
          education: {
            degree: 'Bachelor of Science',
            school: 'University of Technology',
            gpa: '3.8',
          },
          experience: {
            jobTitle: 'Software Engineer',
            company: 'Tech Corp',
            skills: ['JavaScript', 'Python', 'React'],
          },
        },
      },
    };
    const mgr = new CoverLetterManager(mockApp);

    // Test basic placeholders
    console.log('--- Testing Basic Placeholders ---');
    const basicTemplate =
      '[Date]\nDear Sir or Madam,\nMy name is [Your Name]. Phone: [your phone number], Email: [your email]';
    const basicReplaced = mgr.replacePlaceholders(basicTemplate);
    console.log('Basic replaced:', basicReplaced);
    const basicRestored = mgr.restorePlaceholders(basicReplaced);
    console.log('Basic restored:', basicRestored);

    // Test generic placeholders
    console.log('--- Testing Generic Placeholders ---');
    const genericTemplate =
      'I have a [education.degree] from [education.school] with a GPA of [education.gpa]. I work as a [experience.jobTitle] at [experience.company] and know [experience.skills]. I live at [personal.address], [personal.city], [personal.state] [personal.zip].';
    const genericReplaced = mgr.replacePlaceholders(genericTemplate);
    console.log('Generic replaced:', genericReplaced);
    const genericRestored = mgr.restorePlaceholders(genericTemplate);
    console.log('Generic restored:', genericRestored);

    // Test advanced dynamic placeholders
    console.log('--- Testing Advanced Dynamic Placeholders ---');
    const advancedTemplate =
      'I have [experience.totalYears] years of experience as a [experience.latest.title] at [experience.latest.company]. My skills include [skills.top] and I hold a [education.highest.degree] from [education.highest.school]. Contact me at [personal.contact].';
    const advancedReplaced = mgr.replacePlaceholders(advancedTemplate);
    console.log('Advanced replaced:', advancedReplaced);

    // Test dynamic cover letter generation
    console.log('--- Testing Dynamic Cover Letter Generation ---');
    const jobDescription =
      'We are looking for a JavaScript developer with React experience and AWS knowledge. The ideal candidate should have 3+ years of experience.';
    const dynamicLetter = mgr.generateDynamicCoverLetter(
      'Senior JavaScript Developer',
      'TechCorp',
      jobDescription,
    );
    console.log('Dynamic cover letter:', dynamicLetter);

    // Show available placeholders
    console.log('--- Available Placeholders ---');
    const placeholders = mgr.getAvailablePlaceholders();
    console.log('Available placeholders:', placeholders);

    // Check round-trip for basic
    if (basicRestored === basicTemplate) {
      console.log('%cSUCCESS: Basic round-trip placeholder replacement works.', 'color: green');
    } else {
      console.error('%cFAIL: Basic round-trip failed.', 'color: red');
    }

    // Check round-trip for generic
    if (genericRestored === genericTemplate) {
      console.log('%cSUCCESS: Generic round-trip placeholder replacement works.', 'color: green');
    } else {
      console.error('%cFAIL: Generic round-trip failed.', 'color: red');
    }
  })();
}
