from functools import wraps
from flask import jsonify
from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity
from models import AdminUser


def admin_required(fn):
    """Use this (never bare @jwt_required()) on any admin-console route.

    @jwt_required() alone only proves the request carries *some* valid
    JWT — it does not care whether that token belongs to the admin or to
    a customer who just self-registered at /api/account/signup. Since
    both token types are issued by the same JWTManager/secret, a
    customer token passes @jwt_required() fine. This decorator additionally
    checks that the token's identity is a real row in admin_users, which
    customer tokens (identity "customer:<id>") never are.
    """
    @wraps(fn)
    def wrapper(*args, **kwargs):
        verify_jwt_in_request()
        identity = get_jwt_identity()
        if not identity or identity.startswith("customer:"):
            return jsonify({"error": "Admin access required"}), 403
        if not AdminUser.query.filter_by(email=identity).first():
            return jsonify({"error": "Admin access required"}), 403
        return fn(*args, **kwargs)
    return wrapper
