# Job Application Auto-Filler

## Overview

The Job Application Auto-Filler is a web-based application designed to help users store and manage their job application data efficiently. It provides a clean, tabbed interface for entering personal information, work experience, education, and skills that can be easily exported and reused across multiple job applications.

## System Architecture

This is a simple client-server web application built with:

**Frontend:**
- Pure HTML/CSS/JavaScript with Bootstrap 5 for responsive UI
- Single-page application with tab-based navigation
- Local storage for client-side data persistence
- Font Awesome icons for visual enhancement

**Backend:**
- Flask web server (Python 3.11)
- RESTful API endpoints for data management
- File-based storage system for user data
- Static file serving capabilities

**Deployment:**
- Configured for Replit hosting
- Nix package management for dependencies
- UV lock file for Python dependency resolution

## Key Components

### Frontend Components
1. **Tabbed Interface** - Personal Info, Experience, Education, Skills, Government Questions, Import Resume, and Export sections
2. **Dynamic Forms** - Add/remove experience and education entries
3. **Resume Import** - PDF and Word document parsing with automatic data extraction
4. **Government Compliance** - Pre-filled answers for common job application questions (work authorization, diversity, etc.)
5. **Data Export/Import** - JSON-based data portability
6. **Auto-save** - Automatic local storage of form data
7. **Responsive Design** - Bootstrap-based mobile-friendly layout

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
2. **Local Storage** → Client-side persistence via localStorage API
3. **Export/Import** → JSON file download/upload functionality
4. **Server Storage** → Optional server-side data persistence via API

The application primarily operates client-side with optional server-side backup storage. Data flows through these stages:
- Form input triggers auto-save to localStorage
- Users can export data as JSON files for portability
- Server API allows for permanent storage backup
- Import functionality restores data from JSON files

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
- June 18, 2025. Initial setup
```

## User Preferences

```
Preferred communication style: Simple, everyday language.
```