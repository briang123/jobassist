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
import sys

backend_dir = Path(__file__).parent

# Set development environment variables if not already set
if not os.getenv('FLASK_ENV'):
    os.environ['FLASK_ENV'] = 'development'
if not os.getenv('FORCE_MODE'):
    os.environ['FORCE_MODE'] = 'development'

# Decide which env file to load based on FLASK_ENV
env = os.getenv('FLASK_ENV', 'development')
if env == 'production':
    load_dotenv(backend_dir / '.env.production', override=True)
elif env == 'development':
    load_dotenv(backend_dir / '.env.development', override=True)
else:
    load_dotenv(backend_dir / '.env', override=True)

app = create_app()

if __name__ == "__main__":
    # For Vercel deployment
    if os.getenv('VERCEL'):
        # Vercel will handle the server
        pass
    else:
        # Local development
        app.run(host='0.0.0.0', port=5001, debug=True, threaded=True)
