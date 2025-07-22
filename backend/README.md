# Job Assistant Backend

Flask-based backend server for the Job Assistant application.

## Environment Setup

### 1. Create and Activate Virtual Environment

**Create virtual environment:**

```bash
python -m venv venv
```

**Activate virtual environment:**

- **Git Bash (recommended):**
  ```bash
  source venv/Scripts/activate
  ```
- **Windows CMD:**
  ```cmd
  venv\Scripts\activate
  ```
- **Windows PowerShell:**
  ```powershell
  .\venv\Scripts\Activate.ps1
  ```

**Upgrade pip (recommended):**

```bash
python -m pip install --upgrade pip
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Environment Configuration

The application uses environment-specific configuration files:

- `.env.development` - Development configuration (safe to commit)
- `.env.production.example` - Production template (safe to commit)
- `.env.production` - Production configuration (NEVER commit this file)

#### For Development:

- The `.env.development` file is already configured for development and is committed to git.
- It contains safe development values. You may set `GEMINI_API_KEY_DEV` for a default dev key (see below).

#### For Production:

1. Copy the production environment template:
   ```bash
   cp .env.production.example .env.production
   ```
2. Edit `.env.production` and set your production values:
   - `SECRET_KEY`: Generate a strong random key (at least 32 characters)
   - `ENCRYPTION_SECRET`: Generate a strong random secret (see [ENCRYPTION_TESTING.md](ENCRYPTION_TESTING.md))
   - `FLASK_ENV`: Should be set to `production`

**Never commit `.env.production` or `encryption_secret.key` to version control.**

### 4. Generate a Secure Secret Key

For production, generate a secure secret key:

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

### 5. Run the Server

**Development:**

```bash
# Uses .env.development automatically
python server.py
```

**Production:**

```bash
# Set environment to production (uses .env.production)
export FLASK_ENV=production
python server.py
```

### 6. Environment Variable Logic

- The backend uses `FLASK_ENV` to determine mode.
- `FORCE_MODE` can override the mode for testing (see [development-mode-and-api-key.md](../docs/development-mode-and-api-key.md)).
- In development mode, if `GEMINI_API_KEY_DEV` is set, it is always used for AI requests (user keys are ignored).
- In production, or if `FORCE_MODE=normal`, user-provided API keys are required.

See [docs/development-mode-and-api-key.md](../docs/development-mode-and-api-key.md) for full details.

## Project Structure

```
backend/
├── app/
│   ├── __init__.py          # App factory with environment loading
│   ├── config.py            # Environment-specific configuration
│   ├── routes/              # API routes
│   ├── services/            # Business logic
│   └── utils/               # Utility functions
├── server.py                # Application entry point
├── requirements.txt         # Python dependencies
├── .env.development         # Development environment (committed)
├── .env.production.example  # Production template (committed)
├── README.md                # This file
```

## API Endpoints

- `/api/upload-data` - Resume upload and parsing
- `/api/export/<format>` - Resume export (md, pdf, docx)
- `/api/export-cover-letter/<format>` - Cover letter export
- `/api/health` - Health check
- `/api/chat/send` - AI chat message
- `/api/chat/send-with-file` - AI chat with file attachment
- `/api/chat/validate-key` - Validate API key
- `/api/chat/clear` - Clear chat session cache
- `/api/chat/encryption-key` - Get encryption public key
- `/api/chat/encrypted-development-key` - Get encrypted dev key (dev mode)
- `/api/chat/development-key` - Get masked dev key (dev mode)
- `/api/chat/api-key-status` - Check API key status

See [docs/api.md](../docs/api.md) for full API documentation.

## Encryption & Session Caching

- API keys are encrypted in the browser before being sent to the backend. See [ENCRYPTION_TESTING.md](ENCRYPTION_TESTING.md) and [docs/encryption-implementation.md](../docs/encryption-implementation.md).
- The backend uses session-based caching to only send the system prompt to the AI once per session, reducing token usage. See [SESSION_CACHING_IMPLEMENTATION.md](SESSION_CACHING_IMPLEMENTATION.md).

## Running Tests

- **Session caching test:**
  ```bash
  python test_session_caching.py
  ```
- **Encryption test:**
  ```bash
  python test_encryption.py
  ```

## Security Notes

- Never commit `.env.production` or `encryption_secret.key` files to version control
- Use strong, unique secret keys in production (at least 32 characters)
- Consider using a secrets management service for production deployments
- The development environment uses safe default values
- Production environment validates secret key length and strength
- Virtual environment keeps dependencies isolated and secure

## Troubleshooting

- **Import errors:** Make sure your virtual environment is activated
- **Missing packages:** Run `pip install -r requirements.txt`
- **Environment issues:** Check that `.env.development` exists and is properly formatted
- **API key issues:** See [docs/development-mode-and-api-key.md](../docs/development-mode-and-api-key.md)
- **Encryption issues:** See [ENCRYPTION_TESTING.md](ENCRYPTION_TESTING.md)
- **Session caching issues:** See [SESSION_CACHING_IMPLEMENTATION.md](SESSION_CACHING_IMPLEMENTATION.md)

For more, see [docs/troubleshooting.md](../docs/troubleshooting.md).
