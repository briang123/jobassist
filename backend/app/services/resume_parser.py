import re
import pdfplumber
import PyPDF2
from docx import Document
import dateutil.parser
from ..utils.date_utils import normalize_date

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

def parse_resume_data(text):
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
