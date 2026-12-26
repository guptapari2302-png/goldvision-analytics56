from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

class LiveGoldPriceResponse(BaseModel):
    price_usd_oz: float
    price_usd_gram: float
    price_inr_gram_24k: float
    price_inr_gram_22k: float
    price_inr_gram_18k: float
    usd_inr_rate: float
    open_usd: Optional[float] = None
    high_usd: Optional[float] = None
    low_usd: Optional[float] = None
    prev_close_usd: Optional[float] = None
    daily_change: float
    daily_pct_change: float
    source: str
    is_live: bool
    market_status: str
    last_updated: str
    disclaimer: str = "22K and 18K prices are calculated by purity ratios (91.67% and 75.0%) and exclude local retail GST, making charges, and hallmarking fees."

class HistoricalPricePoint(BaseModel):
    date: str
    open_usd: float
    high_usd: float
    low_usd: float
    close_usd: float
    volume: int
    usd_inr_rate: float
    price_usd_per_gram: float
    price_inr_per_gram_24k: float
    price_inr_per_gram_22k: float
    price_inr_per_gram_18k: float
    daily_change: float
    daily_pct_change: float
    ma_7: Optional[float] = None
    ma_30: Optional[float] = None
    ma_50: Optional[float] = None
    ma_200: Optional[float] = None

class HistoricalFilterParams(BaseModel):
    range: str = "1Y"  # 1D, 1W, 1M, 3M, 6M, 1Y, 5Y, ALL
    currency: str = "USD"  # USD, INR
    unit: str = "oz"  # oz, gram
    purity: str = "24K"  # 24K, 22K, 18K

class MarketSummaryResponse(BaseModel):
    latest_price_usd: float
    latest_price_inr_24k: float
    all_time_high_usd: float
    all_time_high_date: str
    all_time_low_usd: float
    all_time_low_date: str
    yearly_growth_pct: float
    monthly_growth_pct: float
    annualized_volatility: float
    total_records: int
    first_date: str
    last_date: str
    market_status: str
    usd_inr_rate: float

class DataCleaningSummary(BaseModel):
    initial_rows: int
    cleaned_rows: int
    missing_values_handled: int
    duplicates_removed: int
    outliers_detected: int
    date_range_start: str
    date_range_end: str
    cleaning_steps: List[str]

class StatisticalMetrics(BaseModel):
    mean: float
    median: float
    mode: Optional[float] = None
    std_dev: float
    variance: float
    min: float
    max: float
    range_val: float = 0.0
    cv_pct: float = 0.0
    p10: float = 0.0
    q1: float
    q3: float
    p90: float = 0.0
    iqr: float
    skewness: float
    kurtosis: float
    ci_95_lower: float = 0.0
    ci_95_upper: float = 0.0

class ReturnStats(BaseModel):
    mean_daily_return_pct: float
    median_daily_return_pct: float
    daily_volatility_pct: float
    annualized_volatility_pct: float
    annualized_return_pct: float
    sharpe_ratio_est: float
    positive_days: int
    negative_days: int
    flat_days: int
    win_rate_pct: float
    best_day_pct: float
    best_day_date: str
    worst_day_pct: float
    worst_day_date: str
    max_drawdown_pct: float
    drawdown_peak_date: str
    drawdown_trough_date: str
    var_95_pct: float
    cvar_95_pct: float
    jb_statistic: float
    jb_p_value: float
    is_normal_at_5pct: bool

class YearlyStatRow(BaseModel):
    year: int
    trading_days: int
    mean_usd: float
    std_dev_usd: float
    min_usd: float
    max_usd: float
    annual_return_pct: float
    annualized_volatility_pct: float

class DistributionBin(BaseModel):
    range_label: str
    count: int
    min_val: float
    max_val: float

class EDAResponse(BaseModel):
    total_records: int
    first_date: str
    last_date: str
    stats_usd: StatisticalMetrics
    stats_inr_24k: StatisticalMetrics
    cleaning_summary: DataCleaningSummary
    price_distribution: List[DistributionBin]
    return_distribution: List[DistributionBin] = []
    return_stats: Optional[ReturnStats] = None
    yearly_stats: List[YearlyStatRow] = []
    correlation_matrix: Dict[str, Dict[str, float]]
    box_plot_metrics: Dict[str, Any]

class MonthlyTrend(BaseModel):
    month_name: str
    month_num: int
    avg_price_usd: float
    avg_price_inr_24k: float
    avg_pct_change: float

class YearlyTrend(BaseModel):
    year: int
    open_usd: float
    close_usd: float
    high_usd: float
    low_usd: float
    pct_change: float
    avg_inr_24k: float

class TrendsResponse(BaseModel):
    monthly_trends: List[MonthlyTrend]
    yearly_trends: List[YearlyTrend]
    best_performing_month: str
    worst_performing_month: str

class TrainModelRequest(BaseModel):
    model_name: str = "RandomForest"  # "LinearRegression" or "RandomForest"
    train_ratio: float = 0.80

class ModelEvaluation(BaseModel):
    model_name: str
    mae: float
    mse: float
    rmse: float
    r2_score: float
    train_size: int
    test_size: int
    features_used: List[str]
    trained_at: str

class ActualVsPredictedPoint(BaseModel):
    date: str
    actual: float
    predicted: float
    residual: float

class ModelResultsResponse(BaseModel):
    metrics: Dict[str, ModelEvaluation]
    test_comparisons: Dict[str, List[ActualVsPredictedPoint]]

class ForecastItem(BaseModel):
    date: str
    predicted_usd: float
    lower_bound_usd: float
    upper_bound_usd: float
    predicted_inr_24k: float
    day_number: int

class ForecastRequest(BaseModel):
    model_name: str = "RandomForest"
    horizon_days: int = 30  # 7 or 30

class ForecastResponse(BaseModel):
    model_name: str
    horizon_days: int
    forecast: List[ForecastItem]
    model_metrics: ModelEvaluation
    last_historical_date: str
    last_historical_price_usd: float
    disclaimer: str = "Predictions are probabilistic statistical estimates based on historical patterns and momentum. Financial markets are subject to macroeconomic shocks, geopolitical events, and central bank decisions that cannot be predicted with certainty."

class HealthResponse(BaseModel):
    status: str
    database: str
    live_feed_status: str
    total_historical_rows: int
    timestamp: str
