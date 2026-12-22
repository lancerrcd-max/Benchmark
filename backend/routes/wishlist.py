from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from models import db, WishlistItem, Product
from routes.customer_auth import _current_customer

wishlist_bp = Blueprint("wishlist", __name__, url_prefix="/api/account/wishlist")


@wishlist_bp.get("")
@jwt_required()
def get_wishlist():
    customer = _current_customer()
    if not customer:
        return jsonify({"error": "Not a customer token"}), 403
    items = WishlistItem.query.filter_by(customer_id=customer.id).all()
    return jsonify({"productIds": [i.product_id for i in items]})


@wishlist_bp.post("/sync")
@jwt_required()
def sync_wishlist():
    """
    Merges a list of locally-saved product IDs (from a guest's
    localStorage wishlist) into the customer's server-side wishlist.
    Called once right after login so nothing the guest saved is lost.
    Body: {"productIds": ["prod-abc", ...]}
    """
    customer = _current_customer()
    if not customer:
        return jsonify({"error": "Not a customer token"}), 403

    data = request.get_json(silent=True) or {}
    incoming_ids = data.get("productIds", [])

    existing_ids = {i.product_id for i in WishlistItem.query.filter_by(customer_id=customer.id).all()}
    for pid in incoming_ids:
        if pid in existing_ids:
            continue
        if not Product.query.get(pid):
            continue  # skip ids for products that no longer exist
        db.session.add(WishlistItem(customer_id=customer.id, product_id=pid))
    db.session.commit()

    items = WishlistItem.query.filter_by(customer_id=customer.id).all()
    return jsonify({"productIds": [i.product_id for i in items]})


@wishlist_bp.post("/<product_id>")
@jwt_required()
def add_to_wishlist(product_id):
    customer = _current_customer()
    if not customer:
        return jsonify({"error": "Not a customer token"}), 403
    if not Product.query.get(product_id):
        return jsonify({"error": "Product not found"}), 404
    if not WishlistItem.query.filter_by(customer_id=customer.id, product_id=product_id).first():
        db.session.add(WishlistItem(customer_id=customer.id, product_id=product_id))
        db.session.commit()
    return jsonify({"ok": True})


@wishlist_bp.delete("/<product_id>")
@jwt_required()
def remove_from_wishlist(product_id):
    customer = _current_customer()
    if not customer:
        return jsonify({"error": "Not a customer token"}), 403
    WishlistItem.query.filter_by(customer_id=customer.id, product_id=product_id).delete()
    db.session.commit()
    return jsonify({"ok": True})
