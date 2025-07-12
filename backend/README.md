# Job Assistant Backend

Flask-based backend server for the Job Assistant application.

## Environment Setup

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Environment Configuration

The application uses environment-specific configuration files:

#### For Development:

```bash
# The .env.development file is already configured for development
# It contains safe development values
```

#### For Production:

1. Copy the production environment template:

   ```bash
   cp .env.production.example .env.production
   ```

2. Edit `.env.production` and set your production values:
   - `SECRET_KEY`: Generate a strong random key (at least 32 characters)
   - `FLASK_ENV`: Should be set to `production`

### 3. Generate a Secure Secret Key

For production, generate a secure secret key:

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

### 4. Run the Server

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

## Environment Files

- `.env.development` - Development configuration (safe to commit)
- `.env.production.example` - Production template (safe to commit)
- `.env.production` - Production configuration (NEVER commit this file)

## Security Notes

- Never commit `.env.production` files to version control
- Use strong, unique secret keys in production (at least 32 characters)
- Consider using a secrets management service for production deployments
- The development environment uses safe default values
- Production environment validates secret key length and strength
