# Encryption Key Testing Guide

## Overview

This guide explains how to test the encryption key functionality in development and production modes. The encryption system uses AES-256-GCM for secure API key encryption between frontend and backend.

## How the Encryption System Works

### Development Mode

- **Secret Storage**: File-based secret stored in `encryption_secret.key` (project root)
- **Key Generation**: Automatically generates a 32-byte random key on first use
- **API Endpoint**: `/api/chat/encryption-key` provides public key to frontend
- **Fallback**: Supports both encrypted and plain text API keys for local testing

### Production Mode

- **Secret Storage**: Environment variable `ENCRYPTION_SECRET` (must be set in `.env.production`)
- **Key Derivation**: Uses PBKDF2-HMAC-SHA256 to derive key from secret
- **Security**: Requires strong random secret (64+ characters recommended)
- **API Key Requirement**: Only encrypted API keys are accepted; plain text is rejected

See [docs/encryption-implementation.md](../docs/encryption-implementation.md) for full technical details.

## Session-Based System Prompt Caching

- The backend uses session-based caching to only send the system prompt to the AI once per session, reducing token usage.
- Encryption and session caching work together: encrypted API keys are required for all chat endpoints in production, and session cache is managed per user session.
- See [SESSION_CACHING_IMPLEMENTATION.md](SESSION_CACHING_IMPLEMENTATION.md) for details.

## Testing the Encryption Key

### 1. Quick Test (Server Running)

If the Flask server is already running:

```bash
cd backend
python test_encryption.py
```

This will test:

- ✅ Encryption service initialization
- ✅ Secret key generation/storage
- ✅ Encryption/decryption functionality
- ✅ Public key generation
- ✅ API endpoint accessibility

### 2. Manual Testing Steps

#### Step 1: Check Secret File (Development Only)

```bash
# Check if secret file exists
ls -la ../encryption_secret.key

# View secret (hex format)
hexdump -C ../encryption_secret.key
```

#### Step 2: Test Encryption Service

```python
from app.services.encryption_service import EncryptionService

# Initialize service
encryption_service = EncryptionService()

# Test encryption
test_data = "your-api-key-here"
encrypted = encryption_service.encrypt(test_data)
print(f"Encrypted: {encrypted}")

# Test decryption
decrypted = encryption_service.decrypt(encrypted)
print(f"Decrypted: {decrypted}")

# Verify
assert decrypted == test_data
print("✅ Encryption test passed!")
```

#### Step 3: Test API Endpoint

```bash
# Test the encryption key endpoint
curl http://localhost:5000/api/chat/encryption-key
```

Expected response:

```json
{
  "success": true,
  "public_key": "...hex string..."
}
```

### 3. Frontend Integration Test

```javascript
// Initialize encryption service
await window.EncryptionService.initialize();

// Test encryption
const apiKey = 'your-test-api-key';
const encrypted = await window.EncryptionService.encryptApiKey(apiKey);
console.log('Encrypted API key:', encrypted);

// Check status
console.log('Encryption status:', window.EncryptionService.getStatus());
```

## Troubleshooting

### Common Issues

#### 1. Secret File Not Found (Development Only)

**Problem**: `encryption_secret.key` doesn't exist
**Solution**: The file is created automatically when the encryption service is first initialized

#### 2. Permission Errors

**Problem**: Cannot read/write secret file
**Solution**: Check file permissions and ensure the application has write access to the project root

#### 3. API Endpoint Unavailable

**Problem**: `/api/chat/encryption-key` returns 404
**Solution**: Ensure Flask server is running and the route is properly registered

#### 4. Encryption/Decryption Failures

**Problem**: Data doesn't decrypt correctly
**Solution**:

- Check if the secret key is consistent
- Verify the encryption format matches between frontend and backend
- Ensure the same encryption service instance is used

#### 5. Encrypted Key Not Accepted (Production)

**Problem**: Backend rejects encrypted API key
**Solution**:

- Ensure `ENCRYPTION_SECRET` is set and matches the frontend encryption
- Check for typos or whitespace in the environment variable
- Restart the backend after changing `.env.production`

#### 6. Session Cache Issues

**Problem**: System prompt is sent on every request
**Solution**: See [SESSION_CACHING_IMPLEMENTATION.md](SESSION_CACHING_IMPLEMENTATION.md) and ensure session is configured correctly in Flask

### Debug Commands

```bash
# Check if server is running
curl http://localhost:5000/api/chat/encryption-key

# Check secret file
ls -la ../encryption_secret.key

# View secret content (be careful!)
hexdump -C ../encryption_secret.key

# Test encryption service directly
python -c "
from app.services.encryption_service import EncryptionService
es = EncryptionService()
print('Secret key:', es.secret_key.hex())
print('Public key:', es.get_public_key())
"
```

## Security Considerations

### Development Mode

- Secret key is stored in plain text file (auto-generated)
- File should be added to `.gitignore`
- Key is automatically generated on first use

### Production Mode

- Use strong random secret (64+ characters recommended)
- Store secret in environment variable `ENCRYPTION_SECRET`
- Never commit secret to version control
- Use key derivation for additional security

### Key Generation

```bash
# Generate a strong random secret for production
python -c "import secrets; print(secrets.token_hex(32))"
```

## Environment Configuration

### Development (.env.development)

```env
FLASK_ENV=development
# Secret key is automatically generated and stored in file
```

### Production (.env.production)

```env
FLASK_ENV=production
ENCRYPTION_SECRET=your_strong_random_secret_here_64_characters_long
```

## Testing Checklist

- [ ] Secret file exists and is readable (development)
- [ ] Encryption service initializes without errors
- [ ] Data can be encrypted and decrypted correctly
- [ ] Public key is generated and accessible
- [ ] API endpoint returns correct public key
- [ ] Frontend can encrypt API keys
- [ ] Encrypted data can be decrypted by backend
- [ ] No sensitive data is logged or exposed
- [ ] Session cache works as expected (see [SESSION_CACHING_IMPLEMENTATION.md](SESSION_CACHING_IMPLEMENTATION.md))

## Files Involved

- `backend/app/services/encryption_service.py` - Core encryption logic
- `backend/app/routes/ai_chat_routes.py` - API endpoints
- `frontend/js/encryption.js` - Frontend encryption
- `encryption_secret.key` - Secret key file (auto-generated, dev only)
- `backend/test_encryption.py` - Test script
- `backend/SESSION_CACHING_IMPLEMENTATION.md` - Session caching details

See also: [docs/encryption-implementation.md](../docs/encryption-implementation.md)
