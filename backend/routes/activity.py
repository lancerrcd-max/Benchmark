from flask import Blueprint, jsonify
from routes.auth_utils import admin_required
from models import ActivityLog

activity_bp = Blueprint("activity", __name__, url_prefix="/api/activity")


@activity_bp.get("")
@admin_required
def list_activity():
    items = ActivityLog.query.order_by(ActivityLog.created_at.desc()).limit(20).all()
    return jsonify([i.to_dict() for i in items])
