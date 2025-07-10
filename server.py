#!/usr/bin/env python3
"""
Job Application Auto-Filler Web Application Server
A simple Flask server to serve the static files for the job auto-filler application.
"""

import os
import json
import re
from flask import Flask, render_template, send_from_directory, request, jsonify, redirect, url_for, make_response, send_file
from werkzeug.utils import secure_filename
import pdfplumber
import PyPDF2
from docx import Document
from docx.shared import Inches, Pt
from docx.enum.text import WD_PARAGRAPH_ALIGNMENT
import markdown
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter, A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Preformatted
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from io import BytesIO
import dateutil.parser
from resume_sections import (
    get_personal_section,
    get_summary_section,
    get_experience_section,
    get_education_section,
    get_skills_section
)

app = Flask(__name__, static_folder=None)
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'job-autofiller-secret-key-2024')

# Configuration
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'json', 'pdf', 'docx', 'doc'}

# Ensure upload directory exists
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

def allowed_file(filename):
    """Check if the uploaded file has an allowed extension."""
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def extract_text_from_pdf(file_path):
    """Extract text from PDF file using pdfplumber."""
    text = ""
    try:
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
    except Exception as e:
        # Fallback to PyPDF2 if pdfplumber fails
        try:
            with open(file_path, 'rb') as file:
                pdf_reader = PyPDF2.PdfReader(file)
                for page in pdf_reader.pages:
                    text += page.extract_text() + "\n"
        except Exception as e2:
            raise Exception(f"Failed to extract text from PDF: {str(e2)}")
    return text

def extract_text_from_docx(file_path):
    """Extract text from DOCX file."""
    try:
        doc = Document(file_path)
        text = ""
        for paragraph in doc.paragraphs:
            text += paragraph.text + "\n"
        return text
    except Exception as e:
        raise Exception(f"Failed to extract text from DOCX: {str(e)}")

def clean_pdf_artifacts(text):
    # Remove common PDF artifacts like (cid: 127), (cid:xxx), and non-printable chars
    text = re.sub(r'\(cid: ?\d+\)', '', text)
    text = re.sub(r'[\x00-\x1F\x7F-\x9F]', '', text)  # Remove non-printable ASCII
    text = text.replace('\u2022', '•').replace('\u25CF', '•')  # Normalize bullets
    text = text.replace('\uf0b7', '•')  # Another bullet variant
    return text.strip()

def normalize_date(date_str):
    """Convert various date formats to YYYY-MM. If only year, use YYYY-01."""
    if not date_str or not isinstance(date_str, str):
        return ''
    try:
        dt = dateutil.parser.parse(date_str, fuzzy=True, default=None)
        if dt:
            return dt.strftime('%Y-%m')
    except Exception:
        # Try to extract year manually
        year_match = re.search(r'(19|20)\d{2}', date_str)
        if year_match:
            return f"{year_match.group(0)}-01"
    return ''

def parse_resume_data(text):
    """Parse resume text and extract structured data (robust, flexible headings, preserves bullets, with debug prints, and UI-compatible skills/categories)."""
    lines = [line.strip() for line in text.split('\n') if line.strip()]
    data = {
        'personal': {},
        'experience': [],
        'education': [],
        'skills': {},
        'custom': {}
    }

    # DEBUG: Print all extracted lines with their line numbers
    print("\n--- EXTRACTED LINES ---")
    for idx, line in enumerate(lines):
        print(f"{idx}: '{line}'")
    print("--- END EXTRACTED LINES ---\n")

    # 1. Personal Info Extraction (first 6 lines, scan for URLs)
    url_lines = lines[:6]
    for line in url_lines:
        if 'linkedin.com' in line:
            match = re.search(r'(https?://[\w./-]*linkedin[\w./-]*)', line)
            if match:
                data['personal']['linkedin'] = match.group(1)
        if 'github.com' in line:
            match = re.search(r'(https?://[\w./-]*github[\w./-]*)', line)
            if match:
                data['personal']['portfolio'] = match.group(1)
        match = re.search(r'(https?://[\w./-]+)', line)
        if match and 'linkedin' not in match.group(1) and 'github' not in match.group(1):
            data['personal']['website'] = match.group(1)
    # Name and title
    if lines:
        data['personal']['firstName'] = lines[0].split()[0]
        data['personal']['lastName'] = ' '.join(lines[0].split()[1:]) if len(lines[0].split()) > 1 else ''
    if len(lines) > 1:
        data['personal']['title'] = lines[1]
    if len(lines) > 2:
        contact_line = lines[2]
        phone_match = re.search(r'(\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4})', contact_line)
        if phone_match:
            data['personal']['phone'] = phone_match.group(1)
        email_match = re.search(r'([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})', contact_line)
        if email_match:
            data['personal']['email'] = email_match.group(1)
        city_state_zip = re.findall(r'([A-Za-z ]+),\s*([A-Z]{2}),\s*(\d{5})', contact_line)
        if city_state_zip:
            data['personal']['city'] = city_state_zip[0][0].strip()
            data['personal']['state'] = city_state_zip[0][1].strip()
            data['personal']['zipCode'] = city_state_zip[0][2].strip()

    # 2. Robust Section Heading Detection
    heading_map = {
        'PROFESSIONAL SUMMARY': 'summary',
        'SUMMARY': 'summary',
        'PROFILE': 'summary',
        'OBJECTIVE': 'summary',
        'SKILLS': 'skills',
        'EXPERIENCE': 'experience',
        'WORK EXPERIENCE': 'experience',
        'PROFESSIONAL EXPERIENCE': 'experience',
        'EMPLOYMENT HISTORY': 'experience',
        'EDUCATION': 'education',
        'EDUCATIONAL BACKGROUND': 'education',
        'ACADEMIC HISTORY': 'education',
    }
    section_indices = []  # List of (section_type, line_index, heading_text)
    print("\n--- DETECTED HEADINGS ---")
    for i, line in enumerate(lines):
        norm = line.strip().replace(':', '').upper()
        if norm in heading_map:
            print(f"HEADING at {i}: '{line}' (normalized: '{norm}') -> {heading_map[norm]}")
            section_indices.append((heading_map[norm], i, norm))
        else:
            for key in heading_map:
                if norm.startswith(key):
                    print(f"HEADING at {i}: '{line}' (normalized: '{norm}') -> {heading_map[key]} (via startswith)")
                    section_indices.append((heading_map[key], i, key))
                    break
    print("--- END DETECTED HEADINGS ---\n")
    section_indices.append(('end', len(lines), 'END'))

    # 3. Extract section content
    section_content = {}
    for idx in range(len(section_indices)-1):
        section_type, start, _ = section_indices[idx]
        next_start = section_indices[idx+1][1]
        section_content[section_type] = lines[start+1:next_start]

    # 4. Parse each section
    # Professional Summary
    if 'summary' in section_content:
        summary_lines = section_content['summary']
        # If there are no empty lines, merge all lines into a single paragraph
        if '' not in summary_lines:
            summary_text = ' '.join(summary_lines).strip()
        else:
            # If there are empty lines, treat them as paragraph breaks
            paragraphs = []
            para = []
            for line in summary_lines:
                if line == '':
                    if para:
                        paragraphs.append(' '.join(para))
                        para = []
                else:
                    para.append(line)
            if para:
                paragraphs.append(' '.join(para))
            summary_text = '\n\n'.join(paragraphs).strip()
        data['professionalSummary'] = summary_text
    # Skills
    if 'skills' in section_content:
        skills_lines = section_content['skills']
        current_category = None
        category_content = []
        # Enhanced: recognize lines that look like category headings (e.g., 'Leadership & Strategy:', 'Technical Skills:', etc.)
        for idx, line in enumerate(skills_lines + ['']):
            # New category if line ends with 'Skills:' or matches 'X & Y:' or 'X:' (bolded headings)
            cat_match = re.match(r'(.+?)( Skills)?:$', line)
            if cat_match:
                # Save previous category
                if current_category and category_content:
                    content = '\n'.join(category_content)
                    data['skills'][current_category] = content
                # Use the full heading as the category name (strip colon)
                current_category = cat_match.group(1).strip()
                category_content = []
            elif current_category:
                if line in heading_map or re.match(r'.+ Skills:$', line) or re.match(r'.+:$', line):
                    continue
                elif line:
                    category_content.append(line)
            # End of section: save last category
            if idx == len(skills_lines):
                if current_category and category_content:
                    content = '\n'.join(category_content)
                    data['skills'][current_category] = content
    # Experience
    if 'experience' in section_content:
        job = {}
        job_desc = []
        for line in section_content['experience'] + ['']:
            header_match = re.match(r'^(.*?),(.*?),(.*?\d{4}.*)$', line)
            if header_match:
                if job:
                    job['description'] = '\n'.join(job_desc).strip()
                    # Normalize and map keys for frontend
                    data['experience'].append({
                        'jobTitle': job.get('title', ''),
                        'company': job.get('company', ''),
                        'startDate': normalize_date(job.get('startDate', '')),
                        'endDate': normalize_date(job.get('endDate', '')),
                        'current': job.get('endDate', '').lower() in ['present', 'current'],
                        'description': job.get('description', '')
                    })
                    job = {}
                    job_desc = []
                job['title'] = header_match.group(1).strip()
                job['company'] = header_match.group(2).strip()
                date_range = header_match.group(3).strip()
                date_match = re.match(r'(.+?)\s*[–-]\s*(.+)', date_range)
                if date_match:
                    job['startDate'] = date_match.group(1).strip()
                    job['endDate'] = date_match.group(2).strip()
                else:
                    job['startDate'] = date_range
                    job['endDate'] = ''
            elif line and (line.startswith(('●', '•', '-', '*')) or job_desc):
                if line.startswith(('●', '•', '-', '*')):
                    job_desc.append(line)
                else:
                    if job_desc:
                        job_desc[-1] += ' ' + line
                    else:
                        job_desc.append(line)
        if job:
            job['description'] = '\n'.join(job_desc).strip()
            data['experience'].append({
                'jobTitle': job.get('title', ''),
                'company': job.get('company', ''),
                'startDate': normalize_date(job.get('startDate', '')),
                'endDate': normalize_date(job.get('endDate', '')),
                'current': job.get('endDate', '').lower() in ['present', 'current'],
                'description': job.get('description', '')
            })
    # Education
    if 'education' in section_content:
        degree = ''
        institution = ''
        year = ''
        for line in section_content['education']:
            deg_match = re.search(r'(Bachelor|Master|PhD|Associate)[^,]*', line, re.IGNORECASE)
            if deg_match:
                degree = deg_match.group(0)
            # Improved: match full line if it contains a school keyword
            if re.search(r'(University|College|Institute|School)', line, re.IGNORECASE):
                institution = line.strip()
            year_match = re.search(r'(19|20)\d{2}', line)
            if year_match:
                year = year_match.group(0)
        if degree or institution or year:
            data['education'].append({
                'degree': degree,
                'school': institution,
                'graduationDate': normalize_date(year),
                'gpa': ''
            })

    return data

@app.route('/')
def index():
    """Serve the main application page."""
    return send_from_directory('.', 'index.html')

@app.route('/static/<path:filename>')
def static_files(filename):
    """Serve static files (CSS, JS, images)."""
    print(f"DEBUG: Requested file: {filename}")
    
    file_path = os.path.join('static', filename)
    print(f"DEBUG: Full file path: {file_path}")
    print(f"DEBUG: File exists: {os.path.exists(file_path)}")
    
    if not os.path.exists(file_path):
        return "File not found", 404
    
    # Explicitly set MIME type for JavaScript files
    if filename.endswith('.js'):
        print(f"DEBUG: Serving JS file with explicit MIME type")
        response = send_file(file_path, mimetype='application/javascript')
        response.headers['Content-Type'] = 'application/javascript; charset=utf-8'
        response.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
        response.headers['Pragma'] = 'no-cache'
        response.headers['Expires'] = '0'
        return response
    
    return send_file(file_path)

@app.route('/mystatic/<path:filename>')
def mystatic_files(filename):
    """Serve static files (CSS, JS, images) with correct MIME type for JS."""
    file_path = os.path.join('static', filename)
    print(f"Serving file: {file_path} (exists: {os.path.exists(file_path)})")  # Debug print
    if filename.endswith('.js'):
        return send_file(file_path, mimetype='application/javascript')
    return send_file(file_path)

@app.route('/api/upload-data', methods=['POST'])
def upload_data():
    """Handle file upload for importing data."""
    try:
        app.logger.info("Upload data endpoint called")
        
        if 'file' not in request.files:
            app.logger.error("No file in request.files")
            return jsonify({'error': 'No file provided'}), 400
        
        file = request.files['file']
        app.logger.info(f"File received: {file.filename}")
        
        if file.filename == '':
            app.logger.error("Empty filename")
            return jsonify({'error': 'No file selected'}), 400
        
        if not allowed_file(file.filename):
            app.logger.error(f"Invalid file type: {file.filename}")
            return jsonify({'error': 'Invalid file type. Only JSON, PDF, and DOCX files are allowed.'}), 400
        
        # Get file extension
        if not file.filename or '.' not in file.filename:
            app.logger.error(f"Invalid filename: {file.filename}")
            return jsonify({'error': 'Invalid filename'}), 400
            
        file_ext = file.filename.rsplit('.', 1)[1].lower()
        app.logger.info(f"Processing file with extension: {file_ext}")
        
        if file_ext == 'json':
            # Handle JSON file (existing functionality)
            content = file.read()
            try:
                data = json.loads(content.decode('utf-8'))
            except json.JSONDecodeError:
                return jsonify({'error': 'Invalid JSON format'}), 400
            
            # Validate data structure (basic validation)
            required_keys = ['personal', 'experience', 'education', 'skills']
            if not all(key in data for key in required_keys):
                return jsonify({'error': 'Invalid data structure'}), 400
            
            return jsonify({
                'success': True,
                'data': data,
                'message': 'JSON file uploaded and validated successfully'
            })
        
        elif file_ext in ['pdf', 'docx', 'doc']:
            # Handle resume files (PDF/DOCX)
            app.logger.info(f"Processing {file_ext.upper()} file")
            
            # Save file temporarily with a generic name first
            temp_path = os.path.join(app.config['UPLOAD_FOLDER'], 'temp_uploaded_file.' + file_ext)
            file.save(temp_path)
            
            text = ""
            try:
                # Extract text from file
                app.logger.info("Extracting text from file")
                if file_ext == 'pdf':
                    text = extract_text_from_pdf(temp_path)
                    app.logger.info(f"Extracted {len(text)} characters from PDF")
                elif file_ext in ['docx', 'doc']:
                    text = extract_text_from_docx(temp_path)
                    app.logger.info(f"Extracted {len(text)} characters from DOCX")
                
                # Parse resume data
                app.logger.info("Parsing resume data")
                try:
                    data = parse_resume_data(text)
                    app.logger.info("Resume data parsed successfully")
                    app.logger.info(f"Parsed data keys: {list(data.keys())}")
                    app.logger.info(f"Experience entries: {len(data.get('experience', []))}")
                    app.logger.info(f"Education entries: {len(data.get('education', []))}")
                    app.logger.info(f"Skills categories: {list(data.get('skills', {}).keys())}")
                except Exception as parse_error:
                    app.logger.error(f"Error parsing resume data: {str(parse_error)}")
                    import traceback
                    app.logger.error(f"Traceback: {traceback.format_exc()}")
                    raise parse_error

                # Create response
                response_data = {
                    'success': True,
                    'data': data,
                    'extracted_text': text[:500] + '...' if len(text) > 500 else text,
                    'message': f'Resume data extracted successfully from {file_ext.upper()} file'
                }
                app.logger.info("Creating JSON response")
                response = jsonify(response_data)
                app.logger.info("Response created successfully")
                
                # Clean up temporary file AFTER creating response
                try:
                    if os.path.exists(temp_path):
                        os.remove(temp_path)
                        app.logger.info("Temporary file cleaned up")
                except Exception as cleanup_error:
                    app.logger.warning(f"Failed to clean up temporary file: {str(cleanup_error)}")
                
                return response
            
            except Exception as e:
                app.logger.error(f"Error processing {file_ext.upper()} file: {str(e)}")
                import traceback
                app.logger.error(f"Traceback: {traceback.format_exc()}")
                # Clean up temp file if it exists
                try:
                    if os.path.exists(temp_path):
                        os.remove(temp_path)
                except Exception as cleanup_error:
                    app.logger.warning(f"Failed to clean up temporary file: {str(cleanup_error)}")
                return jsonify({'error': f'Error processing {file_ext.upper()} file: {str(e)}'}), 500
    
    except Exception as e:
        app.logger.error(f"Error uploading data: {str(e)}")
        return jsonify({'error': f'Failed to upload data: {str(e)}'}), 500

@app.route('/api/export-cover-letter/<format>', methods=['POST'])
def export_cover_letter(format):
    """Export cover letter in specified format (pdf, docx)."""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        cover_letter_name = data.get('name', 'Cover Letter')
        cover_letter_content = data.get('content', '')
        personal_data = data.get('personal', {})
        
        if format.lower() == 'pdf':
            return generate_cover_letter_pdf(cover_letter_name, cover_letter_content, personal_data)
        elif format.lower() == 'docx':
            return generate_cover_letter_docx(cover_letter_name, cover_letter_content, personal_data)
        else:
            return jsonify({'error': 'Unsupported format'}), 400
    
    except Exception as e:
        app.logger.error(f"Error exporting cover letter: {str(e)}")
        return jsonify({'error': 'Failed to export cover letter'}), 500

def replace_placeholders_in_content(content, personal_data):
    """Replace common placeholders in cover letter content with personal data."""
    import re
    from datetime import datetime
    
    if not content:
        return content
    
    # Get current date in a nice format
    current_date = datetime.now().strftime('%B %d, %Y')
    
    # Create replacement dictionary
    replacements = {
        '[Date]': current_date,
        '[your phone number]': personal_data.get('phone', '[your phone number]'),
        '[your email]': personal_data.get('email', '[your email]'),
        '[Your Name]': f"{personal_data.get('firstName', '')} {personal_data.get('lastName', '')}".strip() or '[Your Name]'
    }
    
    # Apply replacements
    processed_content = content
    for placeholder, replacement in replacements.items():
        processed_content = processed_content.replace(placeholder, replacement)
    
    return processed_content

def generate_cover_letter_pdf(name, content, personal_data):
    """Generate PDF format cover letter."""
    try:
        from reportlab.lib.pagesizes import letter
        from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
        from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
        from reportlab.lib.units import inch
        import io
        
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter, 
                              rightMargin=inch, leftMargin=inch,
                              topMargin=inch, bottomMargin=inch)
        
        styles = getSampleStyleSheet()
        
        # Custom styles with Calibri font family
        header_style = ParagraphStyle(
            'HeaderStyle',
            parent=styles['Normal'],
            fontSize=12,
            spaceAfter=20,
            alignment=0,
            fontName='Helvetica',  # Calibri not available in ReportLab, using closest alternative
            leading=14
        )
        
        content_style = ParagraphStyle(
            'ContentStyle',
            parent=styles['Normal'],
            fontSize=11,
            spaceAfter=12,
            alignment=0,
            fontName='Helvetica',  # Calibri not available in ReportLab, using closest alternative
            leading=12.65  # 11pt * 1.15 line spacing
        )
        
        story = []
        
        # Header with personal information
        if personal_data:
            header_text = f"""
            <b>{personal_data.get('firstName', '')} {personal_data.get('lastName', '')}</b><br/>
            {personal_data.get('email', '')}<br/>
            {personal_data.get('phone', '')}<br/>
            """
            if personal_data.get('city') or personal_data.get('state'):
                header_text += f"{personal_data.get('city', '')}, {personal_data.get('state', '')} {personal_data.get('zipCode', '')}<br/>"
            
            story.append(Paragraph(header_text, header_style))
            story.append(Spacer(1, 20))
        
        # Process content with automatic placeholder replacement
        processed_content = replace_placeholders_in_content(content, personal_data)
        
        # Cover letter content
        if processed_content:
            # Split content into paragraphs and preserve line breaks
            paragraphs = processed_content.split('\n\n')
            for para in paragraphs:
                if para.strip():
                    # Replace single line breaks with <br/> tags for proper formatting
                    formatted_para = para.replace('\n', '<br/>')
                    story.append(Paragraph(formatted_para, content_style))
                    story.append(Spacer(1, 12))
        
        doc.build(story)
        buffer.seek(0)
        
        response = make_response(buffer.getvalue())
        response.headers['Content-Type'] = 'application/pdf'
        response.headers['Content-Disposition'] = f'attachment; filename="{name.replace(" ", "_")}.pdf"'
        
        return response
    
    except Exception as e:
        app.logger.error(f"Error generating PDF cover letter: {str(e)}")
        return jsonify({'error': 'Failed to generate PDF'}), 500

def generate_cover_letter_docx(name, content, personal_data):
    """Generate DOCX format cover letter."""
    try:
        from docx import Document
        from docx.shared import Inches, Pt
        from docx.enum.text import WD_ALIGN_PARAGRAPH
        import io
        
        doc = Document()
        
        # Set document margins
        sections = doc.sections
        for section in sections:
            section.top_margin = Inches(1)
            section.bottom_margin = Inches(1)
            section.left_margin = Inches(1)
            section.right_margin = Inches(1)
        
        # Header with personal information
        if personal_data:
            header = doc.add_paragraph()
            header.alignment = WD_ALIGN_PARAGRAPH.LEFT
            
            run = header.add_run(f"{personal_data.get('firstName', '')} {personal_data.get('lastName', '')}")
            run.font.size = Pt(12)
            run.font.name = 'Calibri'
            
            email_run = header.add_run(f"\n{personal_data.get('email', '')}")
            email_run.font.name = 'Calibri'
            email_run.font.size = Pt(11)
            
            phone_run = header.add_run(f"\n{personal_data.get('phone', '')}")
            phone_run.font.name = 'Calibri'
            phone_run.font.size = Pt(11)
            
            if personal_data.get('city') or personal_data.get('state'):
                location_run = header.add_run(f"\n{personal_data.get('city', '')}, {personal_data.get('state', '')} {personal_data.get('zipCode', '')}")
                location_run.font.name = 'Calibri'
                location_run.font.size = Pt(11)
            
            doc.add_paragraph()  # Add space
        
        # Process content with automatic placeholder replacement
        processed_content = replace_placeholders_in_content(content, personal_data)
        
        # Cover letter content
        if processed_content:
            # Split content into paragraphs
            paragraphs = processed_content.split('\n\n')
            for para in paragraphs:
                if para.strip():
                    p = doc.add_paragraph()
                    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
                    p.paragraph_format.line_spacing = 1.15
                    run = p.add_run(para.strip())
                    run.font.name = 'Calibri'
                    run.font.size = Pt(11)
        
        # Save to buffer
        buffer = io.BytesIO()
        doc.save(buffer)
        buffer.seek(0)
        
        response = make_response(buffer.getvalue())
        response.headers['Content-Type'] = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        response.headers['Content-Disposition'] = f'attachment; filename="{name.replace(" ", "_")}.docx"'
        
        return response
    
    except Exception as e:
        app.logger.error(f"Error generating DOCX cover letter: {str(e)}")
        return jsonify({'error': 'Failed to generate DOCX'}), 500

def generate_markdown_resume(data):
    md_content = []
    # Personal Info
    personal_lines = get_personal_section(data)
    if personal_lines:
        md_content.append(f"# {personal_lines[0]}\n")
        for line in personal_lines[1:]:
            md_content.append(f"- {line}\n")
        md_content.append("\n")
    # Summary
    summary = get_summary_section(data)
    if summary:
        md_content.append("## PROFESSIONAL SUMMARY\n\n")
        md_content.append(f"{summary}\n\n")
    # Experience
    md_content.append("## WORK EXPERIENCE\n\n")
    experience_entries = get_experience_section(data)
    if experience_entries:
        for entry in experience_entries:
            if entry['header']:
                md_content.append(f"**{entry['header']}**\n")
            for bullet in entry['bullets']:
                bullet_line = bullet.lstrip('•●*-').strip()
                md_content.append(f"- {bullet_line}\n")
            md_content.append("\n")
    else:
        md_content.append("No experience listed.\n\n")
    # Education
    md_content.append("## EDUCATION\n\n")
    education_entries = get_education_section(data)
    if education_entries:
        for entry in education_entries:
            if entry['header']:
                md_content.append(f"- {entry['header']}\n")
            if entry['dates']:
                md_content.append(f"- Dates: {entry['dates']}\n")
            if entry['gpa']:
                md_content.append(f"- GPA: {entry['gpa']}\n")
            for bullet in entry['bullets']:
                bullet_line = bullet.lstrip('•●*-').strip()
                md_content.append(f"- {bullet_line}\n")
            md_content.append("\n")
    else:
        md_content.append("No education listed.\n\n")
    # Skills
    md_content.append("## SKILLS\n\n")
    skills_entries = get_skills_section(data)
    if skills_entries:
        for cat in skills_entries:
            md_content.append(f"**{cat['category']}:**\n")
            bullets = cat['bullets']
            if isinstance(bullets, str):
                lines = [line.strip() for line in bullets.split('\n') if line.strip()]
                for line in lines:
                    if line.startswith(('•', '●', '-', '*')):
                        md_content.append(f"- {line.lstrip('•●*-').strip()}\n")
                    else:
                        if md_content and md_content[-1].startswith('- '):
                            md_content[-1] = md_content[-1].rstrip('\n') + ' ' + line + '\n'
                        else:
                            md_content.append(f"{line}\n")
            else:
                for bullet in bullets:
                    md_content.append(f"- {bullet.lstrip('•●*-').strip()}\n")
            md_content.append("\n")
    else:
        md_content.append("No skills listed.\n\n")
    return ''.join(md_content)

from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Preformatted
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch

def generate_pdf_resume(data):
    """Generate ATS-optimized PDF format resume from user data."""
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, 
                          leftMargin=0.75*inch, rightMargin=0.75*inch,
                          topMargin=0.75*inch, bottomMargin=0.75*inch)
    styles = getSampleStyleSheet()
    story = []
    
    # ATS-optimized styles - simple and clean
    title_style = ParagraphStyle(
        'ATSTitle',
        parent=styles['Normal'],
        fontSize=16,
        spaceAfter=6,
        spaceBefore=0,
        alignment=0,  # Left alignment for ATS
        fontName='Helvetica-Bold'
    )
    
    heading_style = ParagraphStyle(
        'ATSHeading',
        parent=styles['Normal'],
        fontSize=12,
        spaceAfter=3,
        spaceBefore=9,
        alignment=0,
        fontName='Helvetica-Bold'
    )
    
    contact_style = ParagraphStyle(
        'ATSContact',
        parent=styles['Normal'],
        fontSize=10,
        spaceAfter=3,
        spaceBefore=0,
        alignment=0
    )
    
    job_title_style = ParagraphStyle(
        'ATSJobTitle',
        parent=styles['Normal'],
        fontSize=11,
        spaceAfter=2,
        spaceBefore=3,
        fontName='Helvetica-Bold'
    )
    
    normal_style = ParagraphStyle(
        'ATSNormal',
        parent=styles['Normal'],
        fontSize=10,
        spaceAfter=3,
        spaceBefore=0,
        leftIndent=0
    )
    
    skills_pre_style = ParagraphStyle(
        'SkillsPre',
        parent=styles['Normal'],
        fontName='Courier',
        fontSize=10,
        leading=12,
        spaceAfter=3,
        spaceBefore=0,
        leftIndent=0
    )
    
    # Personal Information - ATS readable format
    personal_lines = get_personal_section(data)
    if personal_lines:
        story.append(Paragraph(personal_lines[0], title_style))
        for line in personal_lines[1:]:
            story.append(Paragraph(line, contact_style))
        story.append(Spacer(1, 12))
    # Professional Summary (if available)
    summary = get_summary_section(data)
    if summary:
        story.append(Paragraph("PROFESSIONAL SUMMARY", heading_style))
        story.append(Paragraph(summary, normal_style))
        story.append(Spacer(1, 12))
    # Work Experience - using standard ATS heading
    experience_entries = get_experience_section(data)
    story.append(Paragraph("WORK EXPERIENCE", heading_style))
    if experience_entries:
        for entry in experience_entries:
            if entry['header']:
                story.append(Paragraph(entry['header'], job_title_style))
            for bullet in entry['bullets']:
                story.append(Paragraph(bullet, normal_style))
            story.append(Spacer(1, 8))
    else:
        story.append(Paragraph("No experience listed.", normal_style))
        story.append(Spacer(1, 8))
    # Education - ATS optimized
    education_entries = get_education_section(data)
    story.append(Paragraph("EDUCATION", heading_style))
    if education_entries:
        for entry in education_entries:
            if entry['header']:
                story.append(Paragraph(entry['header'], job_title_style))
            if entry['dates']:
                story.append(Paragraph(f"Dates: {entry['dates']}", normal_style))
            if entry['gpa']:
                story.append(Paragraph(f"GPA: {entry['gpa']}", normal_style))
            for bullet in entry['bullets']:
                story.append(Paragraph(bullet, normal_style))
            story.append(Spacer(1, 6))
    else:
        story.append(Paragraph("No education listed.", normal_style))
        story.append(Spacer(1, 6))
    # Skills - formatted by category for better readability
    skills_entries = get_skills_section(data)
    if skills_entries:
        story.append(Paragraph("SKILLS", heading_style))
        for cat in skills_entries:
            story.append(Paragraph(f"<b>{cat['category']}:</b>", normal_style))
            for bullet in cat['bullets']:
                story.append(Paragraph(bullet, normal_style))
            story.append(Spacer(1, 6))
    doc.build(story)
    buffer.seek(0)
    return buffer

def generate_docx_resume(data):
    """Generate ATS-optimized DOCX format resume from user data."""
    from docx import Document
    from docx.shared import Inches, Pt
    from docx.enum.text import WD_PARAGRAPH_ALIGNMENT
    doc = Document()
    # Set document margins for ATS optimization (0.75 inches)
    sections = doc.sections
    for section in sections:
        section.top_margin = Inches(0.75)
        section.bottom_margin = Inches(0.75)
        section.left_margin = Inches(0.75)
        section.right_margin = Inches(0.75)
    # Personal Info
    personal_lines = get_personal_section(data)
    if personal_lines:
        name_para = doc.add_paragraph()
        name_run = name_para.add_run(personal_lines[0])
        name_run.bold = True
        name_run.font.size = Pt(16)
        name_para.alignment = WD_PARAGRAPH_ALIGNMENT.LEFT
        for line in personal_lines[1:]:
            para = doc.add_paragraph(line)
            para.alignment = WD_PARAGRAPH_ALIGNMENT.LEFT
        doc.add_paragraph("")
    # Summary
    summary = get_summary_section(data)
    if summary:
        summary_heading = doc.add_heading('PROFESSIONAL SUMMARY', level=2)
        summary_heading.alignment = WD_PARAGRAPH_ALIGNMENT.LEFT
        para = doc.add_paragraph(summary)
        para.alignment = WD_PARAGRAPH_ALIGNMENT.LEFT
        doc.add_paragraph("")
    # Experience
    exp_heading = doc.add_heading('WORK EXPERIENCE', level=2)
    exp_heading.alignment = WD_PARAGRAPH_ALIGNMENT.LEFT
    experience_entries = get_experience_section(data)
    if experience_entries:
        for entry in experience_entries:
            if entry['header']:
                title_para = doc.add_paragraph()
                title_run = title_para.add_run(entry['header'])
                title_run.bold = True
                title_run.font.size = Pt(11)
                title_para.alignment = WD_PARAGRAPH_ALIGNMENT.LEFT
            for bullet in entry['bullets']:
                bullet_para = doc.add_paragraph()
                bullet_run = bullet_para.add_run(bullet)
                bullet_run.font.size = Pt(10)
                bullet_para.alignment = WD_PARAGRAPH_ALIGNMENT.LEFT
            doc.add_paragraph("")
    else:
        para = doc.add_paragraph("No experience listed.")
        para.alignment = WD_PARAGRAPH_ALIGNMENT.LEFT
        doc.add_paragraph("")
    # Education
    edu_heading = doc.add_heading('EDUCATION', level=2)
    edu_heading.alignment = WD_PARAGRAPH_ALIGNMENT.LEFT
    education_entries = get_education_section(data)
    if education_entries:
        for entry in education_entries:
            if entry['header']:
                inst_para = doc.add_paragraph()
                inst_run = inst_para.add_run(entry['header'])
                inst_run.bold = True
                inst_run.font.size = Pt(11)
                inst_para.alignment = WD_PARAGRAPH_ALIGNMENT.LEFT
            if entry['dates']:
                date_para = doc.add_paragraph()
                date_run = date_para.add_run(f"Dates: {entry['dates']}")
                date_run.font.size = Pt(10)
                date_para.alignment = WD_PARAGRAPH_ALIGNMENT.LEFT
            if entry['gpa']:
                para = doc.add_paragraph(f"GPA: {entry['gpa']}")
                para.alignment = WD_PARAGRAPH_ALIGNMENT.LEFT
            for bullet in entry['bullets']:
                detail_para = doc.add_paragraph()
                detail_run = detail_para.add_run(bullet)
                detail_run.font.size = Pt(10)
                detail_para.alignment = WD_PARAGRAPH_ALIGNMENT.LEFT
            doc.add_paragraph("")
    else:
        para = doc.add_paragraph("No education listed.")
        para.alignment = WD_PARAGRAPH_ALIGNMENT.LEFT
        doc.add_paragraph("")
    # Skills
    skills_heading = doc.add_heading('SKILLS', level=2)
    skills_heading.alignment = WD_PARAGRAPH_ALIGNMENT.LEFT
    skills_entries = get_skills_section(data)
    if skills_entries:
        for cat in skills_entries:
            cat_para = doc.add_paragraph()
            cat_run = cat_para.add_run(f"{cat['category']}:")
            cat_run.bold = True
            cat_run.font.size = Pt(11)
            cat_para.alignment = WD_PARAGRAPH_ALIGNMENT.LEFT
            for bullet in cat['bullets']:
                bullet_para = doc.add_paragraph()
                bullet_run = bullet_para.add_run(bullet)
                bullet_run.font.size = Pt(10)
                bullet_para.alignment = WD_PARAGRAPH_ALIGNMENT.LEFT
            doc.add_paragraph("")
    else:
        para = doc.add_paragraph("No skills listed.")
        para.alignment = WD_PARAGRAPH_ALIGNMENT.LEFT
        doc.add_paragraph("")
    buffer = BytesIO()
    doc.save(buffer)
    buffer.seek(0)
    return buffer

@app.route('/api/export/<format_type>', methods=['POST'])
def export_resume(format_type):
    """Export resume in specified format (md, pdf, docx)."""
    try:
        data = request.get_json()
        print('EXPORT DATA:', data)  # Debug: log incoming data
        # Log section structures
        print('PERSONAL SECTION:', get_personal_section(data))
        print('SUMMARY SECTION:', get_summary_section(data))
        print('EXPERIENCE SECTION:', get_experience_section(data))
        print('EDUCATION SECTION:', get_education_section(data))
        print('SKILLS SECTION:', get_skills_section(data))
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        # Get personal info for filename
        personal = data.get('personal', {})
        
        # Generate filename using the same logic as import
        first = personal.get('firstName', '').lower().replace(' ', '_')
        last = personal.get('lastName', '').lower().replace(' ', '_')
        # Use profileTitle if present and non-empty, otherwise fall back to title
        job_title = personal.get('profileTitle', '').strip() or personal.get('title', '').strip()
        job_title = job_title.lower().replace(' ', '_')
        
        # Remove special characters except underscores, and clean up multiple underscores
        import re
        first = re.sub(r'[^a-z0-9_]', '', first)
        last = re.sub(r'[^a-z0-9_]', '', last)
        job_title = re.sub(r'[^a-z0-9_]', '', job_title)
        
        # Replace multiple underscores with single underscore
        first = re.sub(r'_+', '_', first)
        last = re.sub(r'_+', '_', last)
        job_title = re.sub(r'_+', '_', job_title)
        
        # Build filename parts
        filename_parts = [part for part in [first, last, job_title] if part]
        if filename_parts:
            base = '_'.join(filename_parts) + '_resume'
        else:
            base = 'resume'
        filename = f"{base}.{format_type}"
        
        if format_type == 'md':
            content = generate_markdown_resume(data)
            response = make_response(content)
            response.headers['Content-Type'] = 'text/markdown'
            response.headers['Content-Disposition'] = f'attachment; filename="{filename}"'
            return response
            
        elif format_type == 'pdf':
            buffer = generate_pdf_resume(data)
            response = make_response(buffer.getvalue())
            response.headers['Content-Type'] = 'application/pdf'
            response.headers['Content-Disposition'] = f'attachment; filename="{filename}"'
            return response
            
        elif format_type == 'docx':
            buffer = generate_docx_resume(data)
            response = make_response(buffer.getvalue())
            response.headers['Content-Type'] = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
            response.headers['Content-Disposition'] = f'attachment; filename="{filename}"'
            return response
            
        else:
            return jsonify({'error': 'Invalid format. Supported formats: md, pdf, docx'}), 400
    
    except Exception as e:
        app.logger.error(f"Error exporting resume: {str(e)}")
        return jsonify({'error': 'Failed to export resume'}), 500

@app.route('/reimport-resume-file/<filename>', methods=['POST'])
def reimport_resume_file(filename):
    """Re-import a resume file by filename, extract and parse its data, and return as JSON."""
    try:
        # Secure the filename to prevent directory traversal
        safe_filename = secure_filename(filename)
        file_path = os.path.join(app.config['UPLOAD_FOLDER'], safe_filename)
        if not os.path.exists(file_path):
            return jsonify({'error': 'File not found'}), 404

        # Determine file extension
        file_ext = safe_filename.rsplit('.', 1)[-1].lower()
        if file_ext not in ['pdf', 'docx', 'doc']:
            return jsonify({'error': 'Invalid file type. Only PDF and DOCX files are supported.'}), 400

        # Extract text from file
        if file_ext == 'pdf':
            text = extract_text_from_pdf(file_path)
        elif file_ext in ['docx', 'doc']:
            text = extract_text_from_docx(file_path)
        else:
            return jsonify({'error': 'Unsupported file type'}), 400

        # Parse resume data
        data = parse_resume_data(text)

        return jsonify({
            'success': True,
            'data': data,
            'extracted_text': text[:500] + '...' if len(text) > 500 else text,
            'message': f'Resume data re-imported successfully from {file_ext.upper()} file'
        })
    except Exception as e:
        app.logger.error(f"Error re-importing resume file: {str(e)}")
        return jsonify({'error': f'Failed to re-import resume file: {str(e)}'}), 500

@app.route('/api/health')
def health_check():
    """Health check endpoint."""
    return jsonify({
        'status': 'healthy',
        'message': 'Job Auto-Filler API is running',
        'version': '1.0.0'
    })

@app.errorhandler(404)
def not_found_error(error):
    """Handle 404 errors."""
    return jsonify({'error': 'Resource not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors."""
    app.logger.error(f"Internal server error: {str(error)}")
    return jsonify({'error': 'Internal server error'}), 500

@app.errorhandler(400)
def bad_request_error(error):
    """Handle 400 errors."""
    return jsonify({'error': 'Bad request'}), 400

if __name__ == '__main__':
    # Create necessary directories
    os.makedirs('static/css', exist_ok=True)
    os.makedirs('static/js', exist_ok=True)
    os.makedirs(UPLOAD_FOLDER, exist_ok=True)
    
    # Set debug mode based on environment
    debug_mode = os.getenv('FLASK_DEBUG', 'False').lower() == 'true'
    
    # Run the application
    app.run(
        host='0.0.0.0',
        port=5000,
        debug=debug_mode,
        threaded=True
    )
