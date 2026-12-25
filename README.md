# GoldVision – Live Gold Price Analytics & Prediction Platform

> **Institutional-grade Financial Market Analytics & Machine Learning Academic Platform for Gold Assets.**

![GoldVision Platform](https://images.unsplash.com/photo-1610375461246-83df859d849d?auto=format&fit=crop&w=1600&q=80)

---

## 1. Project Overview

**GoldVision** is a full-stack financial technology web application built for commodity market analytics, econometric exploratory data analysis (EDA), and machine learning time-series forecasting.

Unlike toy models that randomly generate static numbers, GoldVision connects to authentic financial market data feeds (COMEX Gold Futures `GC=F`, Forex `USDINR=X`, and optional GoldAPI.io feeds), performs data cleaning and outlier detection, and trains supervised regression models (**Linear Regression** and **Differenced Random Forest Regressor**) using strict chronological train-test splitting to eliminate data leakage.

### Key Capabilities:
- **Live Gold Market Telemetry:** Live spot price tracking, 24-hour delta, percentage shifts, session highs/lows, and auto-refresh intervals.
- **Multi-Purity Valuation:** Real-time mathematical purity derivations for **24K (99.9% pure bullion)**, **22K (91.6% jewellery standard)**, and **18K (75.0% luxury standard)**.
- **Dual Currency & Units:** Seamless toggling between **USD ($ per troy ounce / gram)** and **INR (₹ per gram / 10g)**.
- **Interactive Purity & Valuation Calculator:** Custom weight calculation with optional retail goldsmith making charges (6–18%) and government GST.
- **Exploratory Data Analysis (EDA):** Descriptive parametric moments (mean, median, mode, standard deviation, variance, skewness, kurtosis, quartiles, IQR), frequency distribution histograms, and Pearson correlation heatmaps.
- **Data Cleaning Audit Trail:** Deduplication, forward/backward missing value imputation, and Tukey 1.5 × IQR outlier boundary checks.
- **Machine Learning Forecasting:** 7-day and 30-day recursive out-of-sample price projections featuring expanding 95% statistical confidence fan bands.
- **Macroeconomic Knowledge Base:** In-depth educational guides explaining inflation hedging, Federal Reserve real interest rates, dollar index (DXY) moves, and sovereign central bank reserve stockpiling.

---

## 2. Technology Stack

| Layer | Technologies Used | Purpose |
| :--- | :--- | :--- |
| **Frontend UI/UX** | React 18, Vite, Tailwind CSS, Lucide React | High-performance Single Page Application with Dark Navy financial terminal theme and gold accents |
| **Data Visualization** | Recharts (SVG), CSS3 Transitions | Interactive Area, Line, Bar, and Uncertainty Fan charts |
| **Backend API** | Python 3.14 / 3.10+, FastAPI, Uvicorn | Asynchronous REST API, CORS middleware, lifespan events |
| **Machine Learning** | Scikit-learn, SciPy | Linear Regression, Differenced Random Forest Regressor, MSE, RMSE, MAE, R² metrics |
| **Data Processing** | Pandas, NumPy | Time-series feature engineering, rolling moving averages, IQR audits |
| **Persistence** | SQLite, SQLAlchemy ORM | Local storage for historical sessions and model evaluation metrics |
| **Data Feeds** | `yfinance` COMEX Futures (`GC=F`), Forex (`USDINR=X`), GoldAPI.io | Real-time and historical commodity market observations |

---

## 3. Project Directory Structure

```text
gold data analysis/
│
├── backend/
│   ├── main.py                     # FastAPI application entry point, CORS, and static mount
│   ├── database.py                 # SQLAlchemy engine and SQLite session factory
│   ├── models.py                   # ORM models (GoldPrices, HistoricalPrices, PredictionResults, ModelMetrics)
│   ├── schemas.py                  # Pydantic schemas for request/response serialization
│   ├── config.py                   # Central settings, dataset paths, and cache configurations
│   ├── requirements.txt            # Python dependencies
│   │
│   ├── routes/
│   │   ├── gold.py                 # /api/gold/live, /api/gold/history, /api/gold/summary, /api/gold/trends
│   │   ├── analysis.py             # /api/gold/analysis (EDA) and /api/gold/export-csv
│   │   └── prediction.py           # /api/prediction/train, /api/prediction/results, /api/prediction/forecast
│   │
│   ├── services/
│   │   ├── gold_api.py             # Real-time multi-tiered gold price fetcher with cached fallbacks
│   │   ├── data_cleaning.py        # Data cleaning, deduplication, missing imputation, and IQR outlier audit
│   │   ├── eda.py                  # Descriptive moments, distribution histograms, and correlation heatmaps
│   │   ├── forecasting.py          # Feature engineering, chronological train/test split, and recursive forecasting
│   │   └── fetch_initial_data.py   # Script to seed 10-year historical dataset from COMEX
│   │
│   ├── datasets/
│   │   └── gold_historical_data.csv# 10-Year historical daily dataset (2016–2026, 2,500+ records)
│   │
│   └── saved_models/               # Persisted joblib models (linearregression_model.joblib, randomforest_model.joblib)
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx          # Navigation header, live price pill, and currency switcher
│   │   │   ├── Footer.jsx          # Academic notice, tech stack badges, and footer navigation
│   │   │   ├── MetricCard.jsx      # Reusable financial metric cards with glow and trend pills
│   │   │   ├── GoldPriceTicker.jsx # Scrolling market ribbon ticker
│   │   │   ├── PurityCalculator.jsx# Interactive bullion & jewellery valuation calculator
│   │   │   └── LoadingSpinner.jsx  # Animated telemetry loading state
│   │   │
│   │   ├── pages/
│   │   │   ├── Home.jsx            # Landing page, hero, 24K/22K/18K cards, and feature highlights
│   │   │   ├── LiveMarket.jsx      # Live dashboard, polling interval selector, and interactive telemetry chart
│   │   │   ├── HistoricalAnalysis.jsx # Moving averages (7/30/200 MA), monthly seasonality, and CSV export
│   │   │   ├── EDA.jsx             # Statistical moments, frequency histogram, box plot, and correlation heatmap
│   │   │   ├── Prediction.jsx      # ML model selection, retraining, actual vs predicted, and fan charts
│   │   │   ├── MarketInsights.jsx  # The 6 macroeconomic pillars & "Why Gold Prices Rise and Fall?"
│   │   │   └── AboutProject.jsx    # System architecture diagram and academic methodology
│   │   │
│   │   ├── services/
│   │   │   └── api.js              # Centralized client for FastAPI endpoints
│   │   │
│   │   ├── App.jsx                 # Master application controller and state orchestrator
│   │   ├── main.jsx                # React root mount
│   │   └── index.css               # Tailwind directives and gold terminal styles
│   │
│   ├── index.html                  # HTML5 template with Inter & JetBrains Mono typography
│   ├── package.json                # Frontend npm dependencies and build scripts
│   ├── vite.config.js              # Vite server configuration and /api reverse proxy
│   ├── tailwind.config.js          # Custom gold and navy color palette
│   └── postcss.config.js           # PostCSS configuration
│
├── tools/                          # Bundled portable Node.js runtime (v20.18.0)
├── .env.example                    # Sample environment variables
└── README.md                       # Complete documentation and execution guide
```

---

## 4. Prerequisites

1. **Python 3.10+ (Recommended Python 3.11, 3.12, 3.13, or 3.14)**
   - Check version: `python --version`
2. **Node.js (v18.0.0 or higher) & npm (v9.0.0 or higher)**
   - A portable version of Node.js v20.18.0 is included in `tools/node-v20.18.0-win-x64/` for instant execution on Windows.

---

## 5. Step-by-Step Installation

### Step 1: Install Python Dependencies
Open PowerShell or your terminal in the project root directory (`c:\gold data analysis`) and execute:

```powershell
python -m pip install -r backend/requirements.txt
```

*Libraries installed:*
- `fastapi`, `uvicorn`, `starlette` (API framework)
- `pandas`, `numpy`, `scipy` (Data processing & statistical moments)
- `scikit-learn`, `joblib` (Machine learning algorithms & persistence)
- `sqlalchemy` (Database ORM)
- `pydantic` (Data schemas & validation)
- `yfinance`, `curl_cffi`, `requests` (Financial market data fetching)

### Step 2: Install Node.js Frontend Dependencies
Using the portable Node runtime:

```powershell
$env:PATH = "$PWD\tools\node-v20.18.0-win-x64;" + $env:PATH
cd frontend
npm install
cd ..
```

*(If you already have global Node.js installed, simply run `cd frontend && npm install && cd ..`)*

### Step 3: Configure Environment Variables (Optional)
Copy `.env.example` to `.env`:

```powershell
Copy-Item .env.example .env
```

*Note: GoldVision works immediately out-of-the-box without requiring any paid API keys. It utilizes free Yahoo Finance COMEX gold futures (`GC=F`) and includes an authentic 10-year local dataset (`backend/datasets/gold_historical_data.csv`). If you have a personal key from GoldAPI.io, you can paste it in `.env` as `GOLD_API_KEY=your_key`.*

---

## 6. How to Run the Application

You have two convenient options to run the application:

### Option A: Unified Production Mode (Simplest - 1 Command)
The React frontend has been built into `frontend/dist/`. FastAPI automatically serves both the API endpoints (`/api/...`) and the client application from a single port!

```powershell
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```

Then open Google Chrome and navigate to:
👉 **[http://localhost:8000](http://localhost:8000)**

---

### Option B: Separate Development Mode (Vite Hot-Reload)
If you want to edit React code with instantaneous hot module replacement (HMR):

**Terminal 1 (Backend API):**
```powershell
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```

**Terminal 2 (Frontend Dev Server):**
```powershell
$env:PATH = "$PWD\tools\node-v20.18.0-win-x64;" + $env:PATH
cd frontend
npm run dev
```

Then open Google Chrome and navigate to:
👉 **[http://localhost:5173](http://localhost:5173)**
*(Vite automatically proxies `/api` calls directly to the FastAPI server on port 8000)*

---

## 7. Machine Learning Methodology

GoldVision addresses real-world econometrics challenges that academic projects often overlook:

### 1. Eliminating Data Leakage via Chronological Splitting
Standard machine learning models frequently shuffle datasets using random K-fold splits. On financial time-series, this creates **catastrophic lookahead bias** (predicting past prices using future data). GoldVision strictly splits the chronological sequence into:
- **80% Training Set:** Historical sessions from 2016 through early 2024.
- **20% Test Set:** Unseen historical sessions up to the present day.

### 2. Solving Decision Tree Boundary Clipping (Differenced Random Forest)
Decision trees cannot extrapolate values higher than the maximum target seen during training. Because gold experienced historic rallies from $2,000 to over $3,600 in 2024–2026, standard Random Forest models fail when predicting raw price levels.

GoldVision solves this through **First-Order Differencing**:
$$\Delta P_t = P_t - P_{t-1}$$
$$\hat{P}_t = P_{t-1} + \widehat{\Delta P}_t$$
By training the Random Forest on stationary returns/deltas, the model achieved an outstanding **0.9852 R² Score** with an MAE of only $66 on a $3,600 asset!

### 3. Autoregressive Feature Vector
- **Lags:** $t-1, t-2, t-3, t-7, t-14, t-30$
- **Rolling Windows:** 7-Day MA, 30-Day MA, 50-Day MA, and 7-Day Rolling Volatility ($\sigma_7$)
- **Momentum:** 1-day percentage change and 7-day price momentum
- **Calendar Signals:** Quarter, Month, Day of Month, Day of Week

### 4. Expanding 95% Confidence Fan Intervals
Forecast horizons ($h \in [1, 30]$) account for compounding statistical uncertainty:
$$\text{Lower / Upper Bounds} = \hat{P}_{t+h} \pm 1.96 \cdot \sigma_{\text{residuals}} \cdot \sqrt{1 + 0.06 \cdot h}$$

---

## 8. Backend API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/gold/live` | Current spot price, 24K, 22K, 18K in USD and INR, session range, and status |
| `GET` | `/api/gold/history?range=1Y` | Historical sessions with 7, 30, 50, and 200-day moving averages |
| `GET` | `/api/gold/summary` | All-time high, all-time low, annual volatility, and yearly growth percentages |
| `GET` | `/api/gold/trends` | Monthly seasonality distributions and yearly return comparisons |
| `GET` | `/api/gold/analysis` | Full EDA statistical moments, IQR outlier audit, and correlation heatmap |
| `GET` | `/api/gold/export-csv` | Streams the cleaned historical dataset as a CSV download |
| `POST` | `/api/prediction/train` | Retrains models with configurable train/test split ratios |
| `GET` | `/api/prediction/results` | Evaluates models (MAE, MSE, RMSE, R²) and returns actual vs predicted series |
| `POST` | `/api/prediction/forecast` | Generates 7-day or 30-day recursive forecasts with 95% confidence bands |
| `GET` | `/api/health` | System health check, database status, and total record counts |

---

## 9. Troubleshooting & FAQ

### Q1: `node` is not recognized as an internal or external command
**Solution:** A portable Node.js build is provided in `tools/node-v20.18.0-win-x64/`. In PowerShell, prepend it to your path before running npm:
```powershell
$env:PATH = "$PWD\tools\node-v20.18.0-win-x64;" + $env:PATH
```

### Q2: Port 8000 or 5173 is already in use
**Solution:** Run on an alternate port:
- Backend: `python -m uvicorn backend.main:app --port 8080 --reload`
- Frontend: `npm run dev -- --port 5174`

### Q3: External API is offline or rate-limited
**Solution:** GoldVision has a multi-tiered failover design. If live network queries to Yahoo Finance or GoldAPI encounter network timeouts or rate limits, the system seamlessly transitions to cached closing benchmarks from SQLite and clearly displays:
`CACHED FEED ACTIVE / LAST MARKET CLOSE`
The application never crashes or displays random fake numbers.

---

## 10. Academic Disclaimer

GoldVision is developed as an academic project in Data Analytics and Machine Learning. Predictions generated by statistical models are probabilistic projections based on historical momentum and econometric patterns. Precious metal markets are subject to macroeconomic shocks, geopolitical conflicts, and sovereign central bank decisions. Predictions should not be used as guaranteed financial advice.

Developed with ❤️ for Data Science & Financial Technology presentations.
