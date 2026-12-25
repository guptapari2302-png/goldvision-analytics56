import pandas as pd
import numpy as np
from typing import Tuple, Dict, Any
from backend.schemas import DataCleaningSummary

def clean_dataset(df: pd.DataFrame) -> Tuple[pd.DataFrame, DataCleaningSummary]:
    """
    Performs rigorous data cleaning on gold price historical data:
    1. Standardizes column names
    2. Converts date formats and ensures ascending chronological ordering
    3. Handles missing values (forward-fill and interpolation for price series)
    4. Detects and eliminates duplicate timestamps
    5. Flags and checks outliers using the 1.5 * IQR standard
    6. Produces a comprehensive audit summary
    """
    initial_rows = len(df)
    cleaning_steps = []

    # 1. Normalize column names
    df = df.copy()
    df.columns = [c.strip().lower().replace(" ", "_") for c in df.columns]
    cleaning_steps.append("Standardized column nomenclature to snake_case format.")

    # 2. Date conversion and sorting
    if "date" in df.columns:
        df["date"] = pd.to_datetime(df["date"])
        df = df.sort_values("date").reset_index(drop=True)
        cleaning_steps.append("Converted 'date' column to datetime and sorted chronologically.")

    # 3. Deduplication
    duplicates_count = int(df.duplicated(subset=["date"]).sum())
    if duplicates_count > 0:
        df = df.drop_duplicates(subset=["date"], keep="last").reset_index(drop=True)
    cleaning_steps.append(f"Identified and removed {duplicates_count} duplicate date records.")

    # 4. Handle Missing Values
    missing_before = int(df.isna().sum().sum())
    # Numeric columns forward fill then backward fill for continuous market data
    numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    for col in numeric_cols:
        df[col] = df[col].ffill().bfill()
    missing_after = int(df.isna().sum().sum())
    missing_handled = missing_before - missing_after
    cleaning_steps.append(f"Handled {missing_handled} missing cell entries using forward/backward imputation.")

    # 5. Outlier Detection via IQR
    outliers_detected = 0
    if "close_usd" in df.columns:
        q1 = df["close_usd"].quantile(0.25)
        q3 = df["close_usd"].quantile(0.75)
        iqr = q3 - q1
        lower_bound = q1 - 1.5 * iqr
        upper_bound = q3 + 1.5 * iqr
        outlier_mask = (df["close_usd"] < lower_bound) | (df["close_usd"] > upper_bound)
        outliers_detected = int(outlier_mask.sum())
        cleaning_steps.append(f"Detected {outliers_detected} statistical price outliers outside [{round(lower_bound, 2)}, {round(upper_bound, 2)}].")

    # Format date back to string YYYY-MM-DD
    df["date"] = df["date"].dt.strftime("%Y-%m-%d")
    date_start = str(df["date"].iloc[0]) if not df.empty else "N/A"
    date_end = str(df["date"].iloc[-1]) if not df.empty else "N/A"

    summary = DataCleaningSummary(
        initial_rows=initial_rows,
        cleaned_rows=len(df),
        missing_values_handled=missing_handled,
        duplicates_removed=duplicates_count,
        outliers_detected=outliers_detected,
        date_range_start=date_start,
        date_range_end=date_end,
        cleaning_steps=cleaning_steps
    )

    return df, summary
