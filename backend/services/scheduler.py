"""
Campaign Scheduler (Celery Task)
"""

from celery import shared_task


@shared_task
def schedule_campaign(campaign_id):
    """Celery task that fires at the scheduled time and sends the campaign."""
    try:
        from backend.app import create_app
    except ImportError:
        from app import create_app
    try:
        from backend.models.models import Campaign, Contact, db
    except ImportError:
        from models.models import Campaign, Contact, db
    try:
        from backend.services.email_service import send_campaign_emails
    except ImportError:
        from services.email_service import send_campaign_emails

    app = create_app()
    with app.app_context():
        campaign = Campaign.query.get(campaign_id)
        if not campaign or campaign.status != "scheduled":
            return

        query = Contact.query.filter_by(user_id=campaign.user_id, status="subscribed")
        if campaign.target_group != "All":
            query = query.filter_by(group=campaign.target_group)

        contact_ids = [c.id for c in query.all()]
        if contact_ids:
            send_campaign_emails.delay(campaign_id, contact_ids)
