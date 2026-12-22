import os
from datetime import timedelta


class Config:
    # Supabase gives you a connection string like:
    # postgresql://postgres:[YOUR-PASSWORD]@db.xxxxxxxx.supabase.co:5432/postgres
    # Put it in a .env file as DATABASE_URL, exactly as Supabase shows it
    # (never commit .env — it's already in .gitignore).
    # We use the pg8000 driver (pure Python, no C compile needed — required
    # for Termux/Android since psycopg2 can't build there), so we rewrite
    # the scheme below regardless of which prefix you pasted in.
    _raw_db_url = os.environ.get("DATABASE_URL", "")
    if _raw_db_url.startswith("postgresql://"):
        SQLALCHEMY_DATABASE_URI = _raw_db_url.replace("postgresql://", "postgresql+pg8000://", 1)
    elif _raw_db_url.startswith("postgres://"):
        SQLALCHEMY_DATABASE_URI = _raw_db_url.replace("postgres://", "postgresql+pg8000://", 1)
    elif _raw_db_url:
        SQLALCHEMY_DATABASE_URI = _raw_db_url
    else:
        SQLALCHEMY_DATABASE_URI = "sqlite:///local_dev.db"  # fallback so it runs with zero setup
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    JWT_SECRET_KEY = os.environ.get("JWT_SECRET_KEY", "dev-secret-change-me")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=12)

    UNSPLASH_ACCESS_KEY = os.environ.get("UNSPLASH_ACCESS_KEY", "")

    # SerpAPI — real manufacturer product photos via Google Images results,
    # no billing/card required. Free tier: 100 searches/month.
    # Setup: serpapi.com -> sign up -> copy API key from dashboard.
    SERPAPI_KEY = os.environ.get("SERPAPI_KEY", "")

    # Razorpay — Dashboard -> Settings -> API Keys for the first two,
    # Dashboard -> Settings -> Webhooks for the third (generated when you
    # add the webhook URL, see routes/payments.py for setup). All three
    # blank means payments are simply unconfigured (checkout/init returns
    # 503) rather than accepting unverifiable card data.
    RAZORPAY_KEY_ID = os.environ.get("RAZORPAY_KEY_ID", "")
    RAZORPAY_KEY_SECRET = os.environ.get("RAZORPAY_KEY_SECRET", "")
    RAZORPAY_WEBHOOK_SECRET = os.environ.get("RAZORPAY_WEBHOOK_SECRET", "")

    # AI layer (routes/ai.py) — build recommender, chat assistant, admin
    # description drafts. Get a key at console.anthropic.com. Blank means
    # those endpoints return 503 instead of failing on an empty key.
    ANTHROPIC_API_KEY = os.environ.get("ANTHROPIC_API_KEY", "")

    # Comma-separated list of origins allowed to call this API.
    # Include your deployed frontend URL(s) here in production.
    CORS_ORIGINS = os.environ.get(
        "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")

    ADMIN_EMAIL = os.environ.get("ADMIN_EMAIL", "owner@benchmark.local")
    ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "admin123")
