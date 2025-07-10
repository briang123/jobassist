# resume_sections.py
"""
Shared helpers for building resume sections for PDF, DOCX, and Markdown exports.
Each function returns a normalized structure for rendering.
"""

def get_personal_section(data):
    personal = data.get('personal', {})
    lines = []
    if personal.get('firstName') or personal.get('lastName'):
        name = f"{personal.get('firstName', '')} {personal.get('lastName', '')}".strip()
        lines.append(name)
    if personal.get('email'):
        lines.append(f"Email: {personal['email']}")
    if personal.get('phone'):
        lines.append(f"Phone: {personal['phone']}")
    if personal.get('linkedin'):
        lines.append(f"LinkedIn: {personal['linkedin']}")
    if personal.get('portfolio'):
        lines.append(f"Portfolio: {personal['portfolio']}")
    location_parts = []
    if personal.get('city'):
        location_parts.append(personal['city'])
    if personal.get('state'):
        location_parts.append(personal['state'])
    if personal.get('zipCode'):
        location_parts.append(personal['zipCode'])
    if location_parts:
        lines.append(f"Location: {', '.join(location_parts)}")
    return lines

def get_summary_section(data):
    summary = data.get('professionalSummary', '')
    return summary.strip() if summary else ''

def get_experience_section(data):
    experience = data.get('experience', [])
    entries = []
    for exp in experience:
        job_title = exp.get('title') or exp.get('jobTitle', '')
        company = exp.get('company', '')
        location = exp.get('location', '')
        start = exp.get('startDate', '')
        end = exp.get('endDate', 'Present')
        header_parts = [part for part in [job_title, company, location, f"{start} – {end}" if start or end else None] if part]
        header = ' | '.join(header_parts)
        bullets = []
        if exp.get('description'):
            lines = exp['description'].strip().split('\n')
            for line in lines:
                line = line.strip()
                if line:
                    line = line.replace('●', '•').replace('*', '•')
                    if not line.startswith(('•', '-', '*')):
                        line = f"• {line}"
                    else:
                        line = f"• {line.lstrip('•*-').strip()}"
                    bullets.append(line)
        entries.append({'header': header, 'bullets': bullets})
    return entries

def get_education_section(data):
    education = data.get('education', [])
    entries = []
    for edu in education:
        institution = edu.get('institution') or edu.get('school', '')
        degree = edu.get('degree', '')
        field = edu.get('field', '')
        start_year = edu.get('startYear', '')
        end_year = edu.get('endYear', '')
        grad_date = edu.get('graduationDate', '')
        gpa = edu.get('gpa', '')
        header_parts = [part for part in [institution, degree, field] if part]
        header = ' | '.join(header_parts)
        date_parts = [str(x) for x in [start_year, end_year, grad_date] if x]
        dates = ' - '.join(date_parts) if date_parts else ''
        bullets = []
        if edu.get('details'):
            details_lines = edu['details'].strip().split('\n')
            for line in details_lines:
                line = line.strip()
                if line:
                    line = line.replace('●', '•').replace('*', '•')
                    if not line.startswith(('•', '-', '*')):
                        line = f"• {line}"
                    else:
                        line = f"• {line.lstrip('•*-').strip()}"
                    bullets.append(line)
        entries.append({'header': header, 'dates': dates, 'gpa': gpa, 'bullets': bullets})
    return entries

def get_skills_section(data):
    skills = data.get('skills', {})
    categories = []
    for category, content in skills.items():
        if not str(content).strip():
            continue
        category_name = category.replace('_', ' ').title()
        lines = content.strip().split('\n')
        bullets = []
        for line in lines:
            line = line.strip()
            if line:
                line = line.replace('●', '•').replace('*', '•')
                if not line.startswith(('•', '-', '*')):
                    line = f"• {line}"
                else:
                    line = f"• {line.lstrip('•*-').strip()}"
                bullets.append(line)
        categories.append({'category': category_name, 'bullets': bullets})
    return categories 