import pandas as pd
import numpy as np
from typing import Dict, Any, List
from scipy import stats
from backend.schemas import (
    StatisticalMetrics,
    DistributionBin,
    EDAResponse,
    MonthlyTrend,
    YearlyTrend,
    TrendsResponse
)
from backend.services.data_cleaning import clean_dataset

def compute_stats(series: pd.Series) -> StatisticalMetrics:
    """Computes descriptive statistical metrics for a numeric series."""
    clean_s = series.dropna()
    mean_val = float(clean_s.mean())
    median_val = float(clean_s.median())
    
    # Mode
    try:
        mode_val = float(clean_s.round(0).mode().iloc[0])
    except Exception:
        mode_val = median_val
        
    std_val = float(clean_s.std())
    var_val = float(clean_s.var())
    min_val = float(clean_s.min())
    max_val = float(clean_s.max())
    q1 = float(clean_s.quantile(0.25))
    q3 = float(clean_s.quantile(0.75))
    iqr = q3 - q1
    skew_val = float(clean_s.skew())
    kurt_val = float(clean_s.kurt())

    return StatisticalMetrics(
        mean=round(mean_val, 2),
        median=round(median_val, 2),
        mode=round(mode_val, 2),
        std_dev=round(std_val, 2),
        variance=round(var_val, 2),
        min=round(min_val, 2),
        max=round(max_val, 2),
        q1=round(q1, 2),
        q3=round(q3, 2),
        iqr=round(iqr, 2),
        skewness=round(skew_val, 2),
        kurtosis=round(kurt_val, 2)
    )

def generate_eda(df: pd.DataFrame) -> EDAResponse:
    """Performs end-to-end Exploratory Data Analysis on gold data."""
    cleaned_df, cleaning_summary = clean_dataset(df)

    # 1. Statistical analysis
    stats_usd = compute_stats(cleaned_df["close_usd"])
    stats_inr_24k = compute_stats(cleaned_df["price_inr_per_gram_24k"])

    # 2. Histogram Distribution (12 bins)
    counts, bin_edges = np.histogram(cleaned_df["close_usd"].dropna(), bins=12)
    distribution_bins = []
    for i in range(len(counts)):
        low = round(float(bin_edges[i]), 1)
        high = round(float(bin_edges[i+1]), 1)
        distribution_bins.append(
            DistributionBin(
                range_label=f"${low} - ${high}",
                count=int(counts[i]),
                min_val=low,
                max_val=high
            )
        )

    # 3. Correlation Matrix
    corr_cols = [
        "open_usd", "high_usd", "low_usd", "close_usd",
        "volume", "usd_inr_rate", "price_inr_per_gram_24k"
    ]
    present_cols = [c for c in corr_cols if c in cleaned_df.columns]
    corr_df = cleaned_df[present_cols].corr().round(3)
    corr_matrix = corr_df.to_dict()

    # 4. Box plot metrics for close_usd
    box_plot_metrics = {
        "min": stats_usd.min,
        "q1": stats_usd.q1,
        "median": stats_usd.median,
        "q3": stats_usd.q3,
        "max": stats_usd.max,
        "lower_whisker": max(stats_usd.min, stats_usd.q1 - 1.5 * stats_usd.iqr),
        "upper_whisker": min(stats_usd.max, stats_usd.q3 + 1.5 * stats_usd.iqr),
    }

    return EDAResponse(
        total_records=len(cleaned_df),
        first_date=cleaned_df["date"].iloc[0],
        last_date=cleaned_df["date"].iloc[-1],
        stats_usd=stats_usd,
        stats_inr_24k=stats_inr_24k,
        cleaning_summary=cleaning_summary,
        price_distribution=distribution_bins,
        correlation_matrix=corr_matrix,
        box_plot_metrics=box_plot_metrics
    )

def generate_trends(df: pd.DataFrame) -> TrendsResponse:
    """Analyzes seasonality, monthly averages, and year-over-year gains."""
    cleaned_df, _ = clean_dataset(df)
    temp_df = cleaned_df.copy()
    temp_df["dt"] = pd.to_datetime(temp_df["date"])
    temp_df["month"] = temp_df["dt"].dt.month
    temp_df["month_name"] = temp_df["dt"].dt.strftime("%B")
    temp_df["year"] = temp_df["dt"].dt.year

    # Monthly Trends
    month_names = ["January", "February", "March", "April", "May", "June", 
                   "July", "August", "September", "October", "November", "December"]
    monthly_trends = []
    for m in range(1, 13):
        m_df = temp_df[temp_df["month"] == m]
        if not m_df.empty:
            avg_usd = round(float(m_df["close_usd"].mean()), 2)
            avg_inr = round(float(m_df["price_inr_per_gram_24k"].mean()), 2)
            avg_pct = round(float(m_df["daily_pct_change"].mean()), 3)
            monthly_trends.append(
                MonthlyTrend(
                    month_name=month_names[m-1],
                    month_num=m,
                    avg_price_usd=avg_usd,
                    avg_price_inr_24k=avg_inr,
                    avg_pct_change=avg_pct
                )
            )

    # Best & Worst month by average price growth
    if monthly_trends:
        sorted_m = sorted(monthly_trends, key=lambda x: x.avg_pct_change, reverse=True)
        best_month = f"{sorted_m[0].month_name} (+{sorted_m[0].avg_pct_change}% avg daily)"
        worst_month = f"{sorted_m[-1].month_name} ({sorted_m[-1].avg_pct_change}% avg daily)"
    else:
        best_month, worst_month = "N/A", "N/A"

    # Yearly Trends
    yearly_trends = []
    for y, y_df in temp_df.groupby("year"):
        y_df_sorted = y_df.sort_values("dt")
        open_price = float(y_df_sorted.iloc[0]["open_usd"])
        close_price = float(y_df_sorted.iloc[-1]["close_usd"])
        high_price = float(y_df_sorted["high_usd"].max())
        low_price = float(y_df_sorted["low_usd"].min())
        pct_chg = round(((close_price - open_price) / open_price) * 100, 2)
        avg_inr = round(float(y_df_sorted["price_inr_per_gram_24k"].mean()), 2)

        yearly_trends.append(
            YearlyTrend(
                year=int(y),
                open_usd=round(open_price, 2),
                close_usd=round(close_price, 2),
                high_usd=round(high_price, 2),
                low_usd=round(low_price, 2),
                pct_change=pct_chg,
                avg_inr_24k=avg_inr
            )
        )

    return TrendsResponse(
        monthly_trends=monthly_trends,
        yearly_trends=yearly_trends,
        best_performing_month=best_month,
        worst_performing_month=worst_month
    )
