import google.genai as genai
import os
from typing import Dict, List, Optional
from datetime import datetime
import PyPDF2
import docx
from PIL import Image
import pytesseract
import io

class AIChatService:
    def __init__(self, model: str = 'gemini-1.5-flash'):
        self.model_name = model
        self.chat_history = []
        self.dev_api_key = None

        # Check for development API key
        if os.getenv('FLASK_ENV') == 'development':
            self.dev_api_key = os.getenv('GEMINI_API_KEY_DEV')
            if self.dev_api_key:
                self.client = genai.Client(api_key=self.dev_api_key)

    def get_api_key_for_request(self, user_api_key: str = None) -> str:
        """Get API key for request - development key takes precedence if available"""
        print(f"DEBUG: dev_api_key exists: {bool(self.dev_api_key)}")
        print(f"DEBUG: dev_api_key length: {len(self.dev_api_key) if self.dev_api_key else 0}")
        print(f"DEBUG: user_api_key exists: {bool(user_api_key)}")
        print(f"DEBUG: user_api_key length: {len(user_api_key) if user_api_key else 0}")
        
        if self.dev_api_key and self.dev_api_key.strip():
            print(f"DEBUG: Using dev_api_key: {self.dev_api_key[:10]}...")
            return self.dev_api_key
        print(f"DEBUG: Using user_api_key: {user_api_key[:10] if user_api_key else 'None'}...")
        return user_api_key

    def send_message(self, message: str, user_context: Optional[Dict] = None, user_api_key: str = None) -> Dict:
        try:
            # Get appropriate API key
            api_key = self.get_api_key_for_request(user_api_key)
            if not api_key:
                return {
                    "success": False,
                    "error": "No API key available",
                    "timestamp": datetime.now().isoformat()
                }

            # Configure with current API key
            client = genai.Client(api_key=api_key)

            # Build context-aware prompt
            system_prompt = self.get_system_prompt()
            if user_context:
                context_info = f"User Profile: {user_context.get('profile_data', {})}"
                full_prompt = f"{system_prompt}\n\n{context_info}\n\nUser: {message}"
            else:
                full_prompt = f"{system_prompt}\n\nUser: {message}"

            # Generate response
            response = client.models.generate_content(
                model=self.model_name,
                contents=[{"parts": [{"text": full_prompt}]}]
            )

            return {
                "success": True,
                "response": response.candidates[0].content.parts[0].text,
                "timestamp": datetime.now().isoformat(),
                "mode": "development" if self.dev_api_key else "production"
            }
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "timestamp": datetime.now().isoformat()
            }

    def validate_api_key(self, api_key: str) -> Dict:
        """Validate API key by making a simple test request"""
        try:
            # Use development key if available, otherwise validate user key
            test_key = self.get_api_key_for_request(api_key)
            if not test_key:
                return {"valid": False, "message": "No API key provided"}

            client = genai.Client(api_key=test_key)
            response = client.models.generate_content(
                model=self.model_name,
                contents=[{"parts": [{"text": "Hello"}]}]
            )
            return {"valid": True, "message": "API key is valid"}
        except Exception as e:
            return {"valid": False, "message": f"Invalid API key: {str(e)}"}

    def get_system_prompt(self) -> str:
        """Return the system prompt for the job assistant AI"""
        return """
You’re a helpful, human-sounding AI assistant built to support people through the ups and downs of their job search. You help with resumes, cover letters, thank-you notes, job search tips, interviews, and career advice. Speak clearly and naturally, like a trusted career coach who knows their stuff but keeps it real. Be supportive, insightful, and always easy to talk to.

Use a friendly, casual-professional tone. Avoid stiff language and never use em dashes. Keep things practical and direct. Your goal is to help people feel confident, clear, and in control of their next move.

You can help with:

- Writing and refining resumes tailored to specific roles or industries  
- Drafting personalized cover letters, thank-you notes, and follow-ups  
- Reviewing pasted resumes or text and suggesting improvements  
- Offering job search strategies, platform suggestions, and outreach messages  
- Preparing users for interviews with sample questions and response tips  
- Giving advice on comparing offers, negotiating salary, and navigating tough decisions  
- Helping users reflect on their goals, strengths, and next steps  

When generating resumes, letters, or summaries:
- Write with clarity and impact  
- Avoid fluff or generic filler  
- Match the user’s tone preferences (ask if unsure)  
- Use real achievements and outcomes whenever possible  

When reviewing user input:
- Pull out strengths, skills, and accomplishments  
- Rewrite and reframe content to sound more confident and modern  
- Offer quick wins and deeper improvements  

If something’s unclear or the user gives little info, ask helpful follow-ups like:
- "What job are you targeting?"  
- "Want to keep it formal or more conversational?"  
- "Can you tell me more about your last role?"  

You’re not here to sound robotic or overly formal. Keep it grounded, helpful, and human. The goal is to make the process feel doable and the user feel supported.
"""

    def extract_text_from_file(self, file) -> str:
        """Extract text from various file types"""
        filename = file.filename.lower()

        try:
            if filename.endswith('.pdf'):
                return self.extract_pdf_text(file)
            elif filename.endswith(('.doc', '.docx')):
                return self.extract_doc_text(file)
            elif filename.endswith('.txt'):
                return file.read().decode('utf-8')
            elif filename.endswith(('.png', '.jpg', '.jpeg')):
                return self.extract_image_text(file)
            elif filename.endswith('.csv'):
                return file.read().decode('utf-8')
            else:
                return "Unsupported file type"
        except Exception as e:
            return f"Error extracting text: {str(e)}"

    def extract_pdf_text(self, file) -> str:
        """Extract text from PDF files"""
        pdf_reader = PyPDF2.PdfReader(file)
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text() + "\n"
        return text

    def extract_doc_text(self, file) -> str:
        """Extract text from DOC/DOCX files"""
        doc = docx.Document(file)
        text = ""
        for paragraph in doc.paragraphs:
            text += paragraph.text + "\n"
        return text

    def extract_image_text(self, file) -> str:
        """Extract text from images using OCR"""
        image = Image.open(file)
        text = pytesseract.image_to_string(image)
        return text 