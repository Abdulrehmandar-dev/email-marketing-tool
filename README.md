# 📧 MailFlow — Email Marketing Tool

> A full-stack, portfolio-grade email marketing platform for sending campaigns, managing contacts, and tracking analytics.

![MailFlow Banner](docs/banner.png)

---

## 🚀 Project Overview

**MailFlow** is a professional email marketing tool designed for small businesses, bloggers, and startups. It allows users to create beautiful email campaigns, manage subscriber lists, schedule sends, and measure performance through a real-time analytics dashboard.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔐 Authentication | Secure signup/login with JWT tokens |
| 👥 Contact Management | Add, edit, delete, import (CSV), and segment contacts |
| 📨 Campaign Builder | Rich text editor with pre-built templates |
| 📅 Scheduler | Schedule campaigns with background job processing |
| 📊 Analytics Dashboard | Track open rates, click rates, bounce rates |
| 🎨 Email Templates | Pre-built + customizable templates |
| 🔒 Security | Input validation, rate limiting, spam prevention |

---

## 🧱 Tech Stack

### Frontend
- **React.js** — UI framework
- **Tailwind CSS** — Styling
- **Chart.js** — Analytics graphs
- **React Router** — Navigation
- **Axios** — HTTP requests

### Backend
- **Python Flask** — REST API
- **Flask-JWT-Extended** — Authentication
- **Celery + Redis** — Background jobs / scheduling
- **SQLAlchemy** — ORM

### Database
- **PostgreSQL** (production) / **SQLite** (development)

### Email Service
- **SMTP** (Gmail / SendGrid / Mailgun)

---

## 🗄️ Database Schema

```
Users
├── id, name, email, password_hash, created_at

Contacts
├── id, user_id, name, email, phone, group, status, created_at

Campaigns
├── id, user_id, title, subject, content, template_id, status, scheduled_at, sent_at

Email Logs
├── id, campaign_id, contact_id, status, sent_at, opened_at, clicked_at

Analytics
├── id, campaign_id, open_count, click_count, bounce_count, unsubscribe_count
```

---

## 📁 Project Structure

```
email-marketing-tool/
├── frontend/                  # React application
│   ├── public/
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   ├── pages/             # Route-level pages
│   │   └── styles/            # Global styles
│   └── package.json
│
├── backend/                   # Flask REST API
│   ├── app.py                 # Application entry point
│   ├── config/                # Configuration files
│   ├── models/                # Database models
│   ├── routes/                # API endpoints
│   ├── services/              # Business logic
│   └── requirements.txt
│
├── tests/                     # Unit & integration tests
├── docs/                      # Documentation & diagrams
└── README.md
```

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js >= 18
- Python >= 3.10
- PostgreSQL or SQLite
- Redis (for scheduling)

### 1. Clone the Repository
```bash
git clone https://github.com/yourname/email-marketing-tool.git
cd email-marketing-tool
```

### 2. Backend Setup
```bash
cd backend
pip install -r requirements.txt
copy .env.example .env
python app.py
```

> The backend server will start on `http://localhost:5000`.

### 3. Frontend Setup
```bash
cd frontend
npm install
copy .env.example .env.local
npm start
```

> The frontend app will start on `http://localhost:3000`.

### 4. Start Redis & Celery (optional)
```bash
redis-server
cd backend
celery -A app.celery worker --loglevel=info
```

> Redis + Celery are required only for scheduled campaigns and background email delivery.

---

## 🔑 Environment Variables

### Backend `.env`
```
SECRET_KEY=your_secret_key
DATABASE_URL=postgresql://user:pass@localhost/mailflow
MAIL_SERVER=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your@gmail.com
MAIL_PASSWORD=your_app_password
REDIS_URL=redis://localhost:6379/0
JWT_SECRET_KEY=your_jwt_secret
```

### Frontend `.env.local`
```
REACT_APP_API_URL=http://localhost:5000/api
```

---

## 📡 API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login & get JWT token |
| GET | `/api/auth/profile` | Get current user |

### Contacts
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/contacts` | List all contacts |
| POST | `/api/contacts` | Create contact |
| PUT | `/api/contacts/:id` | Update contact |
| DELETE | `/api/contacts/:id` | Delete contact |
| POST | `/api/contacts/import` | Import CSV |

### Campaigns
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/campaigns` | List campaigns |
| POST | `/api/campaigns` | Create campaign |
| PUT | `/api/campaigns/:id` | Update campaign |
| POST | `/api/campaigns/:id/send` | Send campaign |
| POST | `/api/campaigns/:id/schedule` | Schedule campaign |

### Analytics
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/analytics/:campaign_id` | Campaign stats |
| GET | `/api/analytics/overview` | Dashboard overview |

---

## 🧪 Running Tests

```bash
cd backend
python -m pytest ../tests/test_backend.py -v
```

The backend test suite currently passes after the recent fixes.

---

## 📊 Analytics Tracking

Email opens are tracked via a **1x1 transparent pixel** embedded in each email. Clicks are tracked via **redirect URLs** that log the event before forwarding the user to the target URL.

---

## 🔐 Security Features

- JWT-based authentication with token expiry
- Password hashing with bcrypt
- Rate limiting on send endpoints (prevents spam)
- Input sanitization on all forms
- CORS policy on backend
- SQL injection prevention via ORM

---

## 🗺️ Roadmap

- [x] Core campaign & contact management
- [x] Email scheduling
- [x] Analytics dashboard
- [ ] AI-powered subject line suggestions
- [ ] A/B testing for campaigns
- [ ] Automation workflows (drip campaigns)
- [ ] CRM integrations (HubSpot, Salesforce)
- [ ] Mobile app (React Native)

---

## 🤝 Contributing

Pull requests are welcome! Please open an issue first to discuss what you'd like to change.

1. Fork the repo
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

Built with ❤️ as a portfolio project.  
**GitHub**: [@ARDar](https://github.com/Abdulrehmandar-dev)  
**LinkedIn**: [ARDar](www.linkedin.com/in/abdul-rehman-dar-5a3477370)

---

> ⭐ Star this repo if you found it helpful!

