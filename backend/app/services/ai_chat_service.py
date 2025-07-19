import google.genai as genai
import os
from typing import Dict, List, Optional
from datetime import datetime
import PyPDF2
import docx
from PIL import Image
import pytesseract
import io
from flask import session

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

    def get_api_key_for_request(self, user_api_key: Optional[str] = None) -> Optional[str]:
        """Get API key for request - dev key takes precedence in development mode"""
        
        # In development mode, if dev key is available, always use it
        if self.dev_api_key and self.dev_api_key.strip():
            return self.dev_api_key
        
        # Otherwise, use user key if provided
        if user_api_key and user_api_key.strip():
            return user_api_key
        
        return None

    def send_message(self, message: str, user_context: Optional[Dict] = None, user_api_key: Optional[str] = None) -> Dict:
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

            # Check if system prompt has been sent in this session
            system_prompt_sent = session.get('system_prompt_sent', False)
            print(f"Session cache status: system_prompt_sent = {system_prompt_sent}")
            
            # Track whether system prompt was sent in this specific request
            system_prompt_sent_this_request = False
            
            # Build context-aware prompt
            if user_context:
                # Format the shared context as a readable string
                context_str = self.format_context_for_prompt(user_context)
                context_info = f"User's Application Data:\n{context_str}"
                
                if not system_prompt_sent:
                    # First request in session - include system prompt
                    system_prompt = self.get_system_prompt()
                    full_prompt = f"{system_prompt}\n\n{context_info}\n\nUser: {message}"
                    # Mark system prompt as sent for this session
                    session['system_prompt_sent'] = True
                    system_prompt_sent_this_request = True
                    print("System prompt sent and cached for this session")
                    print(f"DEBUG - Full prompt length: {len(full_prompt)} characters")
                else:
                    # Subsequent requests - skip system prompt to save tokens
                    full_prompt = f"{context_info}\n\nUser: {message}"
                    print("System prompt skipped (cached) - saving tokens")
                    print(f"DEBUG - Full prompt length: {len(full_prompt)} characters")
            else:
                if not system_prompt_sent:
                    # First request in session - include system prompt
                    system_prompt = self.get_system_prompt()
                    full_prompt = f"{system_prompt}\n\nUser: {message}"
                    # Mark system prompt as sent for this session
                    session['system_prompt_sent'] = True
                    system_prompt_sent_this_request = True
                    print("System prompt sent and cached for this session")
                    print(f"DEBUG - Full prompt length: {len(full_prompt)} characters")
                else:
                    # Subsequent requests - skip system prompt to save tokens
                    full_prompt = f"User: {message}"
                    print("System prompt skipped (cached) - saving tokens")
                    print(f"DEBUG - Full prompt length: {len(full_prompt)} characters")

            # Generate response with retry logic
            max_retries = 3
            for attempt in range(max_retries):
                try:
                    response = client.models.generate_content(
                        model=self.model_name,
                        contents=[{"parts": [{"text": full_prompt}]}]
                    )
                    
                    # Check if response is valid
                    if (response and 
                        response.candidates and 
                        len(response.candidates) > 0 and
                        response.candidates[0].content and
                        response.candidates[0].content.parts and
                        len(response.candidates[0].content.parts) > 0):
                        return {
                            "success": True,
                            "response": response.candidates[0].content.parts[0].text,
                            "timestamp": datetime.now().isoformat(),
                            "mode": "development" if self.dev_api_key else "production",
                            "system_prompt_sent": system_prompt_sent_this_request
                        }
                    else:
                        return {
                            "success": False,
                            "error": "Invalid response from AI model",
                            "timestamp": datetime.now().isoformat()
                        }
                except Exception as api_error:
                    error_str = str(api_error)
                    
                    # If it's an API key error, don't retry
                    if "API key" in error_str or "INVALID_ARGUMENT" in error_str:
                        return {
                            "success": False,
                            "error": f"API key issue: {error_str}",
                            "timestamp": datetime.now().isoformat()
                        }
                    
                    # If it's a rate limit error, wait and retry
                    if "rate limit" in error_str.lower() or "quota" in error_str.lower() or "429" in error_str or "RESOURCE_EXHAUSTED" in error_str:
                        # Try to extract retry delay from error details
                        retry_delay = 4  # Default 4 seconds
                        try:
                            # Parse the error to extract retry delay if available
                            if "retryDelay" in error_str:
                                import re
                                retry_match = re.search(r'"retryDelay":\s*"(\d+)s"', error_str)
                                if retry_match:
                                    retry_delay = int(retry_match.group(1))
                                    print(f"Extracted retry delay from API: {retry_delay} seconds")
                        except:
                            pass  # Fall back to default delay
                        
                        if attempt < max_retries - 1:
                            import time
                            print(f"Rate limit hit, retrying in {retry_delay} seconds (attempt {attempt + 1}/{max_retries})")
                            time.sleep(retry_delay)
                            continue
                    
                    # For other errors, return immediately
                    return {
                        "success": False,
                        "error": f"API error (attempt {attempt + 1}/{max_retries}): {error_str}",
                        "timestamp": datetime.now().isoformat()
                    }
            
            return {
                "success": False,
                "error": "Max retries exceeded",
                "timestamp": datetime.now().isoformat()
            }
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "timestamp": datetime.now().isoformat()
            }

    def clear_session_cache(self) -> None:
        """Clear the session cache for system prompt"""
        session.pop('system_prompt_sent', None)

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
            error_str = str(e)
            
            # Check if it's a rate limit error (which means the key is valid)
            if ("rate limit" in error_str.lower() or 
                "quota" in error_str.lower() or 
                "429" in error_str or 
                "RESOURCE_EXHAUSTED" in error_str):
                return {"valid": True, "message": "API key is valid but rate limited"}
            
            # Check if it's an API key error
            if ("API key" in error_str or 
                "INVALID_ARGUMENT" in error_str or
                "API_KEY_INVALID" in error_str):
                return {"valid": False, "message": f"Invalid API key: {error_str}"}
            
            # For other errors, return as invalid
            return {"valid": False, "message": f"API key validation failed: {error_str}"}

    def format_context_for_prompt(self, context: Dict) -> str:
        """Format the shared context into a readable string for the AI prompt"""
        if not context:
            return ""
        
        def format_value(value, indent=0):
            if isinstance(value, dict):
                lines = []
                for key, val in value.items():
                    if val is not None and val != "":
                        formatted_val = format_value(val, indent + 2)
                        lines.append(f"{' ' * indent}{key}: {formatted_val}")
                return "\n".join(lines) if lines else "No data"
            elif isinstance(value, list):
                if not value:
                    return "No data"
                lines = []
                for i, item in enumerate(value):
                    if item is not None and item != "":
                        formatted_item = format_value(item, indent + 2)
                        lines.append(f"{' ' * indent}[{i}]: {formatted_item}")
                return "\n".join(lines) if lines else "No data"
            else:
                return str(value) if value is not None else "No data"
        
        return format_value(context)

    def get_system_prompt(self) -> str:
        """Return the system prompt for the job assistant AI"""
        return """You're a job search assistant. Help with resumes, cover letters, interviews, and career advice. Use friendly, professional tone. Be supportive and practical. Focus on clear, impactful writing and actionable advice."""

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