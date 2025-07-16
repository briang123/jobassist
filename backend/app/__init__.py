from flask import Flask
from flask_cors import CORS
from .routes.api import api_bp
from .routes.static_files import static_bp
from .routes.ai_chat_routes import ai_chat_bp
from .error_handlers import register_error_handlers
import os
from dotenv import load_dotenv
from .config import DevelopmentConfig, ProductionConfig

# Load environment variables from appropriate .env file
env = os.getenv("FLASK_ENV", "development")
if env == "production":
    load_dotenv('.env.production')
else:
    load_dotenv('.env.development')

def create_app():
    app = Flask(__name__, static_folder=None)
    if env == "production":
        app.config.from_object(ProductionConfig)
    else:
        app.config.from_object(DevelopmentConfig)

    # Enable CORS for all routes
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    # Register blueprints
    app.register_blueprint(api_bp)
    app.register_blueprint(static_bp)
    app.register_blueprint(ai_chat_bp)

    # Register error handlers
    register_error_handlers(app)

    return app
