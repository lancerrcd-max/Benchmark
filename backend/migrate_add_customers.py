"""
One-time migration for customer accounts, wishlist sync, and order
history. Run this ONCE after pulling the updated models.py:
    python migrate_add_customers.py

Safe to re-run — db.create_all() only creates tables that don't
already exist, it never touches existing ones.
"""
from app import create_app
from models import db

app = create_app()

with app.app_context():
    db.create_all()
    print("Done — customers, wishlist_items, orders, and order_items tables are ready (existing tables untouched).")
