# Job Application Auto-Filler

## Overview

The Job Application Auto-Filler is a web-based application designed to help users store and manage their job application data efficiently. It provides a clean, tabbed interface for entering personal information, work experience, education, and skills that can be easily exported and reused across multiple job applications.

## User Experience & Features

### What This App Does for Users

**Streamlines Job Application Process**: The app eliminates the repetitive task of filling out the same information across multiple job applications by storing all your data in one organized location.

**Profile-Based Organization**: Users can create multiple professional profiles (e.g., "Software Engineer," "Project Manager," "Data Analyst") with tailored experience descriptions and skill sets for different types of positions.

**Intelligent Resume Processing**: Upload PDF or Word resumes and the app automatically extracts and organizes your information into structured fields, saving hours of manual data entry.

**Chrome Extension Ready**: All data exports in a format specifically designed for seamless import into a companion Chrome Extension for automated form filling on job sites.

### Core Features

**1. Multi-Profile Management**
- Create unlimited professional profiles for different career paths
- Each profile maintains its own work experience descriptions and skills
- Share personal information, education, and compliance data across all profiles
- Duplicate profiles to create variations for similar roles

**2. Comprehensive Data Collection**
- Personal contact information with privacy-conscious resume exports
- Detailed work experience with rich text descriptions and reordering capabilities
- Education history with GPA and graduation details
- Skills organized by categories with drag-and-drop reordering
- Government compliance questions for federal and contractor positions
- Unemployment benefits certification questions for benefit claims
- Custom fields for specialized information (LinkedIn summaries, portfolio links, etc.)

**3. Resume Import & Processing**
- Supports PDF and Word document uploads
- Automatic extraction of personal information, work experience, education, and skills
- Professional summary detection and organization
- Preview extracted data before applying to forms
- Stores resume files with profiles for Chrome Extension use

**4. Cover Letter Management**
- Create and manage multiple cover letters per profile
- Template system for reusable cover letter formats
- Automatic placeholder replacement (dates, names, contact info)
- Export to PDF and Word formats with professional formatting
- Set default templates for quick cover letter creation

**5. Professional Resume Export**
- Generate ATS-optimized resumes in Markdown, PDF, and Word formats
- Clean, employer-friendly formatting optimized for applicant tracking systems
- Proper section ordering (Professional Summary → Experience → Education → Skills)
- Privacy-conscious address handling (excludes street address from exports)

**6. Chrome Extension Integration**
- Export all data in Chrome Extension compatible JSON format
- Include resume file references for automated uploads
- Profile-specific exports for targeted job applications
- Comprehensive data structure for maximum compatibility

### How It Helps Users

**Time Savings**: Eliminates repetitive data entry across multiple job applications and platforms.

**Consistency**: Ensures consistent presentation of qualifications across all applications.

**Organization**: Keeps all job search materials organized in one central location.

**Flexibility**: Adapts to different job types through profile-based customization.

**Compliance**: Handles complex government and contractor application requirements automatically.

**Professional Presentation**: Generates properly formatted, ATS-friendly resumes and cover letters.

**Privacy Protection**: Gives users control over what information to include in exports and applications.

## System Architecture

This is a client-server web application built with Chrome Extension integration focus:

**Frontend:**
- Pure HTML/CSS/JavaScript with Bootstrap 5 for responsive UI
- Single-page application with tab-based navigation
- Local storage for client-side data persistence
- Font Awesome icons for visual enhancement
- Chrome Extension data export functionality

**Backend:**
- Flask web server (Python 3.11)
- RESTful API endpoints for data management
- File-based storage system for user data
- Static file serving capabilities
- Resume processing and attachment support

**Chrome Extension Integration:**
- Comprehensive data export in Chrome Extension compatible JSON format
- Resume file attachment support with base64 encoding
- Profile-specific data organization for targeted job applications

**Deployment:**
- Configured for Replit hosting
- Nix package management for dependencies
- UV lock file for Python dependency resolution

## Key Components

### Frontend Components
1. **Job Profiles System** - Multiple resume configurations for different role types (no default profile - users create profiles as needed)
2. **Tabbed Interface** - Job Profiles, Personal Info, Experience, Education, Skills, Government Questions, Import Resume, and Export sections
3. **Dynamic Forms** - Add/remove experience and education entries
4. **Resume Import** - PDF and Word document parsing with automatic data extraction
5. **Government Compliance** - Pre-filled answers for common job application questions (work authorization, diversity, etc.)
6. **Data Export/Import** - JSON-based data portability with profile-specific exports and imports
7. **Auto-save** - Automatic local storage of form data with profile-aware persistence
8. **Responsive Design** - Bootstrap-based mobile-friendly layout

### Backend Components
1. **Flask Application Server** (`server.py`)
   - Main route handler for serving the application
   - Static file serving for CSS/JS assets
   - API endpoint for data persistence (`/api/save-data`)
   - File upload handling for data import

2. **Data Storage**
   - Local file system storage in `uploads/` directory
   - JSON format for structured data storage
   - Timestamp-based file naming for unique storage

## Data Flow

1. **User Input** → Form fields in the web interface
2. **Profile Management** → Experience and skills data stored per profile, personal/compliance data shared across profiles
3. **Local Storage** → Client-side persistence via localStorage API with profile-aware storage
4. **Export/Import** → JSON file download/upload functionality with profile-specific exports
5. **Server Storage** → Optional server-side data persistence via API

The application operates with a profile-centric architecture where:
- Personal information, education, and compliance data remain consistent across all profiles
- Experience and skills sections are customizable per profile for role-specific targeting
- Form input triggers auto-save to both localStorage and current profile storage
- Users can create, duplicate, delete, and export individual profiles
- Profile switching preserves data integrity by saving current profile before loading new one
- Import functionality can restore complete profile configurations

## External Dependencies

### Frontend Dependencies (CDN)
- **Bootstrap 5.3.0** - UI framework and responsive grid
- **Font Awesome 6.0.0** - Icon library for visual elements

### Backend Dependencies (Python)
- **Flask 3.1.1** - Web framework for server functionality
- **Werkzeug 3.1.3** - WSGI utility library (Flask dependency)

### Development Dependencies
- **Nix** - Package management for consistent environment
- **UV** - Python dependency resolution and lock file management

## Deployment Strategy

**Replit Configuration:**
- Python 3.11 runtime environment
- Automated dependency installation via pip
- Port 5000 for Flask development server
- Parallel workflow execution for streamlined development

**Production Considerations:**
- Static file serving through Flask (suitable for small-scale deployment)
- File-based storage (would benefit from database upgrade for production)
- No authentication system (currently open access)

**Scaling Path:**
- Database integration (PostgreSQL recommended)
- User authentication and authorization
- Cloud storage for file uploads
- API rate limiting and security hardening

## Changelog

```
Changelog:
- June 18, 2025: Initial setup with basic form functionality
- June 18, 2025: Added comprehensive resume parsing for PDF/Word documents
- June 18, 2025: Implemented government compliance questions section
- June 18, 2025: Added job profiles system for role-specific resume configurations
- June 18, 2025: Enhanced skills section with dynamic categories from resume parsing
- June 18, 2025: Added rich text formatting support with bullet points for skills and experience
- June 18, 2025: Implemented comprehensive preview system for extracted resume data
- June 18, 2025: Added profile-specific export functionality allowing export of individual profiles or all data
- June 18, 2025: Implemented custom fields section for user-defined information (e.g., LinkedIn summaries)
- June 18, 2025: Added selective export options allowing users to choose which data sections to include
- June 18, 2025: Added copy-to-clipboard functionality for all textarea fields across the application
- June 18, 2025: Enhanced location field to support modern work arrangements (Remote, Hybrid, Onsite) in addition to custom locations
- June 18, 2025: Fixed work experience extraction to capture all job entries and improved bullet point formatting
- June 18, 2025: Removed default profile requirement - users now start with clean slate and create profiles as needed
- June 18, 2025: Added profile import functionality to load previously exported profile JSON files
- June 18, 2025: Fixed Race Director job parsing with enhanced regex patterns for job titles with "&" and LLC companies
- June 18, 2025: Added work experience reordering functionality with up/down arrow buttons
- June 18, 2025: Fixed copy-to-clipboard functionality for experience and education textarea fields
- June 18, 2025: Implemented professional resume export in MD, PDF, and DOCX formats with ATS optimization
- June 18, 2025: Enhanced address privacy by excluding street address from resume exports (city, state, zip only)
- June 18, 2025: Fixed bullet point formatting - replaced large bullets (●) with smaller ones (•) for better readability
- June 18, 2025: Added professional summary extraction from resume imports with automatic population in custom fields
- June 18, 2025: Fixed export button loading states to properly reset after file downloads
- June 18, 2025: Added dedicated Professional Summary field in custom sections for better visibility and management
- June 18, 2025: Implemented skills reordering functionality with up/down arrow buttons similar to work experience
- June 18, 2025: Fixed work experience bullet points in all export formats (MD, PDF, DOCX) to use smaller bullets
- June 18, 2025: Confirmed ATS section order is correct: Professional Summary → Work Experience → Education → Skills
- June 18, 2025: Added comprehensive government job application questions covering eligibility, federal employment history, preferences, security clearance, education qualifications, and availability requirements
- June 18, 2025: Made professional summary profile-specific instead of shared across all profiles - each profile now has its own tailored summary
- June 18, 2025: Fixed professional summary sharing bug between profiles - now properly isolated per profile during switching and auto-save
- June 18, 2025: Moved professional summary from custom fields section to experience section for better profile-specific organization
- June 18, 2025: Fixed data preview and export functionality to properly display professional summary and comprehensive government questions
- June 18, 2025: Updated export resume functions to include professional summary in ATS-optimized exports (MD, PDF, DOCX)
- June 18, 2025: Enhanced government data collection to include all 25+ comprehensive government job application fields
- June 18, 2025: Removed Custom Fields section from export data preview per user request to simplify interface
- June 18, 2025: Added skill category reordering functionality - all skill categories (including dynamically created ones) now have up/down arrow buttons for custom ordering
- June 18, 2025: Implemented comprehensive bookmarklet system for auto-filling job applications with personal information, government compliance questions, and custom fields directly from browser bookmarks
- June 18, 2025: Fixed profile export functionality to include all necessary data: personal information, education, government questions, custom fields, and profile-specific experience/skills
- June 18, 2025: Fixed profile import functionality to properly populate personal information, education, government questions, and custom fields into form fields with enhanced UI refresh and legacy format support
- June 19, 2025: Enhanced government questions collection to capture ALL 25+ fields including citizenship, work authorization, federal employment history, education qualifications, location preferences, salary information, voluntary self-identification, veteran status, and disability status for complete export/import functionality
- June 19, 2025: Updated gender options to include "Decline To Self Identify" and simplified salary range question to match standard job application forms
- June 19, 2025: Fixed bookmarklet code generation with compressed JavaScript for reliable auto-fill functionality on external job sites
- June 19, 2025: Removed debug logging and optimized data collection performance for all government questions export/import
- June 19, 2025: Added comprehensive security clearance section with SECRET clearance support including clearance status, level (Confidential, Secret, Top Secret, Top Secret/SCI), investigation dates, and polygraph status for government and defense contractor positions
- June 19, 2025: Fixed missing government question fields in export functionality - added currentCompany, remoteWork fields and enhanced bookmarklet auto-fill support for these fields
- June 19, 2025: Added specialized Greenhouse bookmarklet with exact label text matching for maximum accuracy on Greenhouse job applications
- June 19, 2025: Enhanced Greenhouse bookmarklet dropdown handling with comprehensive event triggering including focus, change, blur, mouse events, and option selection to ensure proper form submission compatibility
- June 19, 2025: Added comprehensive cover letters management system with creation, duplication, editing, and PDF/Word export functionality integrated with profile system
- June 19, 2025: Implemented cover letter templates system allowing users to save frequently used formats as reusable templates with "Save as Template" functionality for existing cover letters
- June 19, 2025: Enhanced cover letter exports with automatic placeholder replacement for personal information (name, phone, email, date) ensuring professional formatting in PDF and Word documents
- June 19, 2025: Improved template selection system with "No Template (Blank)" option allowing users to create cover letters without any pre-filled content, plus enhanced template editing with inline textarea interface and save/cancel functionality
- June 19, 2025: Modified template system to preserve placeholder patterns ([Date], [Your Name], [your phone number], [your email]) in templates and only replace them when creating new cover letters from templates, ensuring templates remain reusable with dynamic placeholders
- June 19, 2025: Added default template functionality allowing templates to be marked as default with star button, auto-selecting default template when creating new cover letters
- June 19, 2025: Enhanced cover letter export font consistency using Times New Roman throughout PDF and Word documents for professional appearance
- June 19, 2025: Added template name editing functionality allowing users to rename cover letter templates after creation through inline editing interface
- June 19, 2025: Fixed template name saving issue and improved default template persistence with better visual feedback using blue button and yellow star for default templates
- June 19, 2025: Enhanced template management with immediate UI updates for name changes and proper star button state management across all templates
- June 19, 2025: Made cover letter names optional at creation - defaults to "Untitled Cover Letter" and can be edited by clicking the name
- June 19, 2025: Improved default template button visibility using warning colors (yellow/orange) for better visual distinction when templates are not selected as default
- June 19, 2025: Added inline cover letter name editing functionality allowing users to rename cover letters after creation by clicking the name
- June 19, 2025: Improved default template button clarity by adding text labels - buttons now show "Set Default" when not selected and "Default" when active, making their purpose immediately clear
- June 19, 2025: Updated cover letter export formatting to use Calibri font, 11pt size, and 1.15 line spacing for professional document appearance
- June 19, 2025: Removed bold formatting from header information in exported cover letters for cleaner presentation
- June 19, 2025: Created comprehensive custom bookmarklet configuration tool allowing users to build personalized auto-fill scripts for specific job application forms with field type support (text, dropdown, checkbox, radio, textarea, file), multiple selector types (ID, name, label text, placeholder, CSS), data source mapping from all user information categories, save/edit/duplicate/delete functionality, and drag-to-bookmark-bar capability for maximum flexibility
- June 19, 2025: Added configuration import functionality to auto-generate field mappings from JSON files, with intelligent data source inference based on field labels and automatic selector type detection for rapid bookmarklet creation
- June 19, 2025: Implemented form analyzer bookmarklet to extract metadata from job application pages, automatically identifying form fields, selectors, and labels to generate configuration files for custom bookmarklets
- June 19, 2025: Added paste functionality for configuration import, allowing users to directly paste JSON configurations instead of requiring file uploads for faster workflow
- June 19, 2025: Redesigned custom bookmarklet builder layout with expanded field mapping area, organized control sections, and improved visual hierarchy for better usability
- June 19, 2025: Fixed bookmarklet functionality by adding javascript: prefix, implementing proper label text matching without CSS :contains() pseudo-selector, and added helpful tooltips to all action buttons
- June 19, 2025: Enhanced data source options with dynamic field detection, including all government questions, work experience entries, skills categories, custom fields, and education records from user's actual data
- June 19, 2025: Fixed custom bookmarklet persistence by implementing automatic regeneration from localStorage on app restart, ensuring saved bookmarklets remain functional with current data
- June 19, 2025: Added comprehensive resume file attachment system allowing users to store PDF/Word documents with profiles for bookmarklet auto-fill, including download, re-import, and delete functionality with profile-specific resume management
- June 19, 2025: Enhanced bookmarklet system to support file upload fields with automatic resume attachment using base64 conversion and File API for seamless job application form completion
- June 19, 2025: Fixed bookmarklet querySelector errors and improved file upload handling with proper resume attachment functions including fillFileField and fillFileByLabel for reliable form automation
- June 19, 2025: Enhanced bookmarklet generation to only include resume files when file upload mappings exist, preventing unnecessary data in generated code
- June 19, 2025: Added real-time bookmarklet code regeneration with automatic event listeners on all field mapping inputs for immediate updates when configurations change
- June 19, 2025: Fixed "Unexpected end of input" JavaScript syntax errors in custom bookmarklets by implementing base64 encoding for data serialization and enhanced string escaping for all user values to prevent code injection and malformed JavaScript generation
- June 23, 2025: Replaced Auto-Fill Tools tab with Chrome Extension Integration tab for enhanced security and compatibility - now focuses on data export functionality for companion Chrome Extension
- June 25, 2025: Removed all bookmarklet references from codebase and updated documentation to focus purely on Chrome Extension integration for better security and user experience
- June 25, 2025: Fixed JavaScript errors preventing add buttons from working - restored full functionality for adding work experience, education entries, and skill categories
- June 25, 2025: Updated mobile navigation and back-to-top button functionality after code cleanup
- June 25, 2025: Fixed file upload handling for resume imports and ensured proper event handler binding for all interactive elements
- June 25, 2025: Added comprehensive user experience documentation describing app features and benefits from user perspective
- June 30, 2025: Fixed JavaScript errors and restored all functionality after Chrome Extension integration cleanup
- June 30, 2025: Added missing exportResume function with proper professional summary inclusion in ATS exports
- June 30, 2025: Enhanced profile import functionality with better error handling and support for multiple data formats
- June 30, 2025: Fixed copy-to-clipboard functionality and event handler binding issues
- June 23, 2025: Added comprehensive Chrome Extension export functionality that formats all user data (profiles, personal info, education, government questions, cover letters, templates) in Chrome Extension compatible JSON format for seamless import
- June 23, 2025: Updated government questions section with comprehensive 25+ field collection covering all federal employment requirements including eligibility, citizenship, work authorization, federal employment history, preferences, security clearance, education qualifications, location preferences, salary information, voluntary self-identification, veteran status, and disability status per user requirements
- June 23, 2025: Added dedicated Unemployment Benefits Questions section with comprehensive weekly/bi-weekly certification questions covering work search activities, availability, income reporting, status changes, job search activities, and additional certification requirements for unemployment benefit claims
- June 23, 2025: Enhanced data collection and Chrome Extension export to include unemployment benefits data with all certification questions and responses for seamless integration with unemployment claim systems
- June 23, 2025: Added unemployment benefits data to profile export functionality with dedicated checkbox option - users can now include/exclude unemployment data when exporting individual profiles or all profiles, ensuring unemployment certification responses are preserved in JSON exports
- June 23, 2025: Redesigned export page layout for better space utilization - removed unnecessary Quick Copy section and reorganized into streamlined 4/8 column layout with export options on left and live preview on right, improving user experience and reducing visual clutter
- June 23, 2025: Fixed export preview to display all selected sections including unemployment benefits - preview now shows corresponding section for every checked checkbox with proper data formatting and "No data available" messages for empty sections
- June 23, 2025: Fixed custom fields functionality with automatic save-on-input feature - custom field values now save automatically as users type, and custom fields section properly appears in export preview with checkbox control for inclusion/exclusion
- June 23, 2025: Fixed custom fields "Add Field" button with direct onclick handler and proper data structure initialization - users can now successfully create custom fields with name, description, and auto-saving values
- June 23, 2025: Fixed export preview functionality by adding unemployment benefits checkbox to event listeners and initializing export preview on page load - export preview now updates automatically when checkboxes change and displays all selected sections properly
- June 23, 2025: Fixed custom fields double-execution bug causing spurious "Please enter a field name" notifications - replaced onclick handler with proper event listener setup and execution flag to prevent duplicate function calls
- June 23, 2025: Improved copy button visibility by replacing fa-copy icons with fa-clipboard icons throughout the application for better user recognition and accessibility
- June 23, 2025: Fixed Chrome Extension tab icon by updating from bookmark icon to puzzle-piece icon and correcting tab label from "Auto-Fill Tools" to "Chrome Extension Integration" for better visual clarity
- June 24, 2025: Enhanced custom fields with comprehensive editing capabilities - users can now edit field names by clicking them, edit descriptions with dedicated button, and drag-and-drop to reorder fields with visual feedback and automatic saving
- June 24, 2025: Implemented comprehensive responsive web design with standard breakpoints for mobile (≤767px), tablet (768px-991px), and desktop (≥992px) including mobile-first navigation with collapsible sidebar, touch-friendly interface optimizations, responsive form layouts, and accessibility features for reduced motion and high contrast preferences
- June 24, 2025: Added floating "back to top" button with smooth scrolling functionality, responsive positioning for all device sizes, hover effects, and accessibility support for reduced motion preferences
- June 24, 2025: Fixed back to top button arrow centering with flexbox alignment and improved mobile header layout with better responsive button arrangement and profile selector positioning
- June 24, 2025: Enhanced profile management section with mobile-optimized UI including larger touch targets, better button spacing, clearer labels, and improved responsive layout with duplicate profile functionality
```

## User Preferences

```
Preferred communication style: Simple, everyday language.
```