import pandas as pd
import numpy as np
from typing import Dict, Any, List
from scipy import stats
from backend.schemas import (
    StatisticalMetrics,
    ReturnStats,
    YearlyStatRow,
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
    n = len(clean_s)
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
    range_val = max_val - min_val
    cv_pct = (std_val / mean_val * 100.0) if mean_val != 0 else 0.0
    p10 = float(clean_s.quantile(0.10))
    q1 = float(clean_s.quantile(0.25))
    q3 = float(clean_s.quantile(0.75))
    p90 = float(clean_s.quantile(0.90))
    iqr = q3 - q1
    skew_val = float(clean_s.skew())
    kurt_val = float(clean_s.kurt())

    # 95% confidence interval for the sample mean
    se = std_val / np.sqrt(n) if n > 0 else 0.0
    ci_95_lower = mean_val - 1.96 * se
    ci_95_upper = mean_val + 1.96 * se

    return StatisticalMetrics(
        mean=round(mean_val, 2),
        median=round(median_val, 2),
        mode=round(mode_val, 2),
        std_dev=round(std_val, 2),
        variance=round(var_val, 2),
        min=round(min_val, 2),
        max=round(max_val, 2),
        range_val=round(range_val, 2),
        cv_pct=round(cv_pct, 2),
        p10=round(p10, 2),
        q1=round(q1, 2),
        q3=round(q3, 2),
        p90=round(p90, 2),
        iqr=round(iqr, 2),
        skewness=round(skew_val, 2),
        kurtosis=round(kurt_val, 2),
        ci_95_lower=round(ci_95_lower, 2),
        ci_95_upper=round(ci_95_upper, 2),
    )

def compute_return_stats(df: pd.DataFrame) -> tuple:
    """Computes return, risk, drawdown, VaR/CVaR, and Jarque-Bera normality statistics."""
    temp = df.copy()
    temp["ret_pct"] = temp["close_usd"].pct_change() * 100.0
    ret_df = temp.dropna(subset=["ret_pct"]).reset_index(drop=True)
    returns = ret_df["ret_pct"]

    mean_ret = float(returns.mean())
    median_ret = float(returns.median())
    daily_vol = float(returns.std())
    ann_vol = daily_vol * np.sqrt(252)
    ann_ret = mean_ret * 252
    sharpe_est = (ann_ret / ann_vol) if ann_vol > 0 else 0.0

    positive_days = int((returns > 0).sum())
    negative_days = int((returns < 0).sum())
    flat_days = int((returns == 0).sum())
    win_rate = (positive_days / len(returns) * 100.0) if len(returns) > 0 else 0.0

    best_idx = returns.idxmax()
    worst_idx = returns.idxmin()
    best_day_pct = float(returns.loc[best_idx])
    best_day_date = str(ret_df.loc[best_idx, "date"])
    worst_day_pct = float(returns.loc[worst_idx])
    worst_day_date = str(ret_df.loc[worst_idx, "date"])

    # Maximum drawdown (peak to trough)
    prices = temp["close_usd"]
    running_max = prices.cummax()
    drawdown_pct = (prices - running_max) / running_max * 100.0
    trough_idx = drawdown_pct.idxmin()
    max_dd = float(drawdown_pct.loc[trough_idx])
    drawdown_trough_date = str(temp.loc[trough_idx, "date"])
    peak_val = float(running_max.loc[trough_idx])
    peak_candidates = temp.loc[:trough_idx]
    peak_idx = peak_candidates[peak_candidates["close_usd"] == peak_val].index[0]
    drawdown_peak_date = str(temp.loc[peak_idx, "date"])

    # Historical VaR 95% & CVaR 95% (Expected Shortfall)
    var_95 = float(np.percentile(returns, 5))
    tail_losses = returns[returns <= var_95]
    cvar_95 = float(tail_losses.mean()) if not tail_losses.empty else var_95

    # Jarque-Bera normality test on daily returns
    try:
        jb_stat, jb_pval = stats.jarque_bera(returns)
        jb_stat = float(jb_stat)
        jb_pval = float(jb_pval)
    except Exception:
        jb_stat, jb_pval = 0.0, 1.0

    return_stats = ReturnStats(
        mean_daily_return_pct=round(mean_ret, 4),
        median_daily_return_pct=round(median_ret, 4),
        daily_volatility_pct=round(daily_vol, 3),
        annualized_volatility_pct=round(ann_vol, 2),
        annualized_return_pct=round(ann_ret, 2),
        sharpe_ratio_est=round(sharpe_est, 2),
        positive_days=positive_days,
        negative_days=negative_days,
        flat_days=flat_days,
        win_rate_pct=round(win_rate, 2),
        best_day_pct=round(best_day_pct, 2),
        best_day_date=best_day_date,
        worst_day_pct=round(worst_day_pct, 2),
        worst_day_date=worst_day_date,
        max_drawdown_pct=round(max_dd, 2),
        drawdown_peak_date=drawdown_peak_date,
        drawdown_trough_date=drawdown_trough_date,
        var_95_pct=round(var_95, 2),
        cvar_95_pct=round(cvar_95, 2),
        jb_statistic=round(jb_stat, 2),
        jb_p_value=round(jb_pval, 6),
        is_normal_at_5pct=bool(jb_pval >= 0.05),
    )

    # Return distribution histogram (15 bins)
    counts, bin_edges = np.histogram(returns, bins=15)
    return_bins = []
    for i in range(len(counts)):
        low = round(float(bin_edges[i]), 2)
        high = round(float(bin_edges[i + 1]), 2)
        return_bins.append(
            DistributionBin(
                range_label=f"{low}% to {high}%",
                count=int(counts[i]),
                min_val=low,
                max_val=high,
            )
        )

    return return_stats, return_bins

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

    # 3. Return & Risk statistics + distribution
    return_stats, return_bins = compute_return_stats(cleaned_df)

    # 4. Year-by-Year Statistical Breakdown
    temp_y = cleaned_df.copy()
    temp_y["dt"] = pd.to_datetime(temp_y["date"])
    temp_y["year"] = temp_y["dt"].dt.year
    temp_y["ret_pct"] = temp_y["close_usd"].pct_change() * 100.0
    yearly_stats = []
    for y, y_df in temp_y.groupby("year"):
        y_sorted = y_df.sort_values("dt")
        open_p = float(y_sorted.iloc[0]["close_usd"])
        close_p = float(y_sorted.iloc[-1]["close_usd"])
        ann_ret = ((close_p - open_p) / open_p * 100.0) if open_p > 0 else 0.0
        y_vol = float(y_sorted["ret_pct"].dropna().std() * np.sqrt(252)) if len(y_sorted) > 2 else 0.0
        if np.isnan(y_vol):
            y_vol = 0.0
        yearly_stats.append(
            YearlyStatRow(
                year=int(y),
                trading_days=int(len(y_sorted)),
                mean_usd=round(float(y_sorted["close_usd"].mean()), 2),
                std_dev_usd=round(float(y_sorted["close_usd"].std()), 2) if len(y_sorted) > 1 else 0.0,
                min_usd=round(float(y_sorted["close_usd"].min()), 2),
                max_usd=round(float(y_sorted["close_usd"].max()), 2),
                annual_return_pct=round(ann_ret, 2),
                annualized_volatility_pct=round(y_vol, 2),
            )
        )

    # 5. Correlation Matrix
    corr_cols = [
        "open_usd", "high_usd", "low_usd", "close_usd",
        "volume", "usd_inr_rate", "price_inr_per_gram_24k"
    ]
    present_cols = [c for c in corr_cols if c in cleaned_df.columns]
    corr_df = cleaned_df[present_cols].corr().round(3)
    corr_matrix = corr_df.to_dict()

    # 6. Box plot metrics for close_usd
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
        return_distribution=return_bins,
        return_stats=return_stats,
        yearly_stats=yearly_stats,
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
