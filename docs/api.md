# Backend API Documentation

This document provides comprehensive documentation for the Job Application Assistant backend API. The API is built with Flask and provides endpoints for resume processing, data export, and file management.

## 📋 Table of Contents

- [Base URL](#base-url)
- [Authentication](#authentication)
- [Error Handling](#error-handling)
- [API Endpoints](#api-endpoints)
- [Data Formats](#data-formats)
- [File Upload](#file-upload)
- [Export Formats](#export-formats)
- [Integration Examples](#integration-examples)

## 🌐 Base URL

```
Development: http://localhost:5000
Production: https://your-domain.com
```

## 🔐 Authentication

Currently, the API does not require authentication. All endpoints are publicly accessible.

**Note**: For production deployments, consider implementing authentication and rate limiting.

## ⚠️ Error Handling

### Standard Error Response Format

```json
{
  "error": "Error message description",
  "status": "error"
}
```

### HTTP Status Codes

- `200 OK` - Request successful
- `400 Bad Request` - Invalid request data or parameters
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

### Common Error Messages

- `"No file provided"` - Missing file in upload request
- `"Invalid file type"` - Unsupported file format
- `"No data provided"` - Missing JSON data in request body
- `"Invalid data structure"` - Malformed JSON data
- `"Failed to process file"` - File processing error

## 📡 API Endpoints

### Health Check

#### GET `/api/health`

Check if the API is running and healthy.

**Response:**

```json
{
  "status": "healthy",
  "message": "Job Auto-Filler API is running",
  "version": "1.0.0"
}
```

**Example:**

```bash
curl http://localhost:5000/api/health
```

### File Upload and Data Processing

#### POST `/api/upload-data`

Upload and process resume files (PDF, DOCX, DOC) or JSON data files.

**Request:**

- **Content-Type**: `multipart/form-data`
- **Body**: Form data with file field

**Supported File Types:**

- `application/pdf` - PDF resume files
- `application/vnd.openxmlformats-officedocument.wordprocessingml.document` - DOCX files
- `application/msword` - DOC files
- `application/json` - JSON data files

**Request Example:**

```bash
curl -X POST http://localhost:5000/api/upload-data \
  -F "file=@resume.pdf"
```

**Response for Resume Files:**

```json
{
  "success": true,
  "data": {
    "personal": {
      "firstName": "John",
      "lastName": "Doe",
      "email": "john.doe@email.com",
      "phone": "(555) 123-4567",
      "title": "Software Engineer",
      "city": "San Francisco",
      "state": "CA",
      "zipCode": "94102"
    },
    "experience": [
      {
        "jobTitle": "Senior Software Engineer",
        "company": "Tech Corp",
        "startDate": "2020-01",
        "endDate": "2023-12",
        "current": false,
        "description": "Developed web applications..."
      }
    ],
    "education": [
      {
        "degree": "Bachelor of Science",
        "school": "University of Technology",
        "graduationDate": "2019-05",
        "gpa": "3.8"
      }
    ],
    "skills": {
      "Programming Languages": "JavaScript, Python, Java",
      "Frameworks": "React, Node.js, Django"
    },
    "professionalSummary": "Experienced software engineer..."
  },
  "extracted_text": "John Doe\nSoftware Engineer\n(555) 123-4567...",
  "message": "Resume data extracted successfully from PDF file"
}
```

**Response for JSON Files:**

```json
{
  "success": true,
  "data": {
    "personal": {...},
    "experience": [...],
    "education": [...],
    "skills": {...}
  },
  "message": "JSON file uploaded and validated successfully"
}
```

**Error Response:**

```json
{
  "error": "Unsupported file type: txt. Supported types are: json, pdf, docx, doc"
}
```

### Resume Export

#### POST `/api/export/{format_type}`

Generate resumes in various formats from provided data.

**Supported Formats:**

- `md` - Markdown format
- `pdf` - PDF format
- `docx` - Microsoft Word format

**Request:**

- **Content-Type**: `application/json`
- **Body**: Resume data structure

**Request Example:**

```bash
curl -X POST http://localhost:5000/api/export/pdf \
  -H "Content-Type: application/json" \
  -d '{
    "personal": {
      "firstName": "John",
      "lastName": "Doe",
      "email": "john.doe@email.com",
      "phone": "(555) 123-4567",
      "title": "Software Engineer"
    },
    "experience": [...],
    "education": [...],
    "skills": {...}
  }'
```

**Response:**

- **Content-Type**: Varies by format
- **Content-Disposition**: `attachment; filename="john_doe_software_engineer_resume.{format}"`

**File Naming Convention:**

- Format: `{firstName}_{lastName}_{jobTitle}_resume.{format}`
- Special characters are removed and replaced with underscores
- Example: `john_doe_software_engineer_resume.pdf`

### Cover Letter Export

#### POST `/api/export-cover-letter/{format}`

Generate cover letters in PDF or DOCX format.

**Supported Formats:**

- `pdf` - PDF format
- `docx` - Microsoft Word format

**Request:**

- **Content-Type**: `application/json`
- **Body**: Cover letter data

**Request Example:**

```bash
curl -X POST http://localhost:5000/api/export-cover-letter/pdf \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Software Engineer Cover Letter",
    "content": "Dear Hiring Manager,\n\nI am writing to express...",
    "personal": {
      "firstName": "John",
      "lastName": "Doe",
      "email": "john.doe@email.com",
      "phone": "(555) 123-4567",
      "city": "San Francisco",
      "state": "CA",
      "zipCode": "94102"
    }
  }'
```

**Response:**

- **Content-Type**: `application/pdf` or `application/vnd.openxmlformats-officedocument.wordprocessingml.document`
- **Content-Disposition**: `attachment; filename="Software_Engineer_Cover_Letter.{format}"`

**Placeholder Support:**
The API automatically replaces placeholders in cover letter content:

- `[Date]` → Current date (e.g., "January 15, 2025")
- `[Your Name]` → Full name from personal data
- `[your phone number]` → Phone number from personal data
- `[your email]` → Email from personal data

## 📊 Data Formats

### Resume Data Structure

```json
{
  "personal": {
    "firstName": "string",
    "lastName": "string",
    "email": "string",
    "phone": "string",
    "title": "string",
    "city": "string",
    "state": "string",
    "zipCode": "string",
    "linkedin": "string (optional)",
    "portfolio": "string (optional)",
    "website": "string (optional)"
  },
  "experience": [
    {
      "jobTitle": "string",
      "company": "string",
      "startDate": "string (YYYY-MM format)",
      "endDate": "string (YYYY-MM format or 'Present')",
      "current": "boolean",
      "description": "string"
    }
  ],
  "education": [
    {
      "degree": "string",
      "school": "string",
      "graduationDate": "string (YYYY-MM format)",
      "gpa": "string (optional)"
    }
  ],
  "skills": {
    "category_name": "string or array of strings"
  },
  "professionalSummary": "string (optional)"
}
```

### Cover Letter Data Structure

```json
{
  "name": "string (cover letter name)",
  "content": "string (cover letter content with optional placeholders)",
  "personal": {
    "firstName": "string",
    "lastName": "string",
    "email": "string",
    "phone": "string",
    "city": "string (optional)",
    "state": "string (optional)",
    "zipCode": "string (optional)"
  }
}
```

## 📁 File Upload

### Supported File Types

| File Type     | Extension | MIME Type                                                                 | Description           |
| ------------- | --------- | ------------------------------------------------------------------------- | --------------------- |
| PDF           | `.pdf`    | `application/pdf`                                                         | Resume in PDF format  |
| Word Document | `.docx`   | `application/vnd.openxmlformats-officedocument.wordprocessingml.document` | Resume in DOCX format |
| Legacy Word   | `.doc`    | `application/msword`                                                      | Resume in DOC format  |
| JSON Data     | `.json`   | `application/json`                                                        | Structured data file  |

### File Size Limits

- **Maximum file size**: 16MB
- **Recommended size**: < 5MB for optimal processing

### Upload Process

1. **File Validation**: Check file type and size
2. **Text Extraction**: Extract text from PDF/DOCX files
3. **Data Parsing**: Parse extracted text into structured data
4. **Data Validation**: Validate required fields
5. **Response**: Return structured data or error

### Processing Features

#### PDF Processing

- Uses `pdfplumber` for primary text extraction
- Falls back to `PyPDF2` if primary method fails
- Cleans PDF artifacts and normalizes bullet points
- Handles multi-page documents

#### DOCX Processing

- Uses `python-docx` for text extraction
- Preserves paragraph structure
- Handles formatting and styling

#### Text Processing

- Removes PDF artifacts (`(cid:xxx)` patterns)
- Normalizes bullet points and special characters
- Extracts contact information using regex patterns
- Identifies section headings and content

## 📄 Export Formats

### Markdown Export

**Features:**

- Clean, readable format
- ATS-friendly structure
- Proper heading hierarchy
- Bullet point formatting

**Structure:**

```markdown
# John Doe

- john.doe@email.com
- (555) 123-4567
- San Francisco, CA 94102

## PROFESSIONAL SUMMARY

Experienced software engineer...

## WORK EXPERIENCE

**Senior Software Engineer, Tech Corp**

- Developed web applications...
- Led team of 5 developers...

## EDUCATION

- Bachelor of Science, University of Technology
- Dates: 2015-2019
- GPA: 3.8

## SKILLS

**Programming Languages:**

- JavaScript, Python, Java

**Frameworks:**

- React, Node.js, Django
```

### PDF Export

**Features:**

- Professional formatting
- ATS-optimized layout
- Consistent typography
- Proper spacing and margins

**Technical Details:**

- Uses `reportlab` library
- Letter size (8.5" x 11")
- 1-inch margins
- Helvetica font family
- 11pt base font size

### DOCX Export

**Features:**

- Editable Word document
- Professional formatting
- Compatible with Microsoft Word
- Preserves structure and formatting

**Technical Details:**

- Uses `python-docx` library
- Calibri font family
- 11pt font size
- 1.15 line spacing
- 1-inch margins

## 🔧 Integration Examples

### Frontend Integration

#### Upload Resume File

```javascript
async function uploadResume(file) {
  const formData = new FormData();
  formData.append('file', file);

  try {
    const response = await fetch('/api/upload-data', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Upload failed');
    }

    const data = await response.json();
    return data.data; // Extracted resume data
  } catch (error) {
    console.error('Upload error:', error);
    throw error;
  }
}
```

#### Export Resume as PDF

```javascript
async function exportResumeAsPDF(resumeData) {
  try {
    const response = await fetch('/api/export/pdf', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(resumeData),
    });

    if (!response.ok) {
      throw new Error('Export failed');
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);

    // Trigger download
    const a = document.createElement('a');
    a.href = url;
    a.download = response.headers.get('content-disposition').split('filename=')[1];
    a.click();

    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Export error:', error);
    throw error;
  }
}
```

#### Export Cover Letter

```javascript
async function exportCoverLetter(coverLetterData) {
  try {
    const response = await fetch('/api/export-cover-letter/pdf', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(coverLetterData),
    });

    if (!response.ok) {
      throw new Error('Export failed');
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);

    // Trigger download
    const a = document.createElement('a');
    a.href = url;
    a.download = response.headers.get('content-disposition').split('filename=')[1];
    a.click();

    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Export error:', error);
    throw error;
  }
}
```

### cURL Examples

#### Health Check

```bash
curl http://localhost:5000/api/health
```

#### Upload PDF Resume

```bash
curl -X POST http://localhost:5000/api/upload-data \
  -F "file=@resume.pdf"
```

#### Export Resume as PDF

```bash
curl -X POST http://localhost:5000/api/export/pdf \
  -H "Content-Type: application/json" \
  -d @resume-data.json \
  --output resume.pdf
```

#### Export Cover Letter

```bash
curl -X POST http://localhost:5000/api/export-cover-letter/pdf \
  -H "Content-Type: application/json" \
  -d @cover-letter-data.json \
  --output cover-letter.pdf
```

## 🚀 Performance Considerations

### File Processing

- **PDF files**: 1-3 seconds processing time
- **DOCX files**: 1-2 seconds processing time
- **Large files**: May take up to 10 seconds
- **Memory usage**: ~50MB per file processed

### Export Generation

- **Markdown**: < 1 second
- **PDF**: 2-5 seconds
- **DOCX**: 1-3 seconds

### Optimization Tips

- Compress PDF files before upload
- Use DOCX instead of DOC for better compatibility
- Keep file sizes under 5MB for optimal performance
- Implement client-side file validation

## 🔒 Security Considerations

### File Upload Security

- File type validation
- File size limits
- Temporary file cleanup
- No executable file execution

### Data Privacy

- No persistent storage of uploaded files
- Temporary files deleted after processing
- No logging of sensitive data
- Client-side data validation recommended

### Production Recommendations

- Implement rate limiting
- Add authentication/authorization
- Use HTTPS in production
- Implement request logging
- Add input sanitization

## 📝 Development Notes

### Environment Variables

```bash
FLASK_ENV=development
FLASK_DEBUG=True
UPLOAD_FOLDER=uploads
MAX_CONTENT_LENGTH=16777216
```

### Dependencies

- `Flask` - Web framework
- `pdfplumber` - PDF text extraction
- `PyPDF2` - PDF fallback processing
- `python-docx` - DOCX processing
- `reportlab` - PDF generation
- `markdown` - Markdown processing

### Testing

```bash
# Test health endpoint
curl http://localhost:5000/api/health

# Test file upload
curl -X POST http://localhost:5000/api/upload-data \
  -F "file=@test-resume.pdf"

# Test export
curl -X POST http://localhost:5000/api/export/pdf \
  -H "Content-Type: application/json" \
  -d @test-data.json
```

---

This API provides a robust foundation for resume processing and document generation, with comprehensive error handling and multiple export formats to support various use cases.
