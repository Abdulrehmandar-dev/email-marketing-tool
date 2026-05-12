# System Architecture — MailFlow

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER BROWSER                             │
│                   React.js Frontend (Port 3000)                 │
│   Dashboard | Contacts | Campaigns | Analytics                  │
└────────────────────────┬────────────────────────────────────────┘
                         │ HTTP/HTTPS (Axios)
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                    FLASK REST API (Port 5000)                    │
│                                                                 │
│   /api/auth    /api/contacts    /api/campaigns   /api/analytics │
│                                                                 │
│   JWT Auth ──► Route Handlers ──► Service Layer                 │
└────┬───────────────────┬────────────────────┬────────────────────┘
     │                   │                    │
     ▼                   ▼                    ▼
┌─────────┐    ┌──────────────────┐    ┌─────────────┐
│ SQLite/ │    │   Celery Worker  │    │  Flask-Mail │
│Postgres │    │   (Redis Queue)  │    │  (SMTP/API) │
│  (ORM)  │    │  - Send emails   │    │             │
└─────────┘    │  - Scheduling    │    └──────┬──────┘
               └──────────────────┘           │
                                              ▼
                                    ┌─────────────────┐
                                    │   Email Service  │
                                    │ Gmail/SendGrid/  │
                                    │    Mailgun       │
                                    └─────────────────┘
```

## Data Flow — Campaign Send

```
User clicks "Send"
      │
      ▼
Frontend → POST /api/campaigns/:id/send
      │
      ▼
Backend validates campaign & fetches subscribed contacts
      │
      ▼
Celery task is dispatched → Redis queue
      │
      ▼
For each contact:
  ├─ Build personalized HTML (inject name, email)
  ├─ Inject tracking pixel (open tracking)
  ├─ Wrap links (click tracking)
  └─ Send via SMTP/API
      │
      ▼
Email logs updated → Analytics incremented
```

## Data Flow — Analytics Tracking

```
Contact opens email
      │
      ▼
Browser loads 1x1 tracking pixel
  GET /api/analytics/track/open/{log_id}
      │
      ▼
EmailLog.opened_at = now()
Analytics.open_count += 1

Contact clicks link
      │
      ▼
GET /api/analytics/track/click/{log_id}?url={target}
      │
      ▼
EmailLog.clicked_at = now()
Analytics.click_count += 1
      │
      ▼
Redirect to target URL
```

## Module Breakdown

| Module | Files | Responsibility |
|---|---|---|
| Auth | `routes/auth.py` | Register, login, JWT |
| Contacts | `routes/contacts.py`, `models/Contact` | CRUD, CSV import, groups |
| Campaigns | `routes/campaigns.py`, `models/Campaign` | Create, edit, send, schedule |
| Email Service | `services/email_service.py` | Bulk send, personalization, tracking |
| Scheduler | `services/scheduler.py` | Celery eta tasks |
| Analytics | `routes/analytics.py`, `models/Analytics` | Track, aggregate, report |
