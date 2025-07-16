from flask import Blueprint, request, jsonify
from ..services.ai_chat_service import AIChatService
import os

# Create blueprint for AI chat routes
ai_chat_bp = Blueprint('ai_chat', __name__, url_prefix='/api/chat')

# Initialize AI chat service
ai_service = AIChatService()

@ai_chat_bp.route('/send', methods=['POST'])
def send_chat_message():
    """Send a chat message to the AI assistant"""
    try:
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

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@ai_chat_bp.route('/send-with-file', methods=['POST'])
def send_chat_message_with_file():
    """Send a chat message with file attachment"""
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
            file_content = ai_service.extract_text_from_file(file)

        # Combine message with file content
        full_message = f"{message}\n\nFile Content:\n{file_content}" if file_content else message

        # Send to AI service
        user_context = request.form.get('context')
        context_dict = None
        if user_context:
            try:
                import json
                context_dict = json.loads(user_context)
            except:
                context_dict = None
                
        response = ai_service.send_message(
            message=full_message,
            user_context=context_dict,
            user_api_key=user_api_key
        )

        return jsonify(response)

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@ai_chat_bp.route('/validate-key', methods=['POST'])
def validate_api_key():
    """Validate a user's API key"""
    try:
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

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@ai_chat_bp.route('/history', methods=['GET'])
def get_chat_history():
    """Get chat history for current session"""
    try:
        # For now, return empty history - can be extended with database storage
        return jsonify({
            'success': True,
            'messages': []
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@ai_chat_bp.route('/development-key', methods=['GET'])
def get_development_key():
    """Get the development API key (masked) for display"""
    try:
        # Determine if we're in development mode
        force_mode = os.getenv('FORCE_MODE', 'development')  # Default to 'development'
        is_dev = force_mode != 'normal' and os.getenv('FLASK_ENV') == 'development'
        
        if is_dev:
            dev_key = os.getenv('GEMINI_API_KEY_DEV')
            if dev_key:
                # Return masked version for display (dev mode)
                masked_key = dev_key[:4] + '****' + dev_key[-4:] if len(dev_key) >= 8 else '********'
                return jsonify({
                    'success': True,
                    'masked_key': masked_key,
                    'full_key': dev_key,
                    'isDev': True
                })
            else:
                return jsonify({'success': False, 'message': 'Development API key not configured'})
        else:
            return jsonify({'success': False, 'message': 'Not in development mode', 'isDev': False})
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)})

@ai_chat_bp.route('/clear', methods=['POST'])
def clear_chat_history():
    """Clear chat history"""
    try:
        # For now, just return success - can be extended with database storage
        return jsonify({
            'success': True,
            'message': 'Chat history cleared'
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500 