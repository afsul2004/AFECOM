import os
import sys
from pathlib import Path
from dotenv import load_dotenv
import pymysql

# Ensure backend root and migrations directory are on sys.path
BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from migrations.catalog_data import INITIAL_CATEGORIES, INITIAL_PRODUCTS

try:
    pymysql.install_as_MySQLdb()
except Exception:
    pass

# Load environment (app/.env takes precedence, matching app/config.py)
env_path_app = BACKEND_DIR / "app" / ".env"
env_path_parent = BACKEND_DIR / ".env"
if env_path_app.exists():
    load_dotenv(env_path_app)
else:
    load_dotenv(env_path_parent)


def parse_db_url(url: str):
    """Parse mysql+pymysql://user:password@host:port/dbname into connection components."""
    clean = url.replace("mysql+pymysql://", "").replace("mysql://", "")
    auth, rest = clean.split("@", 1)
    if ":" in auth:
        user, password = auth.split(":", 1)
    else:
        user, password = auth, ""

    host_port, dbname = rest.split("/", 1)
    dbname = dbname.split("?")[0]
    if ":" in host_port:
        host, port = host_port.split(":", 1)
        port = int(port)
    else:
        host, port = host_port, 3306
    return host, port, user, password, dbname


def _print_category_summary(rows):
    """Print a formatted per-category product count summary table."""
    print("\n" + "=" * 46)
    print(f"{'Category Slug':<24} | {'Products Count':>18}")
    print("-" * 46)
    total = 0
    for slug, count in rows:
        print(f"{slug:<24} | {count:>18}")
        total += count
    print("-" * 46)
    print(f"{'TOTAL IN DATABASE':<24} | {total:>18}")
    print("=" * 46 + "\n")


def _seed_via_sqlalchemy():
    """Run idempotent seeding via SQLAlchemy (works for SQLite and PostgreSQL)."""
    from sqlalchemy import func
    from app.database import Base, SessionLocal, engine
    from app.models import Product
    from app.seeder import seed_database_if_empty

    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        counts = seed_database_if_empty(db)
        print(
            f"Seed summary -> inserted: {counts['products_inserted']}, "
            f"updated: {counts['products_updated']}, "
            f"categories added: {counts['categories']}"
        )
        rows = (
            db.query(Product.category_slug, func.count(Product.id))
            .group_by(Product.category_slug)
            .order_by(Product.category_slug)
            .all()
        )
        _print_category_summary(rows)


def run_seed():
    database_url = os.getenv("DATABASE_URL", "").strip()
    if not database_url or not database_url.startswith(("mysql://", "mysql+pymysql://")):
        print(f"Using SQLAlchemy database connection ({database_url or 'default SQLite'})...")
        _seed_via_sqlalchemy()
        print("Database initialization and seeding completed successfully.")
        return

    host, port, user, password, dbname = parse_db_url(database_url)
    print(f"Connecting to MySQL: {host}:{port} as {user} for database {dbname}...")

    # Connect without db first to ensure db exists
    try:
        conn = pymysql.connect(host=host, port=port, user=user, password=password, autocommit=True)
        with conn.cursor() as cur:
            cur.execute(f"CREATE DATABASE IF NOT EXISTS `{dbname}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;")
        conn.close()
    except Exception as e:
        print(f"Notice during db check: {e}")

    conn = pymysql.connect(host=host, port=port, user=user, password=password, database=dbname, autocommit=True)
    cur = conn.cursor()

    schema_file = Path(__file__).parent / "schema.sql"
    with open(schema_file, "r", encoding="utf-8") as f:
        sql_content = f.read()

    # Execute table definitions (CREATE TABLE IF NOT EXISTS - never drops or truncates)
    for statement in sql_content.split(";"):
        stmt = statement.strip()
        if stmt and not stmt.lower().startswith("create database") and not stmt.lower().startswith("use "):
            try:
                cur.execute(stmt)
            except Exception as e:
                print(f"Schema statement warning: {e}")

    # Ensure login1 has role and phone columns if table already existed
    try:
        cur.execute("SHOW COLUMNS FROM login1 LIKE 'role'")
        if not cur.fetchone():
            cur.execute("ALTER TABLE login1 ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'customer'")
            print("Added 'role' column to login1.")
    except Exception:
        pass

    try:
        cur.execute("SHOW COLUMNS FROM login1 LIKE 'phone'")
        if not cur.fetchone():
            cur.execute("ALTER TABLE login1 ADD COLUMN phone VARCHAR(20) DEFAULT NULL")
            print("Added 'phone' column to login1.")
    except Exception:
        pass

    # Ensure admin user exists
    try:
        from passlib.context import CryptContext
        pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
        admin_pass_hash = pwd_context.hash("Admin@123")
    except Exception:
        admin_pass_hash = "$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW"

    cur.execute("SELECT id FROM login1 WHERE email = %s", ("admin@ecomproff.com",))
    if not cur.fetchone():
        cur.execute(
            "INSERT INTO login1 (name, email, password, role, phone) VALUES (%s, %s, %s, %s, %s)",
            ("Administrator", "admin@ecomproff.com", admin_pass_hash, "admin", "9876543210"),
        )
        print("Created default admin user: admin@ecomproff.com (Password: Admin@123)")

    # Seed Categories idempotently
    for name, slug, icon, desc in INITIAL_CATEGORIES:
        cur.execute("SELECT id FROM categories WHERE slug = %s", (slug,))
        if not cur.fetchone():
            cur.execute(
                "INSERT INTO categories (name, slug, icon, description) VALUES (%s, %s, %s, %s)",
                (name, slug, icon, desc),
            )

    print("Categories seeded successfully.")

    # Seed / Repair Products non-destructively (preserves IDs for order_items & wishlists)
    inserted = 0
    updated = 0
    for item in INITIAL_PRODUCTS:
        name, brand, cat_slug, desc, price, orig_price, disc, img, stock, rating, feat = item
        cur.execute("SELECT id FROM products WHERE name = %s", (name,))
        existing = cur.fetchone()
        if not existing:
            cur.execute(
                """
                INSERT INTO products
                (name, brand, category_slug, description, price, original_price, discount_percent, image_url, stock, rating, is_featured, is_active)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, TRUE)
                """,
                (name, brand, cat_slug, desc, price, orig_price, disc, img, stock, rating, feat),
            )
            inserted += 1
        else:
            cur.execute(
                """
                UPDATE products
                SET brand = %s, category_slug = %s, description = %s, image_url = %s
                WHERE id = %s
                """,
                (brand, cat_slug, desc, img, existing[0]),
            )
            updated += 1

    print(f"Products processed -> inserted: {inserted}, repaired/updated: {updated}.")

    cur.execute(
        "SELECT category_slug, COUNT(*) FROM products GROUP BY category_slug ORDER BY category_slug"
    )
    _print_category_summary(cur.fetchall())

    cur.close()
    conn.close()
    print("Database initialization and migration completed successfully.")


if __name__ == "__main__":
    run_seed()
