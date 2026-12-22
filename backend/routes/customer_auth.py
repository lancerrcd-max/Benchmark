import re
import uuid
from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from models import db, Customer

customer_auth_bp = Blueprint("customer_auth", __name__, url_prefix="/api/account")

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _customer_identity(customer):
    """JWT identity string prefixed so admin and customer tokens can
    never be confused with each other even if both are JWTs."""
    return f"customer:{customer.id}"


def _current_customer():
    identity = get_jwt_identity()
    if not identity or not identity.startswith("customer:"):
        return None
    return Customer.query.get(identity.split(":", 1)[1])


@customer_auth_bp.post("/signup")
def signup():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    name = (data.get("name") or "").strip()

    if not email or not EMAIL_RE.match(email):
        return jsonify({"error": "Please enter a valid email address"}), 400
    if len(password) < 8:
        return jsonify({"error": "Password must be at least 8 characters"}), 400

    if Customer.query.filter_by(email=email).first():
        return jsonify({"error": "An account with this email already exists"}), 409

    customer = Customer(id=f"cust-{uuid.uuid4().hex[:10]}", email=email, name=name or None, auth_provider="password")
    customer.set_password(password)
    db.session.add(customer)
    db.session.commit()

    token = create_access_token(identity=_customer_identity(customer))
    return jsonify({"token": token, "customer": customer.to_dict()}), 201


@customer_auth_bp.post("/login")
def login():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    customer = Customer.query.filter_by(email=email).first()
    if not customer or not customer.check_password(password):
        return jsonify({"error": "Invalid email or password"}), 401

    token = create_access_token(identity=_customer_identity(customer))
    return jsonify({"token": token, "customer": customer.to_dict()})


@customer_auth_bp.get("/me")
@jwt_required()
def me():
    customer = _current_customer()
    if not customer:
        return jsonify({"error": "Not a customer token"}), 403
    return jsonify({"customer": customer.to_dict()})
