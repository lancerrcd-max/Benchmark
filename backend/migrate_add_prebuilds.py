"""
One-time migration for the Prebuilt PCs feature.
Run this ONCE after pulling the updated models.py:
    python migrate_add_prebuilds.py

Safe to re-run — db.create_all() only creates tables that don't
already exist.
"""
from app import create_app
from models import db

app = create_app()

with app.app_context():
    db.create_all()
    print("Done — prebuilds and prebuild_items tables are ready.")
