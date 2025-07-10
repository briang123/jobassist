import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from flask import make_response, jsonify
from io import BytesIO
from docx import Document
from docx.shared import Inches, Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_PARAGRAPH_ALIGNMENT
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
import markdown
from app.services.resume_sections import (
    get_personal_section,
    get_summary_section,
    get_experience_section,
    get_education_section,
    get_skills_section
)
import re
from datetime import datetime

def replace_placeholders_in_content(content, personal_data):
    if not content:
        return content
    current_date = datetime.now().strftime('%B %d, %Y')
    replacements = {
        '[Date]': current_date,
        '[your phone number]': personal_data.get('phone', '[your phone number]'),
        '[your email]': personal_data.get('email', '[your email]'),
        '[Your Name]': f"{personal_data.get('firstName', '')} {personal_data.get('lastName', '')}".strip() or '[Your Name]'
    }
    processed_content = content
    for placeholder, replacement in replacements.items():
        processed_content = processed_content.replace(placeholder, replacement)
    return processed_content

def generate_cover_letter_pdf(name, content, personal_data):
    try:
        buffer = BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter, 
                              rightMargin=inch, leftMargin=inch,
                              topMargin=inch, bottomMargin=inch)
        styles = getSampleStyleSheet()
        header_style = ParagraphStyle(
            'HeaderStyle',
            parent=styles['Normal'],
            fontSize=12,
            spaceAfter=20,
            alignment=0,
            fontName='Helvetica',
            leading=14
        )
        content_style = ParagraphStyle(
            'ContentStyle',
            parent=styles['Normal'],
            fontSize=11,
            spaceAfter=12,
            alignment=0,
            fontName='Helvetica',
            leading=12.65
        )
        story = []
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
        processed_content = replace_placeholders_in_content(content, personal_data)
        if processed_content:
            paragraphs = processed_content.split('\n\n')
            for para in paragraphs:
                if para.strip():
                    formatted_para = para.replace('\n', '<br/>')
                    story.append(Paragraph(formatted_para, content_style))
                    story.append(Spacer(1, 12))
        doc.build(story)
        buffer.seek(0)
        response = make_response(buffer.getvalue())
        response.headers['Content-Type'] = 'application/pdf'
        response.headers['Content-Disposition'] = f"attachment; filename='{name.replace(' ', '_')}.pdf'"
        return response
    except Exception as e:
        return jsonify({'error': 'Failed to generate PDF'}), 500

def generate_cover_letter_docx(name, content, personal_data):
    try:
        doc = Document()
        sections = doc.sections
        for section in sections:
            section.top_margin = Inches(1)
            section.bottom_margin = Inches(1)
            section.left_margin = Inches(1)
            section.right_margin = Inches(1)
        if personal_data:
            header = doc.add_paragraph()
            header.alignment = WD_PARAGRAPH_ALIGNMENT.LEFT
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
            doc.add_paragraph()
        processed_content = replace_placeholders_in_content(content, personal_data)
        if processed_content:
            paragraphs = processed_content.split('\n\n')
            for para in paragraphs:
                if para.strip():
                    p = doc.add_paragraph()
                    p.alignment = WD_PARAGRAPH_ALIGNMENT.LEFT
                    p.paragraph_format.line_spacing = 1.15
                    run = p.add_run(para.strip())
                    run.font.name = 'Calibri'
                    run.font.size = Pt(11)
        buffer = BytesIO()
        doc.save(buffer)
        buffer.seek(0)
        response = make_response(buffer.getvalue())
        response.headers['Content-Type'] = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        response.headers['Content-Disposition'] = f"attachment; filename='{name.replace(' ', '_')}.docx'"
        return response
    except Exception as e:
        return jsonify({'error': 'Failed to generate DOCX'}), 500

def generate_markdown_resume(data):
    md_content = []
    personal_lines = get_personal_section(data)
    if personal_lines:
        md_content.append(f"# {personal_lines[0]}\n")
        for line in personal_lines[1:]:
            md_content.append(f"- {line}\n")
        md_content.append("\n")
    summary = get_summary_section(data)
    if summary:
        md_content.append("## PROFESSIONAL SUMMARY\n\n")
        md_content.append(f"{summary}\n\n")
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

def generate_pdf_resume(data):
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, 
                          leftMargin=0.75*inch, rightMargin=0.75*inch,
                          topMargin=0.75*inch, bottomMargin=0.75*inch)
    styles = getSampleStyleSheet()
    story = []
    title_style = ParagraphStyle(
        'ATSTitle',
        parent=styles['Normal'],
        fontSize=16,
        spaceAfter=6,
        spaceBefore=0,
        alignment=0,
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
    personal_lines = get_personal_section(data)
    if personal_lines:
        story.append(Paragraph(personal_lines[0], title_style))
        for line in personal_lines[1:]:
            story.append(Paragraph(line, contact_style))
        story.append(Spacer(1, 12))
    summary = get_summary_section(data)
    if summary:
        story.append(Paragraph("PROFESSIONAL SUMMARY", heading_style))
        story.append(Paragraph(summary, normal_style))
        story.append(Spacer(1, 12))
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
    doc = Document()
    sections = doc.sections
    for section in sections:
        section.top_margin = Inches(0.75)
        section.bottom_margin = Inches(0.75)
        section.left_margin = Inches(0.75)
        section.right_margin = Inches(0.75)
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
    summary = get_summary_section(data)
    if summary:
        summary_heading = doc.add_heading('PROFESSIONAL SUMMARY', level=2)
        summary_heading.alignment = WD_PARAGRAPH_ALIGNMENT.LEFT
        para = doc.add_paragraph(summary)
        para.alignment = WD_PARAGRAPH_ALIGNMENT.LEFT
        doc.add_paragraph("")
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
