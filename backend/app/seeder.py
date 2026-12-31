import logging
from sqlalchemy.orm import Session
from app.models import Category, Product, User
from app.security import hash_password
from migrations.catalog_data import INITIAL_CATEGORIES, INITIAL_PRODUCTS

logger = logging.getLogger(__name__)


def seed_database_if_empty(db: Session) -> dict:
    """
    Idempotent seeding helper that ensures categories, products, and admin user
    exist in the database without dropping or truncating existing rows.
    Repairs image_url / metadata on existing catalog items if changed.
    """
    seeded_counts = {"admin": 0, "categories": 0, "products_inserted": 0, "products_updated": 0}

    # 1. Admin Account
    admin_user = db.query(User).filter(User.email == "admin@ecomproff.com").first()
    if not admin_user:
        new_admin = User(
            name="Administrator",
            email="admin@ecomproff.com",
            password=hash_password("Admin@123"),
            role="admin",
            phone="9876543210",
        )
        db.add(new_admin)
        db.commit()
        seeded_counts["admin"] = 1

    # Also promote afsal8133@gmail.com to admin if present so the owner has full admin access
    owner_user = db.query(User).filter(User.email == "afsal8133@gmail.com").first()
    if owner_user and owner_user.role != "admin":
        owner_user.role = "admin"
        db.commit()

    # 2. Categories
    for name, slug, icon, desc in INITIAL_CATEGORIES:
        cat = db.query(Category).filter(Category.slug == slug).first()
        if not cat:
            db.add(Category(name=name, slug=slug, icon=icon, description=desc))
            seeded_counts["categories"] += 1
    db.commit()

    # 3. Products (non-destructive insert or image/metadata repair)
    existing_by_name = {p.name: p for p in db.query(Product).all()}
    for item in INITIAL_PRODUCTS:
        name, brand, cat_slug, desc, price, orig_price, disc, img, stock, rating, feat = item
        prod = existing_by_name.get(name)
        if not prod:
            db.add(
                Product(
                    name=name,
                    brand=brand,
                    category_slug=cat_slug,
                    description=desc,
                    price=price,
                    original_price=orig_price,
                    discount_percent=disc,
                    image_url=img,
                    stock=stock,
                    rating=rating,
                    is_featured=feat,
                    is_active=True,
                )
            )
            seeded_counts["products_inserted"] += 1
        else:
            changed = False
            if prod.image_url != img:
                prod.image_url = img
                changed = True
            if prod.description != desc:
                prod.description = desc
                changed = True
            if prod.category_slug != cat_slug:
                prod.category_slug = cat_slug
                changed = True
            if prod.brand != brand:
                prod.brand = brand
                changed = True
            if changed:
                seeded_counts["products_updated"] += 1
    db.commit()

    return seeded_counts
