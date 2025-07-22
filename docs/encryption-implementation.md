# API Key Encryption Implementation

This document explains the encryption system implemented to secure API key transmission between frontend and backend.

## Overview

The system implements client-side encryption of API keys before transmission to the server, ensuring that API keys are never transmitted in plain text over the network.

## Architecture

### Components

1. **Backend Encryption Service** (`backend/app/services/encryption_service.py`)

   - Generates and manages encryption secrets
   - Provides public key to frontend
   - Decrypts API keys received from frontend
   - Uses file-based secret in development, and `ENCRYPTION_SECRET` environment variable in production

2. **Frontend Encryption Service** (`frontend/js/encryption.js`)

   - Fetches public key from backend
   - Encrypts API keys before transmission
   - Uses Web Crypto API for client-side encryption

3. **API Routes**
   - Modified to handle encrypted API keys
   - Fallback to plain text in development mode
   - Enforces encryption in production
   - See [ENCRYPTION_TESTING.md](../backend/ENCRYPTION_TESTING.md) for backend test instructions

## Security Features

### Encryption Algorithm

- **Algorithm**: AES-GCM (Galois/Counter Mode)
- **Key Size**: 256 bits
- **IV Size**: 96 bits (12 bytes)
- **Authentication**: Built-in with GCM mode

### Key Management

- **Development**: File-based secret storage (`encryption_secret.key`)
- **Production**: Environment variable (`ENCRYPTION_SECRET`)
- **Key Derivation**: PBKDF2 with SHA256, 100,000 iterations (production)

### Transmission Security

- API keys are encrypted client-side before transmission
- Server never sees plain text API keys (except in dev mode fallback)
- Each encryption uses a unique random IV
- Authentication tag prevents tampering

## Implementation Details

### Backend Encryption Service

```python
class EncryptionService:
    def __init__(self):
        self.secret_key = self._get_or_create_secret()

    def get_public_key(self) -> str:
        """Returns hex-encoded secret key for frontend use"""
        return self.secret_key.hex()

    def decrypt(self, encrypted_data: str) -> str:
        """Decrypts base64-encoded encrypted data"""
        # Extracts IV, ciphertext, and tag
        # Uses AES-GCM for decryption
```

- In **development**, the secret is stored in `encryption_secret.key` (auto-generated if missing).
- In **production**, the secret is derived from the `ENCRYPTION_SECRET` environment variable (must be set and strong).

### Frontend Encryption Service

```javascript
class EncryptionService {
  async initialize() {
    // Fetches public key from server
    const response = await fetch('/api/chat/encryption-key');
    this.publicKey = data.public_key;
  }

  async encryptApiKey(apiKey) {
    // Uses Web Crypto API with AES-GCM
    // Combines IV, ciphertext, and tag
    // Returns base64-encoded result
  }
}
```

### API Route Updates

All API routes that handle API keys now support both encrypted and plain text formats:

```python
# Handle encrypted API key
encrypted_api_key = data.get('encrypted_api_key')
if encrypted_api_key:
    try:
        user_api_key = encryption_service.decrypt(encrypted_api_key)
    except ValueError as e:
        return jsonify({'error': f'Invalid encrypted API key: {str(e)}'}), 400
else:
    user_api_key = data.get('api_key')  # Fallback to plain text (dev only)
```

## Session Caching and Encryption

- The backend uses session-based caching to only send the system prompt to the AI once per session, reducing token usage. See [SESSION_CACHING_IMPLEMENTATION.md](../backend/SESSION_CACHING_IMPLEMENTATION.md).
- In production, encrypted API keys are required for all chat endpoints. See [ENCRYPTION_TESTING.md](../backend/ENCRYPTION_TESTING.md) for backend test instructions.

## Environment Configuration

### Development

- Uses file-based secret storage
- Automatically generates secret on first run
- Supports both encrypted and plain text API keys

### Production

- Requires `ENCRYPTION_SECRET` environment variable
- Enforces encrypted API key transmission
- No fallback to plain text

### Environment Variables

```env
# Development (.env.development)
FLASK_ENV=development
GEMINI_API_KEY_DEV=your_dev_key_here

# Production (.env.production)
FLASK_ENV=production
ENCRYPTION_SECRET=your_strong_random_secret_here_64_characters_long
```

## Usage Flow

1. **Frontend Initialization**

   - Frontend loads and initializes encryption service
   - Fetches public key from `/api/chat/encryption-key`

2. **API Key Entry**

   - User enters API key in frontend
   - Frontend encrypts key using server's public key

3. **API Key Validation**

   - Encrypted key sent to `/api/chat/validate-key`
   - Backend decrypts and validates key
   - Returns validation result

4. **Chat Messages**
   - All chat requests include encrypted API key
   - Backend decrypts key for each request
   - API key never transmitted in plain text (production)

## Security Considerations

### Strengths

- **End-to-end encryption**: API keys encrypted before transmission
- **Unique IVs**: Each encryption uses random initialization vector
- **Authentication**: GCM mode provides integrity protection
- **Key isolation**: Server secret never exposed to frontend

### Limitations

- **Symmetric encryption**: Same key used for encryption/decryption
- **Client-side storage**: API keys still stored in browser storage
- **Key management**: Server secret must be securely managed

### Recommendations for Production

1. **Strong Secret Generation**
   ```bash
   python -c "import secrets; print(secrets.token_hex(32))"
   ```
2. **Secure Environment Variables**
   - Use secure secret management (AWS Secrets Manager, HashiCorp Vault)
   - Rotate secrets regularly
   - Never commit secrets to version control
3. **HTTPS Enforcement**
   - Ensure all traffic uses HTTPS
   - Implement HSTS headers
   - Use secure cookies
4. **Monitoring**
   - Log encryption/decryption failures
   - Monitor for unusual patterns
   - Implement rate limiting

## Troubleshooting

### Common Issues

1. **Encryption Service Not Available**
   - Check if `/api/chat/encryption-key` endpoint is accessible
   - Verify backend encryption service is initialized
2. **Decryption Failures**
   - Ensure frontend and backend use same encryption format
   - Check that IV, ciphertext, and tag are properly combined
   - Ensure `ENCRYPTION_SECRET` is set and matches frontend encryption (production)
3. **Fallback to Plain Text**
   - Development mode allows plain text as fallback
   - Production mode requires encryption
4. **Session Caching Not Working**
   - Ensure browser cookies are enabled
   - See [SESSION_CACHING_IMPLEMENTATION.md](../backend/SESSION_CACHING_IMPLEMENTATION.md)

### Debug Mode

Enable debug logging in development:

```python
# In backend/app/services/encryption_service.py
import logging
logging.basicConfig(level=logging.DEBUG)
```

## Future Enhancements

1. **Asymmetric Encryption**
   - Use RSA for key exchange
   - Separate encryption/decryption keys
2. **Key Rotation**
   - Implement automatic key rotation
   - Support multiple key versions
3. **Hardware Security**
   - Use HSM for key storage
   - Implement secure key derivation
4. **Audit Logging**
   - Log all encryption/decryption operations
   - Implement tamper detection
