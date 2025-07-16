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
from app import create_app
from dotenv import load_dotenv
from pathlib import Path

backend_dir = Path(__file__).parent

load_dotenv(backend_dir / '.env.development', override=False)
load_dotenv(backend_dir / '.env', override=False)

def mask_api_key(key):
    if not key or len(key) < 8:
        return '********'
    return key[:4] + '****' + key[-4:]

print(' * ENV:', mask_api_key(os.getenv('GEMINI_API_KEY_DEV')))

app = create_app()

if __name__ == "__main__":
    app.run(host='0.0.0.0', port=5000, debug=True, threaded=True)
