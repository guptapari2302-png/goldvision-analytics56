import os
import pandas as pd
from typing import Dict
from fastapi import APIRouter, HTTPException
from backend.config import settings
from backend.schemas import (
    TrainModelRequest,
    ModelEvaluation,
    ModelResultsResponse,
    ForecastRequest,
    ForecastResponse
)
from backend.services.forecasting import ModelManager

router = APIRouter(prefix="/prediction", tags=["Machine Learning Prediction"])

def load_data() -> pd.DataFrame:
    if os.path.exists(settings.DATASET_PATH):
        return pd.read_csv(settings.DATASET_PATH)
    raise HTTPException(status_code=404, detail="Dataset unavailable for machine learning")

@router.post("/train", response_model=Dict[str, ModelEvaluation])
def train_models(request: TrainModelRequest):
    """
    Trains machine learning models (Linear Regression and Random Forest) using chronological time-series splitting.
    Eliminates data leakage and avoids random shuffling.
    """
    df = load_data()
    evals = ModelManager.train_models(df, train_ratio=request.train_ratio)
    return evals

@router.get("/results", response_model=ModelResultsResponse)
def get_model_results():
    """Returns evaluation metrics (MAE, MSE, RMSE, R²) and test comparisons for actual vs predicted curves."""
    df = load_data()
    return ModelManager.get_evaluations(df)

@router.post("/forecast", response_model=ForecastResponse)
def generate_forecast(request: ForecastRequest):
    """
    Generates multi-step recursive price forecasting (7 or 30 days) with confidence intervals.
    """
    if request.horizon_days not in [7, 30]:
        raise HTTPException(status_code=400, detail="Forecast horizon must be either 7 or 30 days")
    
    df = load_data()
    return ModelManager.forecast(
        raw_df=df,
        model_name=request.model_name,
        horizon_days=request.horizon_days
    )
