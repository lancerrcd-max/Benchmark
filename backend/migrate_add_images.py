"""
One-time migration for the multi-image gallery feature.
Run this ONCE after pulling the updated models.py:
    python migrate_add_images.py

Safe to re-run — it only adds the column if missing, and only backfills
rows that don't already have images_json set.
"""
from sqlalchemy import text
from app import create_app
from models import db, Product

app = create_app()

with app.app_context():
    # Add the column if it doesn't exist yet (Postgres-safe, no-op if present).
    try:
        db.session.execute(text(
            "ALTER TABLE products ADD COLUMN IF NOT EXISTS images_json TEXT"
        ))
        db.session.commit()
        print("Column images_json present (added or already existed).")
    except Exception as e:
        db.session.rollback()
        print(f"Column step skipped/failed (may already exist on this DB): {e}")

    # Backfill: every product with a legacy `image` but no `images_json` yet
    # gets its gallery seeded with that one image.
    products = Product.query.all()
    updated = 0
    for p in products:
        if not p.images_json and p.image:
            p.set_images([p.image])
            updated += 1
    db.session.commit()
    print(f"Backfilled {updated} product(s) with a single-image gallery.")
    print("Done. Existing products keep working; you can now add up to 5 images each via the admin console.")
