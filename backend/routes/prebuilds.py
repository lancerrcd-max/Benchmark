import uuid
from flask import Blueprint, request, jsonify
from models import db, Prebuild, PrebuildItem, Product
from routes.auth_utils import admin_required

prebuilds_bp = Blueprint("prebuilds", __name__, url_prefix="/api/prebuilds")


@prebuilds_bp.get("")
def list_prebuilds():
    """Public — storefront shows only active prebuilts."""
    active_only = request.args.get("all") != "1"
    query = Prebuild.query
    if active_only:
        query = query.filter_by(active=True)
    prebuilds = query.order_by(Prebuild.created_at.desc()).all()
    return jsonify([p.to_dict() for p in prebuilds])


@prebuilds_bp.get("/<prebuild_id>")
def get_prebuild(prebuild_id):
    p = Prebuild.query.get_or_404(prebuild_id)
    return jsonify(p.to_dict())


def _set_items(prebuild, items_data):
    """Replaces all items on a prebuild from a list of {productId, qty}.
    Snapshots current product name/price/category at save time — same
    "server owns the price" rule as routes/orders.py, just applied when
    the admin builds the bundle instead of when a customer checks out."""
    PrebuildItem.query.filter_by(prebuild_id=prebuild.id).delete()
    for item in items_data:
        product = Product.query.get(item.get("productId"))
        if not product:
            continue
        qty = max(1, int(item.get("qty", 1)))
        db.session.add(PrebuildItem(
            prebuild_id=prebuild.id,
            product_id=product.id,
            product_name=product.name,
            price=product.price,
            category=product.category,
            qty=qty,
        ))


@prebuilds_bp.post("")
@admin_required
def create_prebuild():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    if not name:
        return jsonify({"error": "Name is required"}), 400

    items_data = data.get("items", [])
    if not items_data:
        return jsonify({"error": "A prebuild needs at least one component"}), 400

    prebuild = Prebuild(
        id=f"pb-{uuid.uuid4().hex[:10]}",
        name=name,
        description=data.get("description", ""),
        discount_pct=max(0, min(100, int(data.get("discountPct", 0)))),
        image=data.get("image"),
        active=bool(data.get("active", True)),
    )
    db.session.add(prebuild)
    db.session.flush()
    _set_items(prebuild, items_data)
    db.session.commit()
    return jsonify(prebuild.to_dict()), 201


@prebuilds_bp.put("/<prebuild_id>")
@admin_required
def update_prebuild(prebuild_id):
    prebuild = Prebuild.query.get_or_404(prebuild_id)
    data = request.get_json(silent=True) or {}

    if "name" in data:
        prebuild.name = data["name"].strip()
    if "description" in data:
        prebuild.description = data["description"]
    if "discountPct" in data:
        prebuild.discount_pct = max(0, min(100, int(data["discountPct"])))
    if "image" in data:
        prebuild.image = data["image"]
    if "active" in data:
        prebuild.active = bool(data["active"])
    if "items" in data:
        _set_items(prebuild, data["items"])

    db.session.commit()
    return jsonify(prebuild.to_dict())


@prebuilds_bp.delete("/<prebuild_id>")
@admin_required
def delete_prebuild(prebuild_id):
    prebuild = Prebuild.query.get_or_404(prebuild_id)
    db.session.delete(prebuild)
    db.session.commit()
    return jsonify({"ok": True})
