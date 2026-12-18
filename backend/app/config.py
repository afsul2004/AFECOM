import os
import tempfile
from pathlib import Path
from dotenv import load_dotenv

# Load .env file (supports both app/.env and parent .env)
env_path_app = Path(__file__).resolve().parent / ".env"
env_path_parent = Path(__file__).resolve().parent.parent / ".env"
if env_path_app.exists():
    load_dotenv(env_path_app)
else:
    load_dotenv(env_path_parent)

BASE_DIR = Path(__file__).resolve().parent.parent
IS_VERCEL = bool(os.getenv("VERCEL"))
TMP_DIR = Path(tempfile.gettempdir())
UPLOAD_DIR = str((TMP_DIR / "uploads") if IS_VERCEL else (BASE_DIR / "uploads"))

def get_database_url() -> str:
    # Default local SQLite database (uses system temp dir on Vercel's read-only filesystem)
    default_db_path = (TMP_DIR / "ecomproff.sqlite3") if IS_VERCEL else (BASE_DIR / "ecomproff.sqlite3")
    default_local_url = f"sqlite:///{default_db_path.as_posix()}"
    
    # Check if DATABASE_URL environment variable is provided, else fallback to local SQLite
    url = os.getenv("DATABASE_URL", default_local_url)
    
    if not url or not str(url).strip():
        url = default_local_url
    else:
        url = str(url).strip()

    # Resolve relative SQLite paths like sqlite:///./ecomproff.sqlite3 against backend/
    if url.startswith("sqlite:///./"):
        rel_path = url[len("sqlite:///./"):]
        url = f"sqlite:///{(BASE_DIR / rel_path).as_posix()}"

    # Automatically convert standard 'mysql://' and 'postgres://' for SQLAlchemy
    if url.startswith("mysql://"):
        url = url.replace("mysql://", "mysql+pymysql://", 1)
    elif url.startswith("postgres://"):
        url = url.replace("postgres://", "postgresql://", 1)
        
    return url

class Settings:
    PROJECT_NAME: str = "ECOMPROFF API"
    VERSION: str = "2.0.0"
    DATABASE_URL: str = get_database_url()
    SECRET_KEY: str = os.getenv("SECRET_KEY", "ecomproff_super_secret_jwt_key_2026_modern_secure_9847192834")
    ALGORITHM: str = os.getenv("ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440")) # 24 hours
    CORS_ORIGINS: list = [origin.strip() for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000").split(",")]

settings = Settings()
