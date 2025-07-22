import os

class Config:
    # Use environment variable for SECRET_KEY with fallback for development
    SECRET_KEY = os.getenv('SECRET_KEY')
    
    # Security validation - ensure SECRET_KEY is set
    if not SECRET_KEY:
        if os.getenv('FLASK_ENV', 'development') == 'development':
            SECRET_KEY = 'dev-secret-key-change-in-production'
        else:
            import secrets
            SECRET_KEY = secrets.token_hex(32)
            print("WARNING: Using auto-generated SECRET_KEY. Set SECRET_KEY environment variable for production.")
    
    # Add any config that is common to all environments here

class DevelopmentConfig(Config):
    DEBUG = True
    TESTING = True
    # Add any development-specific config here

class ProductionConfig(Config):
    DEBUG = False
    TESTING = False
    
    # Additional production security checks - only run if actually in production
    if os.getenv('FLASK_ENV') == 'production':
        if Config.SECRET_KEY and len(Config.SECRET_KEY) < 32:
            raise ValueError("Production SECRET_KEY must be at least 32 characters long")
    
    # Add any production-specific config here
