import os
import pandas as pd
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from backend.config import settings
from backend.schemas import EDAResponse
from backend.services.eda import generate_eda

router = APIRouter(prefix="/gold", tags=["Data Analysis & EDA"])

@router.get("/analysis", response_model=EDAResponse)
def get_analysis():
    """Returns Exploratory Data Analysis, statistical distribution, correlation matrix, and data cleaning audit."""
    if not os.path.exists(settings.DATASET_PATH):
        raise HTTPException(status_code=404, detail="Dataset file not found")
    
    df = pd.read_csv(settings.DATASET_PATH)
    if df.empty:
        raise HTTPException(status_code=400, detail="Dataset is empty")

    return generate_eda(df)

@router.get("/export-csv")
def export_csv():
    """Allows researchers and users to download the cleaned historical gold price dataset."""
    if not os.path.exists(settings.DATASET_PATH):
        raise HTTPException(status_code=404, detail="Dataset file not found")
    
    return FileResponse(
        path=settings.DATASET_PATH,
        filename="goldvision_historical_cleaned.csv",
        media_type="text/csv"
    )
