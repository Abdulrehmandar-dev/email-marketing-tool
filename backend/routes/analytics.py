"""
Analytics Routes
"""

from datetime import datetime
from flask import Blueprint, request, jsonify, redirect
from flask_jwt_extended import jwt_required, get_jwt_identity
try:
    from backend.models.models import Campaign, Analytics, EmailLog, db
except ImportError:
    from models.models import Campaign, Analytics, EmailLog, db


def get_current_user_id():
    return int(get_jwt_identity())

analytics_bp = Blueprint("analytics", __name__)


@analytics_bp.route("/overview", methods=["GET"])
@jwt_required()
def overview():
    user_id = get_current_user_id()
    campaigns = Campaign.query.filter_by(user_id=user_id).all()
    campaign_ids = [c.id for c in campaigns]

    total_sent = db.session.query(db.func.sum(Analytics.total_sent)).filter(
        Analytics.campaign_id.in_(campaign_ids)
    ).scalar() or 0

    total_opens = db.session.query(db.func.sum(Analytics.open_count)).filter(
        Analytics.campaign_id.in_(campaign_ids)
    ).scalar() or 0

    total_clicks = db.session.query(db.func.sum(Analytics.click_count)).filter(
        Analytics.campaign_id.in_(campaign_ids)
    ).scalar() or 0

    return jsonify({
        "total_campaigns": len(campaigns),
        "total_sent": total_sent,
        "total_opens": total_opens,
        "total_clicks": total_clicks,
        "avg_open_rate": round((total_opens / total_sent * 100), 2) if total_sent > 0 else 0,
        "avg_click_rate": round((total_clicks / total_sent * 100), 2) if total_sent > 0 else 0,
    }), 200


@analytics_bp.route("/<int:campaign_id>", methods=["GET"])
@jwt_required()
def campaign_analytics(campaign_id):
    user_id = get_current_user_id()
    campaign = Campaign.query.filter_by(id=campaign_id, user_id=user_id).first_or_404()
    analytics = Analytics.query.filter_by(campaign_id=campaign_id).first()

    if not analytics:
        return jsonify({"error": "No analytics data yet"}), 404

    return jsonify(analytics.to_dict()), 200


# Tracking pixel — records email open
@analytics_bp.route("/track/open/<int:log_id>", methods=["GET"])
def track_open(log_id):
    log = EmailLog.query.get(log_id)
    if log and not log.opened_at:
        log.opened_at = datetime.utcnow()
        analytics = Analytics.query.filter_by(campaign_id=log.campaign_id).first()
        if analytics:
            analytics.open_count += 1
        db.session.commit()

    # Return 1x1 transparent GIF
    pixel = b"GIF89a\x01\x00\x01\x00\x80\x00\x00\xff\xff\xff\x00\x00\x00!\xf9\x04\x00\x00\x00\x00\x00,\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02D\x01\x00;"
    from flask import Response
    return Response(pixel, mimetype="image/gif")


# Click tracking — records click then redirects
@analytics_bp.route("/track/click/<int:log_id>", methods=["GET"])
def track_click(log_id):
    target_url = request.args.get("url", "/")
    log = EmailLog.query.get(log_id)
    if log and not log.clicked_at:
        log.clicked_at = datetime.utcnow()
        analytics = Analytics.query.filter_by(campaign_id=log.campaign_id).first()
        if analytics:
            analytics.click_count += 1
        db.session.commit()
    return redirect(target_url)
