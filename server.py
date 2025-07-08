#!/usr/bin/env python3
"""
Job Application Auto-Filler Web Application Server
A simple Flask server to serve the static files for the job auto-filler application.
"""

import os
import json
import re
from flask import Flask, render_template, send_from_directory, request, jsonify, redirect, url_for, make_response
from werkzeug.utils import secure_filename
import pdfplumber
import PyPDF2
from docx import Document
from docx.shared import Inches
from docx.enum.text import WD_PARAGRAPH_ALIGNMENT
import markdown
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter, A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Preformatted
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from io import BytesIO
import dateutil.parser

app = Flask(__name__)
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
                    data['skills'][current_category] = '\n'.join(category_content)
                # Use the full heading as the category name (strip colon)
                current_category = cat_match.group(1).strip()
                category_content = []
            elif current_category:
                # Stop at next section heading (shouldn't happen in skills block, but just in case)
                if line in heading_map or re.match(r'.+ Skills:$', line) or re.match(r'.+:$', line):
                    continue
                elif line:
                    category_content.append(line)
            # End of section: save last category
            if idx == len(skills_lines):
                if current_category and category_content:
                    data['skills'][current_category] = '\n'.join(category_content)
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
    return send_from_directory('static', filename)

@app.route('/api/save-data', methods=['POST'])
def save_data():
    """Save user data to a file on the server."""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        # Generate a unique filename based on timestamp
        import time
        filename = f"autofiller_data_{int(time.time())}.json"
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        
        # Save data to file
        with open(filepath, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        
        return jsonify({
            'success': True,
            'message': 'Data saved successfully',
            'filename': filename
        })
    
    except Exception as e:
        app.logger.error(f"Error saving data: {str(e)}")
        return jsonify({'error': 'Failed to save data'}), 500

@app.route('/api/load-data/<filename>')
def load_data(filename):
    """Load user data from a file on the server."""
    try:
        # Secure the filename to prevent directory traversal
        secure_name = secure_filename(filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], secure_name)
        
        if not os.path.exists(filepath):
            return jsonify({'error': 'File not found'}), 404
        
        # Load data from file
        with open(filepath, 'r', encoding='utf-8') as f:
            data = json.load(f)
        
        return jsonify({
            'success': True,
            'data': data
        })
    
    except Exception as e:
        app.logger.error(f"Error loading data: {str(e)}")
        return jsonify({'error': 'Failed to load data'}), 500

@app.route('/api/upload-data', methods=['POST'])
def upload_data():
    """Handle file upload for importing data."""
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        
        file = request.files['file']
        
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        if not allowed_file(file.filename):
            return jsonify({'error': 'Invalid file type. Only JSON, PDF, and DOCX files are allowed.'}), 400
        
        # Get file extension
        if not file.filename or '.' not in file.filename:
            return jsonify({'error': 'Invalid filename'}), 400
            
        file_ext = file.filename.rsplit('.', 1)[1].lower()
        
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
            # Save file temporarily
            filename = secure_filename(file.filename or 'uploaded_file')
            temp_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            file.save(temp_path)
            
            text = ""
            try:
                # Extract text from file
                if file_ext == 'pdf':
                    text = extract_text_from_pdf(temp_path)
                elif file_ext in ['docx', 'doc']:
                    text = extract_text_from_docx(temp_path)
                
                # Parse resume data
                data = parse_resume_data(text)
                
                # Clean up temporary file
                os.remove(temp_path)
                
                return jsonify({
                    'success': True,
                    'data': data,
                    'extracted_text': text[:500] + '...' if len(text) > 500 else text,
                    'message': f'Resume data extracted successfully from {file_ext.upper()} file'
                })
            
            except Exception as e:
                # Clean up temporary file if it exists
                if os.path.exists(temp_path):
                    os.remove(temp_path)
                return jsonify({'error': f'Failed to process {file_ext.upper()} file: {str(e)}'}), 500
    
    except Exception as e:
        app.logger.error(f"Error uploading data: {str(e)}")
        return jsonify({'error': f'Failed to upload data: {str(e)}'}), 500

@app.route('/api/list-files')
def list_files():
    """List all saved data files."""
    try:
        files = []
        upload_dir = app.config['UPLOAD_FOLDER']
        
        if os.path.exists(upload_dir):
            for filename in os.listdir(upload_dir):
                if filename.endswith('.json'):
                    filepath = os.path.join(upload_dir, filename)
                    stat = os.stat(filepath)
                    files.append({
                        'filename': filename,
                        'size': stat.st_size,
                        'modified': stat.st_mtime,
                        'created': stat.st_ctime
                    })
        
        # Sort by modification time (newest first)
        files.sort(key=lambda x: x['modified'], reverse=True)
        
        return jsonify({
            'success': True,
            'files': files
        })
    
    except Exception as e:
        app.logger.error(f"Error listing files: {str(e)}")
        return jsonify({'error': 'Failed to list files'}), 500

@app.route('/api/delete-file/<filename>', methods=['DELETE'])
def delete_file(filename):
    """Delete a saved data file."""
    try:
        # Secure the filename to prevent directory traversal
        secure_name = secure_filename(filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], secure_name)
        
        if not os.path.exists(filepath):
            return jsonify({'error': 'File not found'}), 404
        
        os.remove(filepath)
        
        return jsonify({
            'success': True,
            'message': 'File deleted successfully'
        })
    
    except Exception as e:
        app.logger.error(f"Error deleting file: {str(e)}")
        return jsonify({'error': 'Failed to delete file'}), 500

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
    """Generate ATS-optimized markdown format resume from user data."""
    md_content = []
    
    # Personal Information - Simple header
    personal = data.get('personal', {})
    if personal.get('firstName') or personal.get('lastName'):
        name = f"{personal.get('firstName', '')} {personal.get('lastName', '')}".strip()
        md_content.append(f"# {name}\n")
    
    # Contact information - each on separate line for better ATS parsing
    if personal.get('email'):
        md_content.append(f"Email: {personal['email']}\n")
    if personal.get('phone'):
        md_content.append(f"Phone: {personal['phone']}\n")
    if personal.get('linkedin'):
        md_content.append(f"LinkedIn: {personal['linkedin']}\n")
    
    # Location (city, state, zip only - exclude street address for privacy)
    location_parts = []
    if personal.get('city'):
        location_parts.append(personal['city'])
    if personal.get('state'):
        location_parts.append(personal['state'])
    if personal.get('zipCode'):
        location_parts.append(personal['zipCode'])
    
    if location_parts:
        md_content.append(f"Location: {', '.join(location_parts)}\n")
    
    md_content.append("\n")
    
    # Professional Summary (if available)
    professional_summary = data.get('professionalSummary', '')
    if professional_summary:
        md_content.append("## Professional Summary\n\n")
        md_content.append(f"{professional_summary}\n\n")
    
    # Work Experience - using standard ATS heading
    experience = data.get('experience', [])
    md_content.append("## Work Experience\n\n")
    if experience:
        for exp in experience:
            if exp.get('title') and exp.get('company'):
                # Format: Job Title | Company | Location | Dates (ATS-friendly)
                title_parts = [exp['title']]
                if exp.get('company'):
                    title_parts.append(exp['company'])
                if exp.get('location'):
                    title_parts.append(exp['location'])
                # Add dates
                if exp.get('startDate') or exp.get('endDate'):
                    start = exp.get('startDate', '')
                    end = exp.get('endDate', 'Present')
                    title_parts.append(f"{start} – {end}")
                md_content.append(f"{' | '.join(title_parts)}\n\n")
                # Description with proper bullet point formatting and smaller bullets
                if exp.get('description'):
                    lines = exp['description'].strip().split('\n')
                    for line in lines:
                        line = line.strip()
                        if line:
                            # Replace large bullets with smaller ones
                            line = line.replace('●', '•').replace('*', '•')
                            if not line.startswith('•') and not line.startswith('-'):
                                line = f"• {line}"
                            md_content.append(f"{line}\n")
                    md_content.append("\n")
    else:
        md_content.append("No experience listed.\n\n")
    # Education - standard ATS heading
    education = data.get('education', [])
    md_content.append("## Education\n\n")
    if education:
        for edu in education:
            if edu.get('degree') and edu.get('institution'):
                # Format: Degree | School | Date
                edu_parts = [edu['degree'], edu['institution']]
                if edu.get('endYear'):
                    edu_parts.append(edu['endYear'])
                md_content.append(f"{' | '.join(edu_parts)}\n")
                if edu.get('details'):
                    md_content.append("\n")
                    lines = edu['details'].strip().split('\n')
                    for line in lines:
                        line = line.strip()
                        if line:
                            md_content.append(f"{line}\n")
                md_content.append("\n")
    else:
        md_content.append("No education listed.\n\n")
    # Skills - formatted by category for better readability
    skills = data.get('skills', {})
    non_empty_skills = [(cat, val) for cat, val in skills.items() if str(val).strip()]
    if non_empty_skills:
        md_content.append("## SKILLS\n\n")
        for category, content in non_empty_skills:
            category_name = category.replace('_', ' ').title()
            md_content.append(f"**{category_name}:**\n")
            for line in content.strip().split('\n'):
                md_content.append(f"{line}\n")
            md_content.append("\n")
    
    return ''.join(md_content)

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
    personal = data.get('personal', {})
    if personal.get('firstName') or personal.get('lastName'):
        name = f"{personal.get('firstName', '')} {personal.get('lastName', '')}".strip()
        story.append(Paragraph(name, title_style))
    if personal.get('email'):
        story.append(Paragraph(f"Email: {personal['email']}", contact_style))
    if personal.get('phone'):
        story.append(Paragraph(f"Phone: {personal['phone']}", contact_style))
    if personal.get('linkedin'):
        story.append(Paragraph(f"LinkedIn: {personal['linkedin']}", contact_style))
    if personal.get('portfolio'):
        story.append(Paragraph(f"Portfolio: {personal['portfolio']}", contact_style))
    location_parts = []
    if personal.get('city'):
        location_parts.append(personal['city'])
    if personal.get('state'):
        location_parts.append(personal['state'])
    if personal.get('zipCode'):
        location_parts.append(personal['zipCode'])
    if location_parts:
        story.append(Paragraph(f"Location: {', '.join(location_parts)}", contact_style))
    story.append(Spacer(1, 12))
    # Professional Summary (if available)
    professional_summary = data.get('professionalSummary', '')
    if professional_summary:
        story.append(Paragraph("PROFESSIONAL SUMMARY", heading_style))
        story.append(Paragraph(professional_summary, normal_style))
        story.append(Spacer(1, 12))
    # Work Experience - using standard ATS heading
    experience = data.get('experience', [])
    story.append(Paragraph("WORK EXPERIENCE", heading_style))
    if experience:
        for exp in experience:
            # Accept both 'title' and 'jobTitle' for job title
            job_title = exp.get('title') or exp.get('jobTitle')
            company = exp.get('company')
            if job_title and company:
                title_parts = [job_title]
                if company:
                    title_parts.append(company)
                if exp.get('location'):
                    title_parts.append(exp.get('location'))
                if exp.get('startDate') or exp.get('endDate'):
                    start = exp.get('startDate', '')
                    end = exp.get('endDate', 'Present')
                    title_parts.append(f"{start} – {end}")
                story.append(Paragraph(' | '.join(title_parts), job_title_style))
                if exp.get('description'):
                    lines = exp['description'].strip().split('\n')
                    for line in lines:
                        line = line.strip()
                        if line:
                            # Always use small bullet (•)
                            line = line.replace('●', '•').replace('*', '•')
                            if not line.startswith('•') and not line.startswith('-'):
                                line = f"• {line}"
                            story.append(Paragraph(line, normal_style))
                story.append(Spacer(1, 8))
    else:
        story.append(Paragraph("No experience listed.", normal_style))
        story.append(Spacer(1, 8))
    # Education - ATS optimized
    education = data.get('education', [])
    story.append(Paragraph("EDUCATION", heading_style))
    if education:
        for edu in education:
            # Accept both 'institution' and 'school' for institution name
            institution = edu.get('institution') or edu.get('school')
            if institution:
                story.append(Paragraph(institution, job_title_style))
                degree_line = ""
                if edu.get('degree'):
                    degree_line = edu['degree']
                    if edu.get('field'):
                        degree_line += f" in {edu['field']}"
                elif edu.get('field'):
                    degree_line = edu['field']
                dates = []
                if edu.get('startYear'):
                    dates.append(str(edu['startYear']))
                if edu.get('endYear'):
                    dates.append(str(edu['endYear']))
                if edu.get('graduationDate'):
                    dates.append(str(edu['graduationDate']))
                if dates:
                    degree_line += f" | {' - '.join(dates)}"
                if degree_line:
                    story.append(Paragraph(degree_line, normal_style))
                if edu.get('gpa'):
                    story.append(Paragraph(f"GPA: {edu['gpa']}", normal_style))
                if edu.get('details'):
                    # Always use small bullet (•) in details
                    details_lines = edu['details'].strip().split('\n')
                    for line in details_lines:
                        line = line.strip()
                        if line:
                            line = line.replace('●', '•').replace('*', '•')
                            if not line.startswith('•') and not line.startswith('-'):
                                line = f"• {line}"
                            story.append(Paragraph(line, normal_style))
                story.append(Spacer(1, 6))
    else:
        story.append(Paragraph("No education listed.", normal_style))
        story.append(Spacer(1, 6))
    # Skills - formatted by category for better readability
    skills = data.get('skills', {})
    non_empty_skills = [(cat, val) for cat, val in skills.items() if str(val).strip()]
    if non_empty_skills:
        story.append(Paragraph("SKILLS", heading_style))
        for category, content in non_empty_skills:
            category_name = category.replace('_', ' ').title()
            story.append(Paragraph(f"<b>{category_name}:</b>", normal_style))
            # Smart bullet parsing: new line for each bullet, append continuations
            lines = content.strip().split('\n')
            bullets = []
            for line in lines:
                line = line.strip()
                if not line:
                    continue
                if line.startswith(('●', '•', '*', '-')):
                    # Start a new bullet, always use small bullet
                    bullets.append(f"• {line.lstrip('●•*-').strip()}")
                else:
                    # Continuation of previous bullet
                    if bullets:
                        bullets[-1] += f" {line}"
                    else:
                        bullets.append(line)
            for bullet in bullets:
                story.append(Paragraph(bullet, normal_style))
            story.append(Spacer(1, 6))
    
    doc.build(story)
    buffer.seek(0)
    return buffer

def generate_docx_resume(data):
    """Generate ATS-optimized DOCX format resume from user data."""
    doc = Document()
    
    # Set document margins for ATS optimization (0.75 inches)
    sections = doc.sections
    for section in sections:
        section.top_margin = Inches(0.75)
        section.bottom_margin = Inches(0.75)
        section.left_margin = Inches(0.75)
        section.right_margin = Inches(0.75)
    
    # Personal Information - ATS readable format (left-aligned)
    personal = data.get('personal', {})
    if personal.get('firstName') or personal.get('lastName'):
        name = f"{personal.get('firstName', '')} {personal.get('lastName', '')}".strip()
        name_para = doc.add_paragraph()
        name_run = name_para.add_run(name)
        name_run.bold = True
        name_run.font.size = Inches(0.16)  # 16pt font
        name_para.alignment = WD_PARAGRAPH_ALIGNMENT.LEFT
    
    # Contact information on separate lines for better ATS parsing
    if personal.get('email'):
        doc.add_paragraph(f"Email: {personal['email']}")
    if personal.get('phone'):
        doc.add_paragraph(f"Phone: {personal['phone']}")
    if personal.get('linkedin'):
        doc.add_paragraph(f"LinkedIn: {personal['linkedin']}")
    if personal.get('portfolio'):
        doc.add_paragraph(f"Portfolio: {personal['portfolio']}")
    
    # Location (city, state, zip only - exclude street address for privacy)
    location_parts = []
    if personal.get('city'):
        location_parts.append(personal['city'])
    if personal.get('state'):
        location_parts.append(personal['state'])
    if personal.get('zipCode'):
        location_parts.append(personal['zipCode'])
    
    if location_parts:
        doc.add_paragraph(f"Location: {', '.join(location_parts)}")
    
    # Add spacing
    doc.add_paragraph("")
    
    # Professional Summary (if available)
    professional_summary = data.get('professionalSummary', '')
    if professional_summary:
        summary_heading = doc.add_heading('PROFESSIONAL SUMMARY', level=2)
        summary_heading.alignment = WD_PARAGRAPH_ALIGNMENT.LEFT
        doc.add_paragraph(professional_summary)
        doc.add_paragraph("")
    
    # Work Experience - using standard ATS heading
    experience = data.get('experience', [])
    exp_heading = doc.add_heading('WORK EXPERIENCE', level=2)
    exp_heading.alignment = WD_PARAGRAPH_ALIGNMENT.LEFT
    
    if experience:
        for exp in experience:
            if exp.get('title') and exp.get('company'):
                # Format: Job Title | Company | Location | Dates (ATS-friendly)
                title_parts = [exp['title']]
                if exp.get('company'):
                    title_parts.append(exp['company'])
                if exp.get('location'):
                    title_parts.append(exp['location'])
                
                # Add dates
                if exp.get('startDate') or exp.get('endDate'):
                    start = exp.get('startDate', '')
                    end = exp.get('endDate', 'Present')
                    title_parts.append(f"{start} – {end}")
                
                # Add the title line in bold
                title_para = doc.add_paragraph()
                title_run = title_para.add_run(' | '.join(title_parts))
                title_run.bold = True
                
                # Description with proper bullet point formatting and smaller bullets
                if exp.get('description'):
                    lines = exp['description'].strip().split('\n')
                    for line in lines:
                        line = line.strip()
                        if line:
                            # Replace large bullets with smaller ones
                            line = line.replace('●', '•').replace('*', '•')
                            if not line.startswith('•') and not line.startswith('-'):
                                line = f"• {line}"
                            doc.add_paragraph(line)
                
                doc.add_paragraph("")
    else:
        doc.add_paragraph("No experience listed.")
        doc.add_paragraph("")
    
    # Education - ATS optimized
    education = data.get('education', [])
    edu_heading = doc.add_heading('EDUCATION', level=2)
    edu_heading.alignment = WD_PARAGRAPH_ALIGNMENT.LEFT
    
    if education:
        for edu in education:
            if edu.get('institution'):
                # Institution name on its own line
                inst_para = doc.add_paragraph()
                inst_run = inst_para.add_run(edu['institution'])
                inst_run.bold = True
                
                # Degree and field on separate line
                degree_para = doc.add_paragraph()
                degree_line = ""
                if edu.get('degree'):
                    degree_line = edu['degree']
                    if edu.get('field'):
                        degree_line += f" in {edu['field']}"
                elif edu.get('field'):
                    degree_line = edu['field']
                
                dates = []
                if edu.get('startYear'):
                    dates.append(str(edu['startYear']))
                if edu.get('endYear'):
                    dates.append(str(edu['endYear']))
                if dates:
                    degree_line += f" | {' - '.join(dates)}"
                
                if degree_line:
                    degree_para.add_run(degree_line)
                
                if edu.get('gpa'):
                    doc.add_paragraph(f"GPA: {edu['gpa']}")
                
                if edu.get('details'):
                    doc.add_paragraph(edu['details'])
    else:
        doc.add_paragraph("No education listed.")
        doc.add_paragraph("")
    
    # Skills - formatted by category for better readability
    skills = data.get('skills', {})
    non_empty_skills = [(cat, val) for cat, val in skills.items() if str(val).strip()]
    if non_empty_skills:
        skills_heading = doc.add_heading('SKILLS', level=2)
        skills_heading.alignment = WD_PARAGRAPH_ALIGNMENT.LEFT
        for category, content in non_empty_skills:
            category_name = category.replace('_', ' ').title()
            cat_para = doc.add_paragraph()
            cat_run = cat_para.add_run(f"{category_name}:")
            cat_run.bold = True
            for line in content.strip().split('\n'):
                doc.add_paragraph(line)
            doc.add_paragraph("")
    
    # Save to BytesIO
    buffer = BytesIO()
    doc.save(buffer)
    buffer.seek(0)
    return buffer

@app.route('/api/export/<format_type>', methods=['POST'])
def export_resume(format_type):
    """Export resume in specified format (md, pdf, docx)."""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        # Get personal info for filename
        personal = data.get('personal', {})
        # Clean each variable: replace spaces with underscores, then remove special chars except underscores
        def clean(s):
            s = s.lower().replace(' ', '_')
            return re.sub(r'[^a-z0-9_]', '', s)
        # Use profileTitle if present, otherwise fall back to title
        profile_title_raw = personal.get('profileTitle', '') or personal.get('title', '')
        title_clean = clean(profile_title_raw)
        first_clean = clean(personal.get('firstName', ''))
        last_clean = clean(personal.get('lastName', ''))
        cleaned_parts = [part for part in [first_clean, last_clean, title_clean] if part]
        if cleaned_parts:
            base = '_'.join(cleaned_parts) + '_resume'
        else:
            base = 'resume'
        filename = f'{base}.{format_type}'
        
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
