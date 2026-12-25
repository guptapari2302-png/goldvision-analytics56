import os
import joblib
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, Any, List, Tuple
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from backend.config import settings
from backend.schemas import (
    ModelEvaluation,
    ActualVsPredictedPoint,
    ModelResultsResponse,
    ForecastItem,
    ForecastResponse
)

FEATURE_COLS = [
    "year", "month", "day", "dayofweek", "quarter",
    "lag_1", "lag_2", "lag_3", "lag_7", "lag_14", "lag_30",
    "ma_7", "ma_30", "ma_50", "std_7",
    "daily_return_1d", "momentum_7d"
]

def create_features(df: pd.DataFrame) -> pd.DataFrame:
    """
    Creates rigorous time-series features without lookahead leakage.
    Lags and rolling windows depend solely on prior time steps.
    """
    df = df.copy()
    df["dt"] = pd.to_datetime(df["date"])
    df = df.sort_values("dt").reset_index(drop=True)

    # 1. Calendar/Temporal Features
    df["year"] = df["dt"].dt.year
    df["month"] = df["dt"].dt.month
    df["day"] = df["dt"].dt.day
    df["dayofweek"] = df["dt"].dt.dayofweek
    df["quarter"] = df["dt"].dt.quarter

    # 2. Autoregressive Lag Features
    for lag in [1, 2, 3, 7, 14, 30]:
        df[f"lag_{lag}"] = df["close_usd"].shift(lag)

    # 3. Rolling Moving Averages and Volatility
    df["ma_7"] = df["close_usd"].shift(1).rolling(window=7).mean()
    df["ma_30"] = df["close_usd"].shift(1).rolling(window=30).mean()
    df["ma_50"] = df["close_usd"].shift(1).rolling(window=50).mean()
    df["std_7"] = df["close_usd"].shift(1).rolling(window=7).std().fillna(0)

    # 4. Momentum & Returns (relative to lag_1 to avoid leakage)
    df["daily_return_1d"] = ((df["lag_1"] - df["lag_2"]) / df["lag_2"] * 100).fillna(0)
    df["momentum_7d"] = (df["lag_1"] - df["lag_7"]).fillna(0)

    # Drop early rows containing NaNs from the 50-day window
    df = df.dropna(subset=["lag_30", "ma_50"]).reset_index(drop=True)
    return df

class ModelManager:
    """Manages training, persistent storage, evaluation, and recursive forecasting."""
    
    _trained_models: Dict[str, Any] = {}
    _evaluations: Dict[str, ModelEvaluation] = {}
    _test_comparisons: Dict[str, List[ActualVsPredictedPoint]] = {}
    _residuals_std: Dict[str, float] = {}

    @classmethod
    def get_models_dir(cls) -> str:
        os.makedirs(settings.MODELS_DIR, exist_ok=True)
        return settings.MODELS_DIR

    @classmethod
    def train_models(cls, raw_df: pd.DataFrame, train_ratio: float = 0.80) -> Dict[str, ModelEvaluation]:
        """
        Trains Linear Regression and Differenced Random Forest using strict chronological splitting (no shuffling).
        Random Forest uses 1-step delta prediction (close - lag_1) to conquer non-stationary price drift.
        """
        data = create_features(raw_df)
        X = data[FEATURE_COLS]
        y_level = data["close_usd"]
        y_diff = data["close_usd"] - data["lag_1"]
        dates = data["date"].tolist()
        lag_1 = data["lag_1"]

        n_samples = len(X)
        split_idx = int(n_samples * train_ratio)

        # Strictly Chronological Time-Series Split
        X_train, X_test = X.iloc[:split_idx], X.iloc[split_idx:]
        y_train_level, y_test_level = y_level.iloc[:split_idx], y_level.iloc[split_idx:]
        y_train_diff, y_test_diff = y_diff.iloc[:split_idx], y_diff.iloc[split_idx:]
        lag1_test = lag_1.iloc[split_idx:]
        test_dates = dates[split_idx:]

        models_dir = cls.get_models_dir()
        results = {}

        # 1. Train Linear Regression
        lr = LinearRegression()
        lr.fit(X_train, y_train_level)
        lr_preds = lr.predict(X_test)
        cls._evaluate_and_store("LinearRegression", lr, X_train, X_test, y_test_level, lr_preds, test_dates, models_dir, results)

        # 2. Train Random Forest (Delta-based to eliminate boundary clipping on non-stationary assets)
        rf = RandomForestRegressor(n_estimators=100, max_depth=10, random_state=42, n_jobs=-1)
        rf.fit(X_train, y_train_diff)
        rf_diff_preds = rf.predict(X_test)
        rf_preds = lag1_test.values + rf_diff_preds
        cls._evaluate_and_store("RandomForest", rf, X_train, X_test, y_test_level, rf_preds, test_dates, models_dir, results, is_diff=True)

        return results

    @classmethod
    def _evaluate_and_store(cls, name: str, model: Any, X_train, X_test, y_test, preds, test_dates, models_dir, results, is_diff=False):
        mae = float(mean_absolute_error(y_test, preds))
        mse = float(mean_squared_error(y_test, preds))
        rmse = float(np.sqrt(mse))
        r2 = float(r2_score(y_test, preds))

        residuals = y_test.values - preds
        cls._residuals_std[name] = float(np.std(residuals))

        # Store test comparisons (last 60 test points for clean chart display)
        points = []
        display_start = max(0, len(y_test) - 60)
        for idx in range(display_start, len(y_test)):
            points.append(
                ActualVsPredictedPoint(
                    date=test_dates[idx],
                    actual=round(float(y_test.iloc[idx]), 2),
                    predicted=round(float(preds[idx]), 2),
                    residual=round(float(residuals[idx]), 2)
                )
            )

        cls._test_comparisons[name] = points
        cls._trained_models[name] = {"model": model, "is_diff": is_diff}

        # Save model to disk
        model_path = os.path.join(models_dir, f"{name.lower()}_model.joblib")
        joblib.dump({"model": model, "is_diff": is_diff}, model_path)

        eval_obj = ModelEvaluation(
            model_name=name,
            mae=round(mae, 2),
            mse=round(mse, 2),
            rmse=round(rmse, 2),
            r2_score=round(r2, 4),
            train_size=len(X_train),
            test_size=len(X_test),
            features_used=FEATURE_COLS,
            trained_at=datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")
        )
        cls._evaluations[name] = eval_obj
        results[name] = eval_obj

    @classmethod
    def get_evaluations(cls, raw_df: pd.DataFrame) -> ModelResultsResponse:
        if not cls._evaluations:
            cls.train_models(raw_df)
        return ModelResultsResponse(
            metrics=cls._evaluations,
            test_comparisons=cls._test_comparisons
        )

    @classmethod
    def forecast(cls, raw_df: pd.DataFrame, model_name: str = "RandomForest", horizon_days: int = 30) -> ForecastResponse:
        """
        Generates recursive multi-step future price forecasts with statistical confidence intervals.
        """
        if model_name not in cls._trained_models:
            cls.train_models(raw_df)

        model_entry = cls._trained_models.get(model_name)
        if not model_entry:
            model_entry = cls._trained_models.get("RandomForest", list(cls._trained_models.values())[0])
            model_name = "RandomForest"

        model = model_entry["model"]
        is_diff = model_entry["is_diff"]

        clean_data = create_features(raw_df)
        last_date = pd.to_datetime(clean_data["date"].iloc[-1])
        last_price = float(clean_data["close_usd"].iloc[-1])
        usd_inr = float(clean_data["usd_inr_rate"].iloc[-1]) if "usd_inr_rate" in clean_data.columns else 84.4

        residual_sigma = cls._residuals_std.get(model_name, 25.0)

        # Recursive price history buffer for autoregressive lag feeding
        price_history = clean_data["close_usd"].tolist()

        forecast_items: List[ForecastItem] = []
        curr_date = last_date

        for step in range(1, horizon_days + 1):
            curr_date += timedelta(days=1)
            while curr_date.weekday() >= 5:  # skip weekends
                curr_date += timedelta(days=1)

            # Build single-step feature vector from current history buffer
            features = {
                "year": curr_date.year,
                "month": curr_date.month,
                "day": curr_date.day,
                "dayofweek": curr_date.weekday(),
                "quarter": (curr_date.month - 1) // 3 + 1,
                "lag_1": price_history[-1],
                "lag_2": price_history[-2] if len(price_history) >= 2 else price_history[-1],
                "lag_3": price_history[-3] if len(price_history) >= 3 else price_history[-1],
                "lag_7": price_history[-7] if len(price_history) >= 7 else price_history[-1],
                "lag_14": price_history[-14] if len(price_history) >= 14 else price_history[-1],
                "lag_30": price_history[-30] if len(price_history) >= 30 else price_history[-1],
                "ma_7": float(np.mean(price_history[-7:])),
                "ma_30": float(np.mean(price_history[-30:])),
                "ma_50": float(np.mean(price_history[-50:])),
                "std_7": float(np.std(price_history[-7:])) if len(price_history) >= 7 else 0.0,
                "daily_return_1d": ((price_history[-1] - price_history[-2]) / price_history[-2] * 100) if len(price_history) >= 2 else 0.0,
                "momentum_7d": (price_history[-1] - price_history[-7]) if len(price_history) >= 7 else 0.0
            }

            feat_df = pd.DataFrame([features])[FEATURE_COLS]
            
            if is_diff:
                delta_pred = float(model.predict(feat_df)[0])
                pred_usd = price_history[-1] + delta_pred
            else:
                pred_usd = float(model.predict(feat_df)[0])

            pred_usd = round(pred_usd, 2)
            price_history.append(pred_usd)

            # Statistical 95% Confidence Interval expanding with sqrt(1 + 0.06 * step)
            uncertainty = 1.96 * residual_sigma * np.sqrt(1.0 + 0.06 * step)
            lower_bound = round(max(0.0, pred_usd - uncertainty), 2)
            upper_bound = round(pred_usd + uncertainty, 2)

            # Convert to INR per gram 24K
            inr_24k = round((pred_usd * usd_inr) / settings.TROY_OZ_TO_GRAM, 2)

            forecast_items.append(
                ForecastItem(
                    date=curr_date.strftime("%Y-%m-%d"),
                    predicted_usd=pred_usd,
                    lower_bound_usd=lower_bound,
                    upper_bound_usd=upper_bound,
                    predicted_inr_24k=inr_24k,
                    day_number=step
                )
            )

        eval_metric = cls._evaluations.get(model_name)
        if not eval_metric:
            eval_metric = ModelEvaluation(
                model_name=model_name,
                mae=0.0, mse=0.0, rmse=0.0, r2_score=0.0,
                train_size=0, test_size=0, features_used=FEATURE_COLS,
                trained_at=datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")
            )

        return ForecastResponse(
            model_name=model_name,
            horizon_days=horizon_days,
            forecast=forecast_items,
            model_metrics=eval_metric,
            last_historical_date=last_date.strftime("%Y-%m-%d"),
            last_historical_price_usd=round(last_price, 2)
        )
