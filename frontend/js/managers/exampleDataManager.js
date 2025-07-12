/**
 * ExampleDataManager - Provides sample data for new users
 * Creates realistic example profiles, custom fields, cover letters, and templates
 */

import { showToast } from '../utils/ui.js';
import { getCurrentIsoTimestamp } from '../utils/utils.js';

export class ExampleDataManager {
  constructor(unifiedStorageManager) {
    this.unifiedStorage = unifiedStorageManager;
  }

  /**
   * Check if example data button should be shown
   * @returns {boolean} True if user has no profiles
   */
  shouldShowExampleButton() {
    const profiles = this.unifiedStorage.getProfiles();
    return Object.keys(profiles).length === 0;
  }

  /**
   * Load complete example data
   * @returns {boolean} True if example data was loaded successfully
   */
  loadExampleData() {
    try {
      console.log('Loading example data...');

      // Create example profile
      const exampleProfile = this.createExampleProfile();

      // Create example custom fields
      const exampleCustomFields = this.createExampleCustomFields();

      // Create example cover letter
      const exampleCoverLetter = this.createExampleCoverLetter();

      // Create example template
      const exampleTemplate = this.createExampleTemplate();

      // Get current data and merge with examples
      const currentData = this.unifiedStorage.getAllData();
      const exampleData = {
        ...currentData,
        profiles: exampleProfile,
        custom: exampleCustomFields,
        coverLetters: exampleCoverLetter,
        coverLetterTemplates: exampleTemplate,
      };

      // Save example data
      this.unifiedStorage.setAllData(exampleData);

      showToast('Example data loaded successfully!', 'success');
      console.log('Example data loaded successfully');
      return true;
    } catch (error) {
      console.error('Error loading example data:', error);
      showToast('Failed to load example data', 'error');
      return false;
    }
  }

  /**
   * Create example profile with realistic data
   * @returns {Object} Example profile data
   */
  createExampleProfile() {
    const profileName = 'Example Profile';
    const timestamp = getCurrentIsoTimestamp();

    return {
      [profileName]: {
        name: profileName,
        active: true,
        personal: {
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@email.com',
          phone: '(555) 123-4567',
          address: '123 Main Street',
          city: 'Anytown',
          state: 'CA',
          zipCode: '90210',
          linkedin: 'linkedin.com/in/johndoe',
          website: 'johndoe.dev',
        },
        experience: [
          {
            company: 'Tech Solutions Inc.',
            jobTitle: 'Senior Software Engineer',
            startDate: '2020-01-15',
            endDate: '',
            current: true,
            description:
              'Led development of web applications using React, Node.js, and AWS. Improved application performance by 40% and mentored 3 junior developers.',
          },
          {
            company: 'Digital Innovations LLC',
            jobTitle: 'Full Stack Developer',
            startDate: '2018-03-01',
            endDate: '2019-12-31',
            current: false,
            description:
              'Developed and maintained client websites using JavaScript, PHP, and MySQL. Collaborated with design team to implement responsive UI/UX.',
          },
          {
            company: 'StartupXYZ',
            jobTitle: 'Junior Developer',
            startDate: '2016-06-01',
            endDate: '2018-02-28',
            current: false,
            description:
              'Built features for SaaS platform using Python and Django. Participated in code reviews and agile development processes.',
          },
        ],
        education: [
          {
            degree: 'Bachelor of Science in Computer Science',
            school: 'University of Technology',
            graduationDate: '2016-05-15',
            gpa: '3.8',
          },
          {
            degree: 'Associate of Applied Science in Web Development',
            school: 'Community College',
            graduationDate: '2014-05-20',
            gpa: '3.9',
          },
        ],
        skills: {
          'Programming Languages': [
            '● JavaScript (ES6+)',
            '● Python',
            '● Java',
            '● PHP',
            '● HTML5/CSS3',
          ],
          'Frameworks & Libraries': [
            '● React.js',
            '● Node.js',
            '● Django',
            '● Express.js',
            '● Bootstrap',
          ],
          'Databases & Tools': ['● MySQL', '● MongoDB', '● PostgreSQL', '● Git', '● Docker'],
          'Cloud & DevOps': ['● AWS', '● Azure', '● CI/CD', '● Jenkins', '● Kubernetes'],
        },
        professionalSummary:
          'Experienced software engineer with 5+ years developing scalable web applications. Passionate about clean code, user experience, and continuous learning. Proven track record of delivering high-quality solutions and mentoring team members.',
        createdAt: timestamp,
        lastModified: timestamp,
        description: 'Example profile with realistic job application data',
      },
    };
  }

  /**
   * Create example custom fields
   * @returns {Object} Example custom fields data
   */
  createExampleCustomFields() {
    const timestamp = getCurrentIsoTimestamp();

    return {
      field_0000000000000: {
        name: 'Desired Salary',
        description: 'Your target salary for this position',
        value: '$85,000 - $95,000',
        order: 0,
        createdAt: timestamp,
        lastModified: timestamp,
      },
      field_0000000000001: {
        name: 'Availability',
        description: 'When you can start working',
        value: '2 weeks notice',
        order: 1,
        createdAt: timestamp,
        lastModified: timestamp,
      },
      field_0000000000002: {
        name: 'Remote Work Preference',
        description: 'Your preference for remote work',
        value: 'Hybrid (2-3 days in office)',
        order: 2,
        createdAt: timestamp,
        lastModified: timestamp,
      },
    };
  }

  /**
   * Create example cover letter
   * @returns {Object} Example cover letter data
   */
  createExampleCoverLetter() {
    const timestamp = getCurrentIsoTimestamp();
    const letterId = 'letter_' + Date.now();

    return {
      [letterId]: {
        name: 'Example Cover Letter',
        placeholderContent: `Dear Hiring Manager,

I am writing to express my strong interest in the [Job Title] position at [Company Name]. With my background in software development and passion for creating innovative solutions, I am excited about the opportunity to contribute to your team.

My experience includes:
• [Years of Experience] years developing web applications
• Expertise in [Primary Technology] and related technologies
• Proven track record of [Key Achievement]
• Strong collaboration and communication skills

I am particularly drawn to [Company Name] because of [Specific Reason]. Your focus on [Company Value/Project] aligns perfectly with my professional goals and technical interests.

In my current role at [Current Company], I have successfully [Specific Achievement]. This experience has prepared me well for the challenges and opportunities at [Company Name].

I am excited about the possibility of joining your team and contributing to [Company Name]'s continued success. I would welcome the opportunity to discuss how my skills and experience can benefit your organization.

Thank you for considering my application. I look forward to hearing from you.

Best regards,
[Your Name]
[Your Email]
[Your Phone]`,
        valueContent: `Dear Hiring Manager,

I am writing to express my strong interest in the Senior Software Engineer position at TechCorp. With my background in software development and passion for creating innovative solutions, I am excited about the opportunity to contribute to your team.

My experience includes:
• 5+ years developing web applications
• Expertise in JavaScript and React.js
• Proven track record of improving application performance by 40%
• Strong collaboration and communication skills

I am particularly drawn to TechCorp because of your innovative approach to solving complex problems. Your focus on scalable cloud solutions aligns perfectly with my professional goals and technical interests.

In my current role at Tech Solutions Inc., I have successfully led development teams and delivered high-quality applications. This experience has prepared me well for the challenges and opportunities at TechCorp.

I am excited about the possibility of joining your team and contributing to TechCorp's continued success. I would welcome the opportunity to discuss how my skills and experience can benefit your organization.

Thank you for considering my application. I look forward to hearing from you.

Best regards,
John Doe
john.doe@email.com
(555) 123-4567`,
        createdAt: timestamp,
        lastModified: timestamp,
      },
    };
  }

  /**
   * Create example cover letter template
   * @returns {Object} Example template data
   */
  createExampleTemplate() {
    const timestamp = getCurrentIsoTimestamp();
    const templateId = 'template_' + Date.now();

    return {
      [templateId]: {
        name: 'Professional Cover Letter Template',
        content: `Dear Hiring Manager,

I am writing to express my strong interest in the [Job Title] position at [Company Name]. With my background in [Your Field] and passion for [Relevant Interest], I am excited about the opportunity to contribute to your team.

My experience includes:
• [X] years of relevant experience
• Expertise in [Key Skill 1] and [Key Skill 2]
• Proven track record of [Key Achievement]
• Strong [Soft Skill 1] and [Soft Skill 2] skills

I am particularly drawn to [Company Name] because of [Specific Reason]. Your focus on [Company Value/Project] aligns perfectly with my professional goals and interests.

In my current role at [Current Company], I have successfully [Specific Achievement]. This experience has prepared me well for the challenges and opportunities at [Company Name].

I am excited about the possibility of joining your team and contributing to [Company Name]'s continued success. I would welcome the opportunity to discuss how my skills and experience can benefit your organization.

Thank you for considering my application. I look forward to hearing from you.

Best regards,
[Your Name]
[Your Email]
[Your Phone]`,
        createdAt: timestamp,
        lastModified: timestamp,
      },
    };
  }

  /**
   * Get example data summary
   * @returns {Object} Summary of example data
   */
  getExampleDataSummary() {
    return {
      profiles: 1,
      customFields: 3,
      coverLetters: 1,
      coverLetterTemplates: 1,
      description: 'Realistic sample data for job applications',
    };
  }
}
