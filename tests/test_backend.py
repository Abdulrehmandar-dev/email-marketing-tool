"""
Unit Tests for MailFlow Backend
Run: pytest tests/ -v
"""

import pytest
import json
try:
    from backend.app import create_app, db
    from backend.config.settings import DevelopmentConfig
except ImportError:
    from app import create_app, db
    from config.settings import DevelopmentConfig


class TestConfig(DevelopmentConfig):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"
    JWT_SECRET_KEY = "test-jwt-secret"


@pytest.fixture
def app():
    app = create_app(TestConfig)
    with app.app_context():
        db.create_all()
        yield app
        db.drop_all()


@pytest.fixture
def client(app):
    return app.test_client()


@pytest.fixture
def auth_headers(client):
    client.post("/api/auth/register", json={"name": "Test User", "email": "test@example.com", "password": "password123"})
    res = client.post("/api/auth/login", json={"email": "test@example.com", "password": "password123"})
    token = json.loads(res.data)["token"]
    return {"Authorization": f"Bearer {token}"}


# --- Auth Tests ---

def test_register_success(client):
    res = client.post("/api/auth/register", json={"name": "Alice", "email": "alice@test.com", "password": "secure123"})
    assert res.status_code == 201
    data = json.loads(res.data)
    assert "token" in data


def test_register_duplicate_email(client):
    client.post("/api/auth/register", json={"name": "Alice", "email": "alice@test.com", "password": "secure123"})
    res = client.post("/api/auth/register", json={"name": "Alice 2", "email": "alice@test.com", "password": "secure456"})
    assert res.status_code == 409


def test_login_success(client):
    client.post("/api/auth/register", json={"name": "Bob", "email": "bob@test.com", "password": "password1"})
    res = client.post("/api/auth/login", json={"email": "bob@test.com", "password": "password1"})
    assert res.status_code == 200


def test_login_wrong_password(client):
    client.post("/api/auth/register", json={"name": "Bob", "email": "bob@test.com", "password": "password1"})
    res = client.post("/api/auth/login", json={"email": "bob@test.com", "password": "wrong"})
    assert res.status_code == 401


# --- Contact Tests ---

def test_create_contact(client, auth_headers):
    res = client.post("/api/contacts/", json={"name": "John Doe", "email": "john@example.com"}, headers=auth_headers)
    assert res.status_code == 201
    data = json.loads(res.data)
    assert data["name"] == "John Doe"


def test_get_contacts(client, auth_headers):
    client.post("/api/contacts/", json={"name": "Jane", "email": "jane@example.com"}, headers=auth_headers)
    res = client.get("/api/contacts/", headers=auth_headers)
    assert res.status_code == 200
    assert len(json.loads(res.data)) >= 1


def test_delete_contact(client, auth_headers):
    create_res = client.post("/api/contacts/", json={"name": "Temp", "email": "temp@test.com"}, headers=auth_headers)
    contact_id = json.loads(create_res.data)["id"]
    del_res = client.delete(f"/api/contacts/{contact_id}", headers=auth_headers)
    assert del_res.status_code == 200


# --- Campaign Tests ---

def test_create_campaign(client, auth_headers):
    res = client.post("/api/campaigns/", json={
        "title": "Test Campaign",
        "subject": "Hello World",
        "content": "<p>Test content</p>",
    }, headers=auth_headers)
    assert res.status_code == 201
    data = json.loads(res.data)
    assert data["status"] == "draft"


def test_get_campaigns(client, auth_headers):
    client.post("/api/campaigns/", json={"title": "C1", "subject": "S1", "content": "body"}, headers=auth_headers)
    res = client.get("/api/campaigns/", headers=auth_headers)
    assert res.status_code == 200
    assert len(json.loads(res.data)) >= 1


def test_update_campaign(client, auth_headers):
    create_res = client.post("/api/campaigns/", json={"title": "Old", "subject": "Old Sub", "content": "body"}, headers=auth_headers)
    cid = json.loads(create_res.data)["id"]
    res = client.put(f"/api/campaigns/{cid}", json={"title": "Updated"}, headers=auth_headers)
    assert res.status_code == 200
    assert json.loads(res.data)["title"] == "Updated"
