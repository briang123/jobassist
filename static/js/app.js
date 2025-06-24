// Job Application Auto-Filler JavaScript

class JobAutoFiller {
    constructor() {
        this.data = {
            personal: {},
            experience: [],
            education: [],
            skills: {},
            compliance: {}
        };
        this.profiles = {};
        this.currentProfile = null;
        this.customFields = {};
        this.coverLetters = {};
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
        this.loadProfiles();
        this.populateProfileSelector();
        this.populateExportProfileSelector();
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
        this.setupBookmarklets();
        
        // Initialize export preview
        setTimeout(() => {
            this.updateExportPreview();
            this.setupCustomFieldButton();
        }, 200);
        
        // Load custom bookmarklets after DOM is ready
        setTimeout(() => {
            this.loadCustomBookmarkletsFromStorage();
            this.renderResumeFiles();
            
            // Add debug and recovery functions
            window.debugBookmarklets = () => {
                console.log('=== BOOKMARKLET DEBUG ===');
                console.log('localStorage customBookmarklets:', localStorage.getItem('customBookmarklets'));
                console.log('Current this.customBookmarklets:', this.customBookmarklets);
                console.log('Keys in memory:', this.customBookmarklets ? Object.keys(this.customBookmarklets) : 'undefined');
                
                // Check for backups
                const allKeys = Object.keys(localStorage);
                const backupKeys = allKeys.filter(key => key.startsWith('customBookmarklets_backup_'));
                console.log('Available backups:', backupKeys);
                backupKeys.forEach(key => {
                    const backup = localStorage.getItem(key);
                    console.log(`${key}:`, backup ? JSON.parse(backup) : 'null');
                });
                
                this.renderSavedBookmarklets();
            };
            
            window.recoverBookmarklets = () => {
                const allKeys = Object.keys(localStorage);
                const backupKeys = allKeys.filter(key => key.startsWith('customBookmarklets_backup_')).sort().reverse();
                
                if (backupKeys.length > 0) {
                    const latestBackup = backupKeys[0];
                    const backupData = localStorage.getItem(latestBackup);
                    if (backupData) {
                        localStorage.setItem('customBookmarklets', backupData);
                        this.loadCustomBookmarkletsFromStorage();
                        console.log('Recovered bookmarklets from:', latestBackup);
                        this.showToast('Bookmarklets recovered from backup!', 'success');
                    }
                } else {
                    console.log('No backups found');
                    this.showToast('No backup data found to recover', 'error');
                }
            };
            
            window.debugBookmarkletCode = (bookmarkletId) => {
                if (!this.customBookmarklets || !this.customBookmarklets[bookmarkletId]) {
                    console.log('Available bookmarklets:', Object.keys(this.customBookmarklets || {}));
                    return;
                }
                const bookmarklet = this.customBookmarklets[bookmarkletId];
                console.log('=== BOOKMARKLET CODE DEBUG ===');
                console.log('Raw code:');
                console.log(bookmarklet.code);
                console.log('=== END DEBUG ===');
                
                // Try to validate the JavaScript
                try {
                    new Function(bookmarklet.code.replace('javascript:', ''));
                    console.log('✓ JavaScript syntax is valid');
                } catch (e) {
                    console.error('✗ JavaScript syntax error:', e.message);
                    console.error('Error at position:', e.columnNumber || 'unknown');
                }
            };
        }, 100);
    }

    initializeResponsiveNavigation() {
        const mobileToggler = document.querySelector('.navbar-toggler');
        const mobileSidebar = document.getElementById('mobileSidebar');
        const navLinks = document.querySelectorAll('.sidebar .nav-link');
        
        // Handle mobile menu toggle
        if (mobileToggler && mobileSidebar) {
            mobileToggler.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                
                const isCurrentlyShown = mobileSidebar.classList.contains('show');
                
                if (isCurrentlyShown) {
                    mobileSidebar.classList.remove('show');
                    this.setAttribute('aria-expanded', 'false');
                } else {
                    mobileSidebar.classList.add('show');
                    this.setAttribute('aria-expanded', 'true');
                }
            });
            
            // Close mobile menu when clicking nav links
            navLinks.forEach(link => {
                link.addEventListener('click', function() {
                    if (window.innerWidth < 768) {
                        mobileSidebar.classList.remove('show');
                        mobileToggler.setAttribute('aria-expanded', 'false');
                    }
                });
            });
            
            // Close mobile menu when clicking outside
            document.addEventListener('click', function(event) {
                if (window.innerWidth < 768 && 
                    !mobileSidebar.contains(event.target) && 
                    !mobileToggler.contains(event.target) &&
                    mobileSidebar.classList.contains('show')) {
                    mobileSidebar.classList.remove('show');
                    mobileToggler.setAttribute('aria-expanded', 'false');
                }
            });
            
            // Handle window resize
            window.addEventListener('resize', function() {
                if (window.innerWidth >= 768) {
                    mobileSidebar.classList.remove('show');
                    mobileToggler.setAttribute('aria-expanded', 'false');
                }
            });
        }
    }

    initializeBackToTop() {
        const backToTopBtn = document.getElementById('backToTopBtn');
        
        if (backToTopBtn) {
            // Show/hide button based on scroll position
            window.addEventListener('scroll', function() {
                if (window.pageYOffset > 300) {
                    backToTopBtn.classList.remove('d-none');
                    backToTopBtn.classList.add('d-block');
                } else {
                    backToTopBtn.classList.remove('d-block');
                    backToTopBtn.classList.add('d-none');
                }
            });
            
            // Smooth scroll to top when clicked
            backToTopBtn.addEventListener('click', function(e) {
                e.preventDefault();
                window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            });
        }
    }

    bindEvents() {
        // Tab navigation
        document.querySelectorAll('[data-tab]').forEach(tab => {
            tab.addEventListener('click', (e) => {
                e.preventDefault();
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Save and load buttons
        document.getElementById('saveData').addEventListener('click', () => this.saveData());
        document.getElementById('loadData').addEventListener('click', () => this.loadData());

        // Add buttons for dynamic content
        document.getElementById('addExperience').addEventListener('click', () => this.addExperienceEntry());
        document.getElementById('addEducation').addEventListener('click', () => this.addEducationEntry());

        // Export functionality
        document.getElementById('exportJSON').addEventListener('click', () => this.exportJSON());
        document.getElementById('importJSON').addEventListener('change', (e) => this.importJSON(e));

        // Document upload functionality
        document.getElementById('uploadPDF').addEventListener('change', (e) => this.uploadDocument(e));
        document.getElementById('uploadDOCX').addEventListener('change', (e) => this.uploadDocument(e));
        
        // Apply extracted data button
        const applyBtn = document.getElementById('applyExtractedData');
        if (applyBtn) {
            applyBtn.addEventListener('click', () => this.applyExtractedData());
        }

        // Profile management events
        document.getElementById('profileSelector').addEventListener('change', (e) => this.switchProfile(e.target.value));
        document.getElementById('createProfile').addEventListener('click', () => this.createProfile());
        document.getElementById('deleteProfile').addEventListener('click', () => this.deleteProfile());
        document.getElementById('duplicateProfile').addEventListener('click', () => this.duplicateProfile());
        document.getElementById('exportProfile').addEventListener('click', () => this.exportProfile());
        
        // Profile form events
        document.getElementById('profileTitle').addEventListener('input', () => this.updateCurrentProfile());
        document.getElementById('profileDescription').addEventListener('input', () => this.updateCurrentProfile());

        // Custom fields events
        const addCustomFieldBtn = document.getElementById('addCustomField');
        if (addCustomFieldBtn) {
            addCustomFieldBtn.addEventListener('click', () => this.addCustomField());
        }

        // Cover letters events
        const addCoverLetterBtn = document.getElementById('addCoverLetter');
        if (addCoverLetterBtn) {
            addCoverLetterBtn.addEventListener('click', () => this.addCoverLetter());
        }
        
        // Cover letter templates events
        const addTemplateBtn = document.getElementById('addTemplate');
        if (addTemplateBtn) {
            addTemplateBtn.addEventListener('click', () => this.addCoverLetterTemplate());
        }
        
        // Profile import event
        const importProfileFile = document.getElementById('importProfileFile');
        if (importProfileFile) {
            importProfileFile.addEventListener('change', (e) => this.importProfile(e));
        }

        // Resume export events
        const exportMarkdownBtn = document.getElementById('exportMarkdown');
        if (exportMarkdownBtn) {
            exportMarkdownBtn.addEventListener('click', () => this.exportResume('md'));
        }
        
        const exportPDFBtn = document.getElementById('exportPDF');
        if (exportPDFBtn) {
            exportPDFBtn.addEventListener('click', () => this.exportResume('pdf'));
        }
        
        const exportDOCXBtn = document.getElementById('exportDOCX');
        if (exportDOCXBtn) {
            exportDOCXBtn.addEventListener('click', () => this.exportResume('docx'));
        }

        // Auto-save on input change
        document.addEventListener('input', (e) => {
            if (e.target.matches('input, textarea, select')) {
                this.debounce(() => {
                    this.collectData();
                    this.updateDataPreview();
                    this.saveToLocalStorage();
                    
                    // Save profile-specific data if we have a current profile
                    if (this.currentProfile) {
                        this.saveCurrentProfileData();
                        this.saveProfiles();
                        this.updateProfileStats();
                    }
                }, 500)();
            }
        });

        // Update export preview when checkboxes change
        document.addEventListener('change', (e) => {
            if (e.target.matches('#exportPersonal, #exportExperience, #exportEducation, #exportSkills, #exportCustom, #exportGovernment, #exportUnemployment, #exportProfileSelector')) {
                this.updateExportPreview();
            }
        });
    }

    switchTab(tabName) {
        // Update active tab in sidebar
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Show corresponding tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tabName}-tab`).classList.add('active');

        // Update data preview if on export tab
        if (tabName === 'export') {
            this.updateDataPreview();
        }
    }

    addExperienceEntry(data = {}) {
        const container = document.getElementById('experienceContainer');
        const index = container.children.length;
        
        const experienceHTML = `
            <div class="experience-item" data-index="${index}">
                <div class="experience-controls">
                    <div class="reorder-buttons">
                        <button type="button" class="btn btn-sm btn-outline-secondary" onclick="autoFiller.moveExperienceUp(${index})" title="Move Up">
                            <i class="fas fa-chevron-up"></i>
                        </button>
                        <button type="button" class="btn btn-sm btn-outline-secondary" onclick="autoFiller.moveExperienceDown(${index})" title="Move Down">
                            <i class="fas fa-chevron-down"></i>
                        </button>
                    </div>
                    <button type="button" class="remove-btn" onclick="autoFiller.removeExperience(${index})">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <h5><i class="fas fa-briefcase text-primary me-2"></i> Work Experience ${index + 1}</h5>
                <div class="row">
                    <div class="col-md-6">
                        <div class="mb-3">
                            <label class="form-label">Job Title</label>
                            <input type="text" class="form-control" name="exp_title_${index}" value="${data.title || ''}">
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="mb-3">
                            <label class="form-label">Company</label>
                            <input type="text" class="form-control" name="exp_company_${index}" value="${data.company || ''}">
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-3">
                        <div class="mb-3">
                            <label class="form-label">Start Date</label>
                            <input type="month" class="form-control" name="exp_start_${index}" value="${data.startDate || ''}">
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="mb-3">
                            <label class="form-label">End Date</label>
                            <input type="month" class="form-control" name="exp_end_${index}" value="${data.endDate || ''}">
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="mb-3">
                            <label class="form-label">Location</label>
                            <select class="form-control" name="exp_location_${index}" onchange="this.nextElementSibling.style.display = this.value === 'Custom' ? 'block' : 'none'">
                                <option value="">Select Location Type</option>
                                <option value="Remote" ${data.location === 'Remote' ? 'selected' : ''}>Remote</option>
                                <option value="Hybrid" ${data.location === 'Hybrid' ? 'selected' : ''}>Hybrid</option>
                                <option value="Onsite" ${data.location === 'Onsite' ? 'selected' : ''}>Onsite</option>
                                <option value="Custom" ${data.location && !['Remote', 'Hybrid', 'Onsite'].includes(data.location) ? 'selected' : ''}>Custom Location</option>
                            </select>
                            <input type="text" class="form-control mt-2" name="exp_location_custom_${index}" 
                                   placeholder="Enter city, state or specific location" 
                                   value="${data.location && !['Remote', 'Hybrid', 'Onsite'].includes(data.location) ? data.location : ''}"
                                   style="display: ${data.location && !['Remote', 'Hybrid', 'Onsite'].includes(data.location) ? 'block' : 'none'}">
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="mb-3">
                            <label class="form-label">Employment Type</label>
                            <select class="form-control" name="exp_type_${index}">
                                <option value="">Select Type</option>
                                <option value="Full-time" ${data.type === 'Full-time' ? 'selected' : ''}>Full-time</option>
                                <option value="Part-time" ${data.type === 'Part-time' ? 'selected' : ''}>Part-time</option>
                                <option value="Contract" ${data.type === 'Contract' ? 'selected' : ''}>Contract</option>
                                <option value="Freelance" ${data.type === 'Freelance' ? 'selected' : ''}>Freelance</option>
                                <option value="Internship" ${data.type === 'Internship' ? 'selected' : ''}>Internship</option>
                            </select>
                        </div>
                    </div>
                </div>
                <div class="mb-3">
                    <label class="form-label">Job Description</label>
                    <div class="position-relative">
                        <textarea class="form-control rich-text-area" name="exp_description_${index}" id="exp_description_${index}" rows="6" 
                            placeholder="● Led and mentored globally distributed engineering teams&#10;● Spearheaded architecture and deployment of scalable platforms&#10;● Drove strategic process optimizations and team engagement">${data.description || ''}</textarea>
                        <button class="btn btn-sm btn-outline-secondary position-absolute top-0 end-0 mt-1 me-1" 
                                onclick="autoFiller.copyTextareaToClipboard('exp_description_${index}')" 
                                title="Copy to clipboard" type="button">
                            <i class="fas fa-clipboard"></i>
                        </button>
                    </div>
                    <small class="text-muted">Use bullet points (●) for better formatting. Press Enter for new lines.</small>
                </div>
            </div>
        `;
        
        container.insertAdjacentHTML('beforeend', experienceHTML);
    }

    addEducationEntry(data = {}) {
        const container = document.getElementById('educationContainer');
        const index = container.children.length;
        
        const educationHTML = `
            <div class="education-item" data-index="${index}">
                <button type="button" class="remove-btn" onclick="autoFiller.removeEducation(${index})">
                    <i class="fas fa-times"></i>
                </button>
                <h5><i class="fas fa-graduation-cap text-success me-2"></i> Education ${index + 1}</h5>
                <div class="row">
                    <div class="col-md-6">
                        <div class="mb-3">
                            <label class="form-label">Institution</label>
                            <input type="text" class="form-control" name="edu_institution_${index}" value="${data.institution || ''}">
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="mb-3">
                            <label class="form-label">Degree</label>
                            <input type="text" class="form-control" name="edu_degree_${index}" value="${data.degree || ''}">
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-4">
                        <div class="mb-3">
                            <label class="form-label">Field of Study</label>
                            <input type="text" class="form-control" name="edu_field_${index}" value="${data.field || ''}">
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="mb-3">
                            <label class="form-label">Start Year</label>
                            <input type="number" class="form-control" name="edu_start_${index}" min="1950" max="2030" value="${data.startYear || ''}">
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="mb-3">
                            <label class="form-label">End Year</label>
                            <input type="number" class="form-control" name="edu_end_${index}" min="1950" max="2030" value="${data.endYear || ''}">
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-6">
                        <div class="mb-3">
                            <label class="form-label">GPA (Optional)</label>
                            <input type="text" class="form-control" name="edu_gpa_${index}" value="${data.gpa || ''}" placeholder="e.g., 3.8/4.0">
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="mb-3">
                            <label class="form-label">Location</label>
                            <input type="text" class="form-control" name="edu_location_${index}" value="${data.location || ''}">
                        </div>
                    </div>
                </div>
                <div class="mb-3">
                    <label class="form-label">Additional Details</label>
                    <div class="position-relative">
                        <textarea class="form-control" name="edu_details_${index}" id="edu_details_${index}" rows="3" placeholder="Honors, relevant coursework, activities...">${data.details || ''}</textarea>
                        <button class="btn btn-sm btn-outline-secondary position-absolute top-0 end-0 mt-1 me-1" 
                                onclick="autoFiller.copyTextareaToClipboard('edu_details_${index}')" 
                                title="Copy to clipboard" type="button">
                            <i class="fas fa-clipboard"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        container.insertAdjacentHTML('beforeend', educationHTML);
    }

    addInitialExperience() {
        if (document.getElementById('experienceContainer').children.length === 0) {
            this.addExperienceEntry();
        }
    }

    addInitialEducation() {
        if (document.getElementById('educationContainer').children.length === 0) {
            this.addEducationEntry();
        }
    }

    removeExperience(index) {
        const item = document.querySelector(`.experience-item[data-index="${index}"]`);
        if (item) {
            item.remove();
            this.collectData();
            this.updateDataPreview();
            this.saveToLocalStorage();
            this.showToast('Experience entry removed', 'success');
        }
    }

    removeEducation(index) {
        const item = document.querySelector(`.education-item[data-index="${index}"]`);
        if (item) {
            item.remove();
            this.collectData();
            this.updateDataPreview();
            this.saveToLocalStorage();
            this.showToast('Education entry removed', 'success');
        }
    }

    moveExperienceUp(index) {
        const container = document.getElementById('experienceContainer');
        const items = Array.from(container.children);
        const currentItem = items.find(item => parseInt(item.dataset.index) === index);
        
        if (currentItem && index > 0) {
            const previousItem = items.find(item => parseInt(item.dataset.index) === index - 1);
            if (previousItem) {
                // Swap the DOM elements
                container.insertBefore(currentItem, previousItem);
                
                // Update data-index attributes and renumber
                this.renumberExperienceItems();
                this.collectData();
                this.updateDataPreview();
                this.saveToLocalStorage();
                this.showToast('Experience moved up', 'success');
            }
        }
    }

    moveExperienceDown(index) {
        const container = document.getElementById('experienceContainer');
        const items = Array.from(container.children);
        const currentItem = items.find(item => parseInt(item.dataset.index) === index);
        
        if (currentItem && index < items.length - 1) {
            const nextItem = items.find(item => parseInt(item.dataset.index) === index + 1);
            if (nextItem) {
                // Swap the DOM elements
                container.insertBefore(nextItem, currentItem);
                
                // Update data-index attributes and renumber
                this.renumberExperienceItems();
                this.collectData();
                this.updateDataPreview();
                this.saveToLocalStorage();
                this.showToast('Experience moved down', 'success');
            }
        }
    }

    renumberExperienceItems() {
        const container = document.getElementById('experienceContainer');
        const items = Array.from(container.children);
        
        items.forEach((item, newIndex) => {
            const oldIndex = parseInt(item.dataset.index);
            if (oldIndex !== newIndex) {
                // Update data-index
                item.dataset.index = newIndex;
                
                // Update the heading
                const heading = item.querySelector('h5');
                if (heading) {
                    heading.innerHTML = `<i class="fas fa-briefcase text-primary me-2"></i> Work Experience ${newIndex + 1}`;
                }
                
                // Update all form field names and onclick handlers
                const inputs = item.querySelectorAll('input, select, textarea');
                inputs.forEach(input => {
                    if (input.name) {
                        input.name = input.name.replace(/_\d+$/, `_${newIndex}`);
                    }
                });
                
                // Update button onclick handlers
                const upBtn = item.querySelector('.reorder-buttons button:first-child');
                const downBtn = item.querySelector('.reorder-buttons button:last-child');
                const removeBtn = item.querySelector('.remove-btn');
                
                if (upBtn) upBtn.setAttribute('onclick', `autoFiller.moveExperienceUp(${newIndex})`);
                if (downBtn) downBtn.setAttribute('onclick', `autoFiller.moveExperienceDown(${newIndex})`);
                if (removeBtn) removeBtn.setAttribute('onclick', `autoFiller.removeExperience(${newIndex})`);
                
                // Update copy button onclick handlers
                const copyBtn = item.querySelector('[onclick*="copyTextareaToClipboard"]');
                if (copyBtn) {
                    copyBtn.setAttribute('onclick', `autoFiller.copyTextareaToClipboard('exp_description_${newIndex}')`);
                }
            }
        });
    }

    collectData() {
        // Collect personal information
        const personalFields = ['firstName', 'lastName', 'email', 'phone', 'address', 'city', 'state', 'zipCode', 'linkedin', 'portfolio'];
        this.data.personal = {};
        personalFields.forEach(field => {
            const element = document.getElementById(field);
            if (element) {
                this.data.personal[field] = element.value;
            }
        });


        // Collect experience data
        this.data.experience = [];
        document.querySelectorAll('.experience-item').forEach((item, index) => {
            // Handle location field with dropdown and custom input
            let location = this.getFieldValue(`exp_location_${index}`);
            if (location === 'Custom') {
                location = this.getFieldValue(`exp_location_custom_${index}`);
            }
            
            const exp = {
                title: this.getFieldValue(`exp_title_${index}`),
                company: this.getFieldValue(`exp_company_${index}`),
                startDate: this.getFieldValue(`exp_start_${index}`),
                endDate: this.getFieldValue(`exp_end_${index}`),
                location: location,
                type: this.getFieldValue(`exp_type_${index}`),
                description: this.getFieldValue(`exp_description_${index}`)
            };
            this.data.experience.push(exp);
        });

        // Collect education data
        this.data.education = [];
        document.querySelectorAll('.education-item').forEach((item, index) => {
            const edu = {
                institution: this.getFieldValue(`edu_institution_${index}`),
                degree: this.getFieldValue(`edu_degree_${index}`),
                field: this.getFieldValue(`edu_field_${index}`),
                startYear: this.getFieldValue(`edu_start_${index}`),
                endYear: this.getFieldValue(`edu_end_${index}`),
                gpa: this.getFieldValue(`edu_gpa_${index}`),
                location: this.getFieldValue(`edu_location_${index}`),
                details: this.getFieldValue(`edu_details_${index}`)
            };
            this.data.education.push(edu);
        });


        // Collect skills data - handle dynamic skill categories
        this.data.skills = {};
        
        // Collect dynamic skill categories
        const skillCategories = document.querySelectorAll('.skill-category');
        skillCategories.forEach(category => {
            const categoryKey = category.dataset.category;
            const textarea = category.querySelector('.skill-textarea');
            if (textarea && categoryKey) {
                this.data.skills[categoryKey] = textarea.value;
            }
        });
        
        // Collect languages and certifications
        const languagesEl = document.getElementById('languages');
        const certificationsEl = document.getElementById('certifications');
        if (languagesEl) this.data.skills.languages = languagesEl.value;
        if (certificationsEl) this.data.skills.certifications = certificationsEl.value;

        // Collect government/compliance data - ALL government questions from the form
        const governmentFields = [
            // Citizenship & Work Authorization
            'usCitizen', 'workAuthorized', 'selectiveService', 'dualCitizenship', 
            'renouncedCitizenship', 'visaSponsorship',
            
            // Federal Employment History
            'previousFederalWork', 'militaryService', 'reinstatementEligibility', 
            'activeDuty', 'veteransPreference', 'specialAuthority', 'serviceAlumni',
            
            // Education & Qualifications
            'highestEducation', 'meetsQualifications', 'englishProficiency',
            
            // Location & Availability
            'willingToRelocate', 'travelRequirements', 'workSchedule',
            
            // Salary Information
            'salaryExpectation', 'salaryWithinRange',
            
            // Voluntary Self-Identification
            'gender', 'hispanic', 'race',
            
            // Veteran Status
            'veteranStatus',
            
            // Disability Status
            'disabilityStatus',
            
            // Security Clearance
            'securityClearance', 'clearanceLevel', 'clearanceDate', 'polygraphStatus',
            
            // Additional Information
            'currentCompany', 'remoteWork',
            
            // Legacy fields for backward compatibility
            'requireSponsorship', 'federalEmployee', 'federalEmployeePeriod', 'federalGrade',
            'relocationWilling', 'travelWilling', 'overtime', 'shiftWork', 'temporaryAssignments',
            'securityClearance', 'clearanceLevel', 'investigationDate', 'polygraphRequired',
            'degreeSubstitution', 'transcriptsAvailable', 'educationLevel',
            'startDate', 'currentlyEmployed', 'noticePeriod', 'immediateStart',
            'ethnicity', 'citizenship', 'backgroundCheck', 'drugTest', 'conviction',
            'relocation', 'travel', 'publicTrust', 'financialDisclosure'
        ];
        this.data.government = {};
        governmentFields.forEach(field => {
            const element = document.getElementById(field);
            if (element) {
                this.data.government[field] = element.value;
            }
        });

        // Collect unemployment benefits data
        const unemploymentFields = [
            // Work Search & Availability
            'activelySearchedWork', 'ableAndAvailable', 'refusedWork', 'registeredWithEmploymentService',
            
            // Work & Income
            'workedOrEarnedMoney', 'grossEarnings', 'attendingSchoolTraining', 'receivedOtherBenefits',
            
            // Status & Changes
            'movedOrChangedAddress', 'stillUnemployedSameReason', 'startedNewJob', 'sickorInjured',
            
            // Job Search Activities
            'numberOfJobContacts', 'appliedForJobs', 'attendedJobInterviews', 'participatedInReemploymentActivities',
            
            // Additional Certification
            'receivedSeverancePay', 'startedSelfEmployment', 'filedWorkerCompClaim', 'leftStateOrCountry'
        ];

        this.data.unemployment = {};
        unemploymentFields.forEach(field => {
            const element = document.getElementById(field);
            if (element) {
                this.data.unemployment[field] = element.value;
            }
        });

        // Collect custom fields data (excluding professional summary which is now profile-specific)
        // Don't reset custom data - preserve existing data and update from UI
        if (!this.data.custom) this.data.custom = {};
        
        const customFieldContainers = document.querySelectorAll('#customFieldsContainer [data-field-id]');
        
        customFieldContainers.forEach(container => {
            const fieldId = container.getAttribute('data-field-id');
            const textarea = container.querySelector(`#custom_${fieldId}`);
            const nameElement = container.querySelector('h6');
            
            if (textarea && nameElement) {
                this.data.custom[fieldId] = {
                    name: nameElement.textContent,
                    description: this.data.custom[fieldId]?.description || '',
                    value: textarea.value
                };
            }
        });
    }

    getFieldValue(name) {
        const element = document.querySelector(`[name="${name}"]`);
        return element ? element.value : '';
    }

    updateDataPreview() {
        this.collectData();
        const preview = document.getElementById('dataPreview');
        if (preview) {
            preview.value = JSON.stringify(this.data, null, 2);
        }
    }

    updateExportPreview() {
        const exportPreview = document.getElementById('exportDataPreview');
        if (!exportPreview) return;

        const exportSelector = document.getElementById('exportProfileSelector');
        const exportType = exportSelector ? exportSelector.value : '';
        
        if (!exportType || exportType === '') {
            exportPreview.innerHTML = '<p class="text-muted">No profiles available for export</p>';
            return;
        }

        // Get selected data sections
        const includePersonal = document.getElementById('exportPersonal')?.checked ?? true;
        const includeExperience = document.getElementById('exportExperience')?.checked ?? true;
        const includeEducation = document.getElementById('exportEducation')?.checked ?? true;
        const includeSkills = document.getElementById('exportSkills')?.checked ?? true;
        const includeCustom = document.getElementById('exportCustom')?.checked ?? true;
        const includeGovernment = document.getElementById('exportGovernment')?.checked ?? true;
        const includeUnemployment = document.getElementById('exportUnemployment')?.checked ?? true;

        // Build the actual preview data
        let exportData = {};
        let sharedData = {};
        
        // Ensure data is collected first
        this.collectData();
        
        // Build shared data based on selections
        if (includePersonal) sharedData.personal = this.getPersonalData();
        if (includeEducation) sharedData.education = this.getEducationData();
        if (includeGovernment) sharedData.government = this.getGovernmentData();
        if (includeUnemployment) sharedData.unemployment = this.getUnemploymentData();
        if (includeCustom) sharedData.custom = this.getCustomData();

        if (exportType === 'all') {
            let filteredProfiles = {};
            Object.keys(this.profiles).forEach(profileId => {
                filteredProfiles[profileId] = { ...this.profiles[profileId] };
                if (!includeExperience) delete filteredProfiles[profileId].experience;
                if (!includeSkills) delete filteredProfiles[profileId].skills;
            });
            exportData = {
                profiles: filteredProfiles,
                sharedData: sharedData,
                exportType: 'all_profiles'
            };
        } else if (exportType === 'current' || this.profiles[exportType]) {
            const profileId = exportType === 'current' ? this.currentProfile : exportType;
            let profileData = { ...this.profiles[profileId] };
            if (!includeExperience) delete profileData.experience;
            if (!includeSkills) delete profileData.skills;
            
            exportData = {
                profile: profileData,
                sharedData: sharedData,
                exportType: 'single_profile'
            };
        }

        // Create preview with copy buttons for each section
        let previewContent = '<div class="export-preview-sections">';
        
        // Profile Type Summary
        previewContent += '<div class="mb-3"><h6 class="text-primary">Export Summary</h6>';
        if (exportType === 'all') {
            previewContent += `<p>All Profiles (${Object.keys(this.profiles).length} profiles)</p>`;
        } else if (exportType === 'current') {
            const currentName = this.currentProfile && this.profiles[this.currentProfile] 
                ? this.profiles[this.currentProfile].name 
                : 'None selected';
            previewContent += `<p>Current Profile: ${currentName}</p>`;
        } else {
            const profileName = this.profiles[exportType] ? this.profiles[exportType].name : 'Unknown';
            previewContent += `<p>Profile: ${profileName}</p>`;
        }
        previewContent += '</div>';

        // Individual sections with copy buttons - show section if checkbox is selected, even if no data
        if (includePersonal) {
            const personalData = sharedData.personal || {};
            previewContent += this.createSectionPreview('Personal Information', personalData, 'personal');
        }
        
        if (includeExperience) {
            const experienceData = exportData.profile?.experience || [];
            previewContent += this.createSectionPreview('Work Experience', experienceData, 'experience');
            
            // Add professional summary section if experience is included
            if (exportData.profile?.professionalSummary) {
                previewContent += this.createSectionPreview('Professional Summary', exportData.profile.professionalSummary, 'professionalSummary');
            }
        }
        
        if (includeEducation) {
            const educationData = sharedData.education || [];
            previewContent += this.createSectionPreview('Education', educationData, 'education');
        }
        
        if (includeSkills) {
            const skillsData = exportData.profile?.skills || {};
            previewContent += this.createSectionPreview('Skills', skillsData, 'skills');
        }
        
        if (includeCustom) {
            const customData = sharedData.custom || {};
            previewContent += this.createSectionPreview('Custom Fields', customData, 'custom');
        }
        
        if (includeGovernment) {
            const governmentData = sharedData.government || {};
            previewContent += this.createSectionPreview('Government Questions', governmentData, 'government');
        }
        
        if (includeUnemployment) {
            const unemploymentData = sharedData.unemployment || {};
            previewContent += this.createSectionPreview('Unemployment Benefits', unemploymentData, 'unemployment');
        }

        previewContent += '</div>';
        exportPreview.innerHTML = previewContent;
    }

    createSectionPreview(title, data, sectionType) {
        const dataText = this.formatSectionData(data, sectionType);
        return `
            <div class="section-preview mb-3 p-3 border rounded">
                <div class="d-flex justify-content-between align-items-center mb-2">
                    <h6 class="mb-0 text-success">${title}</h6>
                    <button class="btn btn-sm btn-outline-primary" onclick="window.app.copySectionData('${sectionType}', '${title}')">
                        <i class="fas fa-clipboard"></i> Copy
                    </button>
                </div>
                <div class="preview-content text-muted small" style="max-height: 150px; overflow-y: auto;">
                    <pre class="mb-0">${dataText}</pre>
                </div>
            </div>
        `;
    }

    formatSectionData(data, sectionType) {
        switch (sectionType) {
            case 'personal':
                return `Name: ${data.firstName || ''} ${data.lastName || ''}
Email: ${data.email || ''}
Phone: ${data.phone || ''}
Address: ${data.address || ''}, ${data.city || ''}, ${data.state || ''} ${data.zipCode || ''}
LinkedIn: ${data.linkedin || ''}
Portfolio: ${data.portfolio || ''}`;
            
            case 'experience':
                return data.map((exp, i) => 
                    `${i + 1}. ${exp.title || ''} at ${exp.company || ''}
   ${exp.startDate || ''} - ${exp.endDate || ''} | ${exp.location || ''}
   ${exp.description || ''}`
                ).join('\n\n');
            
            case 'education':
                return data.map((edu, i) => 
                    `${i + 1}. ${edu.degree || ''} in ${edu.field || ''}
   ${edu.institution || ''}
   ${edu.startYear || ''} - ${edu.endYear || ''} | GPA: ${edu.gpa || 'N/A'}
   ${edu.details || ''}`
                ).join('\n\n');
            
            case 'professionalSummary':
                return typeof data === 'string' ? data : JSON.stringify(data, null, 2);
            
            case 'skills':
                return Object.entries(data).map(([category, skills]) => 
                    `${category.replace(/_/g, ' ').toUpperCase()}:\n${skills || ''}`
                ).join('\n\n');
            
            case 'government':
                const governmentLabels = {
                    workAuthorized: 'Work Authorization',
                    requireSponsorship: 'Require Sponsorship',
                    federalEmployee: 'Federal Employee',
                    federalEmployeePeriod: 'Federal Employment Period',
                    federalGrade: 'Federal Grade',
                    relocationWilling: 'Willing to Relocate',
                    travelWilling: 'Willing to Travel',
                    overtime: 'Overtime Availability',
                    shiftWork: 'Shift Work Availability',
                    temporaryAssignments: 'Temporary Assignments',
                    securityClearance: 'Security Clearance',
                    clearanceLevel: 'Clearance Level',
                    investigationDate: 'Investigation Date',
                    degreeSubstitution: 'Degree Substitution',
                    transcriptsAvailable: 'Transcripts Available',
                    startDate: 'Start Date',
                    currentlyEmployed: 'Currently Employed',
                    noticePeriod: 'Notice Period',
                    veteranStatus: 'Veteran Status',
                    disabilityStatus: 'Disability Status',
                    gender: 'Gender',
                    ethnicity: 'Ethnicity',
                    race: 'Race'
                };
                return Object.entries(data).map(([key, value]) => {
                    const label = governmentLabels[key] || key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                    return `${label}: ${value || ''}`;
                }).join('\n');
            
            case 'unemployment':
                const unemploymentLabels = {
                    activelySearchedWork: 'Actively Searched for Work',
                    ableAndAvailable: 'Able and Available for Work',
                    refusedWork: 'Refused Work',
                    registeredWithEmploymentService: 'Registered with Employment Service',
                    workedOrEarnedMoney: 'Worked or Earned Money',
                    grossEarnings: 'Gross Earnings',
                    attendingSchoolTraining: 'Attending School/Training',
                    receivedOtherBenefits: 'Received Other Benefits',
                    movedOrChangedAddress: 'Moved or Changed Address',
                    stillUnemployedSameReason: 'Still Unemployed for Same Reason',
                    startedNewJob: 'Started New Job',
                    sickorInjured: 'Sick or Injured',
                    numberOfJobContacts: 'Number of Job Contacts',
                    appliedForJobs: 'Applied for Jobs',
                    attendedJobInterviews: 'Attended Job Interviews',
                    participatedInReemploymentActivities: 'Participated in Reemployment Activities',
                    receivedSeverancePay: 'Received Severance Pay',
                    startedSelfEmployment: 'Started Self Employment',
                    filedWorkerCompClaim: 'Filed Worker Compensation Claim',
                    leftStateOrCountry: 'Left State or Country'
                };
                
                if (!data || Object.keys(data).length === 0) {
                    return 'No unemployment benefits data available';
                }
                
                return Object.entries(data).map(([key, value]) => {
                    const label = unemploymentLabels[key] || key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                    return `${label}: ${value || ''}`;
                }).join('\n');
            
            case 'custom':
                if (!data || Object.keys(data).length === 0) {
                    return 'No custom fields available';
                }
                
                return Object.entries(data).map(([key, field]) => {
                    if (typeof field === 'object' && field.name) {
                        return `${field.name}: ${field.value || ''}`;
                    }
                    return `${key}: ${field}`;
                }).join('\n');
            
            default:
                if (!data || (Array.isArray(data) && data.length === 0) || (typeof data === 'object' && Object.keys(data).length === 0)) {
                    return 'No data available for this section';
                }
                return JSON.stringify(data, null, 2);
        }
    }

    copySectionData(sectionType, title) {
        const exportSelector = document.getElementById('exportProfileSelector');
        const exportType = exportSelector ? exportSelector.value : '';
        
        let data = null;
        
        switch (sectionType) {
            case 'personal':
                data = this.getPersonalData();
                break;
            case 'experience':
                if (exportType === 'current' && this.profiles[this.currentProfile]) {
                    data = this.profiles[this.currentProfile].experience;
                } else if (this.profiles[exportType]) {
                    data = this.profiles[exportType].experience;
                }
                break;
            case 'professionalSummary':
                if (exportType === 'current' && this.profiles[this.currentProfile]) {
                    data = this.profiles[this.currentProfile].professionalSummary;
                } else if (this.profiles[exportType]) {
                    data = this.profiles[exportType].professionalSummary;
                }
                break;
            case 'education':
                data = this.getEducationData();
                break;
            case 'skills':
                if (exportType === 'current' && this.profiles[this.currentProfile]) {
                    data = this.profiles[this.currentProfile].skills;
                } else if (this.profiles[exportType]) {
                    data = this.profiles[exportType].skills;
                }
                break;
            case 'government':
                data = this.getGovernmentData();
                break;
            case 'custom':
                data = this.getCustomData();
                break;
        }
        
        if (data) {
            const formattedText = this.formatSectionData(data, sectionType);
            this.fallbackCopyToClipboard(formattedText);
            this.showToast(`Copied ${title} to clipboard`, 'success');
        } else {
            this.showToast(`No ${title} data to copy`, 'error');
        }
    }

    saveData() {
        this.collectData();
        this.saveToLocalStorage();
        this.showToast('Data saved successfully!', 'success');
    }

    loadData() {
        this.loadFromLocalStorage();
        this.populateFields();
        this.updateDataPreview();
        this.showToast('Data loaded successfully!', 'success');
    }

    saveToLocalStorage() {
        try {
            localStorage.setItem('jobAutoFillerData', JSON.stringify(this.data));
        } catch (error) {
            this.showToast('Error saving data to local storage', 'error');
            console.error('Error saving to localStorage:', error);
        }
    }

    loadFromLocalStorage() {
        try {
            const saved = localStorage.getItem('jobAutoFillerData');
            if (saved) {
                this.data = JSON.parse(saved);
                this.populateFields();
            }
        } catch (error) {
            this.showToast('Error loading data from local storage', 'error');
            console.error('Error loading from localStorage:', error);
        }
    }

    populateFields() {
        // Populate personal information
        Object.keys(this.data.personal || {}).forEach(key => {
            const element = document.getElementById(key);
            if (element) {
                element.value = this.data.personal[key] || '';
            }
        });

        // Populate skills using dynamic skills system
        this.populateSkillsFromData();

        // Populate government/compliance data
        Object.keys(this.data.government || {}).forEach(key => {
            const element = document.getElementById(key);
            if (element) {
                element.value = this.data.government[key] || '';
            }
        });

        // Clear and populate experience
        const expContainer = document.getElementById('experienceContainer');
        expContainer.innerHTML = '';
        if (this.data.experience && this.data.experience.length > 0) {
            this.data.experience.forEach(exp => this.addExperienceEntry(exp));
        } else {
            this.addExperienceEntry();
        }

        // Clear and populate education
        const eduContainer = document.getElementById('educationContainer');
        eduContainer.innerHTML = '';
        if (this.data.education && this.data.education.length > 0) {
            this.data.education.forEach(edu => this.addEducationEntry(edu));
        } else {
            this.addEducationEntry();
        }

        // Load custom fields
        this.loadCustomFields();
        
        // Add copy buttons to all textareas after population
        setTimeout(() => {
            this.addCopyButtonsToTextareas();
        }, 100);
    }

    exportJSON() {
        const exportSelector = document.getElementById('exportProfileSelector');
        const exportType = exportSelector ? exportSelector.value : '';
        
        if (!exportType || Object.keys(this.profiles).length === 0) {
            this.showToast('No profiles available for export. Create a profile first.', 'error');
            return;
        }
        
        // Get selected data sections
        const includePersonal = document.getElementById('exportPersonal')?.checked ?? true;
        const includeExperience = document.getElementById('exportExperience')?.checked ?? true;
        const includeEducation = document.getElementById('exportEducation')?.checked ?? true;
        const includeSkills = document.getElementById('exportSkills')?.checked ?? true;
        const includeCustom = document.getElementById('exportCustom')?.checked ?? true;
        const includeGovernment = document.getElementById('exportGovernment')?.checked ?? true;
        const includeUnemployment = document.getElementById('exportUnemployment')?.checked ?? true;
        
        let exportData;
        let filename;
        let sharedData = {};
        
        // Build shared data based on selections
        if (includePersonal) sharedData.personal = this.getPersonalData();
        if (includeEducation) sharedData.education = this.getEducationData();
        if (includeGovernment) sharedData.government = this.getGovernmentData();
        if (includeUnemployment) sharedData.unemployment = this.getUnemploymentData();
        if (includeCustom) sharedData.custom = this.getCustomData();
        
        if (exportType === 'all') {
            // Export all profiles with selective data
            let filteredProfiles = {};
            Object.keys(this.profiles).forEach(profileId => {
                filteredProfiles[profileId] = { ...this.profiles[profileId] };
                if (!includeExperience) delete filteredProfiles[profileId].experience;
                if (!includeSkills) delete filteredProfiles[profileId].skills;
            });
            
            exportData = {
                profiles: filteredProfiles,
                sharedData: sharedData,
                exportType: 'all_profiles',
                exportDate: new Date().toISOString(),
                exportedSections: {
                    personal: includePersonal,
                    experience: includeExperience,
                    education: includeEducation,
                    skills: includeSkills,
                    custom: includeCustom,
                    government: includeGovernment,
                    unemployment: includeUnemployment
                }
            };
            filename = `job-auto-filler-all-profiles-${new Date().toISOString().split('T')[0]}.json`;
        } else if (exportType === 'current') {
            // Export current profile with selective data
            let profileData = { ...this.profiles[this.currentProfile] };
            if (!includeExperience) delete profileData.experience;
            if (!includeSkills) delete profileData.skills;
            
            exportData = {
                profile: profileData,
                sharedData: sharedData,
                exportType: 'single_profile',
                profileId: this.currentProfile,
                exportDate: new Date().toISOString(),
                exportedSections: {
                    personal: includePersonal,
                    experience: includeExperience,
                    education: includeEducation,
                    skills: includeSkills,
                    custom: includeCustom,
                    government: includeGovernment,
                    unemployment: includeUnemployment
                }
            };
            filename = `job-auto-filler-${this.profiles[this.currentProfile].name.replace(/[^a-zA-Z0-9]/g, '-')}-${new Date().toISOString().split('T')[0]}.json`;
        } else {
            // Export specific profile with selective data
            let profileData = { ...this.profiles[exportType] };
            if (!includeExperience) delete profileData.experience;
            if (!includeSkills) delete profileData.skills;
            
            exportData = {
                profile: profileData,
                sharedData: sharedData,
                exportType: 'single_profile',
                profileId: exportType,
                exportDate: new Date().toISOString(),
                exportedSections: {
                    personal: includePersonal,
                    experience: includeExperience,
                    education: includeEducation,
                    skills: includeSkills,
                    custom: includeCustom,
                    government: includeGovernment,
                    unemployment: includeUnemployment
                }
            };
            filename = `job-auto-filler-${this.profiles[exportType].name.replace(/[^a-zA-Z0-9]/g, '-')}-${new Date().toISOString().split('T')[0]}.json`;
        }
        
        const dataStr = JSON.stringify(exportData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        const exportTypeLabel = exportType === 'all' ? 'all profiles' : 
                               exportType === 'current' ? 'current profile' : 
                               `profile "${this.profiles[exportType].name}"`;
        this.showToast(`Exported ${exportTypeLabel} successfully!`, 'success');
    }

    exportForExtension() {
        const data = this.collectData();
        
        // Format data specifically for Chrome Extension
        const extensionData = {
            version: "1.0.0",
            exportDate: new Date().toISOString(),
            profiles: {},
            personal: data.personal || {},
            education: data.education || [],
            government: data.government || {},
            unemployment: data.unemployment || {},
            coverLetters: data.coverLetters || {},
            coverLetterTemplates: data.coverLetterTemplates || {}
        };
        
        // Include all profiles with their specific data
        if (this.profiles) {
            Object.keys(this.profiles).forEach(profileId => {
                const profile = this.profiles[profileId];
                extensionData.profiles[profileId] = {
                    name: profile.name,
                    experience: profile.experience || [],
                    skills: profile.skills || {},
                    customFields: profile.customFields || {},
                    resumeFiles: profile.resumeFiles || [],
                    professionalSummary: profile.professionalSummary || '',
                    createdAt: profile.createdAt,
                    updatedAt: profile.updatedAt
                };
            });
        }
        
        const dataStr = JSON.stringify(extensionData, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = 'chrome-extension-data.json';
        link.click();
        
        this.showToast('Data exported for Chrome Extension successfully!', 'success');
    }

    async exportResume(format) {
        try {
            // Collect current data for export
            this.collectData();
            
            // Get the current profile data
            const exportData = {
                personal: this.data.personal,
                professionalSummary: this.profiles[this.currentProfile]?.professionalSummary || '',
                experience: this.profiles[this.currentProfile]?.experience || this.data.experience,
                education: this.data.education,
                skills: this.profiles[this.currentProfile]?.skills || this.data.skills,
                custom: this.getCustomData()
            };
            
            // Show loading state
            const buttonMap = {
                'md': 'exportMarkdown',
                'pdf': 'exportPDF', 
                'docx': 'exportDOCX'
            };
            const button = document.getElementById(buttonMap[format]);
            if (!button.getAttribute('data-original-text')) {
                button.setAttribute('data-original-text', button.innerHTML);
            }
            const originalText = button.getAttribute('data-original-text');
            button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating...';
            button.disabled = true;
            
            const response = await fetch(`/api/export/${format}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(exportData)
            });
            
            if (!response.ok) {
                throw new Error(`Export failed: ${response.statusText}`);
            }
            
            // Get the filename from the response header or generate one
            const contentDisposition = response.headers.get('content-disposition');
            let filename = `resume.${format}`;
            if (contentDisposition) {
                const match = contentDisposition.match(/filename="(.+)"/);
                if (match) {
                    filename = match[1];
                }
            }
            
            // Download the file
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            this.showToast(`Resume exported as ${format.toUpperCase()} successfully!`, 'success');
            
        } catch (error) {
            console.error('Export error:', error);
            this.showToast(`Failed to export resume: ${error.message}`, 'error');
        } finally {
            // Restore button state
            const buttonMap = {
                'md': 'exportMarkdown',
                'pdf': 'exportPDF', 
                'docx': 'exportDOCX'
            };
            const button = document.getElementById(buttonMap[format]);
            if (button) {
                const originalText = button.getAttribute('data-original-text');
                if (originalText) {
                    button.innerHTML = originalText;
                }
                button.disabled = false;
            }
        }
    }

    getPersonalData() {
        return {
            firstName: this.getFieldValue('firstName'),
            lastName: this.getFieldValue('lastName'),
            email: this.getFieldValue('email'),
            phone: this.getFieldValue('phone'),
            address: this.getFieldValue('address'),
            city: this.getFieldValue('city'),
            state: this.getFieldValue('state'),
            zipCode: this.getFieldValue('zipCode'),
            linkedin: this.getFieldValue('linkedin'),
            portfolio: this.getFieldValue('portfolio')
        };
    }

    getEducationData() {
        // Use the education data from the main data object which is collected properly
        return this.data.education || [];
    }

    getGovernmentData() {
        // Use the government data from the main data object which is collected properly
        return this.data.government || {};
    }

    getUnemploymentData() {
        // Use the unemployment data from the main data object which is collected properly
        return this.data.unemployment || {};
    }

    getCustomData() {
        // Use the custom data from the main data object which is collected properly
        return this.data.custom || {};
    }

    importJSON(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedData = JSON.parse(e.target.result);
                
                if (importedData.exportType === 'all_profiles') {
                    // Import all profiles and shared data
                    this.profiles = importedData.profiles;
                    
                    // Populate shared data
                    if (importedData.sharedData) {
                        this.populatePersonalData(importedData.sharedData.personal);
                        this.populateEducationData(importedData.sharedData.education);
                        this.populateGovernmentData(importedData.sharedData.government);
                    }
                    
                    this.populateProfileSelector();
                    this.populateExportProfileSelector();
                    this.saveProfiles();
                    this.saveToLocalStorage();
                    this.showToast(`Imported all profiles successfully!`, 'success');
                    
                } else if (importedData.exportType === 'single_profile') {
                    // Import single profile
                    const profileId = importedData.profileId || `imported_${Date.now()}`;
                    this.profiles[profileId] = importedData.profile;
                    
                    // Populate shared data
                    if (importedData.sharedData) {
                        this.populatePersonalData(importedData.sharedData.personal);
                        this.populateEducationData(importedData.sharedData.education);
                        this.populateGovernmentData(importedData.sharedData.government);
                    }
                    
                    this.populateProfileSelector();
                    this.populateExportProfileSelector();
                    this.switchProfile(profileId);
                    this.saveProfiles();
                    this.saveToLocalStorage();
                    this.showToast(`Imported profile "${importedData.profile.name}" successfully!`, 'success');
                    
                } else {
                    // Legacy format - import as new profile
                    const profileId = `imported_${Date.now()}`;
                    const profileName = `Imported Profile ${new Date().toLocaleDateString()}`;
                    
                    this.profiles[profileId] = {
                        name: profileName,
                        experience: importedData.experience || [],
                        skills: importedData.skills || {},
                        lastModified: new Date().toISOString()
                    };
                    
                    // Populate all data (legacy format contains everything)
                    this.data = importedData;
                    this.populateFields();
                    this.populateProfileSelector();
                    this.populateExportProfileSelector();
                    this.switchProfile(profileId);
                    this.saveProfiles();
                    this.saveToLocalStorage();
                    this.showToast(`Imported legacy data as "${profileName}"!`, 'success');
                }
                
                this.updateDataPreview();
                this.updateProfileStats();
                
            } catch (error) {
                console.error('Import error:', error);
                this.showToast('Error importing data. Please check the file format.', 'error');
            }
        };
        reader.readAsText(file);
        
        // Reset the input
        event.target.value = '';
    }

    addCustomField(event) {
        // Prevent double execution
        if (this.addingField) return;
        this.addingField = true;
        
        // Prevent form submission if this button is in a form
        if (event) {
            event.preventDefault();
            event.stopPropagation();
        }
        
        const nameInput = document.getElementById('newCustomFieldName');
        const descInput = document.getElementById('newCustomFieldDescription');
        
        if (!nameInput) {
            this.addingField = false;
            this.showToast('Could not find field name input', 'error');
            return;
        }
        
        const name = nameInput.value.trim();
        if (!name) {
            this.addingField = false;
            this.showToast('Please enter a field name', 'error');
            return;
        }
        
        const fieldId = name.toLowerCase().replace(/[^a-z0-9]/g, '_');
        const description = descInput.value.trim();
        
        // Add to custom fields data structure
        if (!this.data.custom) this.data.custom = {};
        this.data.custom[fieldId] = {
            name: name,
            description: description,
            value: ''
        };
        
        // Create the field HTML
        this.renderCustomField(fieldId, name, description, '');
        
        // Clear inputs
        nameInput.value = '';
        descInput.value = '';
        
        this.saveToLocalStorage();
        this.showToast(`Added custom field: ${name}`, 'success');
        
        // Reset the flag to allow future executions
        this.addingField = false;
    }

    editFieldName(fieldId) {
        const nameElement = document.querySelector(`[data-field-id="${fieldId}"] .editable-field-name`);
        const currentName = nameElement.textContent;
        
        const input = document.createElement('input');
        input.type = 'text';
        input.value = currentName;
        input.className = 'form-control form-control-sm';
        input.style.display = 'inline-block';
        input.style.width = 'auto';
        input.style.minWidth = '150px';
        
        nameElement.style.display = 'none';
        nameElement.parentNode.insertBefore(input, nameElement);
        input.focus();
        input.select();
        
        const saveEdit = () => {
            const newName = input.value.trim();
            if (newName && newName !== currentName) {
                this.data.custom[fieldId].name = newName;
                nameElement.textContent = newName;
                
                // Update textarea placeholder
                const textarea = document.getElementById(`custom_${fieldId}`);
                if (textarea) {
                    textarea.placeholder = `Enter your ${newName.toLowerCase()}...`;
                }
                
                this.saveToLocalStorage();
                this.showToast(`Field name updated to: ${newName}`, 'success');
            }
            
            nameElement.style.display = 'inline';
            input.remove();
        };
        
        input.addEventListener('blur', saveEdit);
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                saveEdit();
            } else if (e.key === 'Escape') {
                nameElement.style.display = 'inline';
                input.remove();
            }
        });
    }

    editFieldDescription(fieldId) {
        const descElement = document.getElementById(`desc_${fieldId}`);
        const currentDesc = this.data.custom[fieldId]?.description || '';
        
        const input = document.createElement('input');
        input.type = 'text';
        input.value = currentDesc;
        input.className = 'form-control form-control-sm mb-2';
        input.placeholder = 'Enter field description (optional)';
        
        const saveButton = document.createElement('button');
        saveButton.className = 'btn btn-sm btn-primary me-2';
        saveButton.innerHTML = '<i class="fas fa-save"></i> Save';
        
        const cancelButton = document.createElement('button');
        cancelButton.className = 'btn btn-sm btn-secondary';
        cancelButton.innerHTML = '<i class="fas fa-times"></i> Cancel';
        
        const buttonContainer = document.createElement('div');
        buttonContainer.className = 'mb-2';
        buttonContainer.appendChild(saveButton);
        buttonContainer.appendChild(cancelButton);
        
        // Hide current description and add editing interface
        descElement.style.display = 'none';
        descElement.parentNode.insertBefore(input, descElement);
        descElement.parentNode.insertBefore(buttonContainer, descElement);
        input.focus();
        
        const saveEdit = () => {
            const newDesc = input.value.trim();
            this.data.custom[fieldId].description = newDesc;
            
            if (newDesc) {
                descElement.textContent = newDesc;
                descElement.style.display = 'block';
            } else {
                descElement.style.display = 'none';
            }
            
            input.remove();
            buttonContainer.remove();
            this.saveToLocalStorage();
            this.showToast('Field description updated', 'success');
        };
        
        const cancelEdit = () => {
            input.remove();
            buttonContainer.remove();
            descElement.style.display = currentDesc ? 'block' : 'none';
        };
        
        saveButton.addEventListener('click', saveEdit);
        cancelButton.addEventListener('click', cancelEdit);
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                saveEdit();
            } else if (e.key === 'Escape') {
                e.preventDefault();
                cancelEdit();
            }
        });
    }

    setupCustomFieldDragAndDrop() {
        const container = document.getElementById('customFieldsContainer');
        if (!container) return;
        
        let draggedElement = null;
        
        // Add event listeners to all draggable custom field cards
        const cards = container.querySelectorAll('.custom-field-card');
        cards.forEach(card => {
            card.addEventListener('dragstart', (e) => {
                draggedElement = card;
                card.style.opacity = '0.5';
                e.dataTransfer.effectAllowed = 'move';
            });
            
            card.addEventListener('dragend', () => {
                card.style.opacity = '1';
                draggedElement = null;
            });
            
            card.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
            });
            
            card.addEventListener('drop', (e) => {
                e.preventDefault();
                if (draggedElement && draggedElement !== card) {
                    // Determine drop position
                    const rect = card.getBoundingClientRect();
                    const midpoint = rect.top + rect.height / 2;
                    
                    if (e.clientY < midpoint) {
                        container.insertBefore(draggedElement, card);
                    } else {
                        container.insertBefore(draggedElement, card.nextSibling);
                    }
                    
                    this.updateCustomFieldOrder();
                }
            });
        });
    }

    updateCustomFieldOrder() {
        const container = document.getElementById('customFieldsContainer');
        const cards = container.querySelectorAll('.custom-field-card');
        const newOrder = {};
        
        cards.forEach((card, index) => {
            const fieldId = card.getAttribute('data-field-id');
            if (this.data.custom[fieldId]) {
                newOrder[fieldId] = { ...this.data.custom[fieldId], order: index };
            }
        });
        
        this.data.custom = newOrder;
        this.saveToLocalStorage();
        this.showToast('Custom fields reordered', 'success');
    }

    setupCustomFieldButton() {
        const button = document.getElementById('addCustomField');
        if (button) {
            // Remove any existing listeners
            button.removeEventListener('click', this.boundAddCustomField);
            
            // Create bound function to maintain 'this' context
            this.boundAddCustomField = this.addCustomField.bind(this);
            
            // Add single event listener
            button.addEventListener('click', this.boundAddCustomField, { once: false });
        }
    }

    renderCustomField(fieldId, name, description, value) {
        const container = document.getElementById('customFieldsContainer');
        
        const fieldHtml = `
            <div class="card mb-3 custom-field-card" data-field-id="${fieldId}" draggable="true">
                <div class="card-header d-flex justify-content-between align-items-center">
                    <div class="d-flex align-items-center flex-grow-1">
                        <i class="fas fa-grip-vertical text-muted me-2" style="cursor: grab;" title="Drag to reorder"></i>
                        <h6 class="mb-0 editable-field-name" onclick="window.app.editFieldName('${fieldId}')" 
                            style="cursor: pointer;" title="Click to edit">${name}</h6>
                    </div>
                    <div class="d-flex gap-2">
                        <button class="btn btn-sm btn-outline-secondary" onclick="window.app.editFieldDescription('${fieldId}')" 
                                title="Edit description">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="window.app.removeCustomField('${fieldId}')" 
                                title="Delete field">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="card-body">
                    ${description ? `<p class="text-muted small mb-2 field-description" id="desc_${fieldId}">${description}</p>` : `<p class="text-muted small mb-2 field-description" id="desc_${fieldId}" style="display: none;"></p>`}
                    <div class="position-relative">
                        <textarea class="form-control" id="custom_${fieldId}" name="custom_${fieldId}" 
                                  rows="3" placeholder="Enter your ${name.toLowerCase()}..." 
                                  oninput="window.app.saveCustomFieldValue('${fieldId}', this.value)">${value}</textarea>
                        <button class="btn btn-sm btn-outline-secondary position-absolute top-0 end-0 mt-1 me-1" 
                                onclick="window.app.copyTextareaToClipboard('custom_${fieldId}')" 
                                title="Copy to clipboard">
                            <i class="fas fa-clipboard"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        container.insertAdjacentHTML('beforeend', fieldHtml);
        this.setupCustomFieldDragAndDrop();
    }

    saveCustomFieldValue(fieldId, value) {
        if (!this.data.custom) this.data.custom = {};
        
        // Update the value in the data structure
        if (this.data.custom[fieldId] && typeof this.data.custom[fieldId] === 'object') {
            this.data.custom[fieldId].value = value;
        } else {
            // Handle legacy format or create new field structure
            const fieldElement = document.querySelector(`[data-field-id="${fieldId}"]`);
            const name = fieldElement ? fieldElement.querySelector('h6').textContent : fieldId.replace(/_/g, ' ');
            this.data.custom[fieldId] = {
                name: name,
                description: '',
                value: value
            };
        }
        
        this.saveToLocalStorage();
        this.updateExportPreview();
    }

    removeCustomField(fieldId) {
        if (confirm('Are you sure you want to delete this custom field?')) {
            // Remove from data
            if (this.data.custom) {
                delete this.data.custom[fieldId];
            }
            
            // Remove from DOM
            const fieldElement = document.querySelector(`[data-field-id="${fieldId}"]`);
            if (fieldElement) {
                fieldElement.remove();
            }
            
            this.saveToLocalStorage();
            this.showToast('Custom field deleted', 'success');
        }
    }

    copyTextareaToClipboard(textareaId) {
        // Try to get element by ID first, then by name as fallback
        let textarea = document.getElementById(textareaId);
        if (!textarea) {
            textarea = document.querySelector(`[name="${textareaId}"]`);
        }
        
        if (!textarea) {
            this.showToast('Could not find text field to copy', 'error');
            return;
        }
        
        const text = textarea.value;
        if (!text.trim()) {
            this.showToast('Nothing to copy - field is empty', 'error');
            return;
        }
        
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text).then(() => {
                this.showToast('Text copied to clipboard!', 'success');
            }).catch(() => {
                this.fallbackCopyToClipboard(text);
            });
        } else {
            this.fallbackCopyToClipboard(text);
        }
    }



    loadCustomFields() {
        if (!this.data.custom) return;
        
        const container = document.getElementById('customFieldsContainer');
        if (!container) return;
        
        container.innerHTML = '';
        
        // Sort fields by order if available, otherwise use original order
        const sortedFields = Object.entries(this.data.custom).sort((a, b) => {
            const orderA = a[1]?.order ?? 999;
            const orderB = b[1]?.order ?? 999;
            return orderA - orderB;
        });
        
        sortedFields.forEach(([fieldId, field]) => {
            let name, description, value;
            
            if (field && typeof field === 'object') {
                name = field.name || fieldId.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                description = field.description || '';
                value = field.value || '';
            } else {
                // Handle legacy format where custom fields were simple strings
                name = fieldId.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                description = '';
                value = String(field || '');
            }
            
            this.renderCustomField(fieldId, name, description, value);
        });
    }

    addCopyButtonsToTextareas() {
        const textareas = document.querySelectorAll('textarea:not([data-copy-added])');
        
        textareas.forEach(textarea => {
            // Skip if already has copy button or is in custom fields
            if (textarea.closest('.position-relative') || textarea.id.startsWith('custom_')) {
                return;
            }
            
            // Wrap textarea in relative container
            const wrapper = document.createElement('div');
            wrapper.className = 'position-relative';
            textarea.parentNode.insertBefore(wrapper, textarea);
            wrapper.appendChild(textarea);
            
            // Add copy button
            const copyBtn = document.createElement('button');
            copyBtn.className = 'btn btn-sm btn-outline-secondary position-absolute top-0 end-0 mt-2 me-3';
            copyBtn.type = 'button';
            copyBtn.title = 'Copy to clipboard';
            copyBtn.innerHTML = '<i class="fas fa-clipboard"></i>';
            copyBtn.onclick = (e) => {
                e.preventDefault();
                this.copyTextareaToClipboard(textarea.id);
            };
            
            wrapper.appendChild(copyBtn);
            textarea.setAttribute('data-copy-added', 'true');
        });
    }

    populatePersonalData(personalData) {
        if (!personalData) return;
        Object.keys(personalData).forEach(key => {
            const field = document.getElementById(key);
            if (field && personalData[key]) {
                field.value = personalData[key];
            }
        });
    }

    populateEducationData(educationData) {
        if (!educationData || !Array.isArray(educationData)) return;
        
        // Clear existing entries
        const container = document.getElementById('education-entries');
        container.innerHTML = '';
        
        // Add education entries
        educationData.forEach(edu => {
            this.addEducationEntry(edu);
        });
    }

    populateGovernmentData(governmentData) {
        if (!governmentData) return;
        Object.keys(governmentData).forEach(key => {
            const field = document.getElementById(key);
            if (field && governmentData[key]) {
                field.value = governmentData[key];
            }
        });
    }



    fallbackCopyToClipboard(text) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        try {
            document.execCommand('copy');
            this.showToast('Copied to clipboard!', 'success');
        } catch (error) {
            this.showToast('Failed to copy to clipboard', 'error');
        }
        
        document.body.removeChild(textArea);
    }

    showToast(message, type = 'info') {
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toastMessage');
        const toastHeader = toast.querySelector('.toast-header i');
        
        // Update message
        toastMessage.textContent = message;
        
        // Update icon and color based on type
        toastHeader.className = type === 'success' ? 'fas fa-check-circle text-success me-2' : 
                               type === 'error' ? 'fas fa-exclamation-circle text-danger me-2' : 
                               'fas fa-info-circle text-primary me-2';
        
        // Show toast
        const bsToast = new bootstrap.Toast(toast);
        bsToast.show();
    }

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    uploadDocument(event) {
        const file = event.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        // Show loading state
        const resultsDiv = document.getElementById('extractionResults');
        const successDiv = document.getElementById('extractionSuccess');
        const errorDiv = document.getElementById('extractionError');
        const messageSpan = document.getElementById('extractionMessage');
        const errorMessageSpan = document.getElementById('errorMessage');
        const applyBtn = document.getElementById('applyExtractedData');
        const previewDiv = document.getElementById('extractedDataPreview');

        resultsDiv.style.display = 'block';
        successDiv.style.display = 'none';
        errorDiv.style.display = 'none';
        if (previewDiv) previewDiv.style.display = 'none';
        applyBtn.style.display = 'none';
        
        // Show processing message
        if (messageSpan) {
            messageSpan.textContent = 'Processing document...';
            successDiv.style.display = 'block';
        }

        // Upload file to server
        fetch('/api/upload-data', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // Store extracted data separately - DO NOT merge with current data yet
                this.extractedResumeData = data.data;
                
                // Store the resume file for bookmarklet attachment
                this.storeResumeFile(file, data.data);
                
                // Clear any existing preview content
                const existingPreviews = document.querySelectorAll('.extracted-data-preview');
                existingPreviews.forEach(preview => preview.remove());
                
                // Hide processing, show success
                successDiv.style.display = 'none';
                
                // Show success message
                if (messageSpan) {
                    messageSpan.textContent = `Successfully extracted data from ${file.name}. Review the data below and click "Apply to Forms" when ready.`;
                }
                successDiv.style.display = 'block';
                
                // Show apply button
                if (applyBtn) applyBtn.style.display = 'inline-block';
                
                // Show detailed preview (preview only, not applied to forms)
                this.displayExtractedDataPreview(data.data);
                
                this.showToast('Document processed successfully! Resume stored for bookmarklet use.', 'success');
            } else {
                // Show error message
                successDiv.style.display = 'none';
                if (errorMessageSpan) {
                    errorMessageSpan.textContent = data.error || 'Failed to process document';
                }
                errorDiv.style.display = 'block';
                
                this.showToast('Error processing document: ' + (data.error || 'Unknown error'), 'error');
            }
        })
        .catch(error => {
            console.error('Error uploading document:', error);
            successDiv.style.display = 'none';
            if (errorMessageSpan) {
                errorMessageSpan.textContent = 'Network error occurred while processing document';
            }
            errorDiv.style.display = 'block';
            
            this.showToast('Network error occurred while processing document', 'error');
        });

        // Reset file input
        event.target.value = '';
    }

    storeResumeFile(file, extractedData = null) {
        if (!this.currentProfile || !this.profiles[this.currentProfile]) {
            this.showToast('Please create a profile first', 'error');
            return;
        }

        // Initialize resumeFiles array if it doesn't exist
        if (!this.profiles[this.currentProfile].resumeFiles) {
            this.profiles[this.currentProfile].resumeFiles = [];
        }

        // Convert file to base64 for storage
        const reader = new FileReader();
        reader.onload = (e) => {
            const resumeFile = {
                name: file.name,
                type: file.type,
                size: file.size,
                content: e.target.result, // base64 data
                uploadDate: new Date().toISOString(),
                extractedData: extractedData
            };

            // Check if file already exists and replace it
            const existingIndex = this.profiles[this.currentProfile].resumeFiles.findIndex(r => r.name === file.name);
            if (existingIndex >= 0) {
                this.profiles[this.currentProfile].resumeFiles[existingIndex] = resumeFile;
            } else {
                this.profiles[this.currentProfile].resumeFiles.push(resumeFile);
            }

            this.saveProfiles();
            this.renderResumeFiles();
        };
        reader.readAsDataURL(file);
    }

    renderResumeFiles() {
        const container = document.getElementById('resumeFilesContainer');
        if (!container) return;

        if (!this.currentProfile || !this.profiles[this.currentProfile] || !this.profiles[this.currentProfile].resumeFiles || this.profiles[this.currentProfile].resumeFiles.length === 0) {
            container.innerHTML = '<p class="text-muted">No resume files stored for this profile.</p>';
            return;
        }

        const resumeFiles = this.profiles[this.currentProfile].resumeFiles;
        let html = '';

        resumeFiles.forEach((resume, index) => {
            const fileSize = (resume.size / 1024).toFixed(1) + ' KB';
            const uploadDate = new Date(resume.uploadDate).toLocaleDateString();

            html += `
                <div class="card mb-3" data-resume-index="${index}">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start">
                            <div class="flex-grow-1">
                                <h6 class="mb-1">
                                    <i class="fas fa-file-${resume.type.includes('pdf') ? 'pdf' : 'word'} text-primary"></i>
                                    ${resume.name}
                                </h6>
                                <small class="text-muted">
                                    ${fileSize} • Uploaded: ${uploadDate}
                                </small>
                            </div>
                            <div class="btn-group btn-group-sm">
                                <button class="btn btn-outline-secondary" onclick="app.downloadResumeFile(${index})" title="Download file">
                                    <i class="fas fa-download"></i>
                                </button>
                                <button class="btn btn-outline-info" onclick="app.reimportResumeFile(${index})" title="Re-import data from this resume">
                                    <i class="fas fa-upload"></i>
                                </button>
                                <button class="btn btn-outline-danger" onclick="app.deleteResumeFile(${index})" title="Delete this resume file">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
    }

    downloadResumeFile(index) {
        if (!this.currentProfile || !this.profiles[this.currentProfile] || !this.profiles[this.currentProfile].resumeFiles || !this.profiles[this.currentProfile].resumeFiles[index]) {
            this.showToast('Resume file not found', 'error');
            return;
        }

        const resumeFile = this.profiles[this.currentProfile].resumeFiles[index];
        const link = document.createElement('a');
        link.href = resumeFile.content;
        link.download = resumeFile.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        this.showToast('Resume file downloaded', 'success');
    }

    reimportResumeFile(index) {
        if (!this.currentProfile || !this.profiles[this.currentProfile] || !this.profiles[this.currentProfile].resumeFiles || !this.profiles[this.currentProfile].resumeFiles[index]) {
            this.showToast('Resume file not found', 'error');
            return;
        }

        const resumeFile = this.profiles[this.currentProfile].resumeFiles[index];
        
        if (resumeFile.extractedData) {
            this.extractedResumeData = resumeFile.extractedData;
            this.displayExtractedDataPreview(resumeFile.extractedData);
            this.showToast('Resume data loaded for import', 'success');
        } else {
            this.showToast('No extracted data available for this resume. Please re-upload to extract data.', 'warning');
        }
    }

    deleteResumeFile(index) {
        if (!this.currentProfile || !this.profiles[this.currentProfile] || !this.profiles[this.currentProfile].resumeFiles || !this.profiles[this.currentProfile].resumeFiles[index]) {
            this.showToast('Resume file not found', 'error');
            return;
        }

        const resumeFile = this.profiles[this.currentProfile].resumeFiles[index];
        if (confirm(`Delete "${resumeFile.name}"?`)) {
            this.profiles[this.currentProfile].resumeFiles.splice(index, 1);
            this.saveProfiles();
            this.renderResumeFiles();
            this.showToast('Resume file deleted', 'success');
        }
    }

    attachResumeFile(event) {
        const file = event.target.files[0];
        if (!file) return;

        this.storeResumeFile(file);
        this.showToast('Resume file attached to profile', 'success');

        // Clear the file input
        event.target.value = '';
    }

    applyExtractedData() {
        if (!this.extractedResumeData) {
            this.showToast('No extracted data available', 'error');
            return;
        }

        // Format extracted data to ensure proper bullet point formatting for textareas
        const formatBulletPoints = (text) => {
            if (!text) return text;
            return text
                .replace(/●\s*/g, '● ')     // Clean up bullet points
                .replace(/•\s*/g, '• ')     // Handle different bullet styles
                .replace(/\*\s*/g, '• ')    // Convert asterisks to bullets
                .replace(/\n\s*\n/g, '\n'); // Remove double line breaks
        };

        // Format skills data
        const formattedSkills = {};
        Object.keys(this.extractedResumeData.skills || {}).forEach(key => {
            formattedSkills[key] = formatBulletPoints(this.extractedResumeData.skills[key]);
        });

        // Format experience data
        const formattedExperience = (this.extractedResumeData.experience || []).map(exp => ({
            ...exp,
            description: formatBulletPoints(exp.description)
        }));

        // Merge extracted data with current data
        this.data = {
            personal: { ...this.data.personal, ...this.extractedResumeData.personal },
            experience: formattedExperience.length > 0 ? formattedExperience : this.data.experience,
            education: this.extractedResumeData.education || this.data.education,
            skills: { ...this.data.skills, ...formattedSkills },
            compliance: this.data.compliance // Keep existing compliance data
        };

        // Update current profile with extracted data
        if (this.currentProfile && this.profiles[this.currentProfile]) {
            this.profiles[this.currentProfile].experience = formattedExperience.length > 0 ? formattedExperience : this.profiles[this.currentProfile].experience || [];
            this.profiles[this.currentProfile].skills = { ...this.profiles[this.currentProfile].skills, ...formattedSkills };
            
            // Set professional summary from extracted data
            if (this.extractedResumeData.summary) {
                this.profiles[this.currentProfile].professionalSummary = this.extractedResumeData.summary;
            }
            
            this.profiles[this.currentProfile].lastModified = new Date().toISOString();
        }

        // Populate all fields with the new data
        this.populateFields();
        
        // Populate professional summary field specifically
        if (this.extractedResumeData.summary) {
            const summaryField = document.getElementById('professionalSummary');
            if (summaryField) {
                summaryField.value = this.extractedResumeData.summary;
            }
        }
        
        // Clean up line breaks in textareas after population
        this.cleanTextareaFormatting();
        
        // Update preview and save
        this.updateDataPreview();
        this.saveToLocalStorage();
        
        // Switch to personal tab to show the populated data
        this.switchTab('personal');
        
        this.showToast('Resume data applied successfully! Review and edit as needed.', 'success');
    }

    // Profile Management Methods
    cleanupDefaultProfile() {
        // Remove any default profile data from localStorage
        try {
            const saved = localStorage.getItem('jobAutoFillerProfiles');
            if (saved) {
                const profiles = JSON.parse(saved);
                if (profiles.default) {
                    delete profiles.default;
                    localStorage.setItem('jobAutoFillerProfiles', JSON.stringify(profiles));
                }
            }
            const currentProfile = localStorage.getItem('jobAutoFillerCurrentProfile');
            if (currentProfile === 'default') {
                localStorage.removeItem('jobAutoFillerCurrentProfile');
            }
        } catch (error) {
            console.error('Error cleaning up default profile:', error);
        }
    }

    loadProfiles() {
        try {
            const saved = localStorage.getItem('jobAutoFillerProfiles');
            if (saved) {
                const loadedProfiles = JSON.parse(saved);
                // Remove any default profile that might exist from old data
                if (loadedProfiles.default) {
                    delete loadedProfiles.default;
                }
                this.profiles = loadedProfiles;
            }
            const currentProfile = localStorage.getItem('jobAutoFillerCurrentProfile');
            // Don't load default profile even if it was saved
            if (currentProfile && currentProfile !== 'default' && this.profiles[currentProfile]) {
                this.currentProfile = currentProfile;
            } else {
                this.currentProfile = null;
            }
        } catch (error) {
            console.error('Error loading profiles:', error);
            this.showToast('Error loading profiles', 'error');
        }
    }

    saveProfiles() {
        try {
            localStorage.setItem('jobAutoFillerProfiles', JSON.stringify(this.profiles));
            localStorage.setItem('jobAutoFillerCurrentProfile', this.currentProfile);
        } catch (error) {
            console.error('Error saving profiles:', error);
            this.showToast('Error saving profiles', 'error');
        }
    }

    populateProfileSelector() {
        const selector = document.getElementById('profileSelector');
        selector.innerHTML = '';
        
        if (Object.keys(this.profiles).length === 0) {
            const option = document.createElement('option');
            option.value = '';
            option.textContent = 'No profiles created yet';
            option.disabled = true;
            option.selected = true;
            selector.appendChild(option);
            return;
        }
        
        Object.keys(this.profiles).forEach(profileId => {
            const option = document.createElement('option');
            option.value = profileId;
            option.textContent = this.profiles[profileId].name;
            if (profileId === this.currentProfile) {
                option.selected = true;
            }
            selector.appendChild(option);
        });
    }

    populateExportProfileSelector() {
        const selector = document.getElementById('exportProfileSelector');
        if (!selector) return;
        
        selector.innerHTML = '';
        
        if (Object.keys(this.profiles).length === 0) {
            const option = document.createElement('option');
            option.value = '';
            option.textContent = 'No profiles available';
            option.disabled = true;
            option.selected = true;
            selector.appendChild(option);
            return;
        }
        
        // Add current profile option if one is selected
        if (this.currentProfile && this.profiles[this.currentProfile]) {
            const currentOption = document.createElement('option');
            currentOption.value = 'current';
            currentOption.textContent = 'Current Profile';
            selector.appendChild(currentOption);
        }
        
        // Add all profiles option
        const allOption = document.createElement('option');
        allOption.value = 'all';
        allOption.textContent = 'All Profiles & Data';
        selector.appendChild(allOption);
        
        // Add specific profile options
        Object.keys(this.profiles).forEach(profileId => {
            const option = document.createElement('option');
            option.value = profileId;
            option.textContent = `Profile: ${this.profiles[profileId].name}`;
            selector.appendChild(option);
        });
    }

    switchProfile(profileId) {
        if (!this.profiles[profileId]) return;
        
        // Save current profile data before switching (including professional summary)
        if (this.currentProfile && this.profiles[this.currentProfile]) {
            this.saveCurrentProfileData();
        }
        
        this.currentProfile = profileId;
        this.loadProfileData();
        this.updateProfileDisplay();
        this.updateProfileStats();
        this.renderResumeFiles();
        this.loadCoverLetters();
        this.loadCoverLetterTemplates();
        this.saveProfiles();
        
        this.showToast(`Switched to profile: ${this.profiles[profileId].name}`, 'success');
    }

    createProfile() {
        const nameInput = document.getElementById('newProfileName');
        const name = nameInput.value.trim();
        
        if (!name) {
            this.showToast('Please enter a profile name', 'error');
            return;
        }
        
        const profileId = name.toLowerCase().replace(/[^a-z0-9]/g, '_');
        
        if (this.profiles[profileId]) {
            this.showToast('Profile with this name already exists', 'error');
            return;
        }
        
        // Create new profile
        this.profiles[profileId] = {
            name: name,
            title: '',
            description: '',
            experience: [],
            skills: {},
            professionalSummary: '',
            lastModified: new Date().toISOString()
        };
        
        nameInput.value = '';
        this.populateProfileSelector();
        this.populateExportProfileSelector();
        this.switchProfile(profileId);
        
        this.showToast(`Created profile: ${name}`, 'success');
    }

    deleteProfile() {
        if (!this.currentProfile) {
            this.showToast('No profile selected to delete', 'error');
            return;
        }
        
        const profileName = this.profiles[this.currentProfile].name;
        
        if (confirm(`Are you sure you want to delete the profile "${profileName}"?`)) {
            delete this.profiles[this.currentProfile];
            
            // Switch to first available profile or null if none
            const remainingProfiles = Object.keys(this.profiles);
            this.currentProfile = remainingProfiles.length > 0 ? remainingProfiles[0] : null;
            
            this.populateProfileSelector();
            this.populateExportProfileSelector();
            this.loadProfileData();
            this.updateProfileDisplay();
            this.updateProfileStats();
            this.saveProfiles();
            
            this.showToast(`Deleted profile: ${profileName}`, 'success');
        }
    }

    duplicateProfile() {
        const currentName = this.profiles[this.currentProfile].name;
        const newName = `${currentName} Copy`;
        const profileId = newName.toLowerCase().replace(/[^a-z0-9]/g, '_');
        
        // Create duplicate
        this.profiles[profileId] = {
            ...this.profiles[this.currentProfile],
            name: newName,
            lastModified: new Date().toISOString()
        };
        
        this.populateProfileSelector();
        this.populateExportProfileSelector();
        this.switchProfile(profileId);
        
        this.showToast(`Duplicated profile: ${newName}`, 'success');
    }

    exportProfile() {
        if (!this.currentProfile || !this.profiles[this.currentProfile]) {
            this.showToast('No profile selected to export', 'error');
            return;
        }

        // Collect fresh data from all forms before exporting
        this.collectData();
        this.saveCurrentProfileData(); // Ensure profile-specific data is up to date
        
        const profile = this.profiles[this.currentProfile];
        const data = {
            profile: profile,
            personal: this.data.personal,
            education: this.data.education,
            government: this.data.government,
            custom: this.data.custom,
            exportTimestamp: new Date().toISOString(),
            exportVersion: '2.0'
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${profile.name.replace(/[^a-z0-9]/gi, '_')}_profile.json`;
        a.click();
        URL.revokeObjectURL(url);
        
        this.showToast(`Exported profile: ${profile.name} with all data`, 'success');
    }

    importProfile(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importData = JSON.parse(e.target.result);
                
                // Validate the imported data structure
                if (!importData.profile || !importData.profile.name) {
                    this.showToast('Invalid profile file format', 'error');
                    return;
                }
                
                // Generate unique profile ID
                const baseId = importData.profile.name.toLowerCase().replace(/[^a-z0-9]/g, '_');
                let profileId = baseId;
                let counter = 1;
                while (this.profiles[profileId]) {
                    profileId = `${baseId}_${counter}`;
                    counter++;
                }
                
                // Import the profile
                this.profiles[profileId] = {
                    ...importData.profile,
                    lastModified: new Date().toISOString()
                };
                
                // Import shared data (always update with imported data)
                if (importData.personal) {
                    this.data.personal = importData.personal;
                }
                if (importData.education) {
                    this.data.education = importData.education;
                }
                if (importData.government) {
                    this.data.government = importData.government;
                }
                if (importData.custom) {
                    this.data.custom = importData.custom;
                }
                // Support legacy compliance field name
                if (importData.compliance && !importData.government) {
                    this.data.government = importData.compliance;
                }
                
                // Switch to the imported profile
                this.currentProfile = profileId;
                
                // Update UI completely
                this.populateProfileSelector();
                this.populateExportProfileSelector();
                this.loadProfileData();
                this.updateProfileDisplay();
                this.updateProfileStats();
                this.populateFields();
                this.loadCustomFields();
                this.updateDataPreview();
                this.updateExportPreview();
                this.setupBookmarklets();
                
                // Force refresh of all tabs
                setTimeout(() => {
                    this.switchTab('personal');
                    this.addCopyButtonsToTextareas();
                }, 200);
                
                // Save everything
                this.saveProfiles();
                this.saveToLocalStorage();
                
                this.showToast(`Imported profile: ${importData.profile.name}`, 'success');
                
            } catch (error) {
                console.error('Error importing profile:', error);
                this.showToast('Error importing profile file', 'error');
            }
        };
        reader.readAsText(file);
        
        // Clear the file input
        event.target.value = '';
    }

    saveCurrentProfileData() {
        if (!this.profiles[this.currentProfile]) return;
        
        // Save experience data directly from the form, not from this.data.experience
        const experienceData = [];
        document.querySelectorAll('.experience-item').forEach((item, index) => {
            let location = this.getFieldValue(`exp_location_${index}`);
            if (location === 'Custom') {
                location = this.getFieldValue(`exp_location_custom_${index}`);
            }
            
            const exp = {
                title: this.getFieldValue(`exp_title_${index}`),
                company: this.getFieldValue(`exp_company_${index}`),
                startDate: this.getFieldValue(`exp_start_${index}`),
                endDate: this.getFieldValue(`exp_end_${index}`),
                location: location,
                type: this.getFieldValue(`exp_type_${index}`),
                description: this.getFieldValue(`exp_description_${index}`)
            };
            experienceData.push(exp);
        });
        
        // Save skills data directly from the form
        const skillsData = {};
        const skillCategories = document.querySelectorAll('.skill-category');
        skillCategories.forEach(category => {
            const categoryKey = category.dataset.category;
            const textarea = category.querySelector('.skill-textarea');
            if (textarea && categoryKey) {
                skillsData[categoryKey] = textarea.value;
            }
        });
        
        // Also collect languages and certifications
        const languagesEl = document.getElementById('languages');
        const certificationsEl = document.getElementById('certifications');
        if (languagesEl) skillsData.languages = languagesEl.value;
        if (certificationsEl) skillsData.certifications = certificationsEl.value;
        
        this.profiles[this.currentProfile].experience = experienceData;
        this.profiles[this.currentProfile].skills = skillsData;
        
        // Get professional summary directly from the field
        const summaryField = document.getElementById('professionalSummary');
        this.profiles[this.currentProfile].professionalSummary = summaryField ? summaryField.value : '';
        
        this.profiles[this.currentProfile].lastModified = new Date().toISOString();
    }

    loadProfileData() {
        if (!this.profiles[this.currentProfile]) return;
        
        const profile = this.profiles[this.currentProfile];
        this.data.experience = [...(profile.experience || [])];
        this.data.skills = {...(profile.skills || {})};
        
        // Clear and load professional summary BEFORE populateFields
        const summaryField = document.getElementById('professionalSummary');
        if (summaryField) {
            summaryField.value = profile.professionalSummary || '';
        }
        
        this.populateFields();
        this.updateDataPreview();
    }

    updateCurrentProfile() {
        if (!this.profiles[this.currentProfile]) return;
        
        const titleInput = document.getElementById('profileTitle');
        const descInput = document.getElementById('profileDescription');
        
        this.profiles[this.currentProfile].title = titleInput.value;
        this.profiles[this.currentProfile].description = descInput.value;
        this.profiles[this.currentProfile].lastModified = new Date().toISOString();
        
        this.saveProfiles();
    }

    updateProfileDisplay() {
        if (!this.currentProfile || !this.profiles[this.currentProfile]) {
            document.getElementById('currentProfileName').textContent = 'No profile selected';
            document.getElementById('profileTitle').value = '';
            document.getElementById('profileDescription').value = '';
            return;
        }
        
        const profile = this.profiles[this.currentProfile];
        document.getElementById('currentProfileName').textContent = profile.name;
        document.getElementById('profileTitle').value = profile.title || '';
        document.getElementById('profileDescription').value = profile.description || '';
    }

    updateProfileStats() {
        if (!this.currentProfile || !this.profiles[this.currentProfile]) {
            document.getElementById('profileExperienceCount').textContent = '0';
            document.getElementById('profileSkillsCount').textContent = '0';
            document.getElementById('profileResumeCount').textContent = '0';
            document.getElementById('profileLastModified').textContent = 'No profile selected';
            return;
        }
        
        const profile = this.profiles[this.currentProfile];
        const expCount = profile.experience ? profile.experience.length : 0;
        const skillsCount = profile.skills ? Object.keys(profile.skills).filter(k => profile.skills[k]).length : 0;
        const resumeCount = profile.resumeFiles ? profile.resumeFiles.length : 0;
        const lastModified = profile.lastModified ? new Date(profile.lastModified).toLocaleDateString() : 'Never';
        
        document.getElementById('profileExperienceCount').textContent = expCount;
        document.getElementById('profileSkillsCount').textContent = skillsCount;
        document.getElementById('profileResumeCount').textContent = resumeCount;
        document.getElementById('profileLastModified').textContent = lastModified;
    }

    // Dynamic Skills Management Functions
    createSkillCategory(categoryKey, content = '', title = '') {
        const skillsContainer = document.getElementById('skillsContainer');
        if (!skillsContainer) return;

        const displayTitle = title || this.formatCategoryTitle(categoryKey);
        
        const categoryDiv = document.createElement('div');
        categoryDiv.className = 'skill-category mb-4';
        categoryDiv.setAttribute('data-category', categoryKey);
        
        categoryDiv.innerHTML = `
            <div class="d-flex justify-content-between align-items-center mb-2">
                <label for="${categoryKey}" class="form-label fw-bold">${displayTitle}</label>
                <div class="btn-group btn-group-sm">
                    <button type="button" class="btn btn-outline-secondary" onclick="app.moveSkillCategoryUp('${categoryKey}')" title="Move up">
                        <i class="fas fa-arrow-up"></i>
                    </button>
                    <button type="button" class="btn btn-outline-secondary" onclick="app.moveSkillCategoryDown('${categoryKey}')" title="Move down">
                        <i class="fas fa-arrow-down"></i>
                    </button>
                    <button type="button" class="btn btn-outline-danger" onclick="removeSkillCategory('${categoryKey}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <textarea class="form-control skill-textarea" id="${categoryKey}" name="${categoryKey}" rows="4" 
                placeholder="• Enter skills with bullet points for better formatting">${content}</textarea>
        `;
        
        skillsContainer.appendChild(categoryDiv);
    }

    formatCategoryTitle(categoryKey) {
        return categoryKey
            .replace(/_/g, ' ')
            .replace(/and/g, '&')
            .replace(/\b\w/g, l => l.toUpperCase());
    }

    removeSkillCategory(categoryKey) {
        const category = document.querySelector(`[data-category="${categoryKey}"]`);
        if (category) {
            if (confirm(`Are you sure you want to delete the "${this.formatCategoryTitle(categoryKey)}" category?`)) {
                category.remove();
                this.saveCurrentProfileData();
                this.updateProfileStats();
                this.showToast(`Deleted category: ${this.formatCategoryTitle(categoryKey)}`, 'success');
            }
        }
    }

    moveSkillCategoryUp(categoryKey) {
        const category = document.querySelector(`[data-category="${categoryKey}"]`);
        if (!category) return;
        
        const previousCategory = category.previousElementSibling;
        if (previousCategory && previousCategory.classList.contains('skill-category')) {
            category.parentNode.insertBefore(category, previousCategory);
            this.saveCurrentProfileData();
            this.showToast(`Moved ${this.formatCategoryTitle(categoryKey)} up`, 'success');
        }
    }

    moveSkillCategoryDown(categoryKey) {
        const category = document.querySelector(`[data-category="${categoryKey}"]`);
        if (!category) return;
        
        const nextCategory = category.nextElementSibling;
        if (nextCategory && nextCategory.classList.contains('skill-category')) {
            category.parentNode.insertBefore(nextCategory, category);
            this.saveCurrentProfileData();
            this.showToast(`Moved ${this.formatCategoryTitle(categoryKey)} down`, 'success');
        }
    }

    addSkillCategory() {
        const nameInput = document.getElementById('newSkillCategoryName');
        const name = nameInput.value.trim();
        
        if (!name) {
            this.showToast('Please enter a category name', 'error');
            return;
        }
        
        const categoryKey = name.toLowerCase().replace(/[^a-z0-9]/g, '_');
        
        // Check if category already exists
        if (document.querySelector(`[data-category="${categoryKey}"]`)) {
            this.showToast('Category already exists', 'error');
            return;
        }
        
        this.createSkillCategory(categoryKey, '', name);
        nameInput.value = '';
        this.showToast(`Added category: ${name}`, 'success');
    }

    populateSkillsFromData() {
        if (!this.data.skills) return;
        
        const skillsContainer = document.getElementById('skillsContainer');
        if (!skillsContainer) return;
        
        // Clear existing categories except default ones
        const existingCategories = skillsContainer.querySelectorAll('.skill-category');
        existingCategories.forEach(cat => {
            const categoryKey = cat.dataset.category;
            if (categoryKey !== 'technical_skills' && categoryKey !== 'soft_skills') {
                cat.remove();
            }
        });
        
        // Populate or create categories from data
        Object.keys(this.data.skills).forEach(categoryKey => {
            if (categoryKey !== 'languages' && categoryKey !== 'certifications') {
                const existingCategory = document.querySelector(`[data-category="${categoryKey}"]`);
                if (existingCategory) {
                    // Update existing category
                    const textarea = existingCategory.querySelector('.skill-textarea');
                    if (textarea) {
                        textarea.value = this.data.skills[categoryKey] || '';
                    }
                } else {
                    // Create new category
                    this.createSkillCategory(categoryKey, this.data.skills[categoryKey] || '');
                }
            }
        });
    }

    displayExtractedDataPreview(data) {
        const previewDiv = document.getElementById('extractedDataPreview');
        if (!previewDiv) return;

        // Show the preview section prominently
        previewDiv.style.display = 'block !important';
        previewDiv.style.visibility = 'visible !important';
        previewDiv.style.opacity = '1 !important';
        previewDiv.style.position = 'relative !important';
        previewDiv.style.zIndex = '999 !important';
        previewDiv.style.backgroundColor = '#e8f5e8 !important';
        previewDiv.style.border = '3px solid #28a745 !important';
        previewDiv.style.padding = '20px !important';
        previewDiv.style.margin = '20px 0 !important';

        // Create a highly visible preview summary right after the success message
        const resultsDiv = document.getElementById('extractionResults');
        if (resultsDiv) {
            const personalInfo = data.personal || {};
            const name = `${personalInfo.firstName || ''} ${personalInfo.lastName || ''}`.trim();
            
            // Create complete detailed preview - show everything with proper bullet formatting
            const skillsPreview = Object.keys(data.skills || {}).map(skillCategory => {
                const title = skillCategory.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                let content = data.skills[skillCategory] || '';
                
                // Ensure bullet points are on separate lines (no extra spacing)
                content = content
                    .replace(/●\s*/g, '● ')     // Clean up bullet points
                    .replace(/•\s*/g, '• ')     // Handle different bullet styles  
                    .replace(/\*\s*/g, '• ')    // Convert asterisks to bullets
                    .replace(/\n\s*\n/g, '\n') // Remove double line breaks
                    .replace(/\n/g, '<br>');    // Convert to HTML breaks
                
                return `
                    <div style="margin-bottom: 15px; border-left: 3px solid #28a745; padding-left: 10px;">
                        <strong style="color: #155724;">${title}:</strong><br>
                        <div style="margin-top: 5px; font-size: 14px; line-height: 1.6; white-space: pre-line;">${content}</div>
                    </div>
                `;
            }).join('');

            const experiencePreview = (data.experience || []).map((exp, index) => {
                let desc = exp.description || '';
                
                // Format bullet points for experience descriptions (no extra spacing)
                desc = desc
                    .replace(/●\s*/g, '● ')     // Clean up bullet points
                    .replace(/•\s*/g, '• ')     // Handle different bullet styles
                    .replace(/\*\s*/g, '• ')    // Convert asterisks to bullets
                    .replace(/\n\s*\n/g, '\n') // Remove double line breaks
                    .replace(/\n/g, '<br>');    // Convert to HTML breaks
                
                return `
                    <div style="margin-bottom: 20px; border: 1px solid #c3e6c3; padding: 15px; border-radius: 5px; background: #f8fff8;">
                        <h6 style="color: #155724; margin-bottom: 8px;">${exp.company || 'Company'}</h6>
                        <div style="margin-bottom: 5px;"><strong>Position:</strong> ${exp.title || 'Not specified'}</div>
                        <div style="margin-bottom: 5px;"><strong>Duration:</strong> ${exp.startDate || ''} - ${exp.endDate || ''}</div>
                        <div style="margin-bottom: 5px;"><strong>Location:</strong> ${exp.location || 'Not specified'}</div>
                        <div style="margin-top: 10px;"><strong>Description:</strong><br>
                            <div style="margin-top: 5px; font-size: 14px; line-height: 1.6; white-space: pre-line;">${desc}</div>
                        </div>
                    </div>
                `;
            }).join('');

            const educationPreview = (data.education || []).map(edu => {
                return `
                    <div style="margin-bottom: 15px; border: 1px solid #c3e6c3; padding: 10px; border-radius: 5px; background: #f8fff8;">
                        <div><strong>Degree:</strong> ${edu.degree || 'Not specified'}</div>
                        <div><strong>Institution:</strong> ${edu.institution || 'Not specified'}</div>
                        <div><strong>Field:</strong> ${edu.field || 'Not specified'}</div>
                        <div><strong>Year:</strong> ${edu.startYear || ''} - ${edu.endYear || ''}</div>
                        <div><strong>GPA:</strong> ${edu.gpa || 'Not specified'}</div>
                        <div><strong>Location:</strong> ${edu.location || 'Not specified'}</div>
                        ${edu.details ? `<div><strong>Details:</strong> ${edu.details}</div>` : ''}
                    </div>
                `;
            }).join('');

            const summaryHtml = `
                <div class="extracted-data-preview" style="background: #e8f5e8; border: 3px solid #28a745; padding: 20px; margin: 20px 0; border-radius: 8px; max-height: 600px; overflow-y: auto;">
                    <h5 style="color: #155724; margin-bottom: 15px;">📄 Complete Extracted Resume Data</h5>
                    
                    <div style="margin-bottom: 25px; padding: 15px; background: white; border-radius: 5px; border-left: 4px solid #28a745;">
                        <h6 style="color: #155724; margin-bottom: 10px;">Personal Information</h6>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                            <div><strong>Name:</strong> ${name}</div>
                            <div><strong>Email:</strong> ${personalInfo.email || 'Not found'}</div>
                            <div><strong>Phone:</strong> ${personalInfo.phone || 'Not found'}</div>
                            <div><strong>City:</strong> ${personalInfo.city || 'Not found'}</div>
                            <div><strong>State:</strong> ${personalInfo.state || 'Not found'}</div>
                            <div><strong>Zip Code:</strong> ${personalInfo.zipCode || 'Not found'}</div>
                            <div><strong>LinkedIn:</strong> ${personalInfo.linkedin || 'Not found'}</div>
                            <div><strong>Portfolio:</strong> ${personalInfo.portfolio || 'Not found'}</div>
                        </div>
                    </div>

                    ${skillsPreview ? `
                    <div style="margin-bottom: 25px; padding: 15px; background: white; border-radius: 5px; border-left: 4px solid #28a745;">
                        <h6 style="color: #155724; margin-bottom: 15px;">Skills (${Object.keys(data.skills || {}).length} categories found)</h6>
                        ${skillsPreview}
                    </div>` : ''}
                    
                    ${experiencePreview ? `
                    <div style="margin-bottom: 25px; padding: 15px; background: white; border-radius: 5px; border-left: 4px solid #28a745;">
                        <h6 style="color: #155724; margin-bottom: 15px;">Work Experience (${(data.experience || []).length} positions found)</h6>
                        ${experiencePreview}
                    </div>` : ''}
                    
                    ${educationPreview ? `
                    <div style="margin-bottom: 25px; padding: 15px; background: white; border-radius: 5px; border-left: 4px solid #28a745;">
                        <h6 style="color: #155724; margin-bottom: 15px;">Education (${(data.education || []).length} entries found)</h6>
                        ${educationPreview}
                    </div>` : ''}
                    
                    <div style="margin-top: 20px; padding: 15px; background: #d4edda; border-radius: 4px; text-align: center;">
                        <strong>⚠️ Important:</strong> This data is for preview only. Your existing form data has NOT been changed.<br>
                        <strong>Click "Apply to Forms" button to populate your form fields with this extracted information.</strong>
                    </div>
                </div>
            `;
            
            resultsDiv.insertAdjacentHTML('beforeend', summaryHtml);
        }

        // Display personal information
        this.displayPersonalInfoPreview(data.personal || {});
        
        // Display skills information
        this.displaySkillsInfoPreview(data.skills || {});
        
        // Display experience information
        this.displayExperienceInfoPreview(data.experience || []);
        
        // Display education information
        this.displayEducationInfoPreview(data.education || []);
        
        // Force the preview container and tabs to be visible
        setTimeout(() => {
            const firstTab = document.querySelector('#personal-preview-tab');
            const firstTabContent = document.querySelector('#personal-preview');
            
            if (firstTab && firstTabContent) {
                // Remove active class from all tabs and content
                document.querySelectorAll('#previewTabs .nav-link').forEach(tab => tab.classList.remove('active'));
                document.querySelectorAll('#previewTabContent .tab-pane').forEach(pane => {
                    pane.classList.remove('show', 'active');
                });
                
                // Activate first tab with force
                firstTab.classList.add('active');
                firstTabContent.classList.add('show', 'active');
                
                // Force visibility on the entire preview section
                previewDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
                
                console.log('DEBUG: Tab activation completed');
            } else {
                console.log('DEBUG: Tab elements not found');
            }
        }, 100);
    }

    displayPersonalInfoPreview(personal) {
        const container = document.getElementById('personalInfoPreview');
        if (!container) return;

        let html = '<div class="row">';
        
        const fields = [
            { key: 'firstName', label: 'First Name' },
            { key: 'lastName', label: 'Last Name' },
            { key: 'email', label: 'Email' },
            { key: 'phone', label: 'Phone' },
            { key: 'address', label: 'Address' },
            { key: 'city', label: 'City' },
            { key: 'state', label: 'State' },
            { key: 'zipCode', label: 'Zip Code' },
            { key: 'linkedin', label: 'LinkedIn' },
            { key: 'portfolio', label: 'Portfolio/GitHub' }
        ];

        fields.forEach((field, index) => {
            if (personal[field.key]) {
                html += `
                    <div class="col-md-6 mb-2">
                        <strong>${field.label}:</strong> ${personal[field.key]}
                    </div>
                `;
            }
        });

        html += '</div>';
        
        if (Object.keys(personal).length === 0) {
            html = '<p class="text-muted">No personal information extracted</p>';
        }

        container.innerHTML = html;
    }

    displaySkillsInfoPreview(skills) {
        const container = document.getElementById('skillsInfoPreview');
        if (!container) return;

        let html = '';

        if (Object.keys(skills).length > 0) {
            Object.keys(skills).forEach(categoryKey => {
                if (skills[categoryKey]) {
                    const title = this.formatCategoryTitle(categoryKey);
                    html += `
                        <div class="mb-4">
                            <h6 class="text-primary">${title}</h6>
                            <div class="bg-light p-3 rounded">
                                <pre class="mb-0" style="white-space: pre-wrap; font-family: inherit;">${skills[categoryKey]}</pre>
                            </div>
                        </div>
                    `;
                }
            });
        } else {
            html = '<p class="text-muted">No skills information extracted</p>';
        }

        container.innerHTML = html;
    }

    displayExperienceInfoPreview(experience) {
        const container = document.getElementById('experienceInfoPreview');
        if (!container) return;

        let html = '';

        if (experience.length > 0) {
            experience.forEach((exp, index) => {
                html += `
                    <div class="mb-4 border-bottom pb-3">
                        <h6 class="text-primary">${exp.title || 'Job Title'} at ${exp.company || 'Company'}</h6>
                        <p class="text-muted mb-2">
                            <i class="fas fa-calendar"></i> ${exp.startDate || 'Start'} - ${exp.endDate || 'End'}
                            ${exp.location ? `<span class="ms-3"><i class="fas fa-map-marker-alt"></i> ${exp.location}</span>` : ''}
                        </p>
                        ${exp.description ? `
                            <div class="bg-light p-3 rounded">
                                <pre class="mb-0" style="white-space: pre-wrap; font-family: inherit;">${exp.description}</pre>
                            </div>
                        ` : ''}
                    </div>
                `;
            });
        } else {
            html = '<p class="text-muted">No work experience extracted</p>';
        }

        container.innerHTML = html;
    }

    displayEducationInfoPreview(education) {
        const container = document.getElementById('educationInfoPreview');
        if (!container) return;

        let html = '';

        if (education.length > 0) {
            education.forEach((edu, index) => {
                html += `
                    <div class="mb-4 border-bottom pb-3">
                        <h6 class="text-primary">${edu.degree || 'Degree'}</h6>
                        <p class="text-muted mb-2">
                            <i class="fas fa-university"></i> ${edu.institution || 'Institution'}
                            ${edu.graduationDate ? `<span class="ms-3"><i class="fas fa-calendar"></i> ${edu.graduationDate}</span>` : ''}
                        </p>
                        ${edu.gpa ? `<p><strong>GPA:</strong> ${edu.gpa}</p>` : ''}
                        ${edu.description ? `
                            <div class="bg-light p-3 rounded">
                                <pre class="mb-0" style="white-space: pre-wrap; font-family: inherit;">${edu.description}</pre>
                            </div>
                        ` : ''}
                    </div>
                `;
            });
        } else {
            html = '<p class="text-muted">No education information extracted</p>';
        }

        container.innerHTML = html;
    }

    // Bookmarklet Functions
    setupBookmarklets() {
        // Setup predefined bookmarklets
        const personalBookmarklet = document.getElementById('personalInfoBookmarklet');
        const governmentBookmarklet = document.getElementById('governmentBookmarklet');
        const greenhouseBookmarklet = document.getElementById('greenhouseBookmarklet');
        const customFieldsBookmarklet = document.getElementById('customFieldsBookmarklet');
        const allFieldsBookmarklet = document.getElementById('allFieldsBookmarklet');
        const formAnalyzerBookmarklet = document.getElementById('formAnalyzerBookmarklet');

        if (personalBookmarklet) {
            personalBookmarklet.href = 'javascript:' + this.generateBookmarkletCode('personal');
        }
        if (governmentBookmarklet) {
            governmentBookmarklet.href = 'javascript:' + this.generateBookmarkletCode('government');
        }
        if (greenhouseBookmarklet) {
            greenhouseBookmarklet.href = 'javascript:' + this.generateBookmarkletCode('greenhouse');
        }
        if (customFieldsBookmarklet) {
            customFieldsBookmarklet.href = 'javascript:' + this.generateBookmarkletCode('custom');
        }
        if (allFieldsBookmarklet) {
            allFieldsBookmarklet.href = 'javascript:' + this.generateBookmarkletCode('all');
        }
        if (formAnalyzerBookmarklet) {
            formAnalyzerBookmarklet.href = 'javascript:' + this.generateFormAnalyzerBookmarklet();
        }
        
        // Regenerate custom bookmarklets from localStorage
        this.regenerateCustomBookmarklets();
    }
    
    regenerateCustomBookmarklets() {
        // Load from storage first if not already loaded
        if (!this.customBookmarklets) {
            this.loadCustomBookmarkletsFromStorage();
        }
        
        if (!this.customBookmarklets || Object.keys(this.customBookmarklets).length === 0) {
            this.renderSavedBookmarklets();
            return;
        }
        
        // Update all saved custom bookmarklets with fresh code
        Object.keys(this.customBookmarklets).forEach(bookmarkletId => {
            const bookmarklet = this.customBookmarklets[bookmarkletId];
            if (bookmarklet && bookmarklet.mappings) {
                // Regenerate the code with current data
                const newCode = this.generateCustomBookmarkletCode(bookmarklet.mappings);
                bookmarklet.code = newCode;
                bookmarklet.updatedAt = new Date().toISOString();
            }
        });
        
        // Save updated bookmarklets back to localStorage
        this.saveCustomBookmarkletsToStorage();
        
        // Re-render the saved bookmarklets with updated hrefs
        this.renderSavedBookmarklets();
    }

    generateBookmarkletCode(type) {
        this.collectData();
        const currentProfile = this.currentProfile && this.profiles[this.currentProfile] ? this.profiles[this.currentProfile] : null;
        
        let fillScript = '';
        
        if (type === 'personal' || type === 'all') {
            fillScript += this.generatePersonalFillScript(this.data.personal);
        }
        
        if (type === 'government' || type === 'all') {
            fillScript += this.generateGovernmentFillScript(this.data.government);
        }
        
        if (type === 'greenhouse') {
            fillScript += this.generateGreenhouseFillScript(this.data.personal, this.data.government);
        }
        
        if (type === 'custom' || type === 'all') {
            fillScript += this.generateCustomFillScript(this.data.custom, currentProfile);
        }

        const bookmarkletCode = `(function(){try{const fillField=(selectors,value)=>{if(!value)return;selectors.forEach(selector=>{const elements=document.querySelectorAll(selector);elements.forEach(el=>{if(el&&!el.value&&el.type!=='file'){if(el.type==='checkbox'||el.type==='radio'){if(el.value.toLowerCase()===value.toLowerCase()){el.checked=true;}}else{el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));}}});});};const selectOption=(selectors,value)=>{if(!value)return;selectors.forEach(selector=>{const elements=document.querySelectorAll(selector);elements.forEach(el=>{if(el.tagName==='SELECT'){const options=el.querySelectorAll('option');options.forEach(option=>{if(option.value.toLowerCase().includes(value.toLowerCase())||option.textContent.toLowerCase().includes(value.toLowerCase())){el.value=option.value;el.dispatchEvent(new Event('change',{bubbles:true}));return;}});}});});};${fillScript}alert('Auto-fill completed! Please review the filled information before submitting.');}catch(e){alert('Auto-fill encountered an issue: '+e.message+'. Please fill manually.');}})();`;

        return 'javascript:' + encodeURIComponent(bookmarkletCode);
    }

    generatePersonalFillScript(personalData) {
        if (!personalData) return '';
        
        return `
        // Fill name fields
        fillField([
            'input[name*="name"]:not([name*="company"]):not([name*="last"])',
            'input[id*="first"]:not([id*="company"])',
            'input[placeholder*="First name" i]'
        ], '${personalData.firstName || ''}');
        
        fillField([
            'input[name*="last"]',
            'input[id*="last"]',
            'input[placeholder*="Last name" i]'
        ], '${personalData.lastName || ''}');
        
        fillField([
            'input[name*="full"]:not([name*="company"])',
            'input[id*="full"]:not([id*="company"])',
            'input[placeholder*="Full name" i]'
        ], '${(personalData.firstName + ' ' + personalData.lastName).trim()}');

        // Fill contact fields
        fillField([
            'input[name*="email"]',
            'input[id*="email"]',
            'input[type="email"]'
        ], '${personalData.email || ''}');
        
        fillField([
            'input[name*="phone"]',
            'input[id*="phone"]',
            'input[type="tel"]'
        ], '${personalData.phone || ''}');

        // Fill address fields
        fillField([
            'input[name*="address"]:not([name*="email"])',
            'input[id*="address"]:not([id*="email"])',
            'input[placeholder*="address" i]:not([placeholder*="email" i])'
        ], '${personalData.address || ''}');
        
        fillField([
            'input[name*="city"]',
            'input[id*="city"]',
            'input[placeholder*="city" i]'
        ], '${personalData.city || ''}');
        
        fillField([
            'input[name*="state"]',
            'input[id*="state"]',
            'select[name*="state"]',
            'select[id*="state"]'
        ], '${personalData.state || ''}');
        
        fillField([
            'input[name*="zip"]',
            'input[name*="postal"]',
            'input[id*="zip"]',
            'input[id*="postal"]'
        ], '${personalData.zipCode || ''}');

        // Fill professional links
        fillField([
            'input[name*="linkedin"]',
            'input[id*="linkedin"]',
            'input[placeholder*="linkedin" i]'
        ], '${personalData.linkedin || ''}');
        
        fillField([
            'input[name*="website"]',
            'input[name*="portfolio"]',
            'input[id*="website"]',
            'input[id*="portfolio"]'
        ], '${personalData.website || ''}');
        `;
    }

    generateGovernmentFillScript(governmentData) {
        if (!governmentData) return '';
        
        let script = '';
        
        if (governmentData.workAuthorization) {
            script += `
            selectOption([
                'select[name*="authorization"]',
                'select[id*="authorization"]',
                'select[name*="eligible"]',
                'select[id*="eligible"]'
            ], '${governmentData.workAuthorization}');
            `;
        }

        if (governmentData.veteranStatus) {
            script += `
            selectOption([
                'select[name*="veteran"]',
                'select[id*="veteran"]'
            ], '${governmentData.veteranStatus}');
            `;
        }

        if (governmentData.disabilityStatus) {
            script += `
            selectOption([
                'select[name*="disability"]',
                'select[id*="disability"]'
            ], '${governmentData.disabilityStatus}');
            `;
        }

        if (governmentData.race) {
            script += `
            selectOption([
                'select[name*="race"]',
                'select[name*="ethnicity"]',
                'select[id*="race"]',
                'select[id*="ethnicity"]'
            ], '${governmentData.race}');
            `;
        }

        if (governmentData.gender) {
            script += `
            selectOption([
                'select[name*="gender"]',
                'select[id*="gender"]'
            ], '${governmentData.gender}');
            `;
        }

        if (governmentData.securityClearance) {
            script += `
            selectOption([
                'select[name*="clearance"]',
                'select[name*="security"]',
                'select[id*="clearance"]',
                'select[id*="security"]'
            ], '${governmentData.securityClearance}');
            `;
        }

        if (governmentData.clearanceLevel) {
            script += `
            selectOption([
                'select[name*="level"]',
                'select[id*="level"]'
            ], '${governmentData.clearanceLevel}');
            `;
        }

        if (governmentData.currentCompany) {
            script += `
            fillField([
                'input[name*="company"]',
                'input[id*="company"]',
                'input[name*="employer"]',
                'input[id*="employer"]'
            ], '${governmentData.currentCompany}');
            `;
        }

        if (governmentData.remoteWork) {
            script += `
            selectOption([
                'select[name*="remote"]',
                'select[id*="remote"]',
                'select[name*="work.*preference"]',
                'select[id*="work.*preference"]'
            ], '${governmentData.remoteWork}');
            `;
        }

        if (governmentData.willingToRelocate) {
            script += `
            selectOption([
                'select[name*="relocate"]',
                'select[id*="relocate"]',
                'select[name*="relocation"]',
                'select[id*="relocation"]'
            ], '${governmentData.willingToRelocate}');
            `;
        }

        return script;
    }

    generateGreenhouseFillScript(personalData, governmentData) {
        if (!personalData && !governmentData) return '';
        
        let script = 'const fillByLabel=(labelText,value)=>{if(!value)return;const labels=Array.from(document.querySelectorAll("label"));const targetLabel=labels.find(label=>label.textContent.trim()===labelText||label.textContent.trim()===labelText+"*");if(targetLabel){let input=null;if(targetLabel.getAttribute("for")){input=document.getElementById(targetLabel.getAttribute("for"));}if(!input){input=targetLabel.nextElementSibling;if(!input||(!input.matches("input")&&!input.matches("select")&&!input.matches("textarea"))){const parent=targetLabel.parentElement;if(parent){input=parent.querySelector("input, select, textarea");}}}if(input&&!input.value){if(input.tagName==="SELECT"){const options=Array.from(input.options);const matchingOption=options.find(option=>option.value.toLowerCase().includes(value.toLowerCase())||option.textContent.toLowerCase().includes(value.toLowerCase()));if(matchingOption){matchingOption.selected=true;input.selectedIndex=matchingOption.index;input.value=matchingOption.value;input.focus();input.dispatchEvent(new Event("focus",{bubbles:true}));input.dispatchEvent(new Event("change",{bubbles:true}));input.dispatchEvent(new Event("blur",{bubbles:true}));input.dispatchEvent(new MouseEvent("mousedown",{bubbles:true}));input.dispatchEvent(new MouseEvent("mouseup",{bubbles:true}));input.dispatchEvent(new MouseEvent("click",{bubbles:true}));setTimeout(()=>{input.dispatchEvent(new Event("input",{bubbles:true}));matchingOption.dispatchEvent(new MouseEvent("click",{bubbles:true}));},50);}}else{input.value=value;input.focus();input.dispatchEvent(new Event("input",{bubbles:true}));input.dispatchEvent(new Event("change",{bubbles:true}));input.dispatchEvent(new Event("blur",{bubbles:true}));}}}};';
        
        // Fill personal information using exact Greenhouse labels
        if (personalData) {
            if (personalData.firstName) {
                const safeName = (personalData.firstName || '').replace(/"/g, '\\"').replace(/'/g, "\\'");
                script += `fillByLabel("First Name","${safeName}");`;
            }
            if (personalData.lastName) {
                const safeName = (personalData.lastName || '').replace(/"/g, '\\"').replace(/'/g, "\\'");
                script += `fillByLabel("Last Name","${safeName}");`;
            }
            if (personalData.email) {
                const safeEmail = (personalData.email || '').replace(/"/g, '\\"').replace(/'/g, "\\'");
                script += `fillByLabel("Email","${safeEmail}");`;
            }
            if (personalData.phone) {
                const safePhone = (personalData.phone || '').replace(/"/g, '\\"').replace(/'/g, "\\'");
                script += `fillByLabel("Phone","${safePhone}");`;
            }
            if (personalData.linkedin) {
                const safeLinkedIn = (personalData.linkedin || '').replace(/"/g, '\\"').replace(/'/g, "\\'");
                script += `fillByLabel("LinkedIn Profile","${safeLinkedIn}");`;
            }
            if (personalData.portfolio) {
                const safePortfolio = (personalData.portfolio || '').replace(/"/g, '\\"').replace(/'/g, "\\'");
                script += `fillByLabel("Website","${safePortfolio}");`;
            }
        }
        
        // Fill government/compliance questions using exact Greenhouse labels
        if (governmentData) {
            if (governmentData.workAuthorized) {
                const workAuthValue = governmentData.workAuthorized === 'yes' ? 'Yes' : 'No';
                script += `fillByLabel("Are you authorized to work in the United States?","${workAuthValue}");`;
            }
            
            if (governmentData.visaSponsorship || governmentData.requireSponsorship) {
                const sponsorshipValue = (governmentData.visaSponsorship === 'yes' || governmentData.requireSponsorship === 'yes') ? 'Yes' : 'No';
                script += `fillByLabel("Will you now, or in the future, require sponsorship for employment visa status (e.g. H-1B visa status)?","${sponsorshipValue}");`;
            }
            
            if (governmentData.salaryWithinRange) {
                const salaryValue = governmentData.salaryWithinRange === 'yes' ? 'Yes' : 'No';
                script += `fillByLabel("Does your salary fall within our estimated range for this role? If not, please specify your salary request.","${salaryValue}");`;
            }
            
            if (governmentData.currentCompany) {
                const safeCompany = (governmentData.currentCompany || '').replace(/"/g, '\\"').replace(/'/g, "\\'");
                script += `fillByLabel("Where have you worked most recently (current company)?","${safeCompany}");`;
            }
            
            if (governmentData.gender) {
                let genderValue = governmentData.gender;
                if (genderValue === 'male') genderValue = 'Male';
                else if (genderValue === 'female') genderValue = 'Female';
                else if (genderValue === 'decline-to-self-identify') genderValue = 'Decline to self identify';
                script += `fillByLabel("Gender","${genderValue}");`;
            }
            
            if (governmentData.hispanic) {
                const hispanicValue = governmentData.hispanic === 'yes' ? 'Yes' : 'No';
                script += `fillByLabel("Are you Hispanic/Latino?","${hispanicValue}");`;
            }
            
            if (governmentData.veteranStatus) {
                let veteranValue = governmentData.veteranStatus;
                if (veteranValue === 'not-veteran') veteranValue = 'I am not a protected veteran';
                else if (veteranValue === 'disabled-veteran') veteranValue = 'I am a disabled veteran';
                script += `fillByLabel("Veteran Status","${veteranValue}");`;
            }
            
            if (governmentData.disabilityStatus) {
                let disabilityValue = governmentData.disabilityStatus;
                if (disabilityValue === 'yes') disabilityValue = 'Yes, I have a disability';
                else if (disabilityValue === 'no') disabilityValue = 'No, I don\'t have a disability';
                script += `fillByLabel("Disability Status","${disabilityValue}");`;
            }
        }
        
        return script;
    }

    generateCustomFillScript(customData, currentProfile) {
        let script = '';
        
        // Fill professional summary if available
        if (currentProfile && currentProfile.professionalSummary) {
            const summary = currentProfile.professionalSummary.replace(/'/g, "\\'").replace(/\n/g, '\\n');
            script += `
            fillField([
                'textarea[name*="summary"]',
                'textarea[name*="cover"]',
                'textarea[name*="objective"]',
                'textarea[id*="summary"]',
                'textarea[id*="cover"]',
                'textarea[id*="objective"]',
                'textarea[placeholder*="summary" i]',
                'textarea[placeholder*="cover" i]'
            ], '${summary}');
            `;
        }

        // Fill custom fields
        if (customData && typeof customData === 'object') {
            Object.entries(customData).forEach(([key, field]) => {
                let value = '';
                if (field && typeof field === 'object') {
                    value = field.value || field.description || '';
                } else {
                    value = String(field || '');
                }
                
                if (value) {
                    const cleanValue = value.replace(/'/g, "\\'").replace(/\n/g, '\\n');
                    script += `
                    fillField([
                        'textarea[name*="${key.toLowerCase()}"]',
                        'textarea[id*="${key.toLowerCase()}"]',
                        'input[name*="${key.toLowerCase()}"]',
                        'input[id*="${key.toLowerCase()}"]'
                    ], '${cleanValue}');
                    `;
                }
            });
        }

        return script;
    }
}

// Global functions for HTML onclick handlers
function addSkillCategory() {
    autoFiller.addSkillCategory();
}

function removeSkillCategory(categoryKey) {
    autoFiller.removeSkillCategory(categoryKey);
}

// Global function for copy functionality
function copyToClipboard(type) {
    autoFiller.copyToClipboard(type);
}

// Global function for copying bookmarklet code
function copyBookmarkletCode(type) {
    let code;
    if (type === 'analyzer') {
        code = autoFiller.generateFormAnalyzerBookmarklet();
    } else {
        code = autoFiller.generateBookmarkletCode(type);
    }
    
    navigator.clipboard.writeText(code).then(() => {
        autoFiller.showToast(`${type.charAt(0).toUpperCase() + type.slice(1)} bookmarklet code copied to clipboard!`, 'success');
    }).catch(err => {
        autoFiller.showToast('Failed to copy bookmarklet code', 'error');
    });
}

// Custom Bookmarklet Configuration Functions
JobAutoFiller.prototype.addFieldMapping = function() {
    const container = document.getElementById('fieldMappingsContainer');
    const mappingId = 'mapping_' + Date.now();
    
    const mappingDiv = document.createElement('div');
    mappingDiv.className = 'card mb-3';
    mappingDiv.dataset.mappingId = mappingId;
    
    // Generate data source options based on current data
    const dataSourceOptions = this.generateDataSourceOptions();
    
    mappingDiv.innerHTML = `
        <div class="card-body">
            <div class="d-flex justify-content-between align-items-start mb-3">
                <h6 class="mb-0">Field Mapping</h6>
                <button type="button" class="btn btn-outline-danger btn-sm" onclick="app.removeFieldMapping('${mappingId}')">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
            <div class="row">
                <div class="col-md-3">
                    <label class="form-label">Field Type</label>
                    <select class="form-control field-type" onchange="app.updateFieldTypeOptions('${mappingId}')">
                        <option value="">Select type...</option>
                        <option value="input">Text Input</option>
                        <option value="select">Dropdown/Select</option>
                        <option value="checkbox">Checkbox</option>
                        <option value="radio">Radio Button</option>
                        <option value="textarea">Text Area</option>
                        <option value="file">File Upload</option>
                    </select>
                </div>
                <div class="col-md-3">
                    <label class="form-label">Selector Type</label>
                    <select class="form-control selector-type" onchange="app.updateBookmarkletPreview()">
                        <option value="id">ID</option>
                        <option value="name">Name</option>
                        <option value="label">Label Text</option>
                        <option value="placeholder">Placeholder</option>
                        <option value="css">CSS Selector</option>
                    </select>
                </div>
                <div class="col-md-3">
                    <label class="form-label">Selector Value</label>
                    <input type="text" class="form-control selector-value" placeholder="e.g., firstName, #email, [name='phone']" oninput="app.updateBookmarkletPreview()">
                </div>
                <div class="col-md-3">
                    <label class="form-label">Data Source</label>
                    <select class="form-control data-source" onchange="app.updateBookmarkletPreview()">
                        ${dataSourceOptions}
                    </select>
                </div>
            </div>
            <div class="row mt-3" id="conditionalOptions_${mappingId}" style="display: none;">
                <div class="col-md-6">
                    <label class="form-label">Options/Values</label>
                    <textarea class="form-control field-options" rows="3" placeholder="For select/radio/checkbox fields, enter options (one per line)" oninput="app.updateBookmarkletPreview()"></textarea>
                    <small class="text-muted">For checkboxes/radios: value=display text</small>
                </div>
                <div class="col-md-6">
                    <label class="form-label">Mapping Logic</label>
                    <textarea class="form-control mapping-logic" rows="3" placeholder="Custom logic for complex mappings" oninput="app.updateBookmarkletPreview()"></textarea>
                    <small class="text-muted">Advanced: JavaScript code for complex field handling</small>
                </div>
            </div>
        </div>
    `;
    
    container.appendChild(mappingDiv);
    this.updateBookmarkletPreview();
};

JobAutoFiller.prototype.removeFieldMapping = function(mappingId) {
    const mapping = document.querySelector(`[data-mapping-id="${mappingId}"]`);
    if (mapping) {
        mapping.remove();
        this.updateBookmarkletPreview();
    }
};

JobAutoFiller.prototype.updateFieldTypeOptions = function(mappingId) {
    const mapping = document.querySelector(`[data-mapping-id="${mappingId}"]`);
    const fieldType = mapping.querySelector('.field-type').value;
    const conditionalOptions = mapping.querySelector(`#conditionalOptions_${mappingId}`);
    
    if (fieldType === 'select' || fieldType === 'radio' || fieldType === 'checkbox' || fieldType === 'file') {
        conditionalOptions.style.display = 'block';
    } else {
        conditionalOptions.style.display = 'none';
    }
    
    this.updateBookmarkletPreview();
};

JobAutoFiller.prototype.updateBookmarkletPreview = function() {
    const mappings = this.collectFieldMappings();
    const code = this.generateCustomBookmarkletCode(mappings);
    document.getElementById('bookmarkletPreview').value = code;
    
    // Also update any saved bookmarklets that need regeneration
    this.regenerateCustomBookmarklets();
};

JobAutoFiller.prototype.regenerateCustomBookmarklets = function() {
    if (!this.customBookmarklets) return;
    
    // Regenerate code for all saved bookmarklets with current data
    Object.keys(this.customBookmarklets).forEach(bookmarkletId => {
        const bookmarklet = this.customBookmarklets[bookmarkletId];
        bookmarklet.code = this.generateCustomBookmarkletCode(bookmarklet.mappings);
        bookmarklet.updatedAt = new Date().toISOString();
    });
    
    this.saveCustomBookmarkletsToStorage();
    this.renderSavedBookmarklets();
};

JobAutoFiller.prototype.collectFieldMappings = function() {
    const mappings = [];
    const container = document.getElementById('fieldMappingsContainer');
    const mappingElements = container.querySelectorAll('[data-mapping-id]');
    
    mappingElements.forEach(element => {
        const fieldType = element.querySelector('.field-type').value;
        const selectorType = element.querySelector('.selector-type').value;
        const selectorValue = element.querySelector('.selector-value').value;
        const dataSource = element.querySelector('.data-source').value;
        const fieldOptions = element.querySelector('.field-options')?.value || '';
        const mappingLogic = element.querySelector('.mapping-logic')?.value || '';
        
        if (fieldType && selectorType && selectorValue && dataSource) {
            mappings.push({
                fieldType,
                selectorType,
                selectorValue,
                dataSource,
                fieldOptions,
                mappingLogic
            });
        }
    });
    
    return mappings;
};

JobAutoFiller.prototype.generateCustomBookmarkletCode = function(mappings) {
    if (!mappings || mappings.length === 0) {
        return '// No field mappings configured';
    }
    
    this.collectData();
    
    let fillScript = '';
    
    mappings.forEach(mapping => {
        const value = this.getDataValue(mapping.dataSource);
        if (!value) return;
        
        const selector = this.buildSelector(mapping.selectorType, mapping.selectorValue);
        
        if (selector.startsWith('LABEL_TEXT:')) {
            const labelText = selector.substring(11);
            const escapedLabel = labelText.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\r/g, '\\r');
            const escapedValue = value.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\r/g, '\\r');
            fillScript += `fillFieldByLabel('${escapedLabel}', '${escapedValue}', '${mapping.fieldType}');\n`;
        } else {
            const escapedValue = value.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\r/g, '\\r');
            switch (mapping.fieldType) {
                case 'input':
                case 'textarea':
                    fillScript += `fillField(['${selector}'], '${escapedValue}');\n`;
                    break;
                case 'select':
                    fillScript += `selectOption(['${selector}'], '${escapedValue}');\n`;
                    break;
                case 'checkbox':
                case 'radio':
                    fillScript += `checkField(['${selector}'], '${escapedValue}');\n`;
                    break;
                case 'file':
                    if (mapping.dataSource.startsWith('resume.')) {
                        const resumeIndex = mapping.dataSource.split('.')[1];
                        if (selector.startsWith('LABEL_TEXT:')) {
                            const labelText = selector.substring(11);
                            fillScript += `fillFileByLabel('${labelText.replace(/'/g, "\\'")}', ${resumeIndex});\n`;
                        } else {
                            fillScript += `fillFileField(['${selector}'], ${resumeIndex});\n`;
                        }
                    } else {
                        fillScript += `// File upload: ${selector} - Resume not selected\n`;
                    }
                    break;
            }
        }
    });
    
    // Only include resume files if there are file upload mappings
    let resumeFiles = [];
    const hasFileUploads = mappings.some(mapping => mapping.fieldType === 'file');
    if (hasFileUploads && this.currentProfile && this.profiles[this.currentProfile] && this.profiles[this.currentProfile].resumeFiles) {
        resumeFiles = this.profiles[this.currentProfile].resumeFiles.map(resume => ({
            name: resume.name,
            type: resume.type,
            content: resume.content
        }));
    }

    // Create safe bookmarklet code using base64 encoding to avoid JSON injection
    let resumeFilesData = 'W10='; // base64 for "[]"
    try {
        if (resumeFiles.length > 0) {
            resumeFilesData = btoa(JSON.stringify(resumeFiles));
        }
    } catch (e) {
        console.error('Error encoding resume files:', e);
    }
    
    // Create ultra-simple bookmarklet that avoids all potential syntax issues
    const fillCommands = [];
    
    mappings.forEach(mapping => {
        const value = this.getDataValue(mapping.dataSource);
        if (!value) return;
        
        // Strip all problematic characters completely 
        const cleanValue = value.replace(/['"\\`\n\r\t]/g, ' ').replace(/\s+/g, ' ').trim();
        const cleanSelector = mapping.selectorValue.replace(/['"\\`]/g, '');
        
        if (mapping.selectorType === 'id') {
            fillCommands.push(`var e=document.getElementById("${cleanSelector}");if(e&&!e.value)e.value="${cleanValue}";`);
        } else if (mapping.selectorType === 'name') {
            fillCommands.push(`var e=document.querySelector("[name=${cleanSelector}]");if(e&&!e.value)e.value="${cleanValue}";`);
        } else if (mapping.selectorType === 'label') {
            const cleanLabel = mapping.selectorValue.replace(/['"\\`]/g, '').toLowerCase();
            fillCommands.push(`var ls=document.querySelectorAll("label");for(var i=0;i<ls.length;i++){if(ls[i].textContent.toLowerCase().indexOf("${cleanLabel}")>-1){var f=ls[i].querySelector("input,select,textarea")||document.getElementById(ls[i].getAttribute("for"));if(f&&!f.value){f.value="${cleanValue}";break;}}}`);
        }
    });
    
    const script = fillCommands.join('');
    const bookmarkletCode = `javascript:(function(){${script}alert("Done");})();`;
    
    return bookmarkletCode;
};

JobAutoFiller.prototype.buildSelector = function(selectorType, selectorValue) {
    switch (selectorType) {
        case 'id':
            return `#${selectorValue}`;
        case 'name':
            return `[name="${selectorValue}"]`;
        case 'label':
            return `LABEL_TEXT:${selectorValue}`; // Special marker for label text matching
        case 'placeholder':
            return `[placeholder*="${selectorValue}" i]`;
        case 'css':
            return selectorValue;
        default:
            return selectorValue;
    }
};

JobAutoFiller.prototype.getDataValue = function(dataPath) {
    const parts = dataPath.split('.');
    let value = this.data;
    
    for (const part of parts) {
        if (value && typeof value === 'object') {
            value = value[part];
        } else {
            return '';
        }
    }
    
    return value || '';
};

JobAutoFiller.prototype.saveCustomBookmarklet = function() {
    const name = document.getElementById('customBookmarkletName').value.trim();
    if (!name) {
        this.showToast('Please enter a bookmarklet name', 'error');
        return;
    }
    
    const mappings = this.collectFieldMappings();
    if (mappings.length === 0) {
        this.showToast('Please add at least one field mapping', 'error');
        return;
    }
    
    const bookmarkletId = 'custom_' + Date.now();
    const bookmarklet = {
        id: bookmarkletId,
        name: name,
        mappings: mappings,
        code: this.generateCustomBookmarkletCode(mappings),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    // Initialize custom bookmarklets if needed
    if (!this.customBookmarklets) {
        this.customBookmarklets = {};
    }
    
    this.customBookmarklets[bookmarkletId] = bookmarklet;
    this.saveCustomBookmarkletsToStorage();
    this.renderSavedBookmarklets();
    this.clearBookmarkletBuilder();
    
    this.showToast('Custom bookmarklet saved successfully!', 'success');
};

JobAutoFiller.prototype.copyCustomBookmarkletCode = function() {
    const code = document.getElementById('bookmarkletPreview').value;
    if (!code || code === '// No field mappings configured') {
        this.showToast('No bookmarklet code to copy', 'error');
        return;
    }
    
    navigator.clipboard.writeText(code).then(() => {
        this.showToast('Custom bookmarklet code copied to clipboard!', 'success');
    }).catch(err => {
        this.showToast('Failed to copy bookmarklet code', 'error');
    });
};

JobAutoFiller.prototype.clearBookmarkletBuilder = function() {
    document.getElementById('customBookmarkletName').value = '';
    document.getElementById('fieldMappingsContainer').innerHTML = '';
    document.getElementById('bookmarkletPreview').value = '';
};

JobAutoFiller.prototype.saveCustomBookmarkletsToStorage = function() {
    if (this.customBookmarklets && Object.keys(this.customBookmarklets).length > 0) {
        const dataToSave = JSON.stringify(this.customBookmarklets);
        console.log('Saving bookmarklets to localStorage:', Object.keys(this.customBookmarklets).length, 'items');
        
        // Create backup before saving
        const timestamp = new Date().toISOString();
        const backupKey = `customBookmarklets_backup_${timestamp}`;
        localStorage.setItem(backupKey, dataToSave);
        
        // Keep only last 5 backups
        const allKeys = Object.keys(localStorage);
        const backupKeys = allKeys.filter(key => key.startsWith('customBookmarklets_backup_')).sort();
        while (backupKeys.length > 5) {
            const oldestBackup = backupKeys.shift();
            localStorage.removeItem(oldestBackup);
        }
        
        localStorage.setItem('customBookmarklets', dataToSave);
        
        // Verify it was saved
        const verification = localStorage.getItem('customBookmarklets');
        console.log('Verification - data retrieved immediately after save:', verification ? 'Success' : 'Failed');
    }
};

JobAutoFiller.prototype.loadCustomBookmarkletsFromStorage = function() {
    try {
        const saved = localStorage.getItem('customBookmarklets');
        console.log('Raw localStorage data:', saved);
        
        if (saved && saved !== 'null') {
            this.customBookmarklets = JSON.parse(saved);
            console.log('Loaded custom bookmarklets:', Object.keys(this.customBookmarklets).length);
            console.log('Bookmarklet IDs:', Object.keys(this.customBookmarklets));
        } else {
            console.log('No bookmarklets found in localStorage');
            this.customBookmarklets = {};
        }
        
        // Render the bookmarklets after loading
        this.renderSavedBookmarklets();
    } catch (error) {
        console.error('Error loading custom bookmarklets:', error);
        this.customBookmarklets = {};
        this.renderSavedBookmarklets();
    }
};

JobAutoFiller.prototype.renderSavedBookmarklets = function() {
    const container = document.getElementById('savedBookmarkletsContainer');
    if (!container) {
        console.warn('savedBookmarkletsContainer not found in DOM');
        return;
    }
    
    container.innerHTML = '';
    
    if (!this.customBookmarklets || Object.keys(this.customBookmarklets).length === 0) {
        container.innerHTML = '<p class="text-muted">No custom bookmarklets saved yet. Create your first one above!</p>';
        return;
    }
    
    console.log('Rendering', Object.keys(this.customBookmarklets).length, 'saved bookmarklets');
    
    Object.entries(this.customBookmarklets).forEach(([id, bookmarklet]) => {
        this.renderSavedBookmarklet(id, bookmarklet);
    });
};

JobAutoFiller.prototype.renderSavedBookmarklet = function(id, bookmarklet) {
    const container = document.getElementById('savedBookmarkletsContainer');
    const div = document.createElement('div');
    div.className = 'card mb-3';
    div.dataset.bookmarkletId = id;
    
    div.innerHTML = `
        <div class="card-body">
            <div class="d-flex justify-content-between align-items-start">
                <div class="flex-grow-1">
                    <h6 class="mb-1">
                        <i class="fas fa-cog text-primary"></i>
                        ${bookmarklet.name}
                    </h6>
                    <small class="text-muted">
                        ${bookmarklet.mappings.length} field mapping(s) • 
                        Created: ${new Date(bookmarklet.createdAt).toLocaleDateString()}
                    </small>
                </div>
                <div class="btn-group btn-group-sm">
                    <a href="javascript:void(0)" class="btn btn-primary" 
                       draggable="true" title="Drag to bookmarks bar to install"
                       onclick="return false;">
                        <i class="fas fa-magic"></i> ${bookmarklet.name}
                    </a>
                    <button class="btn btn-outline-secondary" onclick="app.copyCustomBookmarkletCodeById('${id}')" title="Copy bookmarklet code to clipboard">
                        <i class="fas fa-clipboard"></i>
                    </button>
                    <button class="btn btn-outline-primary" onclick="app.viewBookmarkletCode('${id}')" title="View generated JavaScript code">
                        <i class="fas fa-code"></i>
                    </button>
                    <button class="btn btn-outline-info" onclick="app.editCustomBookmarklet('${id}')" title="Edit this bookmarklet configuration">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-outline-warning" onclick="app.duplicateCustomBookmarklet('${id}')" title="Create a copy of this bookmarklet">
                        <i class="fas fa-clone"></i>
                    </button>
                    <button class="btn btn-outline-danger" onclick="app.deleteCustomBookmarklet('${id}')" title="Delete this bookmarklet permanently">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
    
    // Set the bookmarklet href with javascript: prefix
    const bookmarkletLink = div.querySelector('a[draggable="true"]');
    bookmarkletLink.href = bookmarklet.code.startsWith('javascript:') ? bookmarklet.code : 'javascript:' + bookmarklet.code;
    
    container.appendChild(div);
};

JobAutoFiller.prototype.copyCustomBookmarkletCodeById = function(bookmarkletId) {
    if (!this.customBookmarklets || !this.customBookmarklets[bookmarkletId]) return;
    
    const code = this.customBookmarklets[bookmarkletId].code;
    navigator.clipboard.writeText(code).then(() => {
        this.showToast('Bookmarklet code copied to clipboard!', 'success');
    }).catch(err => {
        this.showToast('Failed to copy bookmarklet code', 'error');
    });
};

JobAutoFiller.prototype.viewBookmarkletCode = function(bookmarkletId) {
    if (!this.customBookmarklets || !this.customBookmarklets[bookmarkletId]) return;
    
    const bookmarklet = this.customBookmarklets[bookmarkletId];
    const code = bookmarklet.code;
    
    // Create a modal to display the code
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
        background: rgba(0,0,0,0.5); z-index: 10000; display: flex; 
        align-items: center; justify-content: center;
    `;
    
    modal.innerHTML = `
        <div style="background: white; padding: 20px; border-radius: 8px; max-width: 90%; max-height: 90%; overflow: auto;">
            <h5>Generated Code for: ${bookmarklet.name}</h5>
            <textarea readonly style="width: 100%; height: 400px; font-family: monospace; font-size: 12px;">${code}</textarea>
            <div style="margin-top: 10px;">
                <button onclick="this.parentElement.parentElement.parentElement.remove()" style="padding: 8px 16px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;">Close</button>
                <button onclick="navigator.clipboard.writeText('${code.replace(/'/g, "\\'")}').then(() => alert('Code copied!'))" style="padding: 8px 16px; background: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer; margin-left: 10px;">Copy Code</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Also test the syntax
    try {
        new Function(code.replace('javascript:', ''));
        console.log('✓ JavaScript syntax is valid for', bookmarklet.name);
    } catch (e) {
        console.error('✗ JavaScript syntax error in', bookmarklet.name, ':', e.message);
        this.showToast('Syntax error detected: ' + e.message, 'error');
    }
};

JobAutoFiller.prototype.editCustomBookmarklet = function(bookmarkletId) {
    if (!this.customBookmarklets || !this.customBookmarklets[bookmarkletId]) return;
    
    const bookmarklet = this.customBookmarklets[bookmarkletId];
    
    // Populate the builder form
    document.getElementById('customBookmarkletName').value = bookmarklet.name;
    document.getElementById('fieldMappingsContainer').innerHTML = '';
    
    // Add each mapping
    bookmarklet.mappings.forEach(mapping => {
        this.addFieldMapping();
        const lastMapping = document.querySelector('#fieldMappingsContainer [data-mapping-id]:last-child');
        
        lastMapping.querySelector('.field-type').value = mapping.fieldType;
        lastMapping.querySelector('.selector-type').value = mapping.selectorType;
        lastMapping.querySelector('.selector-value').value = mapping.selectorValue;
        lastMapping.querySelector('.data-source').value = mapping.dataSource;
        
        if (mapping.fieldOptions) {
            lastMapping.querySelector('.field-options').value = mapping.fieldOptions;
        }
        if (mapping.mappingLogic) {
            lastMapping.querySelector('.mapping-logic').value = mapping.mappingLogic;
        }
        
        this.updateFieldTypeOptions(lastMapping.dataset.mappingId);
    });
    
    this.updateBookmarkletPreview();
    
    // Delete the original
    delete this.customBookmarklets[bookmarkletId];
    this.saveCustomBookmarkletsToStorage();
    this.renderSavedBookmarklets();
    
    this.showToast('Bookmarklet loaded for editing', 'info');
};

JobAutoFiller.prototype.duplicateCustomBookmarklet = function(bookmarkletId) {
    if (!this.customBookmarklets || !this.customBookmarklets[bookmarkletId]) return;
    
    const original = this.customBookmarklets[bookmarkletId];
    const newId = 'custom_' + Date.now();
    
    const duplicate = {
        ...original,
        id: newId,
        name: original.name + ' (Copy)',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    duplicate.code = this.generateCustomBookmarkletCode(duplicate.mappings);
    
    this.customBookmarklets[newId] = duplicate;
    this.saveCustomBookmarkletsToStorage();
    this.renderSavedBookmarklets();
    
    this.showToast('Bookmarklet duplicated successfully!', 'success');
};

JobAutoFiller.prototype.deleteCustomBookmarklet = function(bookmarkletId) {
    if (!this.customBookmarklets || !this.customBookmarklets[bookmarkletId]) return;
    
    const bookmarklet = this.customBookmarklets[bookmarkletId];
    if (confirm(`Delete "${bookmarklet.name}" bookmarklet?`)) {
        delete this.customBookmarklets[bookmarkletId];
        this.saveCustomBookmarkletsToStorage();
        this.renderSavedBookmarklets();
        this.showToast('Bookmarklet deleted', 'success');
    }
};

JobAutoFiller.prototype.initializeCustomBookmarklets = function() {
    this.loadCustomBookmarkletsFromStorage();
    this.renderSavedBookmarklets();
    
    // Add event listeners for real-time preview updates
    const container = document.getElementById('fieldMappingsContainer');
    if (container) {
        container.addEventListener('input', () => {
            this.updateBookmarkletPreview();
        });
        container.addEventListener('change', () => {
            this.updateBookmarkletPreview();
        });
    }
};

JobAutoFiller.prototype.importConfiguration = function(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const configData = JSON.parse(e.target.result);
            this.processConfigurationData(configData);
            this.showToast('Configuration imported successfully!', 'success');
        } catch (error) {
            this.showToast('Error parsing configuration file: ' + error.message, 'error');
        }
    };
    reader.readAsText(file);
};

JobAutoFiller.prototype.importPastedConfiguration = function() {
    const textarea = document.getElementById('pasteConfiguration');
    const configText = textarea.value.trim();
    
    if (!configText) {
        this.showToast('Please paste a configuration first', 'error');
        return;
    }
    
    try {
        const configData = JSON.parse(configText);
        this.processConfigurationData(configData);
        textarea.value = ''; // Clear the textarea after successful import
        this.showToast('Pasted configuration imported successfully!', 'success');
    } catch (error) {
        this.showToast('Error parsing pasted configuration: ' + error.message, 'error');
    }
};

JobAutoFiller.prototype.processConfigurationData = function(configData) {
    // Clear existing mappings
    document.getElementById('fieldMappingsContainer').innerHTML = '';
    
    // Auto-generate bookmarklet name from filename or use default
    const nameInput = document.getElementById('customBookmarkletName');
    if (!nameInput.value.trim()) {
        nameInput.value = 'Auto-Generated Bookmarklet';
    }
    
    // Process each configuration item
    configData.forEach(config => {
        this.addFieldMappingFromConfig(config);
    });
    
    this.updateBookmarkletPreview();
};

JobAutoFiller.prototype.addFieldMappingFromConfig = function(config) {
    // Add a new field mapping
    this.addFieldMapping();
    
    // Get the last added mapping element
    const container = document.getElementById('fieldMappingsContainer');
    const lastMapping = container.querySelector('[data-mapping-id]:last-child');
    
    if (!lastMapping) return;
    
    // Map elementType to our field types
    const fieldTypeMapping = {
        'input': 'input',
        'select': 'select',
        'textarea': 'textarea',
        'checkbox': 'checkbox',
        'radio': 'radio',
        'file': 'file'
    };
    
    // Set field type
    const fieldType = fieldTypeMapping[config.elementType] || 'input';
    lastMapping.querySelector('.field-type').value = fieldType;
    
    // Determine selector type and value
    let selectorType = 'css';
    let selectorValue = config.selector;
    
    if (config.selector.startsWith('#')) {
        selectorType = 'id';
        selectorValue = config.selector.substring(1);
    } else if (config.selector.startsWith('[name=')) {
        selectorType = 'name';
        const nameMatch = config.selector.match(/\[name=['"]([^'"]+)['"]\]/);
        if (nameMatch) {
            selectorValue = nameMatch[1];
        }
    }
    
    lastMapping.querySelector('.selector-type').value = selectorType;
    lastMapping.querySelector('.selector-value').value = selectorValue;
    
    // Auto-map data source based on label text
    const dataSource = this.inferDataSourceFromLabel(config.labelText);
    if (dataSource) {
        lastMapping.querySelector('.data-source').value = dataSource;
    }
    
    // Update conditional options if needed
    this.updateFieldTypeOptions(lastMapping.dataset.mappingId);
};

JobAutoFiller.prototype.inferDataSourceFromLabel = function(labelText) {
    if (!labelText) return '';
    
    const label = labelText.toLowerCase().replace(/[*\s]/g, '');
    
    // Personal information mappings
    const personalMappings = {
        'firstname': 'personal.firstName',
        'fname': 'personal.firstName',
        'lastname': 'personal.lastName',
        'lname': 'personal.lastName',
        'email': 'personal.email',
        'emailaddress': 'personal.email',
        'phone': 'personal.phone',
        'phonenumber': 'personal.phone',
        'mobile': 'personal.phone',
        'address': 'personal.streetAddress',
        'streetaddress': 'personal.streetAddress',
        'city': 'personal.city',
        'state': 'personal.state',
        'zipcode': 'personal.zipCode',
        'zip': 'personal.zipCode',
        'postalcode': 'personal.zipCode',
        'country': 'personal.country',
        'linkedin': 'personal.linkedIn',
        'linkedinprofile': 'personal.linkedIn',
        'website': 'personal.website',
        'portfolio': 'personal.website'
    };
    
    // Government/compliance mappings
    const governmentMappings = {
        'workauthorization': 'government.workAuthorization',
        'authorizedtowork': 'government.workAuthorization',
        'workeligibility': 'government.workAuthorization',
        'sponsorship': 'government.sponsorship',
        'visasponsorship': 'government.sponsorship',
        'requiresponsorship': 'government.sponsorship',
        'citizenship': 'government.citizenship',
        'veteran': 'government.veteran',
        'veteranstatus': 'government.veteran',
        'disability': 'government.disability',
        'disabilitystatus': 'government.disability',
        'race': 'government.race',
        'ethnicity': 'government.race',
        'hispanic': 'government.race',
        'latino': 'government.race',
        'gender': 'government.gender',
        'salary': 'government.salaryRange',
        'salaryrange': 'government.salaryRange',
        'salaryexpectation': 'government.salaryRange',
        'currentcompany': 'government.currentCompany',
        'mostrecent': 'government.currentCompany',
        'recentemployer': 'government.currentCompany',
        'remote': 'government.remoteWork',
        'remotework': 'government.remoteWork'
    };
    
    // Custom fields mappings
    const customMappings = {
        'summary': 'custom.professionalSummary',
        'professionalsummary': 'custom.professionalSummary',
        'objective': 'custom.professionalSummary',
        'coveretter': 'custom.professionalSummary'
    };
    
    // Check all mappings
    if (personalMappings[label]) return personalMappings[label];
    if (governmentMappings[label]) return governmentMappings[label];
    if (customMappings[label]) return customMappings[label];
    
    // Special case mappings for common variations
    if (label.includes('work') && label.includes('author')) return 'government.workAuthorization';
    if (label.includes('sponsor') && label.includes('visa')) return 'government.sponsorship';
    if (label.includes('salary') || label.includes('compensation')) return 'government.salaryRange';
    if (label.includes('company') || label.includes('employer')) return 'government.currentCompany';
    
    return '';
};

JobAutoFiller.prototype.generateSampleConfiguration = function() {
    const sampleConfig = [
        {
            "elementType": "input",
            "selector": "#first_name",
            "labelText": "First Name*"
        },
        {
            "elementType": "input", 
            "selector": "#last_name",
            "labelText": "Last Name*"
        },
        {
            "elementType": "input",
            "selector": "#email",
            "labelText": "Email*"
        },
        {
            "elementType": "input",
            "selector": "#phone",
            "labelText": "Phone*"
        },
        {
            "elementType": "select",
            "selector": "#work_authorization",
            "labelText": "Work Authorization*"
        }
    ];
    
    // Download sample configuration
    const blob = new Blob([JSON.stringify(sampleConfig, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample-bookmarklet-config.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    this.showToast('Sample configuration downloaded!', 'success');
};

JobAutoFiller.prototype.generateDataSourceOptions = function() {
    // Collect current data to build dynamic options
    this.collectData();
    
    let options = '';
    
    // Personal Information
    options += `<optgroup label="Personal Information">
        <option value="personal.firstName">First Name</option>
        <option value="personal.lastName">Last Name</option>
        <option value="personal.email">Email</option>
        <option value="personal.phone">Phone</option>
        <option value="personal.streetAddress">Street Address</option>
        <option value="personal.city">City</option>
        <option value="personal.state">State</option>
        <option value="personal.zipCode">ZIP Code</option>
        <option value="personal.country">Country</option>
        <option value="personal.linkedIn">LinkedIn URL</option>
        <option value="personal.website">Website</option>
    </optgroup>`;
    
    // Government Questions - check all available fields
    if (this.data.government) {
        options += `<optgroup label="Government Questions">`;
        const governmentFields = {
            'workAuthorization': 'Work Authorization',
            'citizenship': 'Citizenship',
            'sponsorship': 'Visa Sponsorship',
            'veteran': 'Veteran Status',
            'disability': 'Disability Status',
            'race': 'Race/Ethnicity',
            'gender': 'Gender',
            'salaryRange': 'Salary Range',
            'currentCompany': 'Current Company',
            'remoteWork': 'Remote Work',
            'federalEmployee': 'Federal Employee',
            'clearanceLevel': 'Security Clearance Level',
            'clearanceStatus': 'Clearance Status',
            'investigationDate': 'Investigation Date',
            'polygraphStatus': 'Polygraph Status',
            'educationLevel': 'Education Level',
            'willingToRelocate': 'Willing to Relocate',
            'preferredLocation': 'Preferred Location',
            'availableStartDate': 'Available Start Date',
            'travelAvailability': 'Travel Availability',
            'backgroundInvestigation': 'Background Investigation'
        };
        
        for (const [key, label] of Object.entries(governmentFields)) {
            options += `<option value="government.${key}">${label}</option>`;
        }
        options += `</optgroup>`;
    }
    
    // Work Experience - include all entries
    if (this.currentProfile && this.profiles[this.currentProfile] && this.profiles[this.currentProfile].experience) {
        const experience = this.profiles[this.currentProfile].experience;
        if (experience.length > 0) {
            options += `<optgroup label="Work Experience">`;
            experience.forEach((exp, index) => {
                const prefix = index === 0 ? 'Latest' : `${index + 1}${this.getOrdinalSuffix(index + 1)}`;
                options += `
                    <option value="experience.${index}.title">${prefix} Job Title</option>
                    <option value="experience.${index}.company">${prefix} Company</option>
                    <option value="experience.${index}.startDate">${prefix} Start Date</option>
                    <option value="experience.${index}.endDate">${prefix} End Date</option>
                    <option value="experience.${index}.location">${prefix} Location</option>
                    <option value="experience.${index}.type">${prefix} Employment Type</option>
                    <option value="experience.${index}.description">${prefix} Description</option>
                `;
            });
            options += `</optgroup>`;
        }
    }
    
    // Skills - include all skill categories from current profile
    if (this.currentProfile && this.profiles[this.currentProfile] && this.profiles[this.currentProfile].skills) {
        const skills = this.profiles[this.currentProfile].skills;
        if (Object.keys(skills).length > 0) {
            options += `<optgroup label="Skills & Categories">`;
            for (const [categoryKey, categoryData] of Object.entries(skills)) {
                const title = categoryData.title || this.formatCategoryTitle(categoryKey);
                options += `<option value="skills.${categoryKey}">${title}</option>`;
            }
            options += `</optgroup>`;
        }
    }
    
    // Resume Files - include stored resume files for current profile
    if (this.currentProfile && this.profiles[this.currentProfile] && this.profiles[this.currentProfile].resumeFiles && this.profiles[this.currentProfile].resumeFiles.length > 0) {
        options += `<optgroup label="Resume Files">`;
        this.profiles[this.currentProfile].resumeFiles.forEach((resume, index) => {
            options += `<option value="resume.${index}">Resume: ${resume.name}</option>`;
        });
        options += `</optgroup>`;
    }
    
    // Custom Fields - include all custom fields
    if (this.data.custom) {
        options += `<optgroup label="Custom Fields">`;
        for (const [key, value] of Object.entries(this.data.custom)) {
            const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
            options += `<option value="custom.${key}">${label}</option>`;
        }
        options += `</optgroup>`;
    }
    
    // Education - include all education entries
    if (this.data.education && this.data.education.length > 0) {
        options += `<optgroup label="Education">`;
        this.data.education.forEach((edu, index) => {
            const prefix = index === 0 ? 'Latest' : `${index + 1}${this.getOrdinalSuffix(index + 1)}`;
            options += `
                <option value="education.${index}.degree">${prefix} Degree</option>
                <option value="education.${index}.field">${prefix} Field of Study</option>
                <option value="education.${index}.institution">${prefix} Institution</option>
                <option value="education.${index}.graduationYear">${prefix} Graduation Year</option>
            `;
        });
        options += `</optgroup>`;
    }
    
    return options;
};

JobAutoFiller.prototype.getOrdinalSuffix = function(num) {
    if (num >= 11 && num <= 13) return 'th';
    switch (num % 10) {
        case 1: return 'st';
        case 2: return 'nd';
        case 3: return 'rd';
        default: return 'th';
    }
};

JobAutoFiller.prototype.generateFormAnalyzerBookmarklet = function() {
    const analyzerCode = `(function(){
        try {
            function getLabelFor(el) {
                const id = el.id;
                if (id) {
                    const label = document.querySelector(\`label[for="\${id}"]\`);
                    if (label) return label.innerText.trim();
                }
                const parentLabel = el.closest('label');
                if (parentLabel) return parentLabel.innerText.trim();
                const wrapper = el.closest('.field, .form-group, div');
                const fallbackLabel = wrapper?.querySelector('label')?.innerText?.trim();
                return fallbackLabel || el.placeholder || 'Unknown';
            }

            function getSelector(el) {
                if (el.id) return \`#\${el.id}\`;
                if (el.name) return \`[name="\${el.name}"]\`;
                return el.tagName.toLowerCase();
            }

            const elements = Array.from(document.querySelectorAll('input, select, textarea'))
                .filter(el => el.offsetParent !== null && el.type !== 'hidden');

            const result = elements.map(el => ({
                elementType: el.tagName.toLowerCase(),
                selector: getSelector(el),
                labelText: getLabelFor(el)
            }));

            const textarea = document.createElement('textarea');
            textarea.value = JSON.stringify(result, null, 2);
            document.body.appendChild(textarea);
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            alert('✅ Form field metadata copied to clipboard!');
        } catch (err) {
            alert('❌ Error: ' + err.message);
        }
    })();`;

    return analyzerCode;
};

// Skills reordering functions
JobAutoFiller.prototype.moveSkillCategoryUp = function(categoryKey) {
    const container = document.getElementById('skillsContainer');
    const category = container.querySelector(`[data-category="${categoryKey}"]`);
    if (!category) return;

    const previousCategory = category.previousElementSibling;
    if (previousCategory && previousCategory.classList.contains('skill-category')) {
        container.insertBefore(category, previousCategory);
        this.saveToLocalStorage();
    }
};

JobAutoFiller.prototype.moveSkillCategoryDown = function(categoryKey) {
    const container = document.getElementById('skillsContainer');
    const category = container.querySelector(`[data-category="${categoryKey}"]`);
    if (!category) return;

    const nextCategory = category.nextElementSibling;
    if (nextCategory && nextCategory.classList.contains('skill-category')) {
        container.insertBefore(nextCategory, category);
        this.saveToLocalStorage();
    }
};

JobAutoFiller.prototype.addCoverLetter = function() {
    const nameInput = document.getElementById('newCoverLetterName');
    const templateSelect = document.getElementById('templateSelect');
    const name = nameInput.value.trim() || 'Untitled Cover Letter';
    const selectedTemplate = templateSelect.value;
    
    if (!this.currentProfile) {
        this.showToast('Please create a profile first', 'error');
        return;
    }
    
    // Generate unique ID
    const letterId = 'cl_' + Date.now();
    
    // Get content from selected template or leave blank
    let content = '';
    if (selectedTemplate && this.coverLetterTemplates && this.coverLetterTemplates[selectedTemplate]) {
        // Use saved template and replace placeholders
        content = this.replaceTemplatePlaceholders(this.coverLetterTemplates[selectedTemplate].content);
    }
    // If no template selected, content remains empty
    
    // Create cover letter object
    const coverLetter = {
        id: letterId,
        name: name,
        content: content,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    // Store in current profile's cover letters
    if (!this.profiles[this.currentProfile].coverLetters) {
        this.profiles[this.currentProfile].coverLetters = {};
    }
    
    this.profiles[this.currentProfile].coverLetters[letterId] = coverLetter;
    
    // Clear inputs and refresh display
    nameInput.value = '';
    templateSelect.value = '';
    this.renderCoverLetter(letterId, coverLetter);
    this.saveToLocalStorage();
    
    this.showToast('Cover letter created successfully!', 'success');
};

JobAutoFiller.prototype.renderCoverLetter = function(letterId, coverLetter) {
        const container = document.getElementById('coverLettersContainer');
        const div = document.createElement('div');
        div.className = 'card mb-3';
        div.dataset.letterId = letterId;
        
        div.innerHTML = `
            <div class="card-header">
                <div class="d-flex justify-content-between align-items-center">
                    <h6 class="mb-0">
                        <i class="fas fa-file-alt text-primary"></i>
                        <span class="cover-letter-name" onclick="app.editCoverLetterName('${letterId}')" style="cursor: pointer;" title="Click to edit name">${coverLetter.name}</span>
                    </h6>
                    <div class="btn-group btn-group-sm">
                        <button class="btn btn-outline-warning" onclick="app.saveAsTemplate('${letterId}')" title="Save as Template">
                            <i class="fas fa-bookmark"></i>
                        </button>
                        <button class="btn btn-outline-primary" onclick="app.duplicateCoverLetter('${letterId}')" title="Duplicate">
                            <i class="fas fa-clipboard"></i>
                        </button>
                        <button class="btn btn-outline-success" onclick="app.exportCoverLetterPDF('${letterId}')" title="Export as PDF">
                            <i class="fas fa-file-pdf"></i>
                        </button>
                        <button class="btn btn-outline-info" onclick="app.exportCoverLetterDOCX('${letterId}')" title="Export as Word">
                            <i class="fas fa-file-word"></i>
                        </button>
                        <button class="btn btn-outline-danger" onclick="app.removeCoverLetter('${letterId}')" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
            <div class="card-body">
                <div class="mb-3">
                    <label class="form-label">Cover Letter Content</label>
                    <textarea class="form-control cover-letter-content" rows="15" 
                              placeholder="Write your cover letter here..."
                              oninput="app.updateCoverLetterContent('${letterId}', this.value)">${coverLetter.content}</textarea>
                    <button class="btn btn-sm btn-outline-secondary mt-2" onclick="app.copyTextareaToClipboard(this.previousElementSibling)">
                        <i class="fas fa-clipboard"></i> Copy to Clipboard
                    </button>
                </div>
                <small class="text-muted">
                    Created: ${new Date(coverLetter.createdAt).toLocaleDateString()}
                    ${coverLetter.updatedAt !== coverLetter.createdAt ? `| Updated: ${new Date(coverLetter.updatedAt).toLocaleDateString()}` : ''}
                </small>
            </div>
        `;
        
        container.appendChild(div);
};

JobAutoFiller.prototype.editCoverLetterName = function(letterId) {
    if (!this.currentProfile || !this.profiles[this.currentProfile] || 
        !this.profiles[this.currentProfile].coverLetters || 
        !this.profiles[this.currentProfile].coverLetters[letterId]) {
        return;
    }
    
    const coverLetter = this.profiles[this.currentProfile].coverLetters[letterId];
    const nameSpan = document.querySelector(`[data-letter-id="${letterId}"] .cover-letter-name`);
    if (!nameSpan) return;
    
    const currentName = coverLetter.name;
    const newName = prompt('Enter new cover letter name:', currentName);
    
    if (newName && newName.trim() && newName.trim() !== currentName) {
        coverLetter.name = newName.trim();
        coverLetter.updatedAt = new Date().toISOString();
        nameSpan.textContent = newName.trim();
        this.saveToLocalStorage();
        this.showToast('Cover letter name updated', 'success');
    }
};

JobAutoFiller.prototype.updateCoverLetterContent = function(letterId, content) {
        if (!this.currentProfile || !this.profiles[this.currentProfile].coverLetters) {
            return;
        }
        
        if (this.profiles[this.currentProfile].coverLetters[letterId]) {
            this.profiles[this.currentProfile].coverLetters[letterId].content = content;
            this.profiles[this.currentProfile].coverLetters[letterId].updatedAt = new Date().toISOString();
            this.saveToLocalStorage();
        }
};

JobAutoFiller.prototype.duplicateCoverLetter = function(letterId) {
    if (!this.currentProfile || !this.profiles[this.currentProfile].coverLetters) {
        return;
    }
    
    const original = this.profiles[this.currentProfile].coverLetters[letterId];
    if (!original) return;
    
    const newId = 'cl_' + Date.now();
    const duplicate = {
        id: newId,
        name: original.name + ' (Copy)',
        content: original.content,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    this.profiles[this.currentProfile].coverLetters[newId] = duplicate;
    this.renderCoverLetter(newId, duplicate);
    this.saveToLocalStorage();
    
    this.showToast('Cover letter duplicated successfully!', 'success');
};

JobAutoFiller.prototype.removeCoverLetter = function(letterId) {
        if (!this.currentProfile || !this.profiles[this.currentProfile].coverLetters) {
            return;
        }
        
        const coverLetter = this.profiles[this.currentProfile].coverLetters[letterId];
        if (!coverLetter) return;
        
        if (confirm(`Delete cover letter "${coverLetter.name}"?`)) {
            delete this.profiles[this.currentProfile].coverLetters[letterId];
            
            const element = document.querySelector(`[data-letter-id="${letterId}"]`);
            if (element) {
                element.remove();
            }
            
            this.saveToLocalStorage();
            this.showToast('Cover letter deleted', 'success');
        }
};

JobAutoFiller.prototype.exportCoverLetterPDF = function(letterId) {
    this.exportCoverLetter(letterId, 'pdf');
};

JobAutoFiller.prototype.exportCoverLetterDOCX = function(letterId) {
    this.exportCoverLetter(letterId, 'docx');
};

JobAutoFiller.prototype.exportCoverLetter = function(letterId, format) {
    if (!this.currentProfile || !this.profiles[this.currentProfile].coverLetters) {
        this.showToast('No cover letter found', 'error');
        return;
    }
    
    const coverLetter = this.profiles[this.currentProfile].coverLetters[letterId];
    if (!coverLetter) {
        this.showToast('Cover letter not found', 'error');
        return;
    }
    
    const personalData = this.data.personal;
    const exportData = {
        name: coverLetter.name,
        content: coverLetter.content,
        personal: personalData
    };
    
    fetch(`/api/export-cover-letter/${format}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(exportData)
    })
    .then(response => {
        if (response.ok) {
            return response.blob();
        } else {
            throw new Error('Export failed');
        }
    })
    .then(blob => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${coverLetter.name.replace(/[^a-z0-9]/gi, '_')}.${format}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        this.showToast(`Cover letter exported as ${format.toUpperCase()}!`, 'success');
    })
    .catch(error => {
        console.error('Export error:', error);
        this.showToast('Export failed. Please try again.', 'error');
    });
};

JobAutoFiller.prototype.getSampleCoverLetterTemplateWithPlaceholders = function() {
    // Template with placeholders intact for template storage
    const template = `[Date]

[Hiring Manager's Name]
[Company Name]
[Company Address]
[City, State ZIP]

Dear [Hiring Manager's Name or Hiring Team],

I am writing to express my interest in the [Job Title] position at [Company Name] as advertised. With my background in [your key relevant experience or skill], I am confident in my ability to contribute effectively to your team and support [Company Name]'s goals.

In my previous role at [Most Recent Employer or Relevant Experience], I [briefly highlight a relevant achievement, responsibility, or skill]. This experience has equipped me with strong [mention key skills or qualifications] that align well with the requirements of this position.

I am particularly excited about this opportunity because [mention something specific about the company or role that attracts you]. I am eager to bring my expertise in [your field or skill area] to help [Company Name] continue to [achieve a specific company goal or mission].

Thank you for considering my application. I look forward to the opportunity to discuss how my skills and experience can contribute to your team. Please feel free to contact me at [your phone number] or via email at [your email].

Sincerely,
[Your Name]`;

    return template;
};

JobAutoFiller.prototype.getSampleCoverLetterTemplate = function() {
    const personal = this.data.personal || {};
    const today = new Date();
    const formattedDate = today.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    
    // Replace placeholders with actual personal information for immediate use
    const template = `${formattedDate}

[Hiring Manager's Name]
[Company Name]
[Company Address]
[City, State ZIP]

Dear [Hiring Manager's Name or Hiring Team],

I am writing to express my interest in the [Job Title] position at [Company Name] as advertised. With my background in [your key relevant experience or skill], I am confident in my ability to contribute effectively to your team and support [Company Name]'s goals.

In my previous role at [Most Recent Employer or Relevant Experience], I [briefly highlight a relevant achievement, responsibility, or skill]. This experience has equipped me with strong [mention key skills or qualifications] that align well with the requirements of this position.

I am particularly excited about this opportunity because [mention something specific about the company or role that attracts you]. I am eager to bring my expertise in [your field or skill area] to help [Company Name] continue to [achieve a specific company goal or mission].

Thank you for considering my application. I look forward to the opportunity to discuss how my skills and experience can contribute to your team. Please feel free to contact me at ${personal.phone || '[your phone number]'} or via email at ${personal.email || '[your email]'}.

Sincerely,
${personal.firstName && personal.lastName ? `${personal.firstName} ${personal.lastName}` : '[Your Name]'}`;

    return template;
};

JobAutoFiller.prototype.replaceTemplatePlaceholders = function(content) {
    const personal = this.data.personal || {};
    const today = new Date();
    const formattedDate = today.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    
    // Replace placeholders with actual personal information
    let processedContent = content
        .replace(/\[Date\]/g, formattedDate)
        .replace(/\[your phone number\]/g, personal.phone || '[your phone number]')
        .replace(/\[your email\]/g, personal.email || '[your email]')
        .replace(/\[Your Name\]/g, personal.firstName && personal.lastName ? `${personal.firstName} ${personal.lastName}` : '[Your Name]');
    
    return processedContent;
};

// Template Management Functions
JobAutoFiller.prototype.addCoverLetterTemplate = function() {
    const nameInput = document.getElementById('newTemplateName');
    const name = nameInput.value.trim();
    
    if (!name) {
        this.showToast('Please enter a template name', 'error');
        return;
    }
    
    // Generate unique ID
    const templateId = 'template_' + Date.now();
    
    // Create template with sample content (keeping placeholders)
    const template = {
        id: templateId,
        name: name,
        content: this.getSampleCoverLetterTemplateWithPlaceholders(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    // Initialize templates if needed
    if (!this.coverLetterTemplates) {
        this.coverLetterTemplates = {};
    }
    
    this.coverLetterTemplates[templateId] = template;
    
    // Clear input and refresh display
    nameInput.value = '';
    this.renderTemplate(templateId, template);
    this.updateTemplateDropdown();
    this.saveTemplatesToLocalStorage();
    
    this.showToast('Template created successfully!', 'success');
};

JobAutoFiller.prototype.renderTemplate = function(templateId, template) {
    const container = document.getElementById('templatesContainer');
    const div = document.createElement('div');
    div.className = 'card mb-2';
    div.dataset.templateId = templateId;
    
    div.innerHTML = `
        <div class="card-body p-3">
            <div class="d-flex justify-content-between align-items-center">
                <div>
                    <h6 class="mb-1">
                        <i class="fas fa-bookmark text-success"></i>
                        <span class="template-name">${template.name}</span>
                    </h6>
                    <small class="text-muted">Created: ${new Date(template.createdAt).toLocaleDateString()}</small>
                </div>
                <div class="btn-group btn-group-sm">
                    <button class="btn ${template.isDefault ? 'btn-warning' : 'btn-outline-warning'}" onclick="app.setDefaultTemplate('${templateId}')" title="${template.isDefault ? 'Default Template' : 'Set as Default'}">
                        <i class="fas fa-star${template.isDefault ? '' : '-o'}"></i>
                        ${template.isDefault ? ' Default' : ' Set Default'}
                    </button>
                    <button class="btn btn-outline-primary" onclick="app.toggleTemplateEdit('${templateId}')" title="Edit Template">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-outline-danger" onclick="app.removeTemplate('${templateId}')" title="Delete Template">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="template-edit-area" id="edit-${templateId}" style="display: none; margin-top: 15px;">
                <div class="mb-3">
                    <label class="form-label">Template Name</label>
                    <input type="text" class="form-control" id="name-${templateId}" value="${template.name.replace(/"/g, '&quot;')}">
                </div>
                <div class="mb-3">
                    <label class="form-label">Template Content</label>
                    <textarea class="form-control" rows="12" id="content-${templateId}">${template.content}</textarea>
                </div>
                <div class="d-flex gap-2">
                    <button class="btn btn-success btn-sm" onclick="app.saveTemplate('${templateId}')">
                        <i class="fas fa-save"></i> Save Template
                    </button>
                    <button class="btn btn-secondary btn-sm" onclick="app.cancelTemplateEdit('${templateId}')">
                        <i class="fas fa-times"></i> Cancel
                    </button>
                </div>
            </div>
        </div>
    `;
    
    container.appendChild(div);
};

JobAutoFiller.prototype.toggleTemplateEdit = function(templateId) {
    const editArea = document.getElementById(`edit-${templateId}`);
    const templateCard = document.querySelector(`[data-template-id="${templateId}"]`);
    const editButton = templateCard.querySelector('.btn-outline-primary, .btn-outline-secondary');
    
    if (editArea.style.display === 'none') {
        // Show edit area
        editArea.style.display = 'block';
        editButton.innerHTML = '<i class="fas fa-eye"></i>';
        editButton.title = 'View Template';
        editButton.classList.remove('btn-outline-primary');
        editButton.classList.add('btn-outline-secondary');
        
        // Focus on textarea for immediate editing
        const textarea = document.getElementById(`content-${templateId}`);
        setTimeout(() => textarea.focus(), 100);
    } else {
        // Hide edit area
        editArea.style.display = 'none';
        editButton.innerHTML = '<i class="fas fa-edit"></i>';
        editButton.title = 'Edit Template';
        editButton.classList.remove('btn-outline-secondary');
        editButton.classList.add('btn-outline-primary');
    }
};

JobAutoFiller.prototype.saveTemplate = function(templateId) {
    if (!this.coverLetterTemplates || !this.coverLetterTemplates[templateId]) {
        return;
    }
    
    const nameInput = document.getElementById(`name-${templateId}`);
    const contentTextarea = document.getElementById(`content-${templateId}`);
    if (!nameInput || !contentTextarea) return;
    
    const newName = nameInput.value.trim();
    const newContent = contentTextarea.value.trim();
    
    if (!newName) {
        this.showToast('Template name cannot be empty', 'error');
        return;
    }
    
    if (newContent === '') {
        this.showToast('Template content cannot be empty', 'error');
        return;
    }
    
    // Update template
    this.coverLetterTemplates[templateId].name = newName;
    this.coverLetterTemplates[templateId].content = newContent;
    this.coverLetterTemplates[templateId].updatedAt = new Date().toISOString();
    
    // Save to localStorage
    this.saveTemplatesToLocalStorage();
    
    // Update the displayed template name immediately
    const templateNameSpan = document.querySelector(`[data-template-id="${templateId}"] .template-name`);
    if (templateNameSpan) {
        templateNameSpan.textContent = newName;
    }
    
    // Hide edit area
    this.toggleTemplateEdit(templateId);
    
    // Update dropdown to reflect name changes
    this.updateTemplateDropdown();
    
    this.showToast('Template saved successfully!', 'success');
};

JobAutoFiller.prototype.cancelTemplateEdit = function(templateId) {
    if (!this.coverLetterTemplates || !this.coverLetterTemplates[templateId]) {
        return;
    }
    
    // Reset name and content to original values
    const nameInput = document.getElementById(`name-${templateId}`);
    const contentTextarea = document.getElementById(`content-${templateId}`);
    const template = this.coverLetterTemplates[templateId];
    
    if (nameInput) nameInput.value = template.name;
    if (contentTextarea) contentTextarea.value = template.content;
    
    // Hide edit area
    this.toggleTemplateEdit(templateId);
};

JobAutoFiller.prototype.removeTemplate = function(templateId) {
    if (!this.coverLetterTemplates || !this.coverLetterTemplates[templateId]) {
        return;
    }
    
    const template = this.coverLetterTemplates[templateId];
    if (confirm(`Delete template "${template.name}"?`)) {
        delete this.coverLetterTemplates[templateId];
        
        const element = document.querySelector(`[data-template-id="${templateId}"]`);
        if (element) {
            element.remove();
        }
        
        this.updateTemplateDropdown();
        this.saveTemplatesToLocalStorage();
        this.showToast('Template deleted', 'success');
    }
};

JobAutoFiller.prototype.ensureDefaultTemplate = function() {
    // Initialize templates if needed
    if (!this.coverLetterTemplates) {
        this.coverLetterTemplates = {};
    }
    
    // Check if sample template already exists
    const hasDefaultTemplate = Object.values(this.coverLetterTemplates).some(template => 
        template.name === 'Sample Template'
    );
    
    // Create default sample template if it doesn't exist
    if (!hasDefaultTemplate) {
        const defaultTemplateId = 'default_sample_template';
        this.coverLetterTemplates[defaultTemplateId] = {
            id: defaultTemplateId,
            name: 'Sample Template',
            content: this.getSampleCoverLetterTemplateWithPlaceholders(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        this.saveTemplatesToLocalStorage();
    }
};

JobAutoFiller.prototype.updateTemplateDropdown = function() {
    const select = document.getElementById('templateSelect');
    if (!select) return;
    
    // Clear existing options and provide clear choices
    select.innerHTML = `<option value="">No Template (Blank)</option>`;
    
    let defaultTemplateId = null;
    
    if (this.coverLetterTemplates) {
        Object.entries(this.coverLetterTemplates).forEach(([id, template]) => {
            const option = document.createElement('option');
            option.value = id;
            option.textContent = template.name + (template.isDefault ? ' (Default)' : '');
            select.appendChild(option);
            
            if (template.isDefault) {
                defaultTemplateId = id;
            }
        });
    }
    
    // Set default template as selected
    if (defaultTemplateId) {
        select.value = defaultTemplateId;
    }
};

JobAutoFiller.prototype.loadCoverLetterTemplates = function() {
    const container = document.getElementById('templatesContainer');
    if (!container) return;
    
    container.innerHTML = '';
    
    // Load templates from localStorage
    this.loadTemplatesFromLocalStorage();
    
    if (this.coverLetterTemplates && Object.keys(this.coverLetterTemplates).length > 0) {
        Object.entries(this.coverLetterTemplates).forEach(([id, template]) => {
            this.renderTemplate(id, template);
        });
        
        // Ensure star buttons are properly updated after rendering
        setTimeout(() => {
            this.updateAllStarButtons();
        }, 100);
    } else {
        container.innerHTML = '<p class="text-muted">No templates saved yet. Create your first template by clicking "Save as Template" on any cover letter.</p>';
    }
    
    this.updateTemplateDropdown();
};

JobAutoFiller.prototype.saveTemplatesToLocalStorage = function() {
    if (this.coverLetterTemplates) {
        localStorage.setItem('coverLetterTemplates', JSON.stringify(this.coverLetterTemplates));
    }
};

JobAutoFiller.prototype.loadTemplatesFromLocalStorage = function() {
    try {
        const saved = localStorage.getItem('coverLetterTemplates');
        if (saved) {
            this.coverLetterTemplates = JSON.parse(saved);
        }
    } catch (error) {
        console.error('Error loading templates from localStorage:', error);
        this.coverLetterTemplates = {};
    }
};

JobAutoFiller.prototype.saveAsTemplate = function(letterId) {
    if (!this.currentProfile || !this.profiles[this.currentProfile].coverLetters) {
        return;
    }
    
    const coverLetter = this.profiles[this.currentProfile].coverLetters[letterId];
    if (!coverLetter) return;
    
    const templateName = prompt('Enter template name:', coverLetter.name + ' Template');
    if (!templateName) return;
    
    // Generate unique ID
    const templateId = 'template_' + Date.now();
    
    // Create template from cover letter (convert personal info back to placeholders)
    let templateContent = coverLetter.content;
    
    // Convert personal information back to placeholders for template storage
    const personal = this.data.personal || {};
    if (personal.firstName && personal.lastName) {
        const fullName = `${personal.firstName} ${personal.lastName}`;
        templateContent = templateContent.replace(new RegExp(fullName, 'g'), '[Your Name]');
    }
    if (personal.phone) {
        templateContent = templateContent.replace(new RegExp(personal.phone, 'g'), '[your phone number]');
    }
    if (personal.email) {
        templateContent = templateContent.replace(new RegExp(personal.email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), '[your email]');
    }
    
    // Convert current date back to placeholder
    const today = new Date();
    const formattedDate = today.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    templateContent = templateContent.replace(formattedDate, '[Date]');
    
    const template = {
        id: templateId,
        name: templateName,
        content: templateContent,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    // Initialize templates if needed
    if (!this.coverLetterTemplates) {
        this.coverLetterTemplates = {};
    }
    
    this.coverLetterTemplates[templateId] = template;
    
    // Refresh display
    this.renderTemplate(templateId, template);
    this.updateTemplateDropdown();
    this.saveTemplatesToLocalStorage();
    
    this.showToast('Cover letter saved as template!', 'success');
};

JobAutoFiller.prototype.setDefaultTemplate = function(templateId) {
    if (!this.coverLetterTemplates || !this.coverLetterTemplates[templateId]) {
        return;
    }
    
    // Remove default flag from all templates
    Object.values(this.coverLetterTemplates).forEach(template => {
        template.isDefault = false;
    });
    
    // Set this template as default
    this.coverLetterTemplates[templateId].isDefault = true;
    
    // Save and refresh
    this.saveTemplatesToLocalStorage();
    
    // Update all star buttons immediately
    this.updateAllStarButtons();
    this.updateTemplateDropdown();
    
    this.showToast(`"${this.coverLetterTemplates[templateId].name}" set as default template!`, 'success');
};

JobAutoFiller.prototype.updateAllStarButtons = function() {
    if (!this.coverLetterTemplates) return;
    
    Object.entries(this.coverLetterTemplates).forEach(([templateId, template]) => {
        const starButton = document.querySelector(`[data-template-id="${templateId}"] .btn-group .btn:first-child`);
        const starIcon = starButton?.querySelector('i');
        
        if (starButton && starIcon) {
            if (template.isDefault) {
                starButton.className = 'btn btn-warning btn-sm';
                starIcon.className = 'fas fa-star';
                starButton.title = 'Default Template';
                starButton.innerHTML = '<i class="fas fa-star"></i> Default';
            } else {
                starButton.className = 'btn btn-outline-warning btn-sm';
                starIcon.className = 'fas fa-star-o';
                starButton.title = 'Set as Default';
                starButton.innerHTML = '<i class="fas fa-star-o"></i> Set Default';
            }
        }
    });
};

JobAutoFiller.prototype.getDefaultTemplateId = function() {
    if (!this.coverLetterTemplates) return null;
    
    const defaultTemplate = Object.entries(this.coverLetterTemplates).find(([id, template]) => template.isDefault);
    return defaultTemplate ? defaultTemplate[0] : null;
};

JobAutoFiller.prototype.loadCoverLetters = function() {
        const container = document.getElementById('coverLettersContainer');
        if (!container) return;
        
        container.innerHTML = '';
        
        if (!this.currentProfile || !this.profiles[this.currentProfile] || !this.profiles[this.currentProfile].coverLetters) {
            return;
        }
        
        const coverLetters = this.profiles[this.currentProfile].coverLetters;
        Object.entries(coverLetters).forEach(([id, letter]) => {
            this.renderCoverLetter(id, letter);
        });
};

// Initialize the application
const autoFiller = new JobAutoFiller();
window.app = autoFiller;

// Service worker registration (if needed in the future)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Service worker registration can be added here for offline functionality
    });
}
