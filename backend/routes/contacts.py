"""
Contact Management Routes
"""

import csv
import io
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
try:
    from backend.models.models import Contact, db
except ImportError:
    from models.models import Contact, db

contacts_bp = Blueprint("contacts", __name__)

def get_current_user_id():
    return int(get_jwt_identity())


@contacts_bp.route("/", methods=["GET"])
@jwt_required()
def get_contacts():
    user_id = get_current_user_id()
    group = request.args.get("group")
    status = request.args.get("status")

    query = Contact.query.filter_by(user_id=user_id)
    if group:
        query = query.filter_by(group=group)
    if status:
        query = query.filter_by(status=status)

    contacts = query.order_by(Contact.created_at.desc()).all()
    return jsonify([c.to_dict() for c in contacts]), 200


@contacts_bp.route("/", methods=["POST"])
@jwt_required()
def create_contact():
    user_id = get_current_user_id()
    data = request.get_json()

    if not data.get("name") or not data.get("email"):
        return jsonify({"error": "Name and email are required"}), 400

    contact = Contact(
        user_id=user_id,
        name=data["name"].strip(),
        email=data["email"].strip().lower(),
        phone=data.get("phone", ""),
        group=data.get("group", "General"),
    )
    db.session.add(contact)
    db.session.commit()
    return jsonify(contact.to_dict()), 201


@contacts_bp.route("/<int:contact_id>", methods=["DELETE"])
@jwt_required()
def delete_contact(contact_id):
    user_id = get_current_user_id()
    contact = Contact.query.filter_by(id=contact_id, user_id=user_id).first_or_404()
    db.session.delete(contact)
    db.session.commit()
    return jsonify({"message": "Contact deleted"}), 200


@contacts_bp.route("/<int:contact_id>", methods=["PUT"])
@jwt_required()
def update_contact(contact_id):
    user_id = get_current_user_id()
    contact = Contact.query.filter_by(id=contact_id, user_id=user_id).first_or_404()
    data = request.get_json()

    contact.name = data.get("name", contact.name)
    contact.email = data.get("email", contact.email)
    contact.phone = data.get("phone", contact.phone)
    contact.group = data.get("group", contact.group)
    contact.status = data.get("status", contact.status)
    db.session.commit()
    return jsonify(contact.to_dict()), 200


@contacts_bp.route("/import", methods=["POST"])
@jwt_required()
def import_contacts():
    """Import contacts from CSV file"""
    user_id = get_current_user_id()
    if "file" not in request.files:
        return jsonify({"error": "No file provided"}), 400

    file = request.files["file"]
    stream = io.StringIO(file.stream.read().decode("UTF8"))
    reader = csv.DictReader(stream)

    imported, skipped = 0, 0
    for row in reader:
        email = row.get("email", "").strip().lower()
        name = row.get("name", "Unknown").strip()
        if not email:
            skipped += 1
            continue
        existing = Contact.query.filter_by(user_id=user_id, email=email).first()
        if existing:
            skipped += 1
            continue
        contact = Contact(user_id=user_id, name=name, email=email, group=row.get("group", "Imported"))
        db.session.add(contact)
        imported += 1

    db.session.commit()
    return jsonify({"imported": imported, "skipped": skipped}), 200


@contacts_bp.route("/groups", methods=["GET"])
@jwt_required()
def get_groups():
    user_id = get_current_user_id()
    groups = db.session.query(Contact.group).filter_by(user_id=user_id).distinct().all()
    return jsonify([g[0] for g in groups]), 200
