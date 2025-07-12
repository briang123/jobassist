# Job Assistant Backend

Flask-based backend server for the Job Assistant application.

## Environment Setup

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Environment Configuration

1. Copy the example environment file:

   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and set your configuration:
   - `SECRET_KEY`: Generate a strong random key for production
   - `FLASK_ENV`: Set to `production` for production deployment

### 3. Generate a Secure Secret Key

For production, generate a secure secret key:

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

### 4. Run the Server

Development:

```bash
python server.py
```

Production:

```bash
export FLASK_ENV=production
export SECRET_KEY=your-generated-secret-key
python server.py
```

## Security Notes

- Never commit `.env` files to version control
- Use strong, unique secret keys in production
- Consider using a secrets management service for production deployments
- The current `.env.example` file is safe to commit as it contains no real secrets
