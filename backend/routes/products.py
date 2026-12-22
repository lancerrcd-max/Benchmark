from flask import Blueprint, request, jsonify
from routes.auth_utils import admin_required
from models import db, Product, ActivityLog

products_bp = Blueprint("products", __name__, url_prefix="/api/products")


def log_activity(message):
    db.session.add(ActivityLog(message=message))


@products_bp.get("")
def list_products():
    """Public — anyone visiting the storefront can read the catalog."""
    products = Product.query.order_by(Product.category, Product.name).all()
    return jsonify([p.to_dict() for p in products])


@products_bp.get("/<product_id>")
def get_product(product_id):
    p = Product.query.get_or_404(product_id)
    return jsonify(p.to_dict())


@products_bp.post("")
@admin_required
def create_product():
    """Admin-only — requires a valid JWT from /api/auth/login."""
    data = request.get_json(silent=True) or {}
    required = ["id", "category", "sku", "name", "price"]
    missing = [f for f in required if not data.get(f) and data.get(f) != 0]
    if missing:
        return jsonify({"error": f"Missing fields: {', '.join(missing)}"}), 400

    if Product.query.get(data["id"]):
        return jsonify({"error": "Product with this id already exists"}), 409

    p = Product(
        id=data["id"],
        category=data["category"],
        sku=data["sku"],
        name=data["name"],
        price=int(data["price"]),
        prev_price=int(data.get("prevPrice", data["price"])),
        stock=bool(data.get("stock", True)),
        is_new=bool(data.get("isNew", False)),
        specs=data.get("specs", ""),
        description=data.get("description", ""),
        socket=(data.get("socket") or None),
        ram_type=(data.get("ramType") or None),
    )
    # Accept either the new "images" array or the legacy single "image" field.
    if "images" in data:
        p.set_images(data["images"])
    elif "image" in data:
        p.set_images([data["image"]] if data["image"] else [])
    db.session.add(p)
    log_activity(f"Added product: {p.name}")
    db.session.commit()
    return jsonify(p.to_dict()), 201


@products_bp.put("/<product_id>")
@admin_required
def update_product(product_id):
    p = Product.query.get_or_404(product_id)
    data = request.get_json(silent=True) or {}

    for field, attr in [
        ("category", "category"), ("sku", "sku"), ("name", "name"),
        ("specs", "specs"), ("description", "description"),
    ]:
        if field in data:
            setattr(p, attr, data[field])

    if "socket" in data:
        p.socket = data["socket"] or None
    if "ramType" in data:
        p.ram_type = data["ramType"] or None

    # Accept either the new "images" array or the legacy single "image" field.
    if "images" in data:
        p.set_images(data["images"])
    elif "image" in data:
        p.set_images([data["image"]] if data["image"] else [])

    if "price" in data:
        p.price = int(data["price"])
    if "prevPrice" in data:
        p.prev_price = int(data["prevPrice"])
    if "stock" in data:
        p.stock = bool(data["stock"])
    if "isNew" in data:
        p.is_new = bool(data["isNew"])

    log_activity(f"Updated product: {p.name}")
    db.session.commit()
    return jsonify(p.to_dict())


@products_bp.delete("/<product_id>")
@admin_required
def delete_product(product_id):
    p = Product.query.get_or_404(product_id)
    name = p.name
    db.session.delete(p)
    log_activity(f"Deleted product: {name}")
    db.session.commit()
    return jsonify({"ok": True})


@products_bp.post("/bulk-delete")
@admin_required
def bulk_delete():
    data = request.get_json(silent=True) or {}
    ids = data.get("ids", [])
    if not ids:
        return jsonify({"error": "No ids provided"}), 400
    Product.query.filter(Product.id.in_(ids)).delete(synchronize_session=False)
    log_activity(f"Bulk deleted {len(ids)} product(s)")
    db.session.commit()
    return jsonify({"ok": True, "deleted": len(ids)})
