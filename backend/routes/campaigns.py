"""
Campaign Management Routes
"""

from datetime import datetime
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
try:
    from backend.models.models import Campaign, Contact, Analytics, db
except ImportError:
    from models.models import Campaign, Contact, Analytics, db
try:
    from backend.services.email_service import send_campaign_emails
except ImportError:
    from services.email_service import send_campaign_emails
try:
    from backend.services.scheduler import schedule_campaign
except ImportError:
    from services.scheduler import schedule_campaign


def get_current_user_id():
    return int(get_jwt_identity())

campaigns_bp = Blueprint("campaigns", __name__)


@campaigns_bp.route("/", methods=["GET"])
@jwt_required()
def get_campaigns():
    user_id = get_current_user_id()
    campaigns = Campaign.query.filter_by(user_id=user_id).order_by(Campaign.created_at.desc()).all()
    return jsonify([c.to_dict() for c in campaigns]), 200


@campaigns_bp.route("/", methods=["POST"])
@jwt_required()
def create_campaign():
    user_id = get_current_user_id()
    data = request.get_json()

    if not data.get("title") or not data.get("subject") or not data.get("content"):
        return jsonify({"error": "Title, subject, and content are required"}), 400

    campaign = Campaign(
        user_id=user_id,
        title=data["title"],
        subject=data["subject"],
        content=data["content"],
        template_id=data.get("template_id"),
        target_group=data.get("target_group", "All"),
        status="draft",
    )
    db.session.add(campaign)
    db.session.commit()
    return jsonify(campaign.to_dict()), 201


@campaigns_bp.route("/<int:campaign_id>", methods=["GET"])
@jwt_required()
def get_campaign(campaign_id):
    user_id = get_current_user_id()
    campaign = Campaign.query.filter_by(id=campaign_id, user_id=user_id).first_or_404()
    return jsonify(campaign.to_dict()), 200


@campaigns_bp.route("/<int:campaign_id>", methods=["PUT"])
@jwt_required()
def update_campaign(campaign_id):
    user_id = get_current_user_id()
    campaign = Campaign.query.filter_by(id=campaign_id, user_id=user_id).first_or_404()

    if campaign.status == "sent":
        return jsonify({"error": "Cannot edit a sent campaign"}), 400

    data = request.get_json()
    campaign.title = data.get("title", campaign.title)
    campaign.subject = data.get("subject", campaign.subject)
    campaign.content = data.get("content", campaign.content)
    campaign.target_group = data.get("target_group", campaign.target_group)
    db.session.commit()
    return jsonify(campaign.to_dict()), 200


@campaigns_bp.route("/<int:campaign_id>", methods=["DELETE"])
@jwt_required()
def delete_campaign(campaign_id):
    user_id = get_current_user_id()
    campaign = Campaign.query.filter_by(id=campaign_id, user_id=user_id).first_or_404()
    db.session.delete(campaign)
    db.session.commit()
    return jsonify({"message": "Campaign deleted"}), 200


@campaigns_bp.route("/<int:campaign_id>/send", methods=["POST"])
@jwt_required()
def send_campaign(campaign_id):
    user_id = get_current_user_id()
    campaign = Campaign.query.filter_by(id=campaign_id, user_id=user_id).first_or_404()

    if campaign.status == "sent":
        return jsonify({"error": "Campaign already sent"}), 400

    # Get target contacts
    query = Contact.query.filter_by(user_id=user_id, status="subscribed")
    if campaign.target_group != "All":
        query = query.filter_by(group=campaign.target_group)
    contacts = query.all()

    if not contacts:
        return jsonify({"error": "No subscribed contacts in target group"}), 400

    # Send emails (async via Celery)
    send_campaign_emails.delay(campaign.id, [c.id for c in contacts])

    campaign.status = "sending"
    campaign.sent_at = datetime.utcnow()
    db.session.commit()

    return jsonify({"message": f"Sending to {len(contacts)} contacts", "campaign": campaign.to_dict()}), 200


@campaigns_bp.route("/<int:campaign_id>/schedule", methods=["POST"])
@jwt_required()
def schedule_campaign_route(campaign_id):
    user_id = get_current_user_id()
    campaign = Campaign.query.filter_by(id=campaign_id, user_id=user_id).first_or_404()
    data = request.get_json()

    scheduled_at_str = data.get("scheduled_at")
    if not scheduled_at_str:
        return jsonify({"error": "scheduled_at is required (ISO format)"}), 400

    scheduled_at = datetime.fromisoformat(scheduled_at_str)
    if scheduled_at <= datetime.utcnow():
        return jsonify({"error": "Scheduled time must be in the future"}), 400

    campaign.scheduled_at = scheduled_at
    campaign.status = "scheduled"
    db.session.commit()

    schedule_campaign.apply_async(args=[campaign.id], eta=scheduled_at)
    return jsonify({"message": "Campaign scheduled", "campaign": campaign.to_dict()}), 200
