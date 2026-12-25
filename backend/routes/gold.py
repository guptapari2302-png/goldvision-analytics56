import os
import pandas as pd
from datetime import datetime, timedelta
from typing import List, Optional
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.config import settings
from backend.schemas import (
    LiveGoldPriceResponse,
    HistoricalPricePoint,
    MarketSummaryResponse,
    TrendsResponse
)
from backend.services.gold_api import GoldAPIService
from backend.services.eda import generate_trends

router = APIRouter(prefix="/gold", tags=["Gold Market"])

def load_data() -> pd.DataFrame:
    if os.path.exists(settings.DATASET_PATH):
        df = pd.read_csv(settings.DATASET_PATH)
        df["dt"] = pd.to_datetime(df["date"])
        return df.sort_values("dt").reset_index(drop=True)
    return pd.DataFrame()

@router.get("/live", response_model=LiveGoldPriceResponse)
def get_live_price(db: Session = Depends(get_db)):
    """Fetches real-time live gold market price with purity estimations and currency conversions."""
    quote = GoldAPIService.get_live_price(db)
    if not quote:
        raise HTTPException(status_code=503, detail="Gold price feed temporarily unavailable")
    return quote

@router.get("/history", response_model=List[HistoricalPricePoint])
def get_history(
    range: str = Query("1Y", pattern="^(1D|1W|1M|3M|6M|1Y|5Y|ALL)$"),
    limit: Optional[int] = Query(None, ge=1, le=5000)
):
    """
    Returns filtered historical price data with moving averages (7, 30, 50, 200 days).
    Supports time filters: 1D, 1W, 1M, 3M, 6M, 1Y, 5Y, ALL.
    """
    df = load_data()
    if df.empty:
        raise HTTPException(status_code=404, detail="Historical dataset not loaded")

    # Calculate Moving Averages
    df["ma_7"] = df["close_usd"].rolling(window=7).mean().round(2)
    df["ma_30"] = df["close_usd"].rolling(window=30).mean().round(2)
    df["ma_50"] = df["close_usd"].rolling(window=50).mean().round(2)
    df["ma_200"] = df["close_usd"].rolling(window=200).mean().round(2)

    # Apply date range filtering
    max_date = df["dt"].max()
    filter_map = {
        "1D": max_date - timedelta(days=2),
        "1W": max_date - timedelta(days=7),
        "1M": max_date - timedelta(days=30),
        "3M": max_date - timedelta(days=90),
        "6M": max_date - timedelta(days=180),
        "1Y": max_date - timedelta(days=365),
        "5Y": max_date - timedelta(days=1825),
        "ALL": df["dt"].min()
    }

    start_date = filter_map.get(range, df["dt"].min())
    filtered_df = df[df["dt"] >= start_date].copy()

    if limit:
        filtered_df = filtered_df.iloc[-limit:]

    # Convert to response objects
    records = []
    for _, row in filtered_df.iterrows():
        records.append(
            HistoricalPricePoint(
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
                daily_pct_change=float(row.get("daily_pct_change", 0.0)),
                ma_7=float(row["ma_7"]) if pd.notna(row["ma_7"]) else None,
                ma_30=float(row["ma_30"]) if pd.notna(row["ma_30"]) else None,
                ma_50=float(row["ma_50"]) if pd.notna(row["ma_50"]) else None,
                ma_200=float(row["ma_200"]) if pd.notna(row["ma_200"]) else None
            )
        )
    return records

@router.get("/summary", response_model=MarketSummaryResponse)
def get_summary():
    """Returns high-level gold market performance metrics, highs, lows, and annualized volatility."""
    df = load_data()
    if df.empty:
        raise HTTPException(status_code=404, detail="Dataset unavailable")

    latest_row = df.iloc[-1]
    ath_idx = df["high_usd"].idxmax()
    atl_idx = df["low_usd"].idxmin()

    # Yearly growth (last 252 trading days)
    year_ago_idx = max(0, len(df) - 252)
    year_ago_price = float(df.iloc[year_ago_idx]["close_usd"])
    latest_price = float(latest_row["close_usd"])
    yearly_growth = round(((latest_price - year_ago_price) / year_ago_price) * 100, 2)

    # Monthly growth (last 21 trading days)
    month_ago_idx = max(0, len(df) - 21)
    month_ago_price = float(df.iloc[month_ago_idx]["close_usd"])
    monthly_growth = round(((latest_price - month_ago_price) / month_ago_price) * 100, 2)

    # Annualized volatility = daily_returns.std() * sqrt(252)
    daily_returns = df["daily_pct_change"] / 100.0
    volatility = round(float(daily_returns.std() * (252 ** 0.5) * 100), 2)

    return MarketSummaryResponse(
        latest_price_usd=latest_price,
        latest_price_inr_24k=float(latest_row["price_inr_per_gram_24k"]),
        all_time_high_usd=float(df.loc[ath_idx, "high_usd"]),
        all_time_high_date=str(df.loc[ath_idx, "date"]),
        all_time_low_usd=float(df.loc[atl_idx, "low_usd"]),
        all_time_low_date=str(df.loc[atl_idx, "date"]),
        yearly_growth_pct=yearly_growth,
        monthly_growth_pct=monthly_growth,
        annualized_volatility=volatility,
        total_records=len(df),
        first_date=str(df.iloc[0]["date"]),
        last_date=str(latest_row["date"]),
        market_status="TRADING CONTINUOUS",
        usd_inr_rate=float(latest_row.get("usd_inr_rate", 84.4))
    )

@router.get("/trends", response_model=TrendsResponse)
def get_trends():
    """Returns monthly seasonality averages and yearly breakdown statistics."""
    df = load_data()
    if df.empty:
        raise HTTPException(status_code=404, detail="Dataset unavailable")
    return generate_trends(df)
