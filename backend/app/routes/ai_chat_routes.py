from flask import Blueprint, request, jsonify
from ..services.ai_chat_service import AIChatService
from ..services.encryption_service import EncryptionService
import os

# Create blueprint for AI chat routes
ai_chat_bp = Blueprint('ai_chat', __name__, url_prefix='/api/chat')

# Initialize AI chat service
ai_service = AIChatService()
encryption_service = EncryptionService()

@ai_chat_bp.route('/send', methods=['POST'])
def send_chat_message():
    """Send a chat message to the AI assistant"""
    try:
        data = request.get_json()

        # Handle API key - in development mode with dev key, skip decryption
        user_api_key = None
        
        # Check if we're in development mode with dev key available
        if os.getenv('FLASK_ENV') == 'development' and os.getenv('GEMINI_API_KEY_DEV'):
            # In development mode with dev key, use it directly
            user_api_key = os.getenv('GEMINI_API_KEY_DEV')
        else:
            # Try to get user's API key (encrypted or plain text)
            encrypted_api_key = data.get('encrypted_api_key')
            if encrypted_api_key:
                try:
                    user_api_key = encryption_service.decrypt(encrypted_api_key)
                except ValueError as e:
                    return jsonify({'error': f'Invalid encrypted API key: {str(e)}'}), 400
            else:
                user_api_key = data.get('api_key')  # Fallback to plain text
        
        if user_api_key == "null" or user_api_key is None:
            user_api_key = None

        if not user_api_key:
            return jsonify({'error': 'API key required'}), 400

        # Use appropriate key for the request
        # Handle both 'context' and 'shared_context' for backward compatibility
        user_context = data.get('shared_context') or data.get('context')
        response = ai_service.send_message(
            message=data['message'],
            user_context=user_context,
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

        # Handle API key - user key takes precedence over development key
        user_api_key = None
        
        # Try to get user's API key first (encrypted or plain text)
        encrypted_api_key = request.form.get('encrypted_api_key')
        if encrypted_api_key:
            try:
                user_api_key = encryption_service.decrypt(encrypted_api_key)
            except ValueError as e:
                return jsonify({'error': f'Invalid encrypted API key: {str(e)}'}), 400
        else:
            user_api_key = request.form.get('api_key')  # Fallback to plain text
        
        # If no user key provided, fall back to development key in development mode
        if not user_api_key and os.getenv('FLASK_ENV') == 'development':
            user_api_key = os.getenv('GEMINI_API_KEY_DEV')
        
        if not user_api_key:
            return jsonify({'error': 'API key required'}), 400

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
        
        # Handle encrypted API key
        encrypted_api_key = data.get('encrypted_api_key')
        api_key = None
        
        if encrypted_api_key:
            try:
                api_key = encryption_service.decrypt(encrypted_api_key)
            except ValueError as e:
                return jsonify({'valid': False, 'message': f'Invalid encrypted API key: {str(e)}'})
        else:
            api_key = data.get('api_key')  # Fallback to plain text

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
                # Return only masked version for security (dev mode)
                masked_key = dev_key[:4] + '****' + dev_key[-4:] if len(dev_key) >= 8 else '********'
                return jsonify({
                    'success': True,
                    'masked_key': masked_key,
                    'isDev': True
                })
            else:
                return jsonify({'success': False, 'message': 'Development API key not configured', 'isDev': True})
        else:
            return jsonify({'success': False, 'message': 'Not in development mode', 'isDev': False})
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)})

@ai_chat_bp.route('/api-key-status', methods=['GET'])
def get_api_key_status():
    """Check the status of the current API key"""
    try:
        # Get the current API key being used
        dev_key = os.getenv('GEMINI_API_KEY_DEV')
        user_key = request.args.get('user_key')  # Optional user key to test
        
        # Determine which key to test
        test_key = user_key if user_key else dev_key
        
        if not test_key:
            return jsonify({
                'success': False,
                'status': 'no_key',
                'message': 'No API key available'
            })
        
        # Test the API key with a simple request
        try:
            import google.genai as genai
            client = genai.Client(api_key=test_key)
            response = client.models.generate_content(
                model='gemini-2.5-flash',
                contents=[{"parts": [{"text": "Hello"}]}]
            )
            
            return jsonify({
                'success': True,
                'status': 'valid',
                'message': 'API key is valid and working',
                'key_type': 'user' if user_key else 'development',
                'masked_key': test_key[:4] + '****' + test_key[-4:] if len(test_key) >= 8 else '********'
            })
            
        except Exception as api_error:
            error_str = str(api_error)
            
            if 'API key' in error_str or 'INVALID_ARGUMENT' in error_str:
                return jsonify({
                    'success': False,
                    'status': 'invalid',
                    'message': 'API key is invalid',
                    'key_type': 'user' if user_key else 'development',
                    'error': error_str
                })
            elif 'rate limit' in error_str.lower() or 'quota' in error_str.lower():
                return jsonify({
                    'success': False,
                    'status': 'rate_limited',
                    'message': 'API key is valid but rate limited',
                    'key_type': 'user' if user_key else 'development',
                    'error': error_str
                })
            else:
                return jsonify({
                    'success': False,
                    'status': 'error',
                    'message': 'API key test failed',
                    'key_type': 'user' if user_key else 'development',
                    'error': error_str
                })
                
    except Exception as e:
        return jsonify({
            'success': False,
            'status': 'error',
            'message': f'Failed to check API key status: {str(e)}'
        })

@ai_chat_bp.route('/encryption-key', methods=['GET'])
def get_encryption_key():
    """Get encryption public key for frontend"""
    try:
        public_key = encryption_service.get_public_key()
        return jsonify({
            'success': True,
            'public_key': public_key
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@ai_chat_bp.route('/encrypted-development-key', methods=['GET'])
def get_encrypted_development_key():
    """Get the development API key encrypted for frontend"""
    try:
        # Determine if we're in development mode
        force_mode = os.getenv('FORCE_MODE', 'development')  # Default to 'development'
        is_dev = force_mode != 'normal' and os.getenv('FLASK_ENV') == 'development'
        
        if is_dev:
            dev_key = os.getenv('GEMINI_API_KEY_DEV')
            if dev_key:
                # Encrypt the development key
                encrypted_key = encryption_service.encrypt(dev_key)
                return jsonify({
                    'success': True,
                    'encrypted_key': encrypted_key,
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
        # Clear the session cache for system prompt
        ai_service.clear_session_cache()
        
        # For now, just return success - can be extended with database storage
        return jsonify({
            'success': True,
            'message': 'Chat history and session cache cleared'
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500 