from flask import Blueprint, request, jsonify, make_response
from ..services.resume_parser import parse_resume_data, extract_text_from_pdf, extract_text_from_docx, clean_pdf_artifacts
from ..services.export import (
    generate_cover_letter_pdf, generate_cover_letter_docx,
    generate_markdown_resume, generate_pdf_resume, generate_docx_resume
)
from ..utils.date_utils import normalize_date
import os, json

api_bp = Blueprint('api', __name__)

@api_bp.route('/api/upload-data', methods=['POST'])
def upload_data():
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        if not file.filename or '.' not in file.filename:
            return jsonify({'error': 'Invalid filename'}), 400
        file_ext = file.filename.rsplit('.', 1)[1].lower()
        if file_ext == 'json':
            content = file.read()
            try:
                data = json.loads(content.decode('utf-8'))
            except json.JSONDecodeError:
                return jsonify({'error': 'Invalid JSON format'}), 400
            required_keys = ['personal', 'experience', 'education', 'skills']
            if not all(key in data for key in required_keys):
                return jsonify({'error': 'Invalid data structure'}), 400
            return jsonify({
                'success': True,
                'data': data,
                'message': 'JSON file uploaded and validated successfully'
            })
        elif file_ext in ['pdf', 'docx', 'doc']:
            temp_path = os.path.join('uploads', 'temp_uploaded_file.' + file_ext)
            file.save(temp_path)
            text = ""
            try:
                if file_ext == 'pdf':
                    text = extract_text_from_pdf(temp_path)
                elif file_ext in ['docx', 'doc']:
                    text = extract_text_from_docx(temp_path)
                data = parse_resume_data(text)
                response_data = {
                    'success': True,
                    'data': data,
                    'extracted_text': text[:500] + '...' if len(text) > 500 else text,
                    'message': f'Resume data extracted successfully from {file_ext.upper()} file'
                }
                response = jsonify(response_data)
                if os.path.exists(temp_path):
                    os.remove(temp_path)
                return response
            except Exception as e:
                if os.path.exists(temp_path):
                    os.remove(temp_path)
                return jsonify({'error': f'Error processing {file_ext.upper()} file: {str(e)}'}), 500
        else:
            return jsonify({'error': f'Unsupported file type: {file_ext}. Supported types are: json, pdf, docx, doc'}), 400
    except Exception as e:
        return jsonify({'error': f'Failed to upload data: {str(e)}'}), 500

@api_bp.route('/api/export-cover-letter/<format>', methods=['POST'])
def export_cover_letter(format):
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
        return jsonify({'error': 'Failed to export cover letter'}), 500

@api_bp.route('/api/export/<format_type>', methods=['POST'])
def export_resume(format_type):
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        personal = data.get('personal', {})
        first = personal.get('firstName', '').lower().replace(' ', '_')
        last = personal.get('lastName', '').lower().replace(' ', '_')
        job_title = personal.get('profileTitle', '').strip() or personal.get('title', '').strip()
        job_title = job_title.lower().replace(' ', '_')
        import re
        first = re.sub(r'[^a-z0-9_]', '', first)
        last = re.sub(r'[^a-z0-9_]', '', last)
        job_title = re.sub(r'[^a-z0-9_]', '', job_title)
        first = re.sub(r'_+', '_', first)
        last = re.sub(r'_+', '_', last)
        job_title = re.sub(r'_+', '_', job_title)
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
        return jsonify({'error': 'Failed to export resume'}), 500

@api_bp.route('/api/health')
def health_check():
    return jsonify({
        'status': 'healthy',
        'message': 'Job Auto-Filler API is running',
        'version': '1.0.0'
    })
