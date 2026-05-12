"""
MailFlow - Email Marketing Tool
Backend: Flask REST API
"""

from flask import Flask
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from flask_mail import Mail
from celery import Celery

try:
    from backend.database import db
    from backend.config.settings import Config
except ImportError:
    from database import db
    from config.settings import Config

jwt = JWTManager()
mail = Mail()
celery = Celery()


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Extensions - Initialize in correct order
    db.init_app(app)
    jwt.init_app(app)
    mail.init_app(app)
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    # Celery
    celery.conf.update(app.config)

    # Register Blueprints first
    try:
        from backend.routes.auth import auth_bp
        from backend.routes.contacts import contacts_bp
        from backend.routes.campaigns import campaigns_bp
        from backend.routes.analytics import analytics_bp
    except ImportError:
        from routes.auth import auth_bp
        from routes.contacts import contacts_bp
        from routes.campaigns import campaigns_bp
        from routes.analytics import analytics_bp

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(contacts_bp, url_prefix="/api/contacts")
    app.register_blueprint(campaigns_bp, url_prefix="/api/campaigns")
    app.register_blueprint(analytics_bp, url_prefix="/api/analytics")

    # Create tables in app context
    with app.app_context():
        db.create_all()

    return app


if __name__ == "__main__":
    app = create_app()
    app.run(debug=True, port=5000)
