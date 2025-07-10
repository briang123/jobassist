class Config:
    SECRET_KEY = 'job-autofiller-secret-key-2024'
    # Add any config that is common to all environments here

class DevelopmentConfig(Config):
    DEBUG = True
    TESTING = True
    # Add any development-specific config here

class ProductionConfig(Config):
    DEBUG = False
    TESTING = False
    # Add any production-specific config here
