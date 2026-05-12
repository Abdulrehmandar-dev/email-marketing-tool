"""
Database Models for MailFlow
"""

from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
try:
    from backend.database import db
except ImportError:
    from database import db


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(150), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    contacts = db.relationship("Contact", backref="owner", lazy=True)
    campaigns = db.relationship("Campaign", backref="owner", lazy=True)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {"id": self.id, "name": self.name, "email": self.email, "created_at": str(self.created_at)}


class Contact(db.Model):
    __tablename__ = "contacts"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(150), nullable=False)
    phone = db.Column(db.String(20))
    group = db.Column(db.String(50), default="General")
    status = db.Column(db.String(20), default="subscribed")  # subscribed, unsubscribed, bounced
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "phone": self.phone,
            "group": self.group,
            "status": self.status,
            "created_at": str(self.created_at),
        }


class Campaign(db.Model):
    __tablename__ = "campaigns"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    subject = db.Column(db.String(300), nullable=False)
    content = db.Column(db.Text, nullable=False)
    template_id = db.Column(db.Integer, db.ForeignKey("email_templates.id"), nullable=True)
    target_group = db.Column(db.String(50), default="All")
    status = db.Column(db.String(20), default="draft")  # draft, scheduled, sent, failed
    scheduled_at = db.Column(db.DateTime, nullable=True)
    sent_at = db.Column(db.DateTime, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    logs = db.relationship("EmailLog", backref="campaign", lazy=True)
    analytics = db.relationship("Analytics", backref="campaign", uselist=False)

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "subject": self.subject,
            "status": self.status,
            "target_group": self.target_group,
            "scheduled_at": str(self.scheduled_at) if self.scheduled_at else None,
            "sent_at": str(self.sent_at) if self.sent_at else None,
            "created_at": str(self.created_at),
        }


class EmailLog(db.Model):
    __tablename__ = "email_logs"

    id = db.Column(db.Integer, primary_key=True)
    campaign_id = db.Column(db.Integer, db.ForeignKey("campaigns.id"), nullable=False)
    contact_id = db.Column(db.Integer, db.ForeignKey("contacts.id"), nullable=False)
    status = db.Column(db.String(20), default="pending")  # pending, sent, failed, bounced
    sent_at = db.Column(db.DateTime, nullable=True)
    opened_at = db.Column(db.DateTime, nullable=True)
    clicked_at = db.Column(db.DateTime, nullable=True)

    def to_dict(self):
        return {
            "id": self.id,
            "campaign_id": self.campaign_id,
            "contact_id": self.contact_id,
            "status": self.status,
            "sent_at": str(self.sent_at) if self.sent_at else None,
            "opened": self.opened_at is not None,
            "clicked": self.clicked_at is not None,
        }


class Analytics(db.Model):
    __tablename__ = "analytics"

    id = db.Column(db.Integer, primary_key=True)
    campaign_id = db.Column(db.Integer, db.ForeignKey("campaigns.id"), unique=True, nullable=False)
    total_sent = db.Column(db.Integer, default=0)
    open_count = db.Column(db.Integer, default=0)
    click_count = db.Column(db.Integer, default=0)
    bounce_count = db.Column(db.Integer, default=0)
    unsubscribe_count = db.Column(db.Integer, default=0)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    @property
    def open_rate(self):
        if self.total_sent == 0:
            return 0
        return round((self.open_count / self.total_sent) * 100, 2)

    @property
    def click_rate(self):
        if self.total_sent == 0:
            return 0
        return round((self.click_count / self.total_sent) * 100, 2)

    def to_dict(self):
        return {
            "campaign_id": self.campaign_id,
            "total_sent": self.total_sent,
            "open_count": self.open_count,
            "click_count": self.click_count,
            "bounce_count": self.bounce_count,
            "unsubscribe_count": self.unsubscribe_count,
            "open_rate": self.open_rate,
            "click_rate": self.click_rate,
        }


class EmailTemplate(db.Model):
    __tablename__ = "email_templates"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    category = db.Column(db.String(50), default="general")  # newsletter, promotion, welcome
    html_content = db.Column(db.Text, nullable=False)
    thumbnail_url = db.Column(db.String(300))
    is_default = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "category": self.category,
            "thumbnail_url": self.thumbnail_url,
            "is_default": self.is_default,
        }
