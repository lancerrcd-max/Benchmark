"""
One-time migration for PC Builder compatibility fields (socket, RAM type).
Run this ONCE after pulling the updated models.py:
    python migrate_add_compatibility.py

Safe to re-run — the ALTER TABLE uses IF NOT EXISTS, and the backfill
only touches rows whose socket/ram_type are still both unset.

The backfill values below are for the 43-product seed catalog
(products_seed.json / seed.py). Anything you've added yourself through
the admin console won't be in this table — set socket/ramType for
those from the Products tab (Edit -> the two new fields only show up
for CPU / Motherboard / RAM categories).
"""
from sqlalchemy import text
from app import create_app
from models import db, Product

app = create_app()

# id -> (socket, ram_type). None means "not applicable for this category".
SEED_COMPAT = {
    "cpu-1": ("AM5", None), "cpu-2": ("AM5", None), "cpu-3": ("AM5", None),
    "cpu-4": ("LGA1700", None), "cpu-5": ("LGA1700", None), "cpu-6": ("LGA1700", None),
    "mobo-1": ("AM5", "DDR5"), "mobo-2": ("LGA1700", "DDR5"),
    "mobo-3": ("AM5", "DDR5"), "mobo-4": ("AM4", "DDR4"), "mobo-5": ("LGA1700", "DDR5"),
    "ram-1": (None, "DDR5"), "ram-2": (None, "DDR5"), "ram-3": (None, "DDR5"),
    "ram-4": (None, "DDR4"), "ram-5": (None, "DDR5"),
}

with app.app_context():
    for stmt in [
        "ALTER TABLE products ADD COLUMN IF NOT EXISTS socket VARCHAR(20)",
        "ALTER TABLE products ADD COLUMN IF NOT EXISTS ram_type VARCHAR(10)",
    ]:
        try:
            db.session.execute(text(stmt))
            db.session.commit()
        except Exception as e:
            db.session.rollback()
            print(f"Skipped/failed (may already exist on this DB): {stmt} -> {e}")

    updated = 0
    for product_id, (socket, ram_type) in SEED_COMPAT.items():
        p = Product.query.get(product_id)
        if p and p.socket is None and p.ram_type is None:
            p.socket = socket
            p.ram_type = ram_type
            updated += 1
    db.session.commit()
    print(f"Backfilled compatibility data for {updated} seed product(s).")
    print("Done. Set socket/ramType on any custom CPU/Motherboard/RAM products via the admin console.")
