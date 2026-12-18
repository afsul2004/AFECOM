from fastapi import FastAPI, Depends
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
import os
from sqlalchemy.orm import Session
from app.config import settings
from app.database import Base, engine, SessionLocal, get_db
from app.routers import auth, categories, products, orders, wishlist, admin
from app.seeder import seed_database_if_empty

# Auto create tables and seed initial catalog if database is available
try:
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db_session:
        seed_database_if_empty(db_session)
except Exception as e:
    # During automated testing or before DB container startup, do not crash module import
    pass

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Professional E-Commerce REST API for ECOMPROFF"
)

# Ensure uploads directory exists and mount as static
UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In development allow all; in production can be restricted to frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth.router)
app.include_router(categories.router)
app.include_router(products.router)
app.include_router(orders.router)
app.include_router(wishlist.router)
app.include_router(admin.router)

@app.get("/")
def root():
    return {
        "project": "ECOMPROFF",
        "status": "online",
        "version": settings.VERSION,
        "docs": "/docs"
    }

@app.get("/api/health")
def health_check():
    return {"status": "healthy"}

@app.get("/api/seed")
@app.post("/api/seed")
def seed_data(db: Session = Depends(get_db)):
    result = seed_database_if_empty(db)
    return {"status": "success", "seeded": result}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
