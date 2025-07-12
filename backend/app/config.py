import os

class Config:
    # Use environment variable for SECRET_KEY, with a fallback for development only
    SECRET_KEY = os.getenv('SECRET_KEY', 'dev-secret-key-change-in-production')
    
    # Security warning for development
    if SECRET_KEY == 'dev-secret-key-change-in-production':
        print("⚠️  WARNING: Using development secret key. Set SECRET_KEY environment variable for production.")
    
    # Add any config that is common to all environments here

class DevelopmentConfig(Config):
    DEBUG = True
    TESTING = True
    # Add any development-specific config here

class ProductionConfig(Config):
    DEBUG = False
    TESTING = False
    
    # Security validation for production
    if Config.SECRET_KEY == 'dev-secret-key-change-in-production':
        raise ValueError("SECRET_KEY must be set in production environment")
    
    # Add any production-specific config here
