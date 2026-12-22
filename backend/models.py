from datetime import datetime
import json
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()


class Product(db.Model):
    __tablename__ = "products"

    id = db.Column(db.String(40), primary_key=True)
    category = db.Column(db.String(40), nullable=False, index=True)
    sku = db.Column(db.String(60), nullable=False)
    name = db.Column(db.String(200), nullable=False)
    price = db.Column(db.Integer, nullable=False)
    prev_price = db.Column(db.Integer, nullable=False)
    stock = db.Column(db.Boolean, default=True, nullable=False)
    is_new = db.Column(db.Boolean, default=False, nullable=False)
    specs = db.Column(db.String(300))
    description = db.Column(db.Text)
    # Legacy single-image column — kept so old rows/clients keep working.
    image = db.Column(db.String(500), nullable=True)
    # New: up to 5 image URLs, stored as a JSON array string, e.g. '["url1","url2"]'.
    images_json = db.Column(db.Text, nullable=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # PC Builder compatibility fields. Only meaningful for category in
    # ("cpu", "motherboard"): CPU socket (e.g. "AM5", "LGA1700") must
    # match motherboard socket. NULL for every other category, and NULL
    # here just means "we don't have this data yet" — the builder skips
    # a compatibility check rather than assuming a match when either
    # side is unset (see storefront/Configurator.jsx).
    socket = db.Column(db.String(20), nullable=True)
    # Only meaningful for category in ("motherboard", "ram"): RAM type
    # (e.g. "DDR5", "DDR4") must match between the RAM kit and the board.
    ram_type = db.Column(db.String(10), nullable=True)

    def get_images(self):
        """Returns the gallery as a list, falling back to the legacy single image."""
        if self.images_json:
            try:
                parsed = json.loads(self.images_json)
                if isinstance(parsed, list) and parsed:
                    return parsed[:5]
            except (ValueError, TypeError):
                pass
        return [self.image] if self.image else []

    def set_images(self, images_list):
        """Sets the gallery (max 5) and keeps the legacy `image` column as images[0]."""
        cleaned = [u for u in (images_list or []) if u][:5]
        self.images_json = json.dumps(cleaned) if cleaned else None
        self.image = cleaned[0] if cleaned else None

    def to_dict(self):
        images = self.get_images()
        return {
            "id": self.id,
            "category": self.category,
            "sku": self.sku,
            "name": self.name,
            "price": self.price,
            "prevPrice": self.prev_price,
            "stock": self.stock,
            "isNew": self.is_new,
            "specs": self.specs,
            "description": self.description,
            "image": images[0] if images else None,  # legacy field, first image
            "images": images,  # new field, full gallery (up to 5)
            "socket": self.socket,
            "ramType": self.ram_type,
        }


class AdminUser(db.Model):
    __tablename__ = "admin_users"

    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)

    def set_password(self, raw):
        self.password_hash = generate_password_hash(raw)

    def check_password(self, raw):
        return check_password_hash(self.password_hash, raw)


class ActivityLog(db.Model):
    __tablename__ = "activity_log"

    id = db.Column(db.Integer, primary_key=True)
    message = db.Column(db.String(300), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "message": self.message,
            "createdAt": self.created_at.isoformat() + "Z",
        }


class Customer(db.Model):
    """A shopper account — separate from AdminUser, which is for the
    owner console only. Email+password for now; auth_provider tracks
    which method was used ("password", "google", "phone") once those
    are added, so a customer row can support more than one login method
    over time without a schema change."""
    __tablename__ = "customers"

    id = db.Column(db.String(40), primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=True, index=True)
    phone = db.Column(db.String(30), unique=True, nullable=True, index=True)
    name = db.Column(db.String(120), nullable=True)
    password_hash = db.Column(db.String(255), nullable=True)
    auth_provider = db.Column(db.String(20), default="password", nullable=False)
    google_sub = db.Column(db.String(120), unique=True, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def set_password(self, raw):
        self.password_hash = generate_password_hash(raw)

    def check_password(self, raw):
        if not self.password_hash:
            return False
        return check_password_hash(self.password_hash, raw)

    def to_dict(self):
        return {
            "id": self.id,
            "email": self.email,
            "phone": self.phone,
            "name": self.name,
            "authProvider": self.auth_provider,
        }


class WishlistItem(db.Model):
    """Server-side wishlist, keyed by customer. Guests keep using
    localStorage (see useWishlist.jsx) — this table only applies once
    a customer is logged in."""
    __tablename__ = "wishlist_items"
    __table_args__ = (db.UniqueConstraint("customer_id", "product_id", name="uq_customer_product"),)

    id = db.Column(db.Integer, primary_key=True)
    customer_id = db.Column(db.String(40), db.ForeignKey("customers.id"), nullable=False, index=True)
    product_id = db.Column(db.String(40), db.ForeignKey("products.id"), nullable=False)
    added_at = db.Column(db.DateTime, default=datetime.utcnow)


class Order(db.Model):
    """A placed order.

    status lifecycle:
      "placed"          — legacy/demo path via POST /api/account/orders,
                           no payment gateway involved at all.
      "pending_payment" — created via POST /api/account/checkout/init,
                           waiting for Razorpay to confirm payment.
      "paid"            — confirmed by a verified webhook call, never by
                           the client directly (see routes/payments.py).
      "payment_failed"  — Razorpay reported the payment failed.
    """
    __tablename__ = "orders"

    id = db.Column(db.String(40), primary_key=True)
    customer_id = db.Column(db.String(40), db.ForeignKey("customers.id"), nullable=False, index=True)
    total = db.Column(db.Integer, nullable=False)
    status = db.Column(db.String(20), default="placed", nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Razorpay correlation — set only for orders that went through the
    # real payment flow. NULL for the older no-payment demo path.
    razorpay_order_id = db.Column(db.String(64), unique=True, nullable=True, index=True)
    razorpay_payment_id = db.Column(db.String(64), nullable=True)
    payment_verified_at = db.Column(db.DateTime, nullable=True)

    items = db.relationship("OrderItem", backref="order", cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "total": self.total,
            "status": self.status,
            "createdAt": self.created_at.isoformat() + "Z",
            "paymentVerified": self.payment_verified_at is not None,
            "items": [i.to_dict() for i in self.items],
        }


class OrderItem(db.Model):
    __tablename__ = "order_items"

    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.String(40), db.ForeignKey("orders.id"), nullable=False, index=True)
    product_id = db.Column(db.String(40), nullable=True)  # nullable: product may be deleted later
    product_name = db.Column(db.String(200), nullable=False)  # snapshot at order time
    price = db.Column(db.Integer, nullable=False)  # snapshot at order time
    qty = db.Column(db.Integer, nullable=False)

    def to_dict(self):
        return {
            "productId": self.product_id,
            "name": self.product_name,
            "price": self.price,
            "qty": self.qty,
        }


class Prebuild(db.Model):
    """Admin-curated prebuilt PC — a named bundle of catalog products
    sold together at a discount. Price is always computed live from
    current component prices × (1 - discount), never stored, so it
    stays correct if a component's price changes later."""
    __tablename__ = "prebuilds"

    id = db.Column(db.String(40), primary_key=True)
    name = db.Column(db.String(150), nullable=False)
    description = db.Column(db.Text)
    discount_pct = db.Column(db.Integer, default=0, nullable=False)  # 0-100
    image = db.Column(db.String(500), nullable=True)
    active = db.Column(db.Boolean, default=True, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    items = db.relationship("PrebuildItem", backref="prebuild", cascade="all, delete-orphan")

    def to_dict(self):
        items = [i.to_dict() for i in self.items]
        list_total = sum(i["price"] * i["qty"] for i in items)
        discounted_total = round(list_total * (1 - self.discount_pct / 100))
        return {
            "id": self.id,
            "name": self.name,
            "description": self.description,
            "discountPct": self.discount_pct,
            "image": self.image,
            "active": self.active,
            "items": items,
            "listPrice": list_total,
            "price": discounted_total,
            "componentCount": len(items),
        }


class PrebuildItem(db.Model):
    """One component (product + quantity) within a prebuild. Price is
    snapshotted from the product at the time it's added to the
    prebuild — the admin re-adding/editing refreshes it, keeping the
    listed price honest without a live join on every storefront read."""
    __tablename__ = "prebuild_items"

    id = db.Column(db.Integer, primary_key=True)
    prebuild_id = db.Column(db.String(40), db.ForeignKey("prebuilds.id"), nullable=False, index=True)
    product_id = db.Column(db.String(40), db.ForeignKey("products.id"), nullable=False)
    product_name = db.Column(db.String(200), nullable=False)
    price = db.Column(db.Integer, nullable=False)
    category = db.Column(db.String(40), nullable=False)
    qty = db.Column(db.Integer, default=1, nullable=False)

    def to_dict(self):
        return {
            "productId": self.product_id,
            "name": self.product_name,
            "price": self.price,
            "category": self.category,
            "qty": self.qty,
        }
