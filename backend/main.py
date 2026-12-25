import os
import pandas as pd
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime, timezone

from backend.config import settings
from backend.database import engine, Base, SessionLocal
from backend.models import HistoricalPrices, GoldPrices
from backend.routes.gold import router as gold_router
from backend.routes.analysis import router as analysis_router
from backend.routes.prediction import router as prediction_router
from backend.schemas import HealthResponse
from backend.services.forecasting import ModelManager

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Create tables
    print("Initializing GoldVision database tables...")
    Base.metadata.create_all(bind=engine)

    # Populate SQLite database from CSV if empty
    db = SessionLocal()
    try:
        count = db.query(HistoricalPrices).count()
        if count == 0 and os.path.exists(settings.DATASET_PATH):
            print("Populating SQLite historical_prices table from CSV...")
            df = pd.read_csv(settings.DATASET_PATH)
            records = []
            for _, row in df.iterrows():
                records.append(
                    HistoricalPrices(
                        date=str(row["date"]),
                        open_usd=float(row["open_usd"]),
                        high_usd=float(row["high_usd"]),
                        low_usd=float(row["low_usd"]),
                        close_usd=float(row["close_usd"]),
                        volume=int(row.get("volume", 0)),
                        usd_inr_rate=float(row.get("usd_inr_rate", 84.0)),
                        price_usd_per_gram=float(row.get("price_usd_per_gram", 0.0)),
                        price_inr_per_gram_24k=float(row.get("price_inr_per_gram_24k", 0.0)),
                        price_inr_per_gram_22k=float(row.get("price_inr_per_gram_22k", 0.0)),
                        price_inr_per_gram_18k=float(row.get("price_inr_per_gram_18k", 0.0)),
                        daily_change=float(row.get("daily_change", 0.0)),
                        daily_pct_change=float(row.get("daily_pct_change", 0.0))
                    )
                )
            db.bulk_save_objects(records)
            db.commit()
            print(f"Loaded {len(records)} records into SQLite historical_prices.")

        # Warm up Machine Learning models
        if os.path.exists(settings.DATASET_PATH):
            df = pd.read_csv(settings.DATASET_PATH)
            print("Warming up Machine Learning models (Linear Regression & Random Forest)...")
            ModelManager.train_models(df)
            print("Machine learning warmup complete.")
    except Exception as e:
        print(f"Startup warning during DB seed/ML warmup: {e}")
        db.rollback()
    finally:
        db.close()

    yield
    print("GoldVision Backend shutting down.")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Professional financial market analytics and machine learning price prediction platform for gold assets.",
    lifespan=lifespan
)

# CORS middleware (allow Netlify frontend and local dev origins)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Health endpoint must be defined before static mount
@app.get("/api/health", response_model=HealthResponse, tags=["Health"])
def health_check():
    """Checks system health, database accessibility, and data availability."""
    db = SessionLocal()
    total_rows = 0
    db_status = "Connected"
    try:
        total_rows = db.query(HistoricalPrices).count()
    except Exception as e:
        db_status = f"Degraded ({e})"
    finally:
        db.close()

    return HealthResponse(
        status="HEALTHY",
        database=db_status,
        live_feed_status="OPERATIONAL",
        total_historical_rows=total_rows,
        timestamp=datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")
    )

# Include Routers under /api
app.include_router(gold_router, prefix="/api")
app.include_router(analysis_router, prefix="/api")
app.include_router(prediction_router, prefix="/api")

# Serve built frontend static assets if available (must be mounted last)
frontend_dist = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "frontend", "dist")
if os.path.exists(frontend_dist):
    from fastapi.staticfiles import StaticFiles
    app.mount("/", StaticFiles(directory=frontend_dist, html=True), name="frontend")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
