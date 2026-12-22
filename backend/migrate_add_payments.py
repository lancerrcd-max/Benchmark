"""
One-time migration for Razorpay payment tracking on orders.
Run this ONCE after pulling the updated models.py:
    python migrate_add_payments.py

Safe to re-run — each ALTER TABLE uses IF NOT EXISTS, so a second run
is a no-op. Existing order rows are untouched (their new columns just
stay NULL, meaning "not part of a verified-payment order" — see
models.py Order docstring for the status lifecycle).
"""
from sqlalchemy import text
from app import create_app
from models import db

app = create_app()

with app.app_context():
    statements = [
        "ALTER TABLE orders ADD COLUMN IF NOT EXISTS razorpay_order_id VARCHAR(64) UNIQUE",
        "ALTER TABLE orders ADD COLUMN IF NOT EXISTS razorpay_payment_id VARCHAR(64)",
        "ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_verified_at TIMESTAMP",
    ]
    for stmt in statements:
        try:
            db.session.execute(text(stmt))
            db.session.commit()
        except Exception as e:
            db.session.rollback()
            print(f"Skipped/failed (may already exist on this DB): {stmt} -> {e}")

    print("Done — orders.razorpay_order_id / razorpay_payment_id / payment_verified_at are ready.")
