// Cover letter manager for the app

import type { CoverLetter } from '@app-types/data';
import type { ProfileData } from '../../types/data';
import { PlaceholderAutocomplete } from '../utils/autocomplete.js';
import { showToast } from '../utils/ui.js';
import { getCurrentIsoTimestamp } from '../utils/utils.js';

// Type for cover letter template
type CoverLetterTemplate = CoverLetter;

interface PlaceholderReplacements {
  [key: string]: string;
}

interface JobKeywords {
  technical: string[];
  soft: string[];
  industry: string[];
}

interface MatchingSkills {
  technical: string[];
  soft: string[];
  industry: string[];
}

interface DynamicTemplateData {
  jobTitle: string;
  companyName: string;
  matchingSkills: MatchingSkills;
  profileData: any;
}

/**
 * Manages cover letters and templates for the Job Application Assistant.
 * Handles creation, editing, storage, and dynamic content generation for cover letters.
 *
 * @description This class provides:
 * - Cover letter creation and management
 * - Template system with placeholder support
 * - Dynamic content generation based on job descriptions
 * - Export functionality for different formats
 * - Autocomplete support for placeholders
 * - Local storage persistence
 */
export class CoverLetterManager {
  private app: any;
  private coverLetters: Record<string, CoverLetter>;
  private coverLetterTemplates: Record<string, CoverLetterTemplate>;
  private autocomplete: PlaceholderAutocomplete;

  /**
   * Initializes the CoverLetterManager with the application instance.
   * Sets up data structures, loads saved data, and initializes autocomplete functionality.
   *
   * @param {any} app - The main application instance for accessing profile data
   *
   * @description This constructor:
   * 1. Stores the application reference for data access
   * 2. Initializes empty data structures for cover letters and templates
   * 3. Sets up placeholder autocomplete functionality
   * 4. Loads existing data from localStorage
   * 5. Migrates templates to ensure compatibility
   */
  constructor(app: any) {
    this.app = app;
    this.coverLetters = {};
    this.coverLetterTemplates = {};
    this.autocomplete = new PlaceholderAutocomplete(this as any);
    this.loadFromLocalStorage();
    this.migrateTemplates();
  }

  /**
   * Loads cover letters and templates from localStorage.
   * Safely parses JSON data and handles potential parsing errors.
   *
   * @description This method:
   * 1. Attempts to load cover letters from localStorage
   * 2. Attempts to load templates from localStorage
   * 3. Handles JSON parsing errors gracefully
   * 4. Logs errors to console for debugging
   *
   * @throws {Error} Logs error to console if localStorage access or JSON parsing fails
   */
  loadFromLocalStorage(): void {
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

  /**
   * Saves cover letters and templates to localStorage.
   * Converts data structures to JSON strings for persistent storage.
   *
   * @description This method:
   * 1. Converts cover letters object to JSON string
   * 2. Converts templates object to JSON string
   * 3. Stores both in localStorage for persistence
   *
   * @throws {Error} May throw if localStorage is not available or quota is exceeded
   */
  saveToLocalStorage(): void {
    localStorage.setItem('jobAutoFillerCoverLetters', JSON.stringify(this.coverLetters));
    localStorage.setItem(
      'jobAutoFillerCoverLetterTemplates',
      JSON.stringify(this.coverLetterTemplates),
    );
  }

  /**
   * Renders the cover letters table in the UI.
   * Creates a dynamic table showing all cover letters with their metadata and action buttons.
   *
   * @description This method:
   * 1. Clears the existing table content
   * 2. Shows a message if no cover letters exist
   * 3. Creates table rows for each cover letter
   * 4. Displays name, preview, creation date, and modification date
   * 5. Adds action buttons for edit, duplicate, save as template, and delete
   *
   * @throws {Error} Logs error to console if DOM manipulation fails
   */
  renderCoverLetters(): void {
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
      const preview = letter.placeholderContent
        ? letter.placeholderContent.substring(0, 100) + '...'
        : 'No content';
      const createdDate = new Date(letter.createdAt).toLocaleDateString();
      const modifiedDate = new Date(letter.lastModified).toLocaleDateString();

      row.innerHTML = `
        <td>
          <strong>${letter.name}</strong>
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
  }

  /**
   * Creates a new cover letter with optional default template content.
   * Generates a unique ID, sets up initial content, and opens the editor.
   *
   * @description This method:
   * 1. Checks for a default template to use as starting content
   * 2. Generates a unique letter ID using timestamp
   * 3. Creates the cover letter object with all required properties
   * 4. Saves to localStorage and updates the UI
   * 5. Defers placeholder replacement for performance
   * 6. Opens the editor modal for immediate editing
   * 7. Provides user feedback on completion
   *
   * @throws {Error} Logs error to console if localStorage operations fail
   */
  createCoverLetter(): void {
    let placeholderContent = '';
    let name = 'Untitled Cover Letter';

    // Check for a default template
    const defaultTemplateEntry = Object.entries(this.coverLetterTemplates).find(
      ([, t]) => t.isDefault,
    );
    if (defaultTemplateEntry) {
      const [defaultTemplateId, defaultTemplate] = defaultTemplateEntry;
      placeholderContent = defaultTemplate.content || '';
      name = `Cover Letter from ${defaultTemplate.name || 'Template'}`;
    }

    // Always store both contents
    const letterId = 'letter_' + Date.now();
    this.coverLetters[letterId] = {
      id: letterId,
      name: name,
      content: placeholderContent || '',
      placeholderContent: placeholderContent || '',
      valueContent: '', // Defer placeholder replacement
      createdAt: getCurrentIsoTimestamp(),
      updatedAt: getCurrentIsoTimestamp(),
      lastModified: getCurrentIsoTimestamp(),
      isTemplate: false,
    };

    this.saveToLocalStorage();
    this.renderCoverLetters();

    // Defer expensive placeholder replacement to improve performance
    setTimeout(() => {
      const letter = this.coverLetters[letterId];
      if (letter) {
        letter.valueContent = this.replacePlaceholders(letter.placeholderContent || '');
        this.saveToLocalStorage();
      }
    }, 0);

    // Open the new cover letter in the modal for editing
    setTimeout(() => {
      this.editItem('coverletter', letterId);
    }, 100);

    showToast('Cover letter created!', 'success');
  }

  duplicateCoverLetter(letterId: string): void {
    const originalLetter = this.coverLetters[letterId];
    if (!originalLetter) return;

    const newLetterId = 'letter_' + Date.now();
    this.coverLetters[newLetterId] = {
      ...originalLetter,
      id: newLetterId,
      name: `${originalLetter.name} (Copy)` || '',
      createdAt: getCurrentIsoTimestamp(),
      updatedAt: getCurrentIsoTimestamp(),
      lastModified: getCurrentIsoTimestamp(),
      isTemplate: false,
      content: originalLetter.placeholderContent || originalLetter.content || '',
      placeholderContent: originalLetter.placeholderContent || '',
      valueContent: originalLetter.valueContent || '',
    };

    this.saveToLocalStorage();
    this.renderCoverLetters();

    showToast('Cover letter duplicated!', 'success');
  }

  removeCoverLetter(letterId: string): void {
    if (confirm('Are you sure you want to delete this cover letter?')) {
      delete this.coverLetters[letterId];
      this.saveToLocalStorage();
      this.renderCoverLetters();
      showToast('Cover letter deleted!', 'success');
    }
  }

  editCoverLetterName(letterId: string): void {
    const currentName = this.coverLetters[letterId]?.name;
    const newName = prompt('Enter new cover letter name:', currentName);
    if (!newName || !newName.trim() || newName.trim() === currentName) {
      return;
    }

    const letter = this.coverLetters[letterId];
    if (letter) {
      letter.name = newName.trim();
      letter.lastModified = getCurrentIsoTimestamp();
      this.saveToLocalStorage();
      this.renderCoverLetters();
      showToast('Cover letter name updated!', 'success');
    }
  }

  saveAsTemplate(letterId: string): void {
    const letter = this.coverLetters[letterId];
    if (!letter) return;

    const templateName = prompt('Enter template name:', `${letter.name} Template`);
    if (!templateName || !templateName.trim()) {
      return;
    }

    const templateId = 'template_' + Date.now();
    // Always store with placeholders
    this.coverLetterTemplates[templateId] = {
      id: templateId,
      name: templateName.trim(),
      content: this.restorePlaceholders(letter.placeholderContent || ''),
      createdAt: getCurrentIsoTimestamp(),
      updatedAt: getCurrentIsoTimestamp(),
      lastModified: getCurrentIsoTimestamp(),
      isTemplate: true,
    };

    this.saveToLocalStorage();
    this.renderCoverLetterTemplates();

    showToast('Template saved!', 'success');
  }

  /**
   * Replaces placeholders in content with actual values from profile data.
   * Uses a comprehensive replacement system that handles nested objects and arrays.
   *
   * @param {string} content - The content containing placeholders to replace
   * @returns {string} The content with all placeholders replaced with actual values
   *
   * @description This method:
   * 1. Gets generic placeholder replacements from profile data
   * 2. Iterates through all replacements and applies them using regex
   * 3. Handles nested object structures (e.g., {{personal.name}})
   * 4. Escapes regex special characters to prevent errors
   * 5. Returns the processed content with all placeholders replaced
   *
   * @example
   * // Input: "Dear {{personal.name}}, I am applying for {{job.title}}"
   * // Output: "Dear John Doe, I am applying for Software Engineer"
   */
  replacePlaceholders(content: string): string {
    const replacements = this.getGenericPlaceholderReplacements();
    let result = content;

    Object.entries(replacements).forEach(([placeholder, value]) => {
      const regex = new RegExp(this.escapeRegex(placeholder), 'g');
      result = result.replace(regex, value || '');
    });

    return result;
  }

  /**
   * Generates a comprehensive set of placeholder replacements from profile data.
   * Recursively traverses objects to create nested placeholder mappings.
   *
   * @returns {PlaceholderReplacements} Object mapping placeholders to their values
   *
   * @description This method:
   * 1. Creates a recursive function to traverse nested objects
   * 2. Handles string values, arrays, and nested objects
   * 3. Builds placeholder keys using dot notation (e.g., personal.name)
   * 4. Includes both personal data and current profile data
   * 5. Returns a complete mapping of all available placeholders
   *
   * @example
   * // Returns: {
   * //   "{{personal.name}}": "John Doe",
   * //   "{{personal.email}}": "john@example.com",
   * //   "{{profile.experience}}": "Software Engineer, Developer"
   * // }
   */
  getGenericPlaceholderReplacements(): PlaceholderReplacements {
    const replacements: PlaceholderReplacements = {};

    const findStringValues = (obj: any, prefix = '') => {
      if (!obj || typeof obj !== 'object') return;

      Object.entries(obj).forEach(([key, value]) => {
        const fullKey = prefix ? `${prefix}.${key}` : key;
        if (typeof value === 'string' && value.trim()) {
          replacements[`{{${fullKey}}}`] = value.trim();
        } else if (Array.isArray(value)) {
          if (value.length > 0 && typeof value[0] === 'string') {
            replacements[`{{${fullKey}}}`] = value.join(', ');
          }
        } else if (typeof value === 'object' && value !== null) {
          findStringValues(value, fullKey);
        }
      });
    };

    // Add personal data
    if (this.app.data && this.app.data.personal) {
      findStringValues(this.app.data.personal, 'personal');
    }

    // Add current profile data
    if (
      this.app.currentProfile &&
      this.app.profiles &&
      this.app.profiles[this.app.currentProfile]
    ) {
      const profile = this.app.profiles[this.app.currentProfile];
      findStringValues(profile, 'profile');
    }

    return replacements;
  }

  /**
   * Get advanced dynamic replacements for cover letter placeholders.
   * Provides sophisticated placeholder replacements based on profile data.
   *
   * @param {ProfileData} profileData - The profile data to generate replacements from
   * @returns {PlaceholderReplacements} Object containing placeholder replacements
   *
   * @description This method provides advanced dynamic replacements including:
   * - Total experience calculation
   * - Formatted address and contact information
   * - Individual experience durations
   * - Dynamic skill matching
   *
   * @example
   * // Returns:
   * // {
   * //   "{{totalExperience}}": "5 years",
   * //   "{{formattedAddress}}": "123 Main St, City, State 12345",
   * //   "{{experience.0.duration}}": "2 years 3 months"
   * // }
   */
  getAdvancedDynamicReplacements(profileData: ProfileData): PlaceholderReplacements {
    const replacements: PlaceholderReplacements = {};

    // Calculate total experience
    if (profileData.experience && Array.isArray(profileData.experience)) {
      const totalExperience = this.calculateTotalExperience(profileData.experience);
      replacements['{{totalExperience}}'] = totalExperience;
    }

    // Format address
    if (profileData.personal) {
      replacements['{{formattedAddress}}'] = this.formatAddress(profileData.personal);
      replacements['{{formattedContact}}'] = this.formatContact(profileData.personal);
    }

    // Calculate experience durations
    if (profileData.experience && Array.isArray(profileData.experience)) {
      profileData.experience.forEach((exp: any, index: number) => {
        const duration = this.calculateDuration(exp.startDate, exp.endDate);
        replacements[`{{experience.${index}.duration}}`] = duration;
      });
    }

    return replacements;
  }

  /**
   * Calculates the duration between two dates in a human-readable format.
   * Handles current positions and provides appropriate time units.
   *
   * @param {string} startDate - The start date in ISO format
   * @param {string} [endDate] - The end date in ISO format (optional for current positions)
   * @returns {string} Human-readable duration (e.g., "2 years 3 months")
   *
   * @description This method:
   * 1. Parses start and end dates (uses current date if end date is not provided)
   * 2. Calculates the difference in days
   * 3. Converts to years and months
   * 4. Returns appropriate pluralization
   * 5. Handles edge cases like invalid dates
   *
   * @example
   * calculateDuration("2020-01-01", "2022-04-15") // Returns "2 years 3 months"
   * calculateDuration("2023-01-01") // Returns "1 year 2 months" (current date)
   */
  calculateDuration(startDate: string, endDate?: string): string {
    if (!startDate) return '';

    const start = new Date(startDate);
    const end = endDate ? new Date(endDate) : new Date();

    if (isNaN(start.getTime()) || isNaN(end.getTime())) return '';

    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const years = Math.floor(diffDays / 365);
    const months = Math.floor((diffDays % 365) / 30);

    if (years > 0 && months > 0) {
      return `${years} year${years > 1 ? 's' : ''} ${months} month${months > 1 ? 's' : ''}`;
    } else if (years > 0) {
      return `${years} year${years > 1 ? 's' : ''}`;
    } else if (months > 0) {
      return `${months} month${months > 1 ? 's' : ''}`;
    } else {
      return 'Less than 1 month';
    }
  }

  /**
   * Calculates total experience across all jobs in the profile.
   * Aggregates durations from all experience entries to provide overall experience.
   *
   * @param {any[]} experiences - Array of experience objects with startDate and endDate
   * @returns {string} Total experience in years (e.g., "5 years")
   *
   * @description This method:
   * 1. Iterates through all experience entries
   * 2. Calculates duration for each entry using calculateDuration
   * 3. Aggregates total days across all experiences
   * 4. Converts total days to years
   * 5. Returns formatted text with appropriate pluralization
   *
   * @example
   * // Input: [
   * //   { startDate: "2020-01-01", endDate: "2022-01-01" },
   * //   { startDate: "2022-01-01", endDate: "2023-01-01" }
   * // ]
   * // Output: "3 years"
   */
  calculateTotalExperience(experiences: any[]): string {
    if (!experiences || experiences.length === 0) return '0 years';

    let totalDays = 0;
    experiences.forEach((exp) => {
      const start = new Date(exp.startDate);
      const end = exp.current ? new Date() : new Date(exp.endDate || '');

      if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
        const diffTime = Math.abs(end.getTime() - start.getTime());
        totalDays += Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      }
    });

    const totalYears = Math.floor(totalDays / 365);
    return this.formatYearsText(totalYears);
  }

  /**
   * Formats years into human-readable text with appropriate pluralization.
   *
   * @param {number} years - The number of years to format
   * @returns {string} Formatted years text
   *
   * @description This method:
   * 1. Handles zero years as "Less than 1 year"
   * 2. Handles single year as "1 year"
   * 3. Handles multiple years with proper pluralization
   *
   * @example
   * formatYearsText(0) // Returns "Less than 1 year"
   * formatYearsText(1) // Returns "1 year"
   * formatYearsText(5) // Returns "5 years"
   */
  formatYearsText(years: number): string {
    if (years === 0) return 'Less than 1 year';
    if (years === 1) return '1 year';
    return `${years} years`;
  }

  formatAddress(personal: any): string {
    const parts = [];
    if (personal.address) parts.push(personal.address);
    if (personal.city) parts.push(personal.city);
    if (personal.state) parts.push(personal.state);
    if (personal.zipCode) parts.push(personal.zipCode);
    return parts.join(', ');
  }

  formatContact(personal: any): string {
    const parts = [];
    if (personal.email) parts.push(personal.email);
    if (personal.phone) parts.push(personal.phone);
    return parts.join(' | ');
  }

  generateDynamicCoverLetter(jobTitle: string, companyName: string, jobDescription = ''): string {
    const profileData = this.app.profiles[this.app.currentProfile] || {};
    const jobKeywords = this.extractJobKeywords(jobDescription);
    const matchingSkills = this.findMatchingSkills(profileData.skills || {}, jobKeywords);

    return this.buildDynamicTemplate(jobTitle, companyName, matchingSkills, profileData);
  }

  extractJobKeywords(jobDescription: string): JobKeywords {
    const keywords: JobKeywords = {
      technical: [],
      soft: [],
      industry: [],
    };

    const technicalTerms = [
      'javascript',
      'python',
      'java',
      'react',
      'angular',
      'vue',
      'node.js',
      'sql',
      'mongodb',
      'aws',
      'docker',
      'kubernetes',
      'git',
      'agile',
      'scrum',
      'api',
      'rest',
      'graphql',
      'machine learning',
      'ai',
      'data science',
      'analytics',
      'cloud',
      'devops',
      'ci/cd',
      'typescript',
      'php',
      'ruby',
      'go',
      'rust',
      'c++',
      'c#',
      '.net',
      'spring',
      'django',
      'flask',
      'express',
      'next.js',
      'vue.js',
      'svelte',
      'jquery',
      'bootstrap',
      'tailwind',
      'postgresql',
      'mysql',
      'redis',
      'elasticsearch',
      'kafka',
      'rabbitmq',
      'nginx',
      'apache',
      'jenkins',
      'github actions',
      'gitlab ci',
      'terraform',
      'ansible',
      'puppet',
      'chef',
      'microservices',
      'serverless',
      'lambda',
      'ec2',
      's3',
      'rds',
      'dynamodb',
      'elasticache',
    ];

    const softTerms = [
      'leadership',
      'communication',
      'teamwork',
      'collaboration',
      'problem solving',
      'critical thinking',
      'creativity',
      'adaptability',
      'time management',
      'organization',
      'attention to detail',
      'customer service',
      'project management',
      'mentoring',
      'presentation',
      'negotiation',
      'conflict resolution',
      'strategic thinking',
      'decision making',
      'analytical thinking',
      'innovation',
      'flexibility',
      'initiative',
      'responsibility',
      'reliability',
      'integrity',
      'professionalism',
      'enthusiasm',
      'motivation',
      'self-starter',
      'results-oriented',
      'goal-oriented',
      'detail-oriented',
    ];

    const industryTerms = [
      'healthcare',
      'finance',
      'banking',
      'insurance',
      'retail',
      'e-commerce',
      'manufacturing',
      'logistics',
      'transportation',
      'education',
      'government',
      'non-profit',
      'startup',
      'enterprise',
      'saas',
      'b2b',
      'b2c',
      'marketplace',
      'fintech',
      'healthtech',
      'edtech',
      'proptech',
      'legal tech',
      'regtech',
      'insurtech',
      'adtech',
      'martech',
      'hr tech',
      'supply chain',
      'inventory management',
      'crm',
      'erp',
      'hrms',
      'accounting',
      'compliance',
      'security',
      'privacy',
      'gdpr',
      'sox',
      'pci',
      'hipaa',
      'ferpa',
    ];

    const description = jobDescription.toLowerCase();

    technicalTerms.forEach((term) => {
      if (description.includes(term)) {
        keywords.technical.push(term);
      }
    });

    softTerms.forEach((term) => {
      if (description.includes(term)) {
        keywords.soft.push(term);
      }
    });

    industryTerms.forEach((term) => {
      if (description.includes(term)) {
        keywords.industry.push(term);
      }
    });

    return keywords;
  }

  findMatchingSkills(skills: any, jobKeywords: JobKeywords): MatchingSkills {
    const matchingSkills: MatchingSkills = {
      technical: [],
      soft: [],
      industry: [],
    };

    const allSkills = Object.values(skills).flat().join(' ').toLowerCase();

    jobKeywords.technical.forEach((keyword) => {
      if (allSkills.includes(keyword)) {
        matchingSkills.technical.push(keyword);
      }
    });

    jobKeywords.soft.forEach((keyword) => {
      if (allSkills.includes(keyword)) {
        matchingSkills.soft.push(keyword);
      }
    });

    jobKeywords.industry.forEach((keyword) => {
      if (allSkills.includes(keyword)) {
        matchingSkills.industry.push(keyword);
      }
    });

    return matchingSkills;
  }

  buildDynamicTemplate(
    jobTitle: string,
    companyName: string,
    matchingSkills: MatchingSkills,
    profileData: any,
  ): string {
    const template = `Dear Hiring Manager,

I am writing to express my strong interest in the ${jobTitle} position at ${companyName}. With my background and experience, I believe I would be an excellent fit for this role.

${this.buildSkillsSection(matchingSkills)}

${this.buildExperienceSection(profileData)}

I am excited about the opportunity to contribute to ${companyName} and would welcome the chance to discuss how my skills and experience align with your needs.

Thank you for considering my application.

Best regards,
${profileData.personal?.firstName || '[Your Name]'}
${profileData.personal?.email || '[Your Email]'}
${profileData.personal?.phone || '[Your Phone]'}`;

    return template;
  }

  private buildSkillsSection(matchingSkills: MatchingSkills): string {
    let section = '';

    if (matchingSkills.technical.length > 0) {
      section += `My technical skills include ${matchingSkills.technical.join(', ')}. `;
    }

    if (matchingSkills.soft.length > 0) {
      section += `I also bring strong ${matchingSkills.soft.join(', ')} skills to the role. `;
    }

    if (matchingSkills.industry.length > 0) {
      section += `I have experience in ${matchingSkills.industry.join(', ')}. `;
    }

    return section || 'I bring a strong combination of technical and soft skills to this role. ';
  }

  private buildExperienceSection(profileData: any): string {
    if (!profileData.experience || profileData.experience.length === 0) {
      return 'I am eager to apply my skills and knowledge to contribute to your team.';
    }

    const totalExperience = this.calculateTotalExperience(profileData.experience);
    return `With ${totalExperience} of experience, I have developed expertise in my field and am confident in my ability to make immediate contributions to your team.`;
  }

  createSmartTemplate(): void {
    const templateId = 'template_' + Date.now();
    this.coverLetterTemplates[templateId] = {
      id: templateId,
      name: 'Smart Template',
      content: `Dear Hiring Manager,

I am writing to express my interest in the {{jobTitle}} position at {{companyName}}. With my background and experience, I believe I would be an excellent fit for this role.

{{dynamicSkillsSection}}

{{dynamicExperienceSection}}

I am excited about the opportunity to contribute to {{companyName}} and would welcome the chance to discuss how my skills and experience align with your needs.

Thank you for considering my application.

Best regards,
{{personal.firstName}} {{personal.lastName}}
{{personal.email}}
{{personal.phone}}`,
      createdAt: getCurrentIsoTimestamp(),
      updatedAt: getCurrentIsoTimestamp(),
      lastModified: getCurrentIsoTimestamp(),
      isTemplate: true,
    };

    this.saveToLocalStorage();
    this.renderCoverLetterTemplates();
    showToast('Smart template created!', 'success');
  }

  restorePlaceholders(content: string): string {
    const restorations = this.getGenericPlaceholderRestorations();
    let result = content;

    Object.entries(restorations).forEach(([value, placeholder]) => {
      const regex = new RegExp(this.escapeRegex(value), 'g');
      result = result.replace(regex, placeholder);
    });

    return result;
  }

  getGenericPlaceholderRestorations(): PlaceholderReplacements {
    const restorations: PlaceholderReplacements = {};

    const findStringValues = (obj: any, prefix = '') => {
      if (!obj || typeof obj !== 'object') return;

      Object.entries(obj).forEach(([key, value]) => {
        const fullKey = prefix ? `${prefix}.${key}` : key;
        if (typeof value === 'string' && value.trim()) {
          restorations[value.trim()] = `{{${fullKey}}}`;
        } else if (Array.isArray(value)) {
          if (value.length > 0 && typeof value[0] === 'string') {
            restorations[value.join(', ')] = `{{${fullKey}}}`;
          }
        } else if (typeof value === 'object' && value !== null) {
          findStringValues(value, fullKey);
        }
      });
    };

    // Add personal data
    if (this.app.data && this.app.data.personal) {
      findStringValues(this.app.data.personal, 'personal');
    }

    // Add current profile data
    if (
      this.app.currentProfile &&
      this.app.profiles &&
      this.app.profiles[this.app.currentProfile]
    ) {
      const profile = this.app.profiles[this.app.currentProfile];
      findStringValues(profile, 'profile');
    }

    return restorations;
  }

  getAvailablePlaceholders(): string[] {
    const placeholders: string[] = [];

    // Add generic placeholders
    placeholders.push('{{jobTitle}}', '{{companyName}}', '{{jobDescription}}');

    // Add personal data placeholders
    if (this.app.data && this.app.data.personal) {
      Object.keys(this.app.data.personal).forEach((key) => {
        placeholders.push(`{{personal.${key}}}`);
      });
    }

    // Add profile data placeholders
    if (
      this.app.currentProfile &&
      this.app.profiles &&
      this.app.profiles[this.app.currentProfile]
    ) {
      const profile = this.app.profiles[this.app.currentProfile];
      if (profile.experience) {
        profile.experience.forEach((exp: any, index: number) => {
          placeholders.push(`{{experience.${index}.jobTitle}}`);
          placeholders.push(`{{experience.${index}.company}}`);
          placeholders.push(`{{experience.${index}.duration}}`);
        });
      }
    }

    return placeholders;
  }

  showPlaceholderHelp(): void {
    const placeholders = this.getAvailablePlaceholders();
    const helpText = placeholders.join('\n');
    alert(`Available placeholders:\n\n${helpText}`);
  }

  getPlaceholderValues(): PlaceholderReplacements {
    const values: PlaceholderReplacements = {};

    // Add generic values
    values['{{jobTitle}}'] = 'Software Engineer';
    values['{{companyName}}'] = 'Example Corp';
    values['{{jobDescription}}'] = 'We are looking for a talented developer...';

    // Add personal data values
    if (this.app.data && this.app.data.personal) {
      Object.entries(this.app.data.personal).forEach(([key, value]) => {
        if (value) {
          values[`{{personal.${key}}}`] = String(value);
        }
      });
    }

    // Add profile data values
    if (
      this.app.currentProfile &&
      this.app.profiles &&
      this.app.profiles[this.app.currentProfile]
    ) {
      const profile = this.app.profiles[this.app.currentProfile] as any;
      if (profile && profile.experience) {
        profile.experience.forEach((exp: any, index: number) => {
          values[`{{experience.${index}.jobTitle}}`] = exp.jobTitle;
          values[`{{experience.${index}.company}}`] = exp.company;
          values[`{{experience.${index}.duration}}`] = this.calculateDuration(
            exp.startDate,
            exp.endDate,
          );
        });
      }
    }

    return values;
  }

  showPlaceholderPreview(): void {
    const values = this.getPlaceholderValues();
    const previewText = Object.entries(values)
      .map(([placeholder, value]) => `${placeholder}: ${value}`)
      .join('\n');
    alert(`Placeholder preview:\n\n${previewText}`);
  }

  previewTemplateWithData(templateId: string): void {
    const template = this.coverLetterTemplates[templateId];
    if (!template) return;

    const previewContent = this.replacePlaceholders(template.content);

    const modal = document.getElementById('coverLetterPreviewModal') as HTMLElement;
    if (modal) {
      const contentElement = modal.querySelector('.modal-body');
      if (contentElement) {
        contentElement.innerHTML = `<pre>${previewContent}</pre>`;
      }

      const bootstrapModal = new (window as any).bootstrap.Modal(modal);
      bootstrapModal.show();
    }
  }

  handleTemplateEditorInput(event: Event, templateId: string): void {
    // Handle template editor input events
  }

  handleTemplateEditorKeyup(event: KeyboardEvent, templateId: string): void {
    // Handle template editor keyup events
  }

  insertSmartTemplate(templateId: string): void {
    const template = this.coverLetterTemplates[templateId];
    if (!template) return;

    const textarea = document.querySelector(
      `#template-${templateId} textarea`,
    ) as HTMLTextAreaElement;
    if (textarea) {
      const cursorPos = textarea.selectionStart;
      const textBefore = textarea.value.substring(0, cursorPos);
      const textAfter = textarea.value.substring(cursorPos);

      textarea.value = textBefore + template.content + textAfter;
      textarea.setSelectionRange(cursorPos, cursorPos + template.content.length);
      textarea.focus();
    }
  }

  generateCoverLetterFromJob(jobTitle: string, companyName: string, jobDescription: string): void {
    const dynamicContent = this.generateDynamicCoverLetter(jobTitle, companyName, jobDescription);

    const letterId = 'letter_' + Date.now();
    this.coverLetters[letterId] = {
      id: letterId,
      name: `Cover Letter for ${jobTitle} at ${companyName}`,
      content: dynamicContent || '',
      placeholderContent: dynamicContent || '',
      valueContent: '',
      createdAt: getCurrentIsoTimestamp(),
      updatedAt: getCurrentIsoTimestamp(),
      lastModified: getCurrentIsoTimestamp(),
      isTemplate: false,
    };

    this.saveToLocalStorage();
    this.renderCoverLetters();

    // Open the new cover letter for editing
    setTimeout(() => {
      this.editItem('coverletter', letterId);
    }, 100);

    showToast('Dynamic cover letter generated!', 'success');
  }

  refreshCoverLetterData(letterId: string): void {
    const letter = this.coverLetters[letterId];
    if (!letter) return;

    // Update the value content with current data
    letter.valueContent = this.replacePlaceholders(letter.placeholderContent || '');
    letter.lastModified = getCurrentIsoTimestamp();

    this.saveToLocalStorage();
  }

  refreshAllCoverLetters(): void {
    Object.keys(this.coverLetters).forEach((letterId) => {
      this.refreshCoverLetterData(letterId);
    });

    this.renderCoverLetters();
    showToast('All cover letters refreshed!', 'success');
  }

  addCustomPlaceholder(placeholder: string, value: string): void {
    // Implementation for adding custom placeholders
  }

  removeCustomPlaceholder(placeholder: string): void {
    // Implementation for removing custom placeholders
  }

  getCustomPlaceholders(): Record<string, string> {
    // Implementation for getting custom placeholders
    return {};
  }

  renderCoverLetterTemplates(): void {
    const container = document.getElementById('coverLetterTemplatesTableBody');
    if (!container) return;

    container.innerHTML = '';

    if (Object.keys(this.coverLetterTemplates).length === 0) {
      container.innerHTML =
        '<tr><td colspan="5" class="text-center text-muted">No templates created yet. Create a cover letter and save it as a template.</td></tr>';
      return;
    }

    Object.entries(this.coverLetterTemplates).forEach(([templateId, template]) => {
      const row = document.createElement('tr');
      const preview = template.content.substring(0, 100) + '...';
      const createdDate = new Date(template.createdAt).toLocaleDateString();
      const modifiedDate = new Date(template.lastModified).toLocaleDateString();
      const defaultBadge = template.isDefault
        ? '<span class="badge bg-warning">Default</span>'
        : '';

      row.innerHTML = `
        <td>
          <strong>${template.name}</strong> ${defaultBadge}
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
  }

  createCoverLetterFromTemplate(templateId: string): void {
    const template = this.coverLetterTemplates[templateId];
    if (!template) return;

    const letterId = 'letter_' + Date.now();
    this.coverLetters[letterId] = {
      id: letterId,
      name: `Cover Letter from ${template.name}`,
      content: template.content || '',
      placeholderContent: template.content || '',
      valueContent: '',
      createdAt: getCurrentIsoTimestamp(),
      updatedAt: getCurrentIsoTimestamp(),
      lastModified: getCurrentIsoTimestamp(),
      isTemplate: false,
    };

    this.saveToLocalStorage();
    this.renderCoverLetters();

    // Open the new cover letter for editing
    setTimeout(() => {
      this.editItem('coverletter', letterId);
    }, 100);

    showToast('Cover letter created from template!', 'success');
  }

  editTemplate(templateId: string): void {
    const template = this.coverLetterTemplates[templateId];
    if (!template) return;

    const modal = document.getElementById('coverLetterEditModal') as HTMLElement;
    if (!modal) return;

    const titleInput = modal.querySelector('#coverLetterEditTitle') as HTMLInputElement;
    const contentTextarea = modal.querySelector('#coverLetterEditContent') as HTMLTextAreaElement;

    if (titleInput && contentTextarea) {
      titleInput.value = template.name;
      contentTextarea.value = template.content;

      // Store the template ID for saving
      (modal as any).dataset.templateId = templateId;

      const bootstrapModal = new (window as any).bootstrap.Modal(modal);
      bootstrapModal.show();
    }
  }

  saveTemplateEdit(templateId: string): void {
    const modal = document.getElementById('coverLetterEditModal') as HTMLElement;
    if (!modal) return;

    const titleInput = modal.querySelector('#coverLetterEditTitle') as HTMLInputElement;
    const contentTextarea = modal.querySelector('#coverLetterEditContent') as HTMLTextAreaElement;

    if (titleInput && contentTextarea) {
      const template = this.coverLetterTemplates[templateId];
      if (template) {
        template.name = titleInput.value.trim();
        template.content = contentTextarea.value;
        template.lastModified = getCurrentIsoTimestamp();

        this.saveToLocalStorage();
        this.renderCoverLetterTemplates();

        const bootstrapModal = (window as any).bootstrap.Modal.getInstance(modal);
        if (bootstrapModal) {
          bootstrapModal.hide();
        }

        showToast('Template updated!', 'success');
      }
    }
  }

  cancelTemplateEdit(templateId: string): void {
    const modal = document.getElementById('coverLetterEditModal') as HTMLElement;
    if (modal) {
      const bootstrapModal = (window as any).bootstrap.Modal.getInstance(modal);
      if (bootstrapModal) {
        bootstrapModal.hide();
      }
    }
  }

  editTemplateName(templateId: string): void {
    const template = this.coverLetterTemplates[templateId];
    if (!template) return;

    const newName = prompt('Enter new template name:', template.name);
    if (!newName || !newName.trim() || newName.trim() === template.name) {
      return;
    }

    template.name = newName.trim();
    template.lastModified = getCurrentIsoTimestamp();
    this.saveToLocalStorage();
    this.renderCoverLetterTemplates();

    showToast('Template name updated!', 'success');
  }

  toggleDefaultTemplate(templateId: string): void {
    const template = this.coverLetterTemplates[templateId];
    if (!template) return;

    // Remove default from all templates
    Object.values(this.coverLetterTemplates).forEach((t) => {
      t.isDefault = false;
    });

    // Set this template as default
    template.isDefault = true;
    template.lastModified = getCurrentIsoTimestamp();

    this.saveToLocalStorage();
    this.renderCoverLetterTemplates();

    showToast(`${template.name} is now the default template!`, 'success');
  }

  removeTemplate(templateId: string): void {
    const template = this.coverLetterTemplates[templateId];
    if (!template) return;

    if (confirm(`Are you sure you want to delete the template "${template.name}"?`)) {
      delete this.coverLetterTemplates[templateId];
      this.saveToLocalStorage();
      this.renderCoverLetterTemplates();
      showToast('Template deleted!', 'success');
    }
  }

  populateTemplateSelector(): void {
    const selector = document.getElementById('templateSelector') as HTMLSelectElement;
    if (!selector) return;

    selector.innerHTML = '<option value="">Select a template...</option>';

    Object.entries(this.coverLetterTemplates).forEach(([templateId, template]) => {
      const option = document.createElement('option');
      option.value = templateId;
      option.textContent = template.name;
      selector.appendChild(option);
    });
  }

  exportCoverLetter(letterId: string, format: string): void {
    const letter = this.coverLetters[letterId];
    if (!letter) return;

    const content =
      letter.valueContent || this.replacePlaceholders(letter.placeholderContent || '');
    const filename = `${letter.name.replace(/[^a-zA-Z0-9]/g, '_')}.${format}`;

    if (format === 'txt') {
      const blob = new Blob([content], { type: 'text/plain' });
      this.downloadFile(blob, filename);
    } else if (format === 'pdf') {
      // Implementation for PDF export
      showToast('PDF export not implemented yet', 'warning');
    } else if (format === 'docx') {
      // Implementation for DOCX export
      showToast('DOCX export not implemented yet', 'warning');
    }

    showToast(`Cover letter exported as ${format.toUpperCase()}!`, 'success');
  }

  private downloadFile(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    URL.revokeObjectURL(url);
    document.body.removeChild(a);
  }

  copyToClipboard(element: HTMLElement): void {
    const text = element.textContent || '';
    navigator.clipboard.writeText(text).then(
      () => {
        showToast('Content copied to clipboard!', 'success');
      },
      () => {
        showToast('Failed to copy content', 'error');
      },
    );
  }

  getAllCoverLetters(): Record<string, CoverLetter> {
    return this.coverLetters;
  }

  getAllCoverLetterTemplates(): Record<string, CoverLetterTemplate> {
    return this.coverLetterTemplates;
  }

  setCoverLetters(coverLetters: Record<string, CoverLetter>): void {
    this.coverLetters = coverLetters;
  }

  setCoverLetterTemplates(templates: Record<string, CoverLetterTemplate>): void {
    this.coverLetterTemplates = templates;
  }

  createTemplate(): void {
    const templateName = prompt('Enter template name:');
    if (!templateName || !templateName.trim()) {
      return;
    }

    const templateId = 'template_' + Date.now();
    this.coverLetterTemplates[templateId] = {
      id: templateId,
      name: templateName.trim(),
      content:
        'Dear Hiring Manager,\n\n[Your cover letter content here]\n\nBest regards,\n[Your Name]',
      createdAt: getCurrentIsoTimestamp(),
      updatedAt: getCurrentIsoTimestamp(),
      lastModified: getCurrentIsoTimestamp(),
      isTemplate: true,
    };

    this.saveToLocalStorage();
    this.renderCoverLetterTemplates();

    showToast('Template created!', 'success');
  }

  hasPlaceholders(content: string): boolean {
    return content.includes('{{') && content.includes('}}');
  }

  togglePlaceholderView(letterId: string, isTemplate = false): void {
    const item = isTemplate ? this.coverLetterTemplates[letterId] : this.coverLetters[letterId];
    if (!item) return;

    const textarea = document.querySelector(
      `#${isTemplate ? 'template' : 'coverletter'}-${letterId} textarea`,
    ) as HTMLTextAreaElement;
    if (!textarea) return;

    if (this.hasPlaceholders(textarea.value)) {
      // Show values
      textarea.value = this.replacePlaceholders(textarea.value);
      showToast('Showing placeholder values', 'info');
    } else {
      // Show placeholders
      textarea.value = this.restorePlaceholders(textarea.value);
      showToast('Showing placeholders', 'info');
    }
  }

  escapeRegex(string: string): string {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  getCurrentIsoTimestamp(): string {
    return new Date().toISOString();
  }

  saveCoverLetter(letterId: string, isTemplate = false): void {
    const item = isTemplate ? this.coverLetterTemplates[letterId] : this.coverLetters[letterId];
    if (!item) return;

    const textarea = document.querySelector(
      `#${isTemplate ? 'template' : 'coverletter'}-${letterId} textarea`,
    ) as HTMLTextAreaElement;
    if (!textarea) return;

    if (isTemplate) {
      const template = item as CoverLetterTemplate;
      template.content = textarea.value;
    } else {
      const letter = item as CoverLetter;
      letter.placeholderContent = this.restorePlaceholders(textarea.value);
      letter.valueContent = this.replacePlaceholders(textarea.value);
    }

    item.lastModified = getCurrentIsoTimestamp();
    this.saveToLocalStorage();

    if (isTemplate) {
      this.renderCoverLetterTemplates();
    } else {
      this.renderCoverLetters();
    }

    showToast('Saved!', 'success');
  }

  createCoverLetterEditor(
    letter: CoverLetter | CoverLetterTemplate,
    isTemplate = false,
    letterId: string | null = null,
  ): void {
    const modal = document.getElementById('coverLetterEditModal') as HTMLElement;
    if (!modal) return;

    const titleInput = modal.querySelector('#coverLetterEditTitle') as HTMLInputElement;
    const contentTextarea = modal.querySelector('#coverLetterEditContent') as HTMLTextAreaElement;

    if (titleInput && contentTextarea) {
      titleInput.value = letter.name;
      contentTextarea.value = isTemplate
        ? (letter as CoverLetterTemplate).content || ''
        : (letter as CoverLetter).placeholderContent || '';

      // Store the item ID and type for saving
      (modal as any).dataset.itemId = letterId;
      (modal as any).dataset.isTemplate = isTemplate.toString();

      const bootstrapModal = new (window as any).bootstrap.Modal(modal);
      bootstrapModal.show();
    }
  }

  showPreview(letterId: string): void {
    const letter = this.coverLetters[letterId];
    if (!letter) return;

    const content =
      letter.valueContent || this.replacePlaceholders(letter.placeholderContent || '');

    const modal = document.getElementById('coverLetterPreviewModal') as HTMLElement;
    if (modal) {
      const contentElement = modal.querySelector('.modal-body');
      if (contentElement) {
        contentElement.innerHTML = `<pre>${content}</pre>`;
      }

      const bootstrapModal = new (window as any).bootstrap.Modal(modal);
      bootstrapModal.show();
    }
  }

  showEdit(letterId: string): void {
    const letter = this.coverLetters[letterId];
    if (!letter) return;

    this.createCoverLetterEditor(letter, false, letterId);
  }

  handleCoverLetterEditorInput(event: Event, letterId: string): void {
    // Handle cover letter editor input events
  }

  handleCoverLetterEditorKeyup(event: KeyboardEvent, letterId: string): void {
    // Handle cover letter editor keyup events
  }

  handleCoverLetterEditorKeydown(event: KeyboardEvent, letterId: string): void {
    // Handle cover letter editor keydown events
  }

  editItem(type: string, itemId: string): void {
    if (type === 'coverletter') {
      const letter = this.coverLetters[itemId];
      if (letter) {
        this.createCoverLetterEditor(letter, false, itemId);
      }
    } else if (type === 'template') {
      const template = this.coverLetterTemplates[itemId];
      if (template) {
        this.createCoverLetterEditor(template, true, itemId);
      }
    }
  }

  setupModalEventHandlers(): void {
    // Setup modal event handlers
  }

  autoSaveCurrentItem(): void {
    // Auto-save current item
  }

  saveCurrentItem(): void {
    // Save current item
  }

  duplicateCurrentItem(): void {
    // Duplicate current item
  }

  saveCurrentItemAsTemplate(): void {
    // Save current item as template
  }

  exportCurrentItem(format: string): void {
    // Export current item
  }

  duplicateItem(type: string, itemId: string): void {
    if (type === 'coverletter') {
      this.duplicateCoverLetter(itemId);
    } else if (type === 'template') {
      // Duplicate template
      const template = this.coverLetterTemplates[itemId];
      if (template) {
        const newTemplateId = 'template_' + Date.now();
        this.coverLetterTemplates[newTemplateId] = {
          ...template,
          name: `${template.name} (Copy)`,
          createdAt: getCurrentIsoTimestamp(),
          updatedAt: getCurrentIsoTimestamp(),
          lastModified: getCurrentIsoTimestamp(),
          isTemplate: true,
        };
        this.saveToLocalStorage();
        this.renderCoverLetterTemplates();
        showToast('Template duplicated!', 'success');
      }
    }
  }

  populateTemplateOptions(): void {
    // Populate template options
  }

  migrateTemplates(): void {
    // MIGRATION: Ensure all templates use placeholders
    let changed = false;
    Object.entries(this.coverLetterTemplates).forEach(([id, template]) => {
      if (!this.hasPlaceholders(template.content)) {
        const templateObj = this.coverLetterTemplates[id];
        if (templateObj) {
          templateObj.content = this.restorePlaceholders(template.content);
          changed = true;
        }
      }
    });
    if (changed) {
      this.saveToLocalStorage();
    }
  }
}
