from sqlalchemy import Column, Integer, Float, String, DateTime, Text
from datetime import datetime
from backend.database import Base

class GoldPrices(Base):
    """Stores live gold price snapshots and tick feeds."""
    __tablename__ = "gold_prices"

    id = Column(Integer, primary_key=True, index=True)
    price_usd_oz = Column(Float, nullable=False)
    price_usd_gram = Column(Float, nullable=False)
    price_inr_gram_24k = Column(Float, nullable=False)
    price_inr_gram_22k = Column(Float, nullable=False)
    price_inr_gram_18k = Column(Float, nullable=False)
    usd_inr_rate = Column(Float, default=84.0)
    open_usd = Column(Float, nullable=True)
    high_usd = Column(Float, nullable=True)
    low_usd = Column(Float, nullable=True)
    prev_close_usd = Column(Float, nullable=True)
    daily_change = Column(Float, default=0.0)
    daily_pct_change = Column(Float, default=0.0)
    source = Column(String(50), default="yfinance:GC=F")
    is_live = Column(Integer, default=1)  # 1 for live API, 0 for cached fallback
    market_status = Column(String(50), default="OPEN")
    created_at = Column(DateTime, default=datetime.utcnow, index=True)

class HistoricalPrices(Base):
    """Stores historical daily gold market data."""
    __tablename__ = "historical_prices"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(String(20), unique=True, index=True, nullable=False)
    open_usd = Column(Float, nullable=False)
    high_usd = Column(Float, nullable=False)
    low_usd = Column(Float, nullable=False)
    close_usd = Column(Float, nullable=False)
    volume = Column(Integer, default=0)
    usd_inr_rate = Column(Float, default=84.0)
    price_usd_per_gram = Column(Float, nullable=False)
    price_inr_per_gram_24k = Column(Float, nullable=False)
    price_inr_per_gram_22k = Column(Float, nullable=False)
    price_inr_per_gram_18k = Column(Float, nullable=False)
    daily_change = Column(Float, default=0.0)
    daily_pct_change = Column(Float, default=0.0)

class PredictionResults(Base):
    """Stores machine learning forecasts."""
    __tablename__ = "prediction_results"

    id = Column(Integer, primary_key=True, index=True)
    model_name = Column(String(50), index=True, nullable=False)
    forecast_date = Column(String(20), index=True, nullable=False)
    horizon_days = Column(Integer, nullable=False)  # e.g., 7 or 30
    predicted_usd = Column(Float, nullable=False)
    lower_bound_usd = Column(Float, nullable=False)
    upper_bound_usd = Column(Float, nullable=False)
    predicted_inr_24k = Column(Float, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class ModelMetrics(Base):
    """Stores training metrics for machine learning models."""
    __tablename__ = "model_metrics"

    id = Column(Integer, primary_key=True, index=True)
    model_name = Column(String(50), unique=True, index=True, nullable=False)
    mae = Column(Float, nullable=False)
    mse = Column(Float, nullable=False)
    rmse = Column(Float, nullable=False)
    r2_score = Column(Float, nullable=False)
    train_size = Column(Integer, nullable=False)
    test_size = Column(Integer, nullable=False)
    features_list = Column(Text, nullable=False)
    trained_at = Column(DateTime, default=datetime.utcnow)
