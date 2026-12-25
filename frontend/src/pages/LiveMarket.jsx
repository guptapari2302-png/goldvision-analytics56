import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  RefreshCw, 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  Wifi, 
  WifiOff, 
  AlertCircle, 
  Maximize2,
  Calendar,
  Layers,
  DollarSign
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';
import { goldApi } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function LiveMarket({ currency, setCurrency, initialLive }) {
  const [live, setLive] = useState(initialLive);
  const [loading, setLoading] = useState(!initialLive);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [refreshInterval, setRefreshInterval] = useState(30); // 10, 30, 60 seconds
  const [selectedRange, setSelectedRange] = useState('1M'); // 1D, 1W, 1M, 3M, 6M, 1Y, 5Y
  const [historyData, setHistoryData] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Fetch live price
  const fetchLive = async () => {
    try {
      setRefreshing(true);
      const data = await goldApi.getLivePrice();
      setLive(data);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Unable to reach live market feed. Operating on cached close telemetry.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Fetch historical chart points based on selected range
  const fetchChartHistory = async (range) => {
    try {
      setLoadingHistory(true);
      const data = await goldApi.getHistoricalData(range);
      setHistoryData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    fetchLive();
  }, []);

  useEffect(() => {
    fetchChartHistory(selectedRange);
  }, [selectedRange]);

  // Configurable auto-polling
  useEffect(() => {
    if (refreshInterval <= 0) return;
    const interval = setInterval(() => {
      fetchLive();
    }, refreshInterval * 1000);
    return () => clearInterval(interval);
  }, [refreshInterval]);

  const isPos = live ? live.daily_change >= 0 : true;

  // Chart data formatting
  const chartPoints = historyData.map((d) => {
    let price = d.close_usd;
    if (currency === 'INR') {
      price = d.price_inr_per_gram_24k;
    }
    return {
      date: d.date,
      price: price,
      high: currency === 'INR' ? (d.high_usd * (d.usd_inr_rate || 84.4)) / 31.1034768 : d.high_usd,
      low: currency === 'INR' ? (d.low_usd * (d.usd_inr_rate || 84.4)) / 31.1034768 : d.low_usd,
      ma7: d.ma_7,
      ma30: d.ma_30,
    };
  });

  const minPrice = chartPoints.length > 0 ? Math.min(...chartPoints.map((p) => p.price)) : 0;
  const maxPrice = chartPoints.length > 0 ? Math.max(...chartPoints.map((p) => p.price)) : 0;
  const yPadding = (maxPrice - minPrice) * 0.05 || 10;

  return (
    <div className="space-y-8">
      
      {/* Header bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-amber-500/20 gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono font-semibold text-amber-400 uppercase tracking-widest mb-1">
            <Activity className="w-4 h-4 animate-pulse" />
            <span>REAL-TIME COMMODITY TERMINAL</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Live Gold Market Dashboard
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Tracking COMEX Active Gold Futures, Spot Gold Bullion, and Multi-Karat Estimates.
          </p>
        </div>

        {/* Polling Controls & Status */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Connection Pill */}
          <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-xl border text-xs font-mono ${
            live?.is_live
              ? 'bg-emerald-950/60 border-emerald-500/30 text-emerald-300'
              : 'bg-amber-950/60 border-amber-500/30 text-amber-300'
          }`}>
            {live?.is_live ? <Wifi className="w-3.5 h-3.5 text-emerald-400" /> : <WifiOff className="w-3.5 h-3.5 text-amber-400" />}
            <span>{live?.is_live ? 'API CONNECTED (LIVE)' : 'CACHED FEED ACTIVE'}</span>
          </div>

          {/* Polling interval selector */}
          <div className="flex items-center bg-[#0b1220] px-2 py-1 rounded-xl border border-slate-800 text-xs">
            <Clock className="w-3.5 h-3.5 text-slate-400 mr-2" />
            <span className="text-slate-400 mr-2">Refresh:</span>
            <select
              value={refreshInterval}
              onChange={(e) => setRefreshInterval(Number(e.target.value))}
              className="bg-transparent text-amber-400 font-mono font-bold focus:outline-none cursor-pointer"
            >
              <option value={10} className="bg-[#0b1220]">10s</option>
              <option value={30} className="bg-[#0b1220]">30s</option>
              <option value={60} className="bg-[#0b1220]">60s</option>
              <option value={0} className="bg-[#0b1220]">Paused</option>
            </select>
          </div>

          {/* Manual Refresh Button */}
          <button
            onClick={fetchLive}
            disabled={refreshing}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-semibold transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Sync</span>
          </button>
        </div>
      </div>

      {/* Error banner if degraded */}
      {error && (
        <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-500/40 text-amber-200 text-xs flex items-center space-x-3">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Live Metric Cards Strip */}
      {live && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          
          {/* Main Price Card */}
          <div className="lg:col-span-2 bg-[#0b1220] rounded-2xl p-6 border border-amber-500/30 gold-border-glow flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-slate-400 uppercase font-mono mb-2">
                <span>Spot Current Valuation</span>
                <span className="text-amber-400 font-semibold">{live.source}</span>
              </div>
              <div className="flex items-baseline space-x-3">
                <span className="text-4xl font-extrabold text-white font-mono tracking-tight">
                  {currency === 'USD' ? `$${live.price_usd_oz.toLocaleString()}` : `₹${live.price_inr_gram_24k.toLocaleString()}`}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  {currency === 'USD' ? '/ troy oz' : '/ gram (24K)'}
                </span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-800 flex items-center justify-between text-xs font-mono">
              <div className="flex items-center space-x-1.5">
                <span className={`flex items-center px-2 py-0.5 rounded font-bold ${
                  isPos ? 'bg-emerald-950/70 text-emerald-400 border border-emerald-500/30' : 'bg-rose-950/70 text-rose-400 border border-rose-500/30'
                }`}>
                  {isPos ? <TrendingUp className="w-3.5 h-3.5 mr-1" /> : <TrendingDown className="w-3.5 h-3.5 mr-1" />}
                  {isPos ? '+' : ''}{live.daily_change} ({isPos ? '+' : ''}{live.daily_pct_change}%)
                </span>
                <span className="text-slate-400 ml-1">vs Prior Close</span>
              </div>

              <span className="text-slate-400 text-[11px] truncate max-w-[150px]">
                {live.last_updated}
              </span>
            </div>
          </div>

          {/* Session High / Low */}
          <div className="bg-[#0b1220] rounded-2xl p-5 border border-slate-800 flex flex-col justify-between">
            <span className="text-xs text-slate-400 uppercase font-mono">Session Range (USD)</span>
            <div className="space-y-2 my-2 font-mono">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">High:</span>
                <span className="text-emerald-400 font-bold">${live.high_usd || live.price_usd_oz}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Low:</span>
                <span className="text-rose-400 font-bold">${live.low_usd || live.price_usd_oz}</span>
              </div>
            </div>
            <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-800/80">
              Open: ${live.open_usd || live.price_usd_oz}
            </div>
          </div>

          {/* Purity: 22K Jewellery */}
          <div className="bg-[#0b1220] rounded-2xl p-5 border border-slate-800 flex flex-col justify-between">
            <div className="flex justify-between items-center">
              <span className="text-xs text-slate-400 uppercase font-mono">22K Rate</span>
              <span className="text-[10px] text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded font-mono">91.6%</span>
            </div>
            <div className="my-2">
              <div className="text-2xl font-bold font-mono text-white">
                {currency === 'USD' ? `$${(live.price_usd_gram * (22/24)).toFixed(2)}/g` : `₹${live.price_inr_gram_22k.toLocaleString()}/g`}
              </div>
              <span className="text-xs text-slate-400 font-mono">
                {currency === 'USD' ? 'Standard Jewellery' : `₹${(live.price_inr_gram_22k * 10).toLocaleString()} per 10g`}
              </span>
            </div>
            <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-800/80">
              Ideal for ornaments & wedding sets
            </div>
          </div>

          {/* USD/INR Exchange Rate */}
          <div className="bg-[#0b1220] rounded-2xl p-5 border border-slate-800 flex flex-col justify-between">
            <span className="text-xs text-slate-400 uppercase font-mono">Forex USD/INR Rate</span>
            <div className="my-2">
              <div className="text-2xl font-bold font-mono text-white">
                ₹{live.usd_inr_rate.toFixed(2)}
              </div>
              <span className="text-xs text-slate-400 font-mono">1 USD in INR</span>
            </div>
            <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-800/80">
              Conversion factor for domestic gold
            </div>
          </div>

        </div>
      )}

      {/* Interactive Live Price Chart */}
      <div className="bg-[#0b1220] rounded-2xl p-6 border border-amber-500/20 gold-border-glow space-y-6">
        
        {/* Chart Header & Time Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center space-x-2">
              <span>Interactive Telemetry Chart</span>
              <span className="text-xs font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                {currency === 'USD' ? 'USD per Troy Ounce' : 'INR per Gram 24K'}
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Price trends across selectable historical horizons with continuous closing channels.
            </p>
          </div>

          {/* Time range buttons */}
          <div className="flex flex-wrap items-center bg-[#070b14] p-1 rounded-xl border border-slate-800 text-xs font-mono font-semibold">
            {['1D', '1W', '1M', '3M', '6M', '1Y', '5Y'].map((range) => (
              <button
                key={range}
                onClick={() => setSelectedRange(range)}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  selectedRange === range
                    ? 'bg-amber-500 text-black shadow-md font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>

        {/* Chart Viewport */}
        <div className="h-96 w-full relative">
          {loadingHistory && (
            <div className="absolute inset-0 bg-[#0b1220]/75 backdrop-blur-sm z-10 flex items-center justify-center">
              <LoadingSpinner message="Updating chart horizon..." />
            </div>
          )}

          {chartPoints.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartPoints} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis 
                  dataKey="date" 
                  stroke="#64748b" 
                  tick={{ fontSize: 11, fill: '#64748b' }} 
                  tickLine={false}
                />
                <YAxis 
                  domain={[Math.floor(minPrice - yPadding), Math.ceil(maxPrice + yPadding)]}
                  stroke="#64748b"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickLine={false}
                  tickFormatter={(val) => currency === 'USD' ? `$${val}` : `₹${val}`}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-[#070b14] p-3 rounded-xl border border-amber-500/30 shadow-xl font-mono text-xs space-y-1">
                          <p className="text-slate-400 font-semibold">{data.date}</p>
                          <p className="text-amber-400 font-bold text-sm">
                            Price: {currency === 'USD' ? `$${data.price.toFixed(2)}` : `₹${data.price.toFixed(2)}`}
                          </p>
                          {data.high && (
                            <div className="flex justify-between space-x-3 text-[11px] text-slate-400 pt-1 border-t border-slate-800">
                              <span>H: {currency === 'USD' ? `$${data.high.toFixed(1)}` : `₹${data.high.toFixed(1)}`}</span>
                              <span>L: {currency === 'USD' ? `$${data.low.toFixed(1)}` : `₹${data.low.toFixed(1)}`}</span>
                            </div>
                          )}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="price" 
                  stroke="#f59e0b" 
                  strokeWidth={2.5} 
                  fillOpacity={1} 
                  fill="url(#goldGradient)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-slate-400 text-xs font-mono">
              Loading historical stream points...
            </div>
          )}
        </div>

        {/* Honest Provider Disclaimer */}
        <div className="pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between text-[11px] text-slate-400 gap-2">
          <p>
            * <strong>Market Data Protocol:</strong> Price updates are polled periodically at your configured frequency ({refreshInterval}s) from institutional market feeds. This feed is suitable for analytics and swing modeling rather than microsecond high-frequency trading.
          </p>
          <span className="font-mono text-amber-400 shrink-0">
            Source: {live?.source || 'COMEX Futures'}
          </span>
        </div>

      </div>

    </div>
  );
}
