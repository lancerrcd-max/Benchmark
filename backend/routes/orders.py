import uuid
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from models import db, Order, OrderItem, Product
from routes.customer_auth import _current_customer

orders_bp = Blueprint("orders", __name__, url_prefix="/api/account/orders")

MAX_QTY_PER_ITEM = 20  # sanity cap — not a real inventory system yet


@orders_bp.get("")
@jwt_required()
def list_orders():
    customer = _current_customer()
    if not customer:
        return jsonify({"error": "Not a customer token"}), 403
    orders = Order.query.filter_by(customer_id=customer.id).order_by(Order.created_at.desc()).all()
    return jsonify([o.to_dict() for o in orders])


@orders_bp.post("")
@jwt_required()
def create_order():
    """
    Records what the customer checked out with. NOTE: this is not a
    payment-verified order — no real payment gateway exists yet, so
    status is always "placed". Once real payments are wired in, this
    is where a payment-confirmed webhook would update status instead.

    Body: {"items": [{"productId","qty"}, ...]}. The client may also
    send "name"/"price" (the existing cart UI does) but they're IGNORED —
    price and name are always read fresh from the Product row so a
    tampered request body (or a stale cart after an admin price change)
    can never produce an order at the wrong total. This is the one place
    in the app where "trust the DB, not the request" actually matters.
    """
    customer = _current_customer()
    if not customer:
        return jsonify({"error": "Not a customer token"}), 403

    data = request.get_json(silent=True) or {}
    items = data.get("items", [])
    if not items:
        return jsonify({"error": "No items provided"}), 400

    order_items = []
    total = 0
    for i in items:
        product_id = i.get("productId")

        try:
            qty = int(i.get("qty", 1))
        except (TypeError, ValueError):
            return jsonify({"error": f"Invalid quantity for product {product_id}"}), 400
        if qty < 1 or qty > MAX_QTY_PER_ITEM:
            return jsonify({
                "error": f"Quantity for product {product_id} must be between 1 and {MAX_QTY_PER_ITEM}"
            }), 400

        product = Product.query.get(product_id)
        if not product:
            return jsonify({"error": f"Product {product_id} is no longer available"}), 404
        if not product.stock:
            return jsonify({"error": f"{product.name} is out of stock"}), 409

        total += product.price * qty
        order_items.append({
            "product_id": product.id,
            "product_name": product.name,
            "price": product.price,
            "qty": qty,
        })

    order = Order(id=f"order-{uuid.uuid4().hex[:10]}", customer_id=customer.id, total=total, status="placed")
    db.session.add(order)
    db.session.flush()  # so order.id is available for OrderItem rows

    for oi in order_items:
        db.session.add(OrderItem(order_id=order.id, **oi))
    db.session.commit()

    return jsonify(order.to_dict()), 201
