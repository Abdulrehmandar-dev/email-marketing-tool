"""
Email Sending Service (Celery Task)
"""

from datetime import datetime
from celery import shared_task
from flask_mail import Message
try:
    from backend.app import mail, db
except ImportError:
    from app import mail, db
try:
    from backend.models.models import Campaign, Contact, EmailLog, Analytics
except ImportError:
    from models.models import Campaign, Contact, EmailLog, Analytics


def build_email_html(campaign, contact, log_id, base_url):
    """Inject tracking pixel and wrap links for click tracking."""
    tracking_pixel = f'<img src="{base_url}/api/analytics/track/open/{log_id}" width="1" height="1" />'
    content = campaign.content.replace(
        "href=\"", f'href="{base_url}/api/analytics/track/click/{log_id}?url='
    )
    html = f"""
    <html>
    <body>
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
            {content.replace("{{name}}", contact.name).replace("{{email}}", contact.email)}
            {tracking_pixel}
            <hr style="margin-top:40px;" />
            <p style="font-size:12px; color:#888;">
                You received this because you subscribed to our mailing list.<br/>
                <a href="{base_url}/unsubscribe/{contact.id}">Unsubscribe</a>
            </p>
        </div>
    </body>
    </html>
    """
    return html


@shared_task
def send_campaign_emails(campaign_id, contact_ids):
    """Celery task to send bulk campaign emails."""
    try:
        from backend.app import create_app
    except ImportError:
        from app import create_app
    app = create_app()

    with app.app_context():
        campaign = Campaign.query.get(campaign_id)
        if not campaign:
            return

        base_url = app.config.get("BASE_URL", "http://localhost:5000")
        sent_count = 0
        failed_count = 0

        # Create analytics row
        analytics = Analytics.query.filter_by(campaign_id=campaign_id).first()
        if not analytics:
            analytics = Analytics(campaign_id=campaign_id, total_sent=0)
            db.session.add(analytics)

        for contact_id in contact_ids:
            contact = Contact.query.get(contact_id)
            if not contact or contact.status != "subscribed":
                continue

            # Create log entry
            log = EmailLog(campaign_id=campaign_id, contact_id=contact_id, status="pending")
            db.session.add(log)
            db.session.flush()

            try:
                html_body = build_email_html(campaign, contact, log.id, base_url)
                msg = Message(
                    subject=campaign.subject,
                    recipients=[contact.email],
                    html=html_body,
                )
                mail.send(msg)
                log.status = "sent"
                log.sent_at = datetime.utcnow()
                sent_count += 1
            except Exception as e:
                log.status = "failed"
                failed_count += 1

        analytics.total_sent += sent_count
        campaign.status = "sent"
        db.session.commit()
