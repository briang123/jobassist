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

#### For Development:

```bash
# The .env.development file is already configured for development
# It contains safe development values and is committed to git
```

#### For Production:

1. Copy the production environment template:

   ```bash
   cp .env.production.example .env.production
   ```

2. Edit `.env.production` and set your production values:
   - `SECRET_KEY`: Generate a strong random key (at least 32 characters)
   - `FLASK_ENV`: Should be set to `production`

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

## Environment Files

- `.env.development` - Development configuration (safe to commit)
- `.env.production.example` - Production template (safe to commit)
- `.env.production` - Production configuration (NEVER commit this file)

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
├── .env.development        # Development environment (committed)
├── .env.production.example # Production template (committed)
└── README.md               # This file
```

## Security Notes

- Never commit `.env.production` files to version control
- Use strong, unique secret keys in production (at least 32 characters)
- Consider using a secrets management service for production deployments
- The development environment uses safe default values
- Production environment validates secret key length and strength
- Virtual environment keeps dependencies isolated and secure

## Development Workflow

1. **Start development:**

   ```bash
   source venv/Scripts/activate  # Activate virtual environment
   python server.py              # Run development server
   ```

2. **Deactivate when done:**
   ```bash
   deactivate
   ```

## Troubleshooting

- **Import errors:** Make sure your virtual environment is activated
- **Missing packages:** Run `pip install -r requirements.txt`
- **Environment issues:** Check that `.env.development` exists and is properly formatted
