import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Calendar, 
  Download, 
  Filter, 
  Layers, 
  ArrowUpRight, 
  ArrowDownRight,
  Sparkles,
  Table
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Legend 
} from 'recharts';
import { goldApi } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function HistoricalAnalysis({ currency }) {
  const [history, setHistory] = useState([]);
  const [trends, setTrends] = useState(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState('1Y'); // 1M, 3M, 6M, 1Y, 5Y, ALL
  const [activeChart, setActiveChart] = useState('price_ma'); // 'price_ma', 'monthly', 'yearly', 'daily_change'
  const [showMA7, setShowMA7] = useState(true);
  const [showMA30, setShowMA30] = useState(true);
  const [showMA200, setShowMA200] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [histRes, trendsRes] = await Promise.all([
          goldApi.getHistoricalData(range),
          goldApi.getTrends(),
        ]);
        setHistory(histRes);
        setTrends(trendsRes);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [range]);

  // Download CSV
  const handleDownloadCSV = () => {
    window.open(goldApi.getExportCSVUrl(), '_blank');
  };

  if (loading && history.length === 0) {
    return <LoadingSpinner message="Loading historical market series..." />;
  }

  // Highest and lowest points
  const highestPoint = history.length > 0 
    ? history.reduce((max, p) => p.high_usd > max.high_usd ? p : max, history[0])
    : null;

  const lowestPoint = history.length > 0
    ? history.reduce((min, p) => p.low_usd < min.low_usd ? p : min, history[0])
    : null;

  // Chart data formatting
  const formattedHistory = history.map((h) => ({
    date: h.date,
    price: currency === 'USD' ? h.close_usd : h.price_inr_per_gram_24k,
    open: currency === 'USD' ? h.open_usd : (h.open_usd * h.usd_inr_rate) / 31.1034768,
    high: currency === 'USD' ? h.high_usd : (h.high_usd * h.usd_inr_rate) / 31.1034768,
    low: currency === 'USD' ? h.low_usd : (h.low_usd * h.usd_inr_rate) / 31.1034768,
    ma_7: currency === 'USD' ? h.ma_7 : (h.ma_7 ? (h.ma_7 * h.usd_inr_rate) / 31.1034768 : null),
    ma_30: currency === 'USD' ? h.ma_30 : (h.ma_30 ? (h.ma_30 * h.usd_inr_rate) / 31.1034768 : null),
    ma_200: currency === 'USD' ? h.ma_200 : (h.ma_200 ? (h.ma_200 * h.usd_inr_rate) / 31.1034768 : null),
    daily_change: h.daily_change,
    daily_pct_change: h.daily_pct_change,
  }));

  return (
    <div className="space-y-8">
      
      {/* Top Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-amber-500/20 gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono font-semibold text-amber-400 uppercase tracking-widest mb-1">
            <BarChart3 className="w-4 h-4" />
            <span>HISTORICAL ECONOMETRIC ANALYSIS</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Gold Price Trends & Moving Averages
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Deep dive into long-term gold performance, moving average crossovers, and seasonality.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Range Buttons */}
          <div className="flex items-center bg-[#070b14] p-1 rounded-xl border border-slate-800 text-xs font-mono font-semibold">
            {['1M', '3M', '6M', '1Y', '5Y', 'ALL'].map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  range === r
                    ? 'bg-amber-500 text-black shadow-md font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          {/* Export CSV Button */}
          <button
            onClick={handleDownloadCSV}
            className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-semibold text-xs border border-amber-500/20 transition-all shadow-sm"
          >
            <Download className="w-4 h-4 text-amber-400" />
            <span>Download CSV</span>
          </button>
        </div>
      </div>

      {/* High / Low Analysis Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {highestPoint && (
          <div className="bg-[#0b1220] rounded-2xl p-5 border border-emerald-500/30">
            <span className="text-xs text-emerald-400 font-mono font-semibold block uppercase">
              Horizon Peak (Highest)
            </span>
            <div className="text-2xl font-black font-mono text-white mt-1">
              {currency === 'USD' ? `$${highestPoint.high_usd}` : `₹${Math.round(highestPoint.price_inr_per_gram_24k).toLocaleString()}/g`}
            </div>
            <div className="text-xs text-slate-400 font-mono mt-2 pt-2 border-t border-slate-800 flex justify-between">
              <span>Date:</span>
              <span className="text-emerald-300 font-semibold">{highestPoint.date}</span>
            </div>
          </div>
        )}

        {lowestPoint && (
          <div className="bg-[#0b1220] rounded-2xl p-5 border border-rose-500/30">
            <span className="text-xs text-rose-400 font-mono font-semibold block uppercase">
              Horizon Trough (Lowest)
            </span>
            <div className="text-2xl font-black font-mono text-white mt-1">
              {currency === 'USD' ? `$${lowestPoint.low_usd}` : `₹${Math.round(lowestPoint.price_inr_per_gram_24k).toLocaleString()}/g`}
            </div>
            <div className="text-xs text-slate-400 font-mono mt-2 pt-2 border-t border-slate-800 flex justify-between">
              <span>Date:</span>
              <span className="text-rose-300 font-semibold">{lowestPoint.date}</span>
            </div>
          </div>
        )}

        <div className="bg-[#0b1220] rounded-2xl p-5 border border-amber-500/20">
          <span className="text-xs text-amber-400 font-mono font-semibold block uppercase">
            Best Season Month
          </span>
          <div className="text-lg font-bold font-mono text-white mt-1">
            {trends?.best_performing_month || 'Loading...'}
          </div>
          <div className="text-xs text-slate-400 font-mono mt-2 pt-2 border-t border-slate-800">
            Highest historical positive daily gain
          </div>
        </div>

        <div className="bg-[#0b1220] rounded-2xl p-5 border border-amber-500/20">
          <span className="text-xs text-amber-400 font-mono font-semibold block uppercase">
            Dataset Sample Size
          </span>
          <div className="text-2xl font-black font-mono text-white mt-1">
            {history.length.toLocaleString()} Sessions
          </div>
          <div className="text-xs text-slate-400 font-mono mt-2 pt-2 border-t border-slate-800">
            Filtered time-series points
          </div>
        </div>
      </div>

      {/* Chart Selector Tabs */}
      <div className="flex border-b border-slate-800 space-x-6 text-sm font-semibold">
        <button
          onClick={() => setActiveChart('price_ma')}
          className={`pb-3 flex items-center space-x-2 border-b-2 transition-all ${
            activeChart === 'price_ma'
              ? 'border-amber-500 text-amber-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Price & Moving Averages (7/30/200 MA)</span>
        </button>

        <button
          onClick={() => setActiveChart('monthly')}
          className={`pb-3 flex items-center space-x-2 border-b-2 transition-all ${
            activeChart === 'monthly'
              ? 'border-amber-500 text-amber-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Monthly Seasonality Average</span>
        </button>

        <button
          onClick={() => setActiveChart('yearly')}
          className={`pb-3 flex items-center space-x-2 border-b-2 transition-all ${
            activeChart === 'yearly'
              ? 'border-amber-500 text-amber-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Yearly Comparison & Return %</span>
        </button>

        <button
          onClick={() => setActiveChart('daily_change')}
          className={`pb-3 flex items-center space-x-2 border-b-2 transition-all ${
            activeChart === 'daily_change'
              ? 'border-amber-500 text-amber-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Daily Volatility (% Return)</span>
        </button>
      </div>

      {/* Visualizations Container */}
      <div className="bg-[#0b1220] rounded-2xl p-6 border border-amber-500/20 gold-border-glow space-y-6">
        
        {/* VIEW 1: Price and Moving Averages */}
        {activeChart === 'price_ma' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white">Price Action & Moving Average Crossovers</h3>
                <p className="text-xs text-slate-400">
                  Moving averages smooth out daily volatility to reveal fundamental macro trends.
                </p>
              </div>

              {/* MA Toggle Pills */}
              <div className="flex items-center space-x-3 text-xs font-mono">
                <label className="flex items-center space-x-1.5 cursor-pointer text-amber-400">
                  <input
                    type="checkbox"
                    checked={showMA7}
                    onChange={(e) => setShowMA7(e.target.checked)}
                    className="accent-amber-500 rounded"
                  />
                  <span>7-Day MA</span>
                </label>
                <label className="flex items-center space-x-1.5 cursor-pointer text-sky-400">
                  <input
                    type="checkbox"
                    checked={showMA30}
                    onChange={(e) => setShowMA30(e.target.checked)}
                    className="accent-sky-500 rounded"
                  />
                  <span>30-Day MA</span>
                </label>
                <label className="flex items-center space-x-1.5 cursor-pointer text-purple-400">
                  <input
                    type="checkbox"
                    checked={showMA200}
                    onChange={(e) => setShowMA200(e.target.checked)}
                    className="accent-purple-500 rounded"
                  />
                  <span>200-Day MA</span>
                </label>
              </div>
            </div>

            <div className="h-96 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={formattedHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="date" stroke="#64748b" tick={{ fontSize: 11 }} />
                  <YAxis 
                    stroke="#64748b" 
                    tick={{ fontSize: 11 }} 
                    domain={['auto', 'auto']}
                    tickFormatter={(v) => currency === 'USD' ? `$${v}` : `₹${v}`}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const d = payload[0].payload;
                        return (
                          <div className="bg-[#070b14] p-3 rounded-xl border border-amber-500/30 font-mono text-xs space-y-1 shadow-2xl">
                            <span className="text-slate-400 font-bold">{d.date}</span>
                            <div className="text-amber-400 font-extrabold text-sm">
                              Close: {currency === 'USD' ? `$${d.price.toFixed(2)}` : `₹${d.price.toFixed(2)}`}
                            </div>
                            {d.ma_7 && <div className="text-amber-300">7-Day MA: {d.ma_7.toFixed(2)}</div>}
                            {d.ma_30 && <div className="text-sky-400">30-Day MA: {d.ma_30.toFixed(2)}</div>}
                            {d.ma_200 && <div className="text-purple-400">200-Day MA: {d.ma_200.toFixed(2)}</div>}
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Line type="monotone" dataKey="price" stroke="#f59e0b" strokeWidth={2.5} dot={false} name="Gold Price" />
                  {showMA7 && <Line type="monotone" dataKey="ma_7" stroke="#fbbf24" strokeWidth={1.5} strokeDasharray="2 2" dot={false} name="7-Day MA" />}
                  {showMA30 && <Line type="monotone" dataKey="ma_30" stroke="#38bdf8" strokeWidth={1.5} dot={false} name="30-Day MA" />}
                  {showMA200 && <Line type="monotone" dataKey="ma_200" stroke="#c084fc" strokeWidth={2} dot={false} name="200-Day MA" />}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* VIEW 2: Monthly Seasonality */}
        {activeChart === 'monthly' && trends && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-bold text-white">Monthly Average Gold Price & Returns</h3>
              <p className="text-xs text-slate-400">
                Gold historically demonstrates strong seasonal demand during Q4 (wedding & festival season) and January portfolio rebalancing.
              </p>
            </div>

            <div className="h-96 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trends.monthly_trends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="month_name" stroke="#64748b" tick={{ fontSize: 11 }} />
                  <YAxis 
                    stroke="#64748b" 
                    tick={{ fontSize: 11 }} 
                    domain={['auto', 'auto']}
                    tickFormatter={(v) => currency === 'USD' ? `$${v}` : `₹${v}`}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const d = payload[0].payload;
                        return (
                          <div className="bg-[#070b14] p-3 rounded-xl border border-amber-500/30 font-mono text-xs space-y-1 shadow-2xl">
                            <span className="text-amber-400 font-bold">{d.month_name}</span>
                            <div className="text-white">
                              Avg Price: {currency === 'USD' ? `$${d.avg_price_usd.toFixed(2)}` : `₹${d.avg_price_inr_24k.toFixed(2)}`}
                            </div>
                            <div className="text-emerald-400">
                              Avg Daily Return: +{d.avg_pct_change}%
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey={currency === 'USD' ? 'avg_price_usd' : 'avg_price_inr_24k'} fill="#f59e0b" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* VIEW 3: Yearly Comparison */}
        {activeChart === 'yearly' && trends && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-bold text-white">Yearly Performance & Annual Return (%)</h3>
              <p className="text-xs text-slate-400">
                Compound annual growth comparison from 2016 through present session.
              </p>
            </div>

            <div className="h-96 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trends.yearly_trends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="year" stroke="#64748b" tick={{ fontSize: 11 }} />
                  <YAxis stroke="#64748b" tick={{ fontSize: 11 }} tickFormatter={(v) => `${v}%`} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const d = payload[0].payload;
                        return (
                          <div className="bg-[#070b14] p-3 rounded-xl border border-amber-500/30 font-mono text-xs space-y-1 shadow-2xl">
                            <span className="text-amber-400 font-bold">Year {d.year}</span>
                            <div className="text-white">
                              Open: ${d.open_usd} | Close: ${d.close_usd}
                            </div>
                            <div className={`font-bold ${d.pct_change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                              Annual Return: {d.pct_change > 0 ? '+' : ''}{d.pct_change}%
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar 
                    dataKey="pct_change" 
                    fill="#10b981" 
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* VIEW 4: Daily Volatility */}
        {activeChart === 'daily_change' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-bold text-white">Daily Price Percentage Returns</h3>
              <p className="text-xs text-slate-400">
                Daily price fluctuations showing market dispersion and volatility clustering during economic events.
              </p>
            </div>

            <div className="h-96 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={formattedHistory.slice(-180)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="date" stroke="#64748b" tick={{ fontSize: 10 }} />
                  <YAxis stroke="#64748b" tick={{ fontSize: 11 }} tickFormatter={(v) => `${v}%`} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const d = payload[0].payload;
                        const isG = d.daily_pct_change >= 0;
                        return (
                          <div className="bg-[#070b14] p-3 rounded-xl border border-amber-500/30 font-mono text-xs space-y-1">
                            <span className="text-slate-400">{d.date}</span>
                            <div className={`font-bold ${isG ? 'text-emerald-400' : 'text-rose-400'}`}>
                              Daily Return: {isG ? '+' : ''}{d.daily_pct_change}%
                            </div>
                            <div className="text-slate-300">
                              Points Shift: {isG ? '+' : ''}${d.daily_change}
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="daily_pct_change" fill="#f59e0b" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
