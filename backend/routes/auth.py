from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token
from routes.auth_utils import admin_required
from models import db, AdminUser

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


@auth_bp.post("/login")
def login():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    user = AdminUser.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({"error": "Invalid email or password"}), 401

    token = create_access_token(identity=user.email)
    return jsonify({"token": token, "email": user.email})


@auth_bp.get("/me")
@admin_required
def me():
    from flask_jwt_extended import get_jwt_identity
    return jsonify({"email": get_jwt_identity()})
