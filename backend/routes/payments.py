"""
Razorpay payment integration.

Two endpoints, two very different trust models:

1. POST /api/account/checkout/init  (customer JWT required)
   Computes the authoritative order total from the DB — same rule as
   routes/orders.py, client-sent price/name are ignored — creates a
   local Order in "pending_payment" status, asks Razorpay to create a
   matching order on their side, and returns what the frontend needs
   to open Razorpay Checkout. This endpoint does NOT mark anything as
   paid; it only sets up the payment attempt.

2. POST /api/payments/webhook  (no auth — Razorpay calls this directly)
   The ONLY place an order is ever marked "paid". Verifies the request
   really came from Razorpay via the X-Razorpay-Signature HMAC before
   touching anything. Never trust a client-side "payment succeeded"
   callback for this — that can be spoofed by anyone who can call your
   API with the right-looking JSON, whereas the webhook signature can't
   be forged without the webhook secret, which never leaves the server.

Setup, once you have a real Razorpay account:
  - Dashboard -> Settings -> API Keys: copy Key Id / Key Secret into
    RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET in .env.
  - Dashboard -> Settings -> Webhooks -> Add New Webhook, URL =
    <your-deployed-backend>/api/payments/webhook, subscribe to at least
    "payment.captured" and "payment.failed". Razorpay shows you a
    Webhook Secret when you save it — copy that into
    RAZORPAY_WEBHOOK_SECRET. That secret is what makes verification
    possible; without it this endpoint has no way to tell a real
    Razorpay call from anyone curling it directly, so it refuses to
    accept payment events at all (503) rather than trust them blind.
  - Run migrate_add_payments.py once to add the new Order columns.
"""
import hashlib
import hmac
import uuid
from datetime import datetime

import requests
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required

from models import db, Order, OrderItem, Product
from routes.customer_auth import _current_customer

payments_bp = Blueprint("payments", __name__)

RAZORPAY_ORDERS_URL = "https://api.razorpay.com/v1/orders"
MAX_QTY_PER_ITEM = 20


@payments_bp.post("/api/account/checkout/init")
@jwt_required()
def checkout_init():
    customer = _current_customer()
    if not customer:
        return jsonify({"error": "Not a customer token"}), 403

    key_id = current_app.config.get("RAZORPAY_KEY_ID")
    key_secret = current_app.config.get("RAZORPAY_KEY_SECRET")
    if not key_id or not key_secret:
        return jsonify({
            "error": "Payments aren't configured on the server yet. "
                     "Set RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET in .env."
        }), 503

    data = request.get_json(silent=True) or {}
    items = data.get("items", [])
    if not items:
        return jsonify({"error": "No items provided"}), 400

    # Same authoritative-pricing rule as routes/orders.py: DB price/stock
    # win, client-sent price/name are ignored entirely.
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
            "product_id": product.id, "product_name": product.name,
            "price": product.price, "qty": qty,
        })

    if total <= 0:
        return jsonify({"error": "Order total must be greater than zero"}), 400

    # Razorpay orders are created in paise (smallest INR unit).
    try:
        resp = requests.post(
            RAZORPAY_ORDERS_URL,
            auth=(key_id, key_secret),
            json={"amount": total * 100, "currency": "INR", "receipt": f"pending-{uuid.uuid4().hex[:12]}"},
            timeout=10,
        )
    except requests.RequestException as e:
        return jsonify({"error": f"Could not reach Razorpay: {e}"}), 502

    if resp.status_code not in (200, 201):
        return jsonify({"error": "Razorpay order creation failed", "detail": resp.text}), 502

    rp_order = resp.json()

    order = Order(
        id=f"order-{uuid.uuid4().hex[:10]}",
        customer_id=customer.id,
        total=total,
        status="pending_payment",
        razorpay_order_id=rp_order["id"],
    )
    db.session.add(order)
    db.session.flush()  # so order.id exists for the OrderItem rows below
    for oi in order_items:
        db.session.add(OrderItem(order_id=order.id, **oi))
    db.session.commit()

    return jsonify({
        "orderId": order.id,
        "razorpayOrderId": rp_order["id"],
        "amount": total * 100,
        "currency": "INR",
        "keyId": key_id,
    }), 201


@payments_bp.post("/api/payments/webhook")
def razorpay_webhook():
    webhook_secret = current_app.config.get("RAZORPAY_WEBHOOK_SECRET")
    if not webhook_secret:
        # Fail closed: with no secret configured we can't verify anything,
        # so we refuse to act on payment events rather than trust them blind.
        return jsonify({"error": "Webhook not configured"}), 503

    raw_body = request.get_data()  # exact bytes as received — sign THIS,
    # never a re-serialized dict, or the signature will legitimately
    # mismatch on the first key-order/whitespace difference.
    signature = request.headers.get("X-Razorpay-Signature", "")

    expected = hmac.new(webhook_secret.encode("utf-8"), raw_body, hashlib.sha256).hexdigest()
    if not signature or not hmac.compare_digest(expected, signature):
        # Doesn't prove Razorpay sent this — reject before touching any order.
        return jsonify({"error": "Invalid signature"}), 400

    payload = request.get_json(silent=True) or {}
    event = payload.get("event", "")
    entity = payload.get("payload", {}).get("payment", {}).get("entity", {})
    razorpay_order_id = entity.get("order_id")
    razorpay_payment_id = entity.get("id")

    if not razorpay_order_id:
        return jsonify({"ok": True, "note": "No order_id in payload"}), 200

    order = Order.query.filter_by(razorpay_order_id=razorpay_order_id).first()
    if not order:
        # Nothing local to reconcile against. Still 200 — a non-2xx here
        # makes Razorpay retry the same event on a schedule, which would
        # just repeat this same no-op forever.
        return jsonify({"ok": True, "note": "No matching local order"}), 200

    # Idempotent on purpose — Razorpay can and does deliver the same
    # webhook more than once.
    if event == "payment.captured" and order.status != "paid":
        order.status = "paid"
        order.razorpay_payment_id = razorpay_payment_id
        order.payment_verified_at = datetime.utcnow()
        db.session.commit()
    elif event == "payment.failed" and order.status == "pending_payment":
        order.status = "payment_failed"
        order.razorpay_payment_id = razorpay_payment_id
        db.session.commit()

    return jsonify({"ok": True}), 200
