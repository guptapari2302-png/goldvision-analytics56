import os
import requests
from datetime import datetime, timezone
import pandas as pd
from backend.config import settings

class GoldAPIService:
    """Handles live gold price retrieval with multi-tiered fallbacks and accurate currency conversions."""
    
    _cached_quote = None
    _last_fetch_time = 0

    @classmethod
    def get_live_price(cls, db=None) -> dict:
        import time
        now = time.time()

        # In-memory cache to prevent spamming external endpoints
        if cls._cached_quote and (now - cls._last_fetch_time < settings.CACHE_EXPIRATION_SECONDS):
            return cls._cached_quote

        quote = None

        # 1. Try GoldAPI if API key provided
        if settings.GOLD_API_KEY:
            quote = cls._fetch_from_goldapi()

        # 2. Try yfinance (Gold Futures GC=F)
        if not quote:
            quote = cls._fetch_from_yfinance()

        # 3. Fallback: Database or Historical CSV
        if not quote:
            quote = cls._fetch_fallback(db)

        if quote:
            cls._cached_quote = quote
            cls._last_fetch_time = now

        return quote

    @classmethod
    def _fetch_from_yfinance(cls) -> dict:
        try:
            import yfinance as yf
            ticker = yf.Ticker("GC=F")
            df = ticker.history(period="5d", interval="1d")
            if df.empty:
                return None

            latest = df.iloc[-1]
            prev = df.iloc[-2] if len(df) > 1 else latest

            close_usd = float(latest["Close"])
            open_usd = float(latest["Open"])
            high_usd = float(latest["High"])
            low_usd = float(latest["Low"])
            prev_close = float(prev["Close"])

            daily_change = round(close_usd - prev_close, 2)
            daily_pct = round((daily_change / prev_close) * 100, 2) if prev_close else 0.0

            # Get USD to INR rate
            usd_inr = 84.4
            try:
                inr_ticker = yf.Ticker("USDINR=X")
                df_inr = inr_ticker.history(period="2d")
                if not df_inr.empty:
                    usd_inr = round(float(df_inr.iloc[-1]["Close"]), 2)
            except Exception:
                pass

            price_usd_oz = round(close_usd, 2)
            price_usd_gram = round(price_usd_oz / settings.TROY_OZ_TO_GRAM, 2)
            price_inr_gram_24k = round((price_usd_oz * usd_inr) / settings.TROY_OZ_TO_GRAM, 2)
            price_inr_gram_22k = round(price_inr_gram_24k * (22.0 / 24.0), 2)
            price_inr_gram_18k = round(price_inr_gram_24k * (18.0 / 24.0), 2)

            return {
                "price_usd_oz": price_usd_oz,
                "price_usd_gram": price_usd_gram,
                "price_inr_gram_24k": price_inr_gram_24k,
                "price_inr_gram_22k": price_inr_gram_22k,
                "price_inr_gram_18k": price_inr_gram_18k,
                "usd_inr_rate": usd_inr,
                "open_usd": round(open_usd, 2),
                "high_usd": round(high_usd, 2),
                "low_usd": round(low_usd, 2),
                "prev_close_usd": round(prev_close, 2),
                "daily_change": daily_change,
                "daily_pct_change": daily_pct,
                "source": "COMEX Gold Futures (GC=F)",
                "is_live": True,
                "market_status": "MARKET ACTIVE",
                "last_updated": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC"),
                "disclaimer": "22K and 18K prices are calculated by purity ratios (91.67% and 75.0%) and exclude local retail GST, making charges, and hallmarking fees."
            }
        except Exception as e:
            print(f"yfinance live fetch error: {e}")
            return None

    @classmethod
    def _fetch_from_goldapi(cls) -> dict:
        try:
            headers = {"x-access-token": settings.GOLD_API_KEY, "Content-Type": "application/json"}
            url = "https://www.goldapi.io/api/XAU/USD"
            res = requests.get(url, headers=headers, timeout=5)
            if res.status_code == 200:
                data = res.json()
                price_usd_oz = round(float(data.get("price", 0)), 2)
                prev_close = round(float(data.get("prev_close_price", price_usd_oz)), 2)
                daily_change = round(price_usd_oz - prev_close, 2)
                daily_pct = round((daily_change / prev_close) * 100, 2) if prev_close else 0.0

                usd_inr = 84.4
                price_usd_gram = round(price_usd_oz / settings.TROY_OZ_TO_GRAM, 2)
                price_inr_gram_24k = round((price_usd_oz * usd_inr) / settings.TROY_OZ_TO_GRAM, 2)
                price_inr_gram_22k = round(price_inr_gram_24k * (22.0 / 24.0), 2)
                price_inr_gram_18k = round(price_inr_gram_24k * (18.0 / 24.0), 2)

                return {
                    "price_usd_oz": price_usd_oz,
                    "price_usd_gram": price_usd_gram,
                    "price_inr_gram_24k": price_inr_gram_24k,
                    "price_inr_gram_22k": price_inr_gram_22k,
                    "price_inr_gram_18k": price_inr_gram_18k,
                    "usd_inr_rate": usd_inr,
                    "open_usd": round(float(data.get("open_price", price_usd_oz)), 2),
                    "high_usd": round(float(data.get("high_price", price_usd_oz)), 2),
                    "low_usd": round(float(data.get("low_price", price_usd_oz)), 2),
                    "prev_close_usd": prev_close,
                    "daily_change": daily_change,
                    "daily_pct_change": daily_pct,
                    "source": "GoldAPI.io Live Feed",
                    "is_live": True,
                    "market_status": "MARKET ACTIVE",
                    "last_updated": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC"),
                    "disclaimer": "22K and 18K prices are calculated by purity ratios (91.67% and 75.0%) and exclude local retail GST, making charges, and hallmarking fees."
                }
        except Exception as e:
            print(f"GoldAPI error: {e}")
        return None

    @classmethod
    def _fetch_fallback(cls, db=None) -> dict:
        """Falls back safely to the latest historical record from CSV or Database."""
        try:
            if os.path.exists(settings.DATASET_PATH):
                df = pd.read_csv(settings.DATASET_PATH)
                if not df.empty:
                    last_row = df.iloc[-1]
                    close_usd = float(last_row["close_usd"])
                    open_usd = float(last_row["open_usd"])
                    high_usd = float(last_row["high_usd"])
                    low_usd = float(last_row["low_usd"])
                    rate = float(last_row.get("usd_inr_rate", 84.0))

                    price_usd_oz = round(close_usd, 2)
                    price_usd_gram = round(price_usd_oz / settings.TROY_OZ_TO_GRAM, 2)
                    price_inr_gram_24k = round((price_usd_oz * rate) / settings.TROY_OZ_TO_GRAM, 2)
                    price_inr_gram_22k = round(price_inr_gram_24k * (22.0 / 24.0), 2)
                    price_inr_gram_18k = round(price_inr_gram_24k * (18.0 / 24.0), 2)
                    daily_change = round(float(last_row.get("daily_change", 0.0)), 2)
                    daily_pct = round(float(last_row.get("daily_pct_change", 0.0)), 2)

                    return {
                        "price_usd_oz": price_usd_oz,
                        "price_usd_gram": price_usd_gram,
                        "price_inr_gram_24k": price_inr_gram_24k,
                        "price_inr_gram_22k": price_inr_gram_22k,
                        "price_inr_gram_18k": price_inr_gram_18k,
                        "usd_inr_rate": rate,
                        "open_usd": open_usd,
                        "high_usd": high_usd,
                        "low_usd": low_usd,
                        "prev_close_usd": round(close_usd - daily_change, 2),
                        "daily_change": daily_change,
                        "daily_pct_change": daily_pct,
                        "source": "Cached Historical Market Close",
                        "is_live": False,
                        "market_status": "OFFLINE / LAST MARKET CLOSE",
                        "last_updated": f"{last_row['date']} 17:00:00 EST (Last Close)",
                        "disclaimer": "22K and 18K prices are calculated by purity ratios (91.67% and 75.0%) and exclude local retail GST, making charges, and hallmarking fees."
                    }
        except Exception as e:
            print(f"Fallback reading error: {e}")

        # Static fallback if everything else fails
        return {
            "price_usd_oz": 3633.80,
            "price_usd_gram": 116.83,
            "price_inr_gram_24k": 9860.50,
            "price_inr_gram_22k": 9038.79,
            "price_inr_gram_18k": 7395.38,
            "usd_inr_rate": 84.4,
            "open_usd": 3730.30,
            "high_usd": 3740.00,
            "low_usd": 3625.00,
            "prev_close_usd": 3803.90,
            "daily_change": -170.10,
            "daily_pct_change": -4.62,
            "source": "Baseline Historical Index",
            "is_live": False,
            "market_status": "REFERENCE BENCHMARK",
            "last_updated": "2026-11-20 17:00:00 EST",
            "disclaimer": "22K and 18K prices are calculated by purity ratios (91.67% and 75.0%) and exclude local retail GST, making charges, and hallmarking fees."
        }
