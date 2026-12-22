"""
Run this once after setting up your database:
    python seed.py

- Creates all tables
- Loads the real 43-product catalog (ported from the frontend demo)
- Creates the admin login using ADMIN_EMAIL / ADMIN_PASSWORD from .env
Safe to re-run — it skips products/admin that already exist.
"""
import json
from app import create_app
from config import Config
from models import db, Product, AdminUser

app = create_app()

with app.app_context():
    db.create_all()

    with open("products_seed.json") as f:
        products = json.load(f)

    added = 0
    for p in products:
        if Product.query.get(p["id"]):
            continue
        db.session.add(Product(
            id=p["id"],
            category=p["category"],
            sku=p["sku"],
            name=p["name"],
            price=p["price"],
            prev_price=p.get("prevPrice", p["price"]),
            stock=p.get("stock", True),
            is_new=p.get("isNew", False),
            specs=p.get("specs", ""),
            description=p.get("description", ""),
            image=p.get("image"),
            socket=p.get("socket"),
            ram_type=p.get("ramType"),
        ))
        added += 1
    db.session.commit()
    print(f"Seeded {added} new product(s) ({len(products) - added} already existed).")

    admin_email = Config.ADMIN_EMAIL
    if not AdminUser.query.filter_by(email=admin_email).first():
        admin = AdminUser(email=admin_email)
        admin.set_password(Config.ADMIN_PASSWORD)
        db.session.add(admin)
        db.session.commit()
        print(f"Created admin user: {admin_email} (password set from ADMIN_PASSWORD env var)")
    else:
        print(f"Admin user {admin_email} already exists — skipped.")

    print("Done.")
