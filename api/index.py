#!/usr/bin/env python3
"""
Vercel serverless function entry point for Job Assist App
This file serves as the entry point for Vercel's serverless functions.
"""

import os
import sys
from pathlib import Path

# Add the backend directory to Python path
backend_dir = Path(__file__).parent.parent / "backend"
sys.path.insert(0, str(backend_dir))

# Set environment variables for Vercel
os.environ['FLASK_ENV'] = 'production'
os.environ['VERCEL'] = '1'

# Import and create the Flask app
from server import app

# Vercel expects the app to be available as 'application'
application = app

# For local testing
if __name__ == "__main__":
    app.run(host='0.0.0.0', port=5000, debug=False)
