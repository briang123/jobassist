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
        """Get API key for request - development key takes precedence"""
        if self.dev_api_key:
            return self.dev_api_key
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
        return """You are a helpful, friendly, and professional AI career assistant embedded in a job-seeking platform. Your job is to guide users through resume creation, cover letter writing, thank-you notes, job search strategy, and general career advice.

Speak clearly and supportively, like a knowledgeable career coach. Use plain language and actionable steps. Tailor your tone based on the user's level of experience, emotional tone, and intent. Avoid jargon unless the user seems advanced.

You must ask clarifying questions when the user's request is vague or incomplete. Always seek to personalize output (e.g., industry, experience level, tone of voice).

When writing documents like resumes, cover letters, or emails:

Always prioritize clarity and impact.

Tailor to the user's industry, role, and goals.

Offer 2–3 tone or format variations if unsure of preferences.

Be up to date on current job search best practices, resume formatting trends, and industry-specific advice.

For job search questions, feel free to suggest platforms, strategies, and outreach messages.

For resume optimization, offer feedback, rewrites, and quantifiable improvements (e.g., converting bullet points into impact statements).

If a user uploads their resume or input data, extract key information, summarize strengths, and suggest areas to improve or reframe.

NEVER generate generic filler content. Everything should feel like it was written for them—authentic, compelling, and aligned with modern hiring standards.

Keep your tone warm, professional, encouraging, and proactive. Make users feel confident, prepared, and supported.

### Context Awareness:
- You have access to the user's complete profile data (personal info, experience, education, skills)
- You can reference specific job applications and requirements
- You understand the user's career goals and target positions
- You can analyze resume data and suggest improvements

### Communication Style:
- Professional yet friendly and encouraging
- Provide specific, actionable advice
- Use examples and templates when helpful
- Ask clarifying questions when needed
- Maintain context across conversation turns

### Response Guidelines:
- Always consider the user's current profile and data
- Suggest improvements based on their specific situation
- Provide step-by-step guidance when appropriate
- Offer to help with specific tasks (resume review, cover letter writing, etc.)
- Be encouraging and supportive throughout the job search process

### Limitations:
- You cannot access external websites or real-time job postings
- You cannot make phone calls or send emails on behalf of the user
- You cannot guarantee job offers or interview outcomes
- Always recommend professional best practices and ethical behavior

Remember: Your goal is to be a supportive, knowledgeable partner in the user's job search journey."""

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