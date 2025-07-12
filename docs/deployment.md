# Backend Deployment Guide

This guide provides comprehensive instructions for deploying the Job Application Assistant backend to production environments.

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [Environment Setup](#environment-setup)
- [Deployment Options](#deployment-options)
- [Security Configuration](#security-configuration)
- [Production Checklist](#production-checklist)
- [Monitoring & Logging](#monitoring--logging)
- [Troubleshooting](#troubleshooting)

## 🔧 Prerequisites

### System Requirements

- **Python**: 3.11 or higher
- **Memory**: Minimum 512MB RAM (1GB recommended)
- **Storage**: 1GB free space
- **Network**: HTTPS support for production

### Required Software

```bash
# Python 3.11+
python --version

# pip (Python package manager)
pip --version

# git (for deployment)
git --version

# nginx (for reverse proxy, optional)
nginx -v
```

### Dependencies

All required dependencies are listed in `requirements.txt`:

```bash
Flask==2.3.3
Flask-CORS==4.0.0
python-dotenv==1.0.0
pdfplumber==0.9.0
PyPDF2==3.0.1
python-docx==0.8.11
markdown==3.5.1
reportlab==4.0.7
python-dateutil==2.8.2
Werkzeug==2.3.7
```

## 🌍 Environment Setup

### 1. Generate Production Secret Key

**Generate a secure secret key:**

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

**Example output:**

```
a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456
```

### 2. Configure Production Environment

**Copy the production environment template:**

```bash
cp .env.production.example .env.production
```

**Edit `.env.production` with your production values:**

```env
# Production Environment Configuration
FLASK_ENV=production

# Production Secret Key (MUST be at least 32 characters)
SECRET_KEY=a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456

# Production Settings (security-focused)
DEBUG=False
TESTING=False

# Production Logging
LOG_LEVEL=WARNING

# Production Security Headers
SECURE_HEADERS=True

# File Upload Settings
MAX_CONTENT_LENGTH=16777216
UPLOAD_FOLDER=uploads

# CORS Settings (customize for your domain)
CORS_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

### 3. Create Upload Directory

```bash
mkdir -p uploads
chmod 755 uploads
```

## 🚀 Deployment Options

### Option 1: Direct Python Deployment

**Suitable for**: Small to medium applications, development servers

#### Setup

```bash
# Clone repository
git clone <repository-url>
cd jobassist/backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure production environment
cp .env.production.example .env.production
# Edit .env.production with your values

# Run the application
export FLASK_ENV=production
python server.py
```

#### Using Gunicorn (Recommended for Production)

```bash
# Install Gunicorn
pip install gunicorn

# Run with Gunicorn
gunicorn --bind 0.0.0.0:5000 --workers 4 --timeout 120 server:app
```

**Gunicorn Configuration (`gunicorn.conf.py`):**

```python
# Gunicorn configuration
bind = "0.0.0.0:5000"
workers = 4
worker_class = "sync"
worker_connections = 1000
timeout = 120
keepalive = 2
max_requests = 1000
max_requests_jitter = 50
preload_app = True
```

### Option 2: Docker Deployment

**Suitable for**: Containerized environments, cloud platforms

#### Dockerfile

```dockerfile
FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements and install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Create upload directory
RUN mkdir -p uploads && chmod 755 uploads

# Expose port
EXPOSE 5000

# Set environment
ENV FLASK_ENV=production

# Run the application
CMD ["gunicorn", "--bind", "0.0.0.0:5000", "--workers", "4", "server:app"]
```

#### Docker Compose

```yaml
version: '3.8'

services:
  jobassist-backend:
    build: .
    ports:
      - '5000:5000'
    environment:
      - FLASK_ENV=production
      - SECRET_KEY=${SECRET_KEY}
    volumes:
      - ./uploads:/app/uploads
    restart: unless-stopped
```

#### Build and Run

```bash
# Build the image
docker build -t jobassist-backend .

# Run the container
docker run -d \
  --name jobassist-backend \
  -p 5000:5000 \
  -e SECRET_KEY=your-secret-key \
  -v $(pwd)/uploads:/app/uploads \
  jobassist-backend
```

### Option 3: Cloud Platform Deployment

#### Heroku

**Create `Procfile`:**

```
web: gunicorn server:app
```

**Deploy:**

```bash
# Install Heroku CLI
heroku create your-app-name
git push heroku main
```

#### Railway

**Deploy with Railway CLI:**

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway init
railway up
```

#### DigitalOcean App Platform

**Create `app.yaml`:**

```yaml
name: jobassist-backend
services:
  - name: web
    source_dir: /backend
    github:
      repo: your-username/jobassist
      branch: main
    run_command: gunicorn server:app
    environment_slug: python
    instance_count: 1
    instance_size_slug: basic-xxs
```

## 🔒 Security Configuration

### 1. Environment Security

**Never commit production secrets:**

```bash
# Add to .gitignore
.env.production
*.pem
*.key
```

**Use environment variables:**

```bash
export SECRET_KEY=your-secret-key
export FLASK_ENV=production
```

### 2. HTTPS Configuration

**Nginx SSL Configuration:**

```nginx
server {
    listen 443 ssl;
    server_name yourdomain.com;

    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 3. Security Headers

**Add security middleware:**

```python
from flask_talisman import Talisman

# In your app factory
Talisman(app,
    content_security_policy={
        'default-src': "'self'",
        'script-src': "'self' 'unsafe-inline'",
        'style-src': "'self' 'unsafe-inline' https://cdn.jsdelivr.net",
        'font-src': "'self' https://cdnjs.cloudflare.com",
        'img-src': "'self' data: https:",
    }
)
```

### 4. Rate Limiting

**Install Flask-Limiter:**

```bash
pip install Flask-Limiter
```

**Configure rate limiting:**

```python
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address

limiter = Limiter(
    app,
    key_func=get_remote_address,
    default_limits=["200 per day", "50 per hour"]
)

# Apply to specific endpoints
@app.route('/api/upload-data')
@limiter.limit("10 per minute")
def upload_data():
    # Your upload logic
    pass
```

## 📋 Production Checklist

### Pre-Deployment

- [ ] **Environment Variables**

  - [ ] `SECRET_KEY` is at least 32 characters
  - [ ] `FLASK_ENV=production`
  - [ ] `DEBUG=False`
  - [ ] `TESTING=False`

- [ ] **Security**

  - [ ] HTTPS configured
  - [ ] Rate limiting enabled
  - [ ] CORS properly configured
  - [ ] Security headers set

- [ ] **File System**

  - [ ] Upload directory created
  - [ ] Proper permissions set
  - [ ] Disk space available

- [ ] **Dependencies**
  - [ ] All requirements installed
  - [ ] Virtual environment activated
  - [ ] No development dependencies

### Post-Deployment

- [ ] **Health Check**

  - [ ] API responds to `/api/health`
  - [ ] File upload works
  - [ ] Export generation works

- [ ] **Performance**

  - [ ] Response times under 5 seconds
  - [ ] Memory usage stable
  - [ ] No memory leaks

- [ ] **Monitoring**
  - [ ] Logs being generated
  - [ ] Error tracking configured
  - [ ] Uptime monitoring active

## 📊 Monitoring & Logging

### 1. Application Logging

**Configure logging in your app:**

```python
import logging
from logging.handlers import RotatingFileHandler

def setup_logging(app):
    if not app.debug:
        file_handler = RotatingFileHandler(
            'logs/jobassist.log',
            maxBytes=10240000,
            backupCount=10
        )
        file_handler.setFormatter(logging.Formatter(
            '%(asctime)s %(levelname)s: %(message)s [in %(pathname)s:%(lineno)d]'
        ))
        file_handler.setLevel(logging.INFO)
        app.logger.addHandler(file_handler)
        app.logger.setLevel(logging.INFO)
        app.logger.info('JobAssist startup')
```

### 2. Error Tracking

**Sentry Integration:**

```bash
pip install sentry-sdk[flask]
```

```python
import sentry_sdk
from sentry_sdk.integrations.flask import FlaskIntegration

sentry_sdk.init(
    dsn="your-sentry-dsn",
    integrations=[FlaskIntegration()],
    traces_sample_rate=1.0,
)
```

### 3. Health Monitoring

**Create health check endpoint:**

```python
@app.route('/health')
def health_check():
    return {
        'status': 'healthy',
        'timestamp': datetime.utcnow().isoformat(),
        'version': '1.0.0'
    }
```

## 🐛 Troubleshooting

### Common Issues

#### 1. Secret Key Error

```
ValueError: SECRET_KEY environment variable must be set
```

**Solution:**

```bash
export SECRET_KEY=your-secret-key
# or set in .env.production
```

#### 2. Permission Denied

```
PermissionError: [Errno 13] Permission denied: 'uploads/'
```

**Solution:**

```bash
mkdir -p uploads
chmod 755 uploads
chown www-data:www-data uploads  # If using nginx
```

#### 3. Memory Issues

```
MemoryError: Unable to allocate array
```

**Solution:**

- Increase server memory
- Optimize file processing
- Add memory limits to uploads

#### 4. File Upload Failures

```
413 Request Entity Too Large
```

**Solution:**

```python
# Increase max content length
app.config['MAX_CONTENT_LENGTH'] = 32 * 1024 * 1024  # 32MB
```

### Debug Commands

**Check application status:**

```bash
# Check if app is running
curl http://localhost:5000/api/health

# Check logs
tail -f logs/jobassist.log

# Check process
ps aux | grep python
```

**Test file upload:**

```bash
curl -X POST http://localhost:5000/api/upload-data \
  -F "file=@test-resume.pdf"
```

**Test export:**

```bash
curl -X POST http://localhost:5000/api/export/pdf \
  -H "Content-Type: application/json" \
  -d @test-data.json
```

## 🔄 Maintenance

### Regular Tasks

**Daily:**

- Check application logs
- Monitor disk space
- Verify upload directory cleanup

**Weekly:**

- Review error logs
- Check performance metrics
- Update dependencies

**Monthly:**

- Security updates
- Backup verification
- Performance optimization

### Backup Strategy

**Application Data:**

```bash
# Backup uploads directory
tar -czf uploads-backup-$(date +%Y%m%d).tar.gz uploads/

# Backup logs
tar -czf logs-backup-$(date +%Y%m%d).tar.gz logs/
```

**Configuration:**

```bash
# Backup environment files
cp .env.production .env.production.backup
```

## 📚 Additional Resources

### Documentation

- [Flask Deployment Guide](https://flask.palletsprojects.com/en/2.3.x/deploying/)
- [Gunicorn Documentation](https://docs.gunicorn.org/)
- [Nginx Configuration](https://nginx.org/en/docs/)

### Security

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Flask Security](https://flask-security.readthedocs.io/)

### Monitoring

- [Sentry Documentation](https://docs.sentry.io/)
- [Prometheus Monitoring](https://prometheus.io/)

---

This deployment guide provides a comprehensive approach to deploying the Job Application Assistant backend securely and efficiently in production environments.
