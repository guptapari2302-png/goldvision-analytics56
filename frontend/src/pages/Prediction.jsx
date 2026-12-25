import React, { useState, useEffect } from 'react';
import { 
  BrainCircuit, 
  Sparkles, 
  TrendingUp, 
  Play, 
  CheckCircle, 
  AlertCircle, 
  Calendar, 
  Table as TableIcon,
  ShieldAlert,
  ArrowRight,
  Info,
  Layers,
  Cpu
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Legend 
} from 'recharts';
import { goldApi } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Prediction({ currency }) {
  const [selectedModel, setSelectedModel] = useState('RandomForest'); // 'RandomForest' or 'LinearRegression'
  const [horizon, setHorizon] = useState(30); // 7 or 30 days
  const [forecastData, setForecastData] = useState(null);
  const [evalResults, setEvalResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [training, setTraining] = useState(false);
  const [trainStatus, setTrainStatus] = useState(null);

  // Fetch forecast and model evaluations
  const loadForecast = async (modelName = selectedModel, days = horizon) => {
    try {
      setLoading(true);
      const [fcRes, evalRes] = await Promise.all([
        goldApi.forecastPrice(modelName, days),
        goldApi.getModelResults(),
      ]);
      setForecastData(fcRes);
      setEvalResults(evalRes);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadForecast(selectedModel, horizon);
  }, [selectedModel, horizon]);

  // Train trigger
  const handleTrainModels = async () => {
    try {
      setTraining(true);
      setTrainStatus('Training models on chronological time-series split (80/20)...');
      await goldApi.trainModels(selectedModel, 0.8);
      setTrainStatus('Model weights fitted! Updating predictions & metrics...');
      await loadForecast(selectedModel, horizon);
      setTrainStatus('Training complete. New evaluation metrics ready.');
      setTimeout(() => setTrainStatus(null), 4000);
    } catch (err) {
      console.error(err);
      setTrainStatus('Training failed. Please check backend connection.');
    } finally {
      setTraining(false);
    }
  };

  if (loading && !forecastData) {
    return <LoadingSpinner message="Calculating machine learning prediction matrices..." />;
  }

  const currentMetrics = evalResults?.metrics?.[selectedModel];
  const testPoints = evalResults?.test_comparisons?.[selectedModel] || [];

  // Forecast chart data formatting
  const forecastChartData = forecastData ? forecastData.forecast.map((f) => ({
    date: f.date,
    predicted: currency === 'USD' ? f.predicted_usd : f.predicted_inr_24k,
    lower: currency === 'USD' ? f.lower_bound_usd : (f.lower_bound_usd * 84.4) / 31.1034768,
    upper: currency === 'USD' ? f.upper_bound_usd : (f.upper_bound_usd * 84.4) / 31.1034768,
    day_number: f.day_number,
  })) : [];

  return (
    <div className="space-y-12">
      
      {/* Page Header & Train Control */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-amber-500/20 gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono font-semibold text-amber-400 uppercase tracking-widest mb-1">
            <BrainCircuit className="w-4 h-4 animate-pulse" />
            <span>MACHINE LEARNING PREDICTION ENGINE</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Gold Price Forecasting & Evaluation
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Time-series econometric features, autoregressive rolling windows, and probabilistic uncertainty bounds.
          </p>
        </div>

        {/* Model & Horizon Selector & Train CTA */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Model Toggle */}
          <div className="flex bg-[#070b14] p-1 rounded-xl border border-slate-800 text-xs font-mono font-semibold">
            <button
              onClick={() => setSelectedModel('RandomForest')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                selectedModel === 'RandomForest'
                  ? 'bg-amber-500 text-black shadow-md font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Random Forest
            </button>
            <button
              onClick={() => setSelectedModel('LinearRegression')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                selectedModel === 'LinearRegression'
                  ? 'bg-amber-500 text-black shadow-md font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Linear Regression
            </button>
          </div>

          {/* Horizon Toggle */}
          <div className="flex bg-[#070b14] p-1 rounded-xl border border-slate-800 text-xs font-mono font-semibold">
            <button
              onClick={() => setHorizon(7)}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                horizon === 7
                  ? 'bg-amber-500 text-black shadow-md font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              7 Days
            </button>
            <button
              onClick={() => setHorizon(30)}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                horizon === 30
                  ? 'bg-amber-500 text-black shadow-md font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              30 Days
            </button>
          </div>

          {/* Train Button */}
          <button
            onClick={handleTrainModels}
            disabled={training}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-xs shadow-lg shadow-amber-500/20 transition-all disabled:opacity-50"
          >
            <Play className={`w-3.5 h-3.5 fill-current ${training ? 'animate-spin' : ''}`} />
            <span>{training ? 'Training...' : 'Retrain Models'}</span>
          </button>
        </div>
      </div>

      {/* Training Status Alert */}
      {trainStatus && (
        <div className="p-4 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-200 text-xs flex items-center space-x-3 font-mono animate-fade-in">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{trainStatus}</span>
        </div>
      )}

      {/* Evaluation Metrics Cards */}
      {currentMetrics && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center space-x-2">
              <Cpu className="w-4 h-4 text-amber-400" />
              <span>Model Performance Evaluation ({currentMetrics.model_name})</span>
            </h2>
            <span className="text-[11px] font-mono text-slate-400">
              Evaluated on Out-of-Sample Test Set ({currentMetrics.test_size} sessions)
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            
            {/* R2 Score */}
            <div className="bg-[#0b1220] p-5 rounded-2xl border border-amber-500/30 gold-border-glow">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs text-slate-400 font-mono uppercase font-semibold">R² Score (Variance)</span>
                <span className="text-[10px] text-emerald-400 font-mono bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-500/30">
                  {currentMetrics.r2_score > 0.9 ? 'Exceptional Fit' : 'Fair'}
                </span>
              </div>
              <div className="text-3xl font-black font-mono text-amber-400">
                {currentMetrics.r2_score}
              </div>
              <p className="text-[11px] text-slate-400 mt-2 pt-2 border-t border-slate-800">
                Fraction of future price variance explained.
              </p>
            </div>

            {/* MAE */}
            <div className="bg-[#0b1220] p-5 rounded-2xl border border-slate-800">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs text-slate-400 font-mono uppercase font-semibold">Mean Absolute Error (MAE)</span>
              </div>
              <div className="text-3xl font-black font-mono text-white">
                ${currentMetrics.mae}
              </div>
              <p className="text-[11px] text-slate-400 mt-2 pt-2 border-t border-slate-800">
                Average dollar divergence per prediction.
              </p>
            </div>

            {/* RMSE */}
            <div className="bg-[#0b1220] p-5 rounded-2xl border border-slate-800">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs text-slate-400 font-mono uppercase font-semibold">Root Mean Squared Error</span>
              </div>
              <div className="text-3xl font-black font-mono text-white">
                ${currentMetrics.rmse}
              </div>
              <p className="text-[11px] text-slate-400 mt-2 pt-2 border-t border-slate-800">
                Penalizes large outlier forecast errors.
              </p>
            </div>

            {/* Train/Test Split */}
            <div className="bg-[#0b1220] p-5 rounded-2xl border border-slate-800">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs text-slate-400 font-mono uppercase font-semibold">Chronological Split</span>
              </div>
              <div className="text-xl font-black font-mono text-white mt-1">
                {currentMetrics.train_size} / {currentMetrics.test_size}
              </div>
              <p className="text-[11px] text-emerald-400 font-mono mt-2 pt-2 border-t border-slate-800">
                Strict sequential split (No Shuffle / No Leakage)
              </p>
            </div>

          </div>
        </section>
      )}

      {/* Forecast Visualization: Next 7 or 30 Days */}
      <section className="bg-[#0b1220] rounded-2xl p-6 border border-amber-500/25 gold-border-glow space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono font-semibold text-amber-400 uppercase mb-1">
              <Calendar className="w-4 h-4" />
              <span>OUT-OF-SAMPLE RECURSIVE PROJECTION</span>
            </div>
            <h2 className="text-xl font-bold text-white">
              {horizon}-Day Gold Price Forecast with 95% Confidence Bounds
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Probabilistic fan chart modeling future price trajectory and expanding uncertainty intervals.
            </p>
          </div>

          <div className="text-xs font-mono text-slate-400 bg-[#070b14] px-3 py-1.5 rounded-xl border border-slate-800">
            Last Base Price: <strong className="text-amber-400">${forecastData?.last_historical_price_usd}</strong> ({forecastData?.last_historical_date})
          </div>
        </div>

        {/* Forecast Chart */}
        <div className="h-96 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={forecastChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="forecastBand" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.05} />
                </linearGradient>
              </defs>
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
                        <span className="text-slate-400 font-bold">{d.date} (Day +{d.day_number})</span>
                        <div className="text-amber-400 font-extrabold text-sm">
                          Expected: {currency === 'USD' ? `$${d.predicted.toFixed(2)}` : `₹${d.predicted.toFixed(2)}`}
                        </div>
                        <div className="text-emerald-400 text-[11px]">
                          Upper (95%): {currency === 'USD' ? `$${d.upper.toFixed(2)}` : `₹${d.upper.toFixed(2)}`}
                        </div>
                        <div className="text-rose-400 text-[11px]">
                          Lower (95%): {currency === 'USD' ? `$${d.lower.toFixed(2)}` : `₹${d.lower.toFixed(2)}`}
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area type="monotone" dataKey="upper" stroke="#10b981" strokeWidth={1} strokeDasharray="3 3" fillOpacity={1} fill="url(#forecastBand)" name="Upper Bound (95%)" />
              <Area type="monotone" dataKey="lower" stroke="#f43f5e" strokeWidth={1} strokeDasharray="3 3" fillOpacity={0} name="Lower Bound (95%)" />
              <Line type="monotone" dataKey="predicted" stroke="#f59e0b" strokeWidth={3} dot={{ fill: '#f59e0b', r: 3 }} name="Predicted Trajectory" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Disclaimer */}
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-slate-300 flex items-start space-x-3">
          <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-amber-300">Model Limitation & Econometric Notice:</strong> {forecastData?.disclaimer}
          </p>
        </div>
      </section>

      {/* Actual vs Predicted on Test Set */}
      <section className="bg-[#0b1220] rounded-2xl p-6 border border-slate-800 space-y-6">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-amber-400" />
            <span>Out-of-Sample Test Set: Actual vs Predicted Curve</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Demonstrating model fidelity on unseen historical trading sessions without lookahead leakage.
          </p>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={testPoints}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" stroke="#64748b" tick={{ fontSize: 10 }} />
              <YAxis 
                stroke="#64748b" 
                tick={{ fontSize: 11 }} 
                domain={['auto', 'auto']}
                tickFormatter={(v) => `$${v}`}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const d = payload[0].payload;
                    return (
                      <div className="bg-[#070b14] p-3 rounded-xl border border-amber-500/30 font-mono text-xs space-y-1 shadow-2xl">
                        <span className="text-slate-400 font-bold">{d.date}</span>
                        <div className="text-white">Actual Price: ${d.actual}</div>
                        <div className="text-amber-400 font-bold">Model Predicted: ${d.predicted}</div>
                        <div className="text-slate-400 text-[11px]">Residual: ${d.residual}</div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Line type="monotone" dataKey="actual" stroke="#94a3b8" strokeWidth={2} dot={false} name="Actual Price" />
              <Line type="monotone" dataKey="predicted" stroke="#f59e0b" strokeWidth={2} dot={false} strokeDasharray="3 3" name="Predicted" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Forecast Data Table */}
      {forecastData && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center space-x-2">
              <TableIcon className="w-4 h-4 text-amber-400" />
              <span>Forecast Ledger ({forecastData.horizon_days} Day Horizon)</span>
            </h2>
          </div>

          <div className="bg-[#0b1220] rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
            <div className="overflow-x-auto max-h-96">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-[#070b14] text-amber-400 sticky top-0 uppercase text-[11px] border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-6">Horizon</th>
                    <th className="py-3 px-6">Target Date</th>
                    <th className="py-3 px-6">Predicted (USD/oz)</th>
                    <th className="py-3 px-6">Predicted 24K (INR/g)</th>
                    <th className="py-3 px-6">Lower Bound (95%)</th>
                    <th className="py-3 px-6">Upper Bound (95%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-slate-300">
                  {forecastData.forecast.map((item) => (
                    <tr key={item.date} className="hover:bg-slate-800/40">
                      <td className="py-2.5 px-6 font-bold text-amber-400">Day +{item.day_number}</td>
                      <td className="py-2.5 px-6 font-semibold text-white">{item.date}</td>
                      <td className="py-2.5 px-6 text-white font-bold">${item.predicted_usd.toFixed(2)}</td>
                      <td className="py-2.5 px-6 text-amber-300 font-bold">₹{item.predicted_inr_24k.toLocaleString()}</td>
                      <td className="py-2.5 px-6 text-rose-400">${item.lower_bound_usd.toFixed(2)}</td>
                      <td className="py-2.5 px-6 text-emerald-400">${item.upper_bound_usd.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

    </div>
  );
}
