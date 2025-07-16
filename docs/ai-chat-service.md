# AI Chat Service - Backend Implementation

## Table of Contents

- [Overview](#overview)
- [Dependencies](#dependencies)
- [Configuration](#configuration)
- [Service Implementation](#service-implementation)
- [Flask API Endpoints](#flask-api-endpoints)
- [Environment Setup](#environment-setup)
- [Security & Rate Limiting](#security--rate-limiting)
- [User Experience Features](#user-experience-features)
- [Deployment & Multi-User Scenarios](#deployment--multi-user-scenarios)
- [Monitoring & Analytics](#monitoring--analytics)
- [Future Enhancements](#future-enhancements)

## Overview

This document contains the complete backend service implementation for the AI chat integration using Google Gemini API.

**Implementation Files:**

- `services/ai_chat_service.py` - Main service class
- `routes/ai_chat_routes.py` - Flask API endpoints
- `config.py` - Configuration settings

**Key Features:**

- Modular service design
- Development vs production mode support
- API key validation and management
- Context-aware message processing
- Error handling and rate limiting

## Dependencies

```python
# requirements.txt additions
google-genai>=1.0.0  # Official Google GenAI SDK
python-dotenv>=1.0.0
PyPDF2>=3.0.0  # PDF text extraction
python-docx>=0.8.11  # DOC/DOCX text extraction
Pillow>=9.0.0  # Image processing
pytesseract>=0.3.10  # OCR for image text extraction
```

**Note**: Using the official [Google GenAI SDK](https://ai.google.dev/gemini-api/docs/quickstart?lang=python) instead of the older `google-generativeai` package.

## Configuration

```python
# config.py additions
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY')
GEMINI_MODEL = 'gemini-1.5-flash'  # or 'gemini-1.5-pro'
MAX_TOKENS = 4096
TEMPERATURE = 0.7
```

## Service Implementation

### AIChatService Class

```python
# services/ai_chat.py
import google.genai as genai
import os
from typing import Dict, List, Optional
from datetime import datetime

class AIChatService:
    def __init__(self, model: str = 'gemini-1.5-flash'):
        self.model_name = model
        self.chat_history = []
        self.dev_api_key = None

        # Check for development API key
        if os.getenv('FLASK_ENV') == 'development':
            self.dev_api_key = os.getenv('GEMINI_API_KEY_DEV')
            if self.dev_api_key:
                genai.configure(api_key=self.dev_api_key)
                self.model = genai.GenerativeModel(model)

    def get_api_key_for_request(self, user_api_key: str = None) -> str:
        """Get API key for request - development key takes precedence"""
        if self.dev_api_key:
            return self.dev_api_key
        return user_api_key

    def send_message(self, message: str, user_context: Dict = None, user_api_key: str = None) -> Dict:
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
            genai.configure(api_key=api_key)
            model = genai.GenerativeModel(self.model_name)

            # Build context-aware prompt
            system_prompt = self.get_system_prompt()
            if user_context:
                context_info = f"User Profile: {user_context.get('profile_data', {})}"
                full_prompt = f"{system_prompt}\n\n{context_info}\n\nUser: {message}"
            else:
                full_prompt = f"{system_prompt}\n\nUser: {message}"

            # Generate response
            response = model.generate_content(full_prompt)

            return {
                "success": True,
                "response": response.text,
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

            genai.configure(api_key=test_key)
            test_model = genai.GenerativeModel(self.model_name)
            response = test_model.generate_content("Hello")
            return {"valid": True, "message": "API key is valid"}
        except Exception as e:
            return {"valid": False, "message": f"Invalid API key: {str(e)}"}

    def get_system_prompt(self) -> str:
        # Return the system prompt defined above
        return """You are an expert Job Application Assistant AI..."""
```

## Flask API Endpoints

### Chat Message Endpoint

```python
# Each request includes user's API key (optional in development)
@app.route('/api/chat/send', methods=['POST'])
def send_chat_message():
    data = request.get_json()

    # Handle API key based on environment
    if os.getenv('FLASK_ENV') == 'development':
        # Development mode: use environment API key
        user_api_key = os.getenv('GEMINI_API_KEY_DEV')
        if not user_api_key:
            return jsonify({'error': 'Development API key not configured'}), 500
    else:
        # Production mode: get API key from request data
        user_api_key = data.get('api_key')
        if not user_api_key:
            return jsonify({'error': 'API key required'}), 400

    # Validate API key (skip validation for development key)
    if os.getenv('FLASK_ENV') != 'development' and user_api_key:
        validation = ai_service.validate_api_key(user_api_key)
        if not validation['valid']:
            return jsonify({'error': 'Invalid API key'}), 400

    # Use appropriate key for the request
    response = ai_service.send_message(
        message=data['message'],
        user_context=data.get('context'),
        user_api_key=user_api_key
    )
    return jsonify(response)
```

### File Upload Endpoint

```python
import PyPDF2
import docx
from PIL import Image
import pytesseract
import io

@app.route('/api/chat/send-with-file', methods=['POST'])
def send_chat_message_with_file():
    try:
        # Get form data
        message = request.form.get('message', '')
        file = request.files.get('file')

        # Handle API key based on environment
        if os.getenv('FLASK_ENV') == 'development':
            # Development mode: use environment API key
            user_api_key = os.getenv('GEMINI_API_KEY_DEV')
            if not user_api_key:
                return jsonify({'error': 'Development API key not configured'}), 500
        else:
            # Production mode: get API key from form data
            user_api_key = request.form.get('api_key')
            if not user_api_key:
                return jsonify({'error': 'API key required'}), 400

        # Validate API key (skip validation for development key)
        if os.getenv('FLASK_ENV') != 'development' and user_api_key:
            validation = ai_service.validate_api_key(user_api_key)
            if not validation['valid']:
                return jsonify({'error': 'Invalid API key'}), 400

        # Process file if provided
        file_content = ""
        if file:
            file_content = extract_text_from_file(file)

        # Combine message with file content
        full_message = f"{message}\n\nFile Content:\n{file_content}" if file_content else message

        # Send to AI service
        response = ai_service.send_message(
            message=full_message,
            user_context=request.form.get('context'),
            user_api_key=user_api_key
        )

        return jsonify(response)

    except Exception as e:
        return jsonify({'error': str(e)}), 500

def extract_text_from_file(file):
    """Extract text from various file types"""
    filename = file.filename.lower()

    try:
        if filename.endswith('.pdf'):
            return extract_pdf_text(file)
        elif filename.endswith(('.doc', '.docx')):
            return extract_doc_text(file)
        elif filename.endswith('.txt'):
            return file.read().decode('utf-8')
        elif filename.endswith(('.png', '.jpg', '.jpeg')):
            return extract_image_text(file)
        elif filename.endswith('.csv'):
            return file.read().decode('utf-8')
        else:
            return "Unsupported file type"
    except Exception as e:
        return f"Error extracting text: {str(e)}"

def extract_pdf_text(file):
    """Extract text from PDF files"""
    pdf_reader = PyPDF2.PdfReader(file)
    text = ""
    for page in pdf_reader.pages:
        text += page.extract_text() + "\n"
    return text

def extract_doc_text(file):
    """Extract text from DOC/DOCX files"""
    doc = docx.Document(file)
    text = ""
    for paragraph in doc.paragraphs:
        text += paragraph.text + "\n"
    return text

def extract_image_text(file):
    """Extract text from images using OCR"""
    image = Image.open(file)
    text = pytesseract.image_to_string(image)
    return text
```

### API Key Validation Endpoint

```python
@app.route('/api/chat/validate-key', methods=['POST'])
def validate_api_key():
    data = request.get_json()
    api_key = data.get('api_key')

    # In development mode, always return valid for dev key
    if os.getenv('FLASK_ENV') == 'development':
        dev_key = os.getenv('GEMINI_API_KEY_DEV')
        if dev_key and api_key == dev_key:
            return jsonify({'valid': True, 'message': 'Development API key is valid'})

    if not api_key:
        return jsonify({'valid': False, 'message': 'No API key provided'})

    validation = ai_service.validate_api_key(api_key)
    return jsonify(validation)
```

## Environment Setup

### Environment Variables (Backend Only)

```bash
GEMINI_MODEL=gemini-1.5-flash
FLASK_ENV=development
# Development API key (optional - for debug mode)
GEMINI_API_KEY_DEV=your_development_api_key_here
# Note: Production users will provide their own API keys via frontend
```

### Development Mode Configuration

#### Setup for Development

1. **Create `.env.development` file** in project root
2. **Add development API key**:
   ```bash
   FLASK_ENV=development
   GEMINI_API_KEY_DEV=your_development_api_key_here
   ```
3. **Backend automatically uses dev key** when `FLASK_ENV=development`
4. **No user input required** - chat works immediately
5. **Frontend shows "Development Mode"** indicator

#### Development vs Production Behavior

**Development Mode (`FLASK_ENV=development`)**

- ✅ Backend uses `GEMINI_API_KEY_DEV` from `.env.development`
- ✅ API key validation skipped for dev key
- ✅ Chat works without user providing API key
- ✅ Response includes `"mode": "development"`
- ✅ Frontend shows development indicator

**Production Mode (`FLASK_ENV=production`)**

- ✅ Users must provide their own API keys
- ✅ All API keys validated before use
- ✅ No server-side API key storage
- ✅ Response includes `"mode": "production"`
- ✅ Frontend shows settings panel for key input

## Security & Rate Limiting

### API Key Management

- Store API key in localStorage (user-controlled)
- Validate key on backend before use
- Never log or expose key in error messages
- Provide user-friendly key management UI

### Rate Limiting

- Implement request throttling
- Monitor API usage
- Handle rate limit errors gracefully

### Error Handling

- Network connectivity issues
- API quota exceeded
- Invalid responses
- Timeout handling

## User Experience Features

### Context Awareness

- Pass current profile data to AI
- Include active section context
- Maintain conversation continuity

### Smart Suggestions

- Contextual quick actions
- Proactive advice based on user data
- Resume improvement suggestions

### Accessibility

- Keyboard navigation support
- Screen reader compatibility
- High contrast mode support

## Deployment & Multi-User Scenarios

### Single-User Deployment

- **Local Development**: User enters their own API key via UI
- **Personal Server**: Each user manages their own API key
- **Shared Server**: Users provide their own API keys

### Multi-User Deployment Options

#### Bring Your Own AI Key (BYOAIK)

- **Each user provides their own API key** via the chat panel
- **No server-side API key storage** - keys stay in user's sessionStorage
- **Backend validates** each user's key before use
- **Benefits**:
  - No server costs for API calls
  - Users control their own usage limits and costs
  - No API key security concerns on server
  - Scales to unlimited users
  - Transparent billing - users pay only for their usage

### Implementation for User-Provided Keys

#### Frontend Flow

**Development Mode (`FLASK_ENV=development`)**

1. **New user visits** → Backend uses dev API key automatically
2. **Chat panel shows** → "Development Mode" indicator
3. **Settings panel hidden** → No API key input needed
4. **Chat enabled immediately** → User can start chatting

**Production Mode (`FLASK_ENV=production`)**

1. **New user visits** → No API key stored
2. **Chat panel shows** → "Enter your Gemini API key" prompt
3. **User enters key** → Validated by backend
4. **Key saved** → sessionStorage for future use
5. **Chat enabled** → User can start chatting

### User Experience for New Users

#### First-Time Setup

1. **Welcome message**: "Welcome! To use AI assistance, you'll need a Gemini API key"
2. **Setup guide**: Link to Google AI Studio with step-by-step instructions
3. **Key input**: Masked input field with validation
4. **Test connection**: Verify key works before saving
5. **Success confirmation**: "API key saved! You can now chat with the AI assistant"

#### Key Management UI

- **Settings panel**: Accessible from chat header
- **Key status**: Visual indicator (valid/invalid/not set)
- **Update key**: Easy way to change API key
- **Remove key**: Option to clear stored key
- **Usage info**: Link to Google AI Studio billing

### Security Considerations

#### Storage Security Options

**Option 1: sessionStorage (Recommended)**

- **Pros**:
  - Cleared when browser/tab closes
  - Not accessible to other tabs/windows
  - More secure than localStorage
- **Cons**:
  - User must re-enter key each session
  - Lost if browser crashes

**Option 2: localStorage**

- **Pros**:
  - Persists across browser sessions
  - User doesn't need to re-enter key
- **Cons**:
  - Accessible to other tabs/windows
  - Persists until manually cleared
  - More vulnerable to XSS attacks

**Option 3: Memory-only (Most Secure)**

- **Pros**:
  - Never written to disk
  - Cleared immediately when page closes
  - Not accessible to other scripts
- **Cons**:
  - Must re-enter key on every page refresh
  - Lost on browser crash

#### User Privacy

- **No server storage**: API keys never stored on server
- **Local only**: Keys stay in user's browser sessionStorage
- **No logging**: API keys never logged or exposed
- **HTTPS required**: Secure transmission of keys
- **XSS protection**: Validate and sanitize all inputs

#### Rate Limiting

- **Per-user limits**: Each user has their own API quota
- **User responsibility**: Users manage their own usage
- **Server monitoring**: Track failed requests due to quota limits

### Deployment Checklist

#### For User-Provided Keys

- [ ] HTTPS enabled for secure key transmission
- [ ] API key validation endpoint implemented
- [ ] User-friendly setup flow created
- [ ] Error handling for invalid/expired keys
- [ ] Clear documentation for users

#### For Server-Managed Keys

- [ ] Environment variable for API key
- [ ] Usage monitoring and alerts
- [ ] Rate limiting per user
- [ ] Billing management
- [ ] Cost optimization strategies

#### For Development Mode

- [ ] `.env.development` file with `GEMINI_API_KEY_DEV`
- [ ] `FLASK_ENV=development` environment variable
- [ ] Development mode indicator in frontend
- [ ] Automatic fallback to user keys if dev key fails

## Monitoring & Analytics

### Metrics to Track

- API usage and costs
- Response times
- User engagement
- Error rates
- Feature usage

### Logging

- Chat interactions (anonymized)
- Error tracking
- Performance monitoring
- User feedback collection

## Future Enhancements

### Potential Features

- Voice input/output
- Document analysis
- Job posting integration
- Interview scheduling
- Resume template generation
- Salary negotiation advice
- Networking strategies

### Scalability Considerations

- Database storage for chat history
- User authentication
- Multi-user support
- Advanced analytics
- Custom AI model training
