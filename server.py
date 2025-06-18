#!/usr/bin/env python3
"""
Job Application Auto-Filler Web Application Server
A simple Flask server to serve the static files for the job auto-filler application.
"""

import os
import json
import re
from flask import Flask, render_template, send_from_directory, request, jsonify, redirect, url_for
from werkzeug.utils import secure_filename
import pdfplumber
import PyPDF2
from docx import Document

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

def parse_resume_data(text):
    """Parse resume text and extract structured data."""
    data = {
        'personal': {},
        'experience': [],
        'education': [],
        'skills': {}
    }
    
    # Extract email
    email_match = re.search(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b', text)
    if email_match:
        data['personal']['email'] = email_match.group()
    
    # Extract phone number
    phone_patterns = [
        r'\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}',
        r'\+?1?[-.\s]?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}'
    ]
    for pattern in phone_patterns:
        phone_match = re.search(pattern, text)
        if phone_match:
            data['personal']['phone'] = phone_match.group()
            break
    
    # Extract name (first line or after common name indicators)
    lines = text.strip().split('\n')
    name_line = ""
    for line in lines[:5]:  # Check first 5 lines
        line = line.strip()
        if line and not any(keyword in line.lower() for keyword in ['resume', 'cv', 'curriculum', 'vitae']):
            # Skip lines that are obviously not names
            if not re.search(r'@|\d{3}[-.\s]\d{3}[-.\s]\d{4}|http|www', line):
                name_line = line
                break
    
    if name_line:
        # Try to split name into first and last
        name_parts = name_line.split()
        if len(name_parts) >= 2:
            data['personal']['firstName'] = name_parts[0]
            data['personal']['lastName'] = ' '.join(name_parts[1:])
        elif len(name_parts) == 1:
            data['personal']['firstName'] = name_parts[0]
    
    # Extract LinkedIn
    linkedin_match = re.search(r'linkedin\.com/in/[^\s]+', text, re.IGNORECASE)
    if linkedin_match:
        data['personal']['linkedin'] = 'https://' + linkedin_match.group() if not linkedin_match.group().startswith('http') else linkedin_match.group()
    
    # Extract GitHub
    github_match = re.search(r'github\.com/[^\s]+', text, re.IGNORECASE)
    if github_match:
        data['personal']['portfolio'] = 'https://' + github_match.group() if not github_match.group().startswith('http') else github_match.group()
    
    # Extract location (city, state)
    location_patterns = [
        r'([A-Za-z\s]+),\s*([A-Z]{2})\s*,?\s*(\d{5})?',
        r'([A-Za-z\s]+),\s*([A-Za-z\s]+)\s*,?\s*(\d{5})?'
    ]
    for pattern in location_patterns:
        location_match = re.search(pattern, text)
        if location_match:
            data['personal']['city'] = location_match.group(1).strip()
            data['personal']['state'] = location_match.group(2).strip()
            if location_match.group(3):
                data['personal']['zipCode'] = location_match.group(3)
            break
    
    # Extract skills sections
    skills_section = re.search(r'SKILLS?\s*:?\s*(.*?)(?=\nEXPERIENCE|\nEDUCATION|\Z)', text, re.DOTALL | re.IGNORECASE)
    if skills_section:
        skills_text = skills_section.group(1)
        
        # Technical skills - look for bullet points and specific technical mentions
        tech_patterns = [
            r'Technical\s*Skills?\s*:?\s*(.*?)(?=\n[A-Za-z]+\s*Skills?|\n\n|\Z)',
            r'●\s*Frontend.*?●\s*APIs.*?●\s*State.*?●\s*Backend.*?●\s*Development.*?●\s*Release.*?',
            r'Frontend.*?Backend.*?Development\s*Tools'
        ]
        
        tech_skills = []
        for pattern in tech_patterns:
            tech_match = re.search(pattern, skills_text, re.DOTALL | re.IGNORECASE)
            if tech_match:
                tech_content = tech_match.group(1) if tech_match.groups() else tech_match.group(0)
                # Clean up bullet points and format
                tech_content = re.sub(r'●\s*', '', tech_content)
                tech_content = re.sub(r'\n+', ', ', tech_content)
                tech_skills.append(tech_content.strip())
        
        if tech_skills:
            data['skills']['technicalSkills'] = ', '.join(tech_skills)
        
        # Soft skills
        soft_match = re.search(r'Soft\s*Skills?\s*:?\s*(.*?)(?=\n[A-Za-z]+\s*Skills?|\n\n|\Z)', skills_text, re.DOTALL | re.IGNORECASE)
        if soft_match:
            soft_content = soft_match.group(1).strip()
            soft_content = re.sub(r'●\s*', '', soft_content)
            soft_content = re.sub(r'\n+', ', ', soft_content)
            data['skills']['softSkills'] = soft_content
    
    # Extract experience section - try multiple patterns
    exp_patterns = [
        r'EXPERIENCE\s*(.*?)(?=\nEDUCATION|\nSKILLS|\Z)',
        r'WORK\s+EXPERIENCE\s*(.*?)(?=\nEDUCATION|\nSKILLS|\Z)',
        r'PROFESSIONAL\s+EXPERIENCE\s*(.*?)(?=\nEDUCATION|\nSKILLS|\Z)',
        r'EMPLOYMENT\s*(.*?)(?=\nEDUCATION|\nSKILLS|\Z)'
    ]
    
    exp_text = ""
    for pattern in exp_patterns:
        exp_match = re.search(pattern, text, re.DOTALL | re.IGNORECASE)
        if exp_match:
            exp_text = exp_match.group(1)
            break
    
    if exp_text:
        # Look for job entries using a line-by-line approach to handle the specific format
        lines = exp_text.split('\n')
        current_job = None
        job_description = []
        
        for line in lines:
            line = line.strip()
            if not line:
                continue
            
            # Check if this line contains a job title, company, and date range
            # Pattern: "Job Title, Company Name, Month Year – Month Year"
            job_header_match = re.match(r'^([^,]+),\s*([^,]+),\s*([A-Za-z]+\s+\d{4}\s*[–\-]\s*[A-Za-z]+\s+\d{4}|[A-Za-z]+\s+\d{4}\s*[–\-]\s*Present)', line)
            
            if job_header_match:
                # Save previous job if exists
                if current_job:
                    current_job['description'] = ' '.join(job_description)
                    data['experience'].append(current_job)
                
                # Start new job
                title = job_header_match.group(1).strip()
                company = job_header_match.group(2).strip()
                dates = job_header_match.group(3).strip()
                
                # Parse dates
                date_parts = re.split(r'[–\-]', dates)
                start_date = date_parts[0].strip() if date_parts else ""
                end_date = date_parts[1].strip() if len(date_parts) > 1 else ""
                
                current_job = {
                    'title': title,
                    'company': company,
                    'startDate': start_date,
                    'endDate': end_date,
                    'type': 'Full-time',
                    'location': ''
                }
                job_description = []
            
            elif current_job and (line.startswith('●') or line.startswith('•') or line.startswith('-')):
                # Add bullet point to current job description
                job_description.append(line)
            
            elif current_job and not re.match(r'^[A-Z\s]+$', line):
                # Add regular description line
                job_description.append(line)
        
        # Save the last job
        if current_job:
            current_job['description'] = ' '.join(job_description)
            data['experience'].append(current_job)
        
        # If no jobs found with the above method, try the fallback patterns
        if not data['experience']:
            job_patterns = [
                # Original patterns as fallback
                r'([A-Za-z\s,&\-\/]+),\s*([A-Za-z\s,&\.\-]+),\s*([A-Za-z]+\s+\d{4}\s*[–\-]\s*[A-Za-z]+\s+\d{4}|[A-Za-z]+\s+\d{4}\s*[–\-]\s*Present)',
                r'([A-Za-z\s]+(?:Manager|Engineer|Developer|Lead|Director|Analyst|Specialist|Coordinator)[A-Za-z\s]*)[,\n]\s*([A-Za-z\s,&\.\-]+)[,\n]\s*([A-Za-z]+\s+\d{4}\s*[–\-]\s*[A-Za-z]+\s+\d{4}|[A-Za-z]+\s+\d{4}\s*[–\-]\s*Present)'
            ]
            
            for job_pattern in job_patterns:
                job_matches = re.finditer(job_pattern, exp_text, re.IGNORECASE)
                for job_match in job_matches:
                    title = job_match.group(1).strip()
                    company = job_match.group(2).strip()
                    dates = job_match.group(3).strip()
                    
                    # Parse dates
                    date_parts = re.split(r'[–\-]', dates)
                    start_date = date_parts[0].strip() if date_parts else ""
                    end_date = date_parts[1].strip() if len(date_parts) > 1 else ""
                    
                    data['experience'].append({
                        'title': title,
                        'company': company,
                        'startDate': start_date,
                        'endDate': end_date,
                        'description': '',
                        'type': 'Full-time',
                        'location': ''
                    })
    
    # Extract education section
    edu_section = re.search(r'EDUCATION\s*:?\s*(.*?)(?=\n[A-Z]{2,}|\Z)', text, re.DOTALL | re.IGNORECASE)
    if edu_section:
        edu_text = edu_section.group(1)
        
        # Look for degree patterns
        degree_pattern = r'([A-Za-z\s]+(?:degree|of|in)\s+[A-Za-z\s,]+),?\s*(\d{4})?'
        degree_matches = re.finditer(degree_pattern, edu_text, re.IGNORECASE)
        
        for degree_match in degree_matches:
            degree_info = degree_match.group(1).strip()
            year = degree_match.group(2) if degree_match.group(2) else ""
            
            # Try to extract institution
            institution_match = re.search(r'([A-Za-z\s]+(?:University|College|Institute|School))', edu_text, re.IGNORECASE)
            institution = institution_match.group(1).strip() if institution_match else ""
            
            data['education'].append({
                'degree': degree_info,
                'institution': institution,
                'field': '',
                'startYear': '',
                'endYear': year,
                'gpa': '',
                'location': '',
                'details': ''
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
