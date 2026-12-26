import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  CheckCircle, 
  AlertTriangle, 
  BarChart, 
  Layers, 
  Binary, 
  HelpCircle,
  FileCheck2,
  Table as TableIcon,
  ShieldAlert,
  Activity,
  Calendar
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart as RechartsBarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';
import { goldApi } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function EDA({ currency }) {
  const [edaData, setEdaData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeStatTab, setActiveStatTab] = useState('usd'); // 'usd' or 'inr'

  useEffect(() => {
    async function loadEDA() {
      try {
        setLoading(true);
        const res = await goldApi.getEDAAnalysis();
        setEdaData(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadEDA();
  }, []);

  if (loading || !edaData) {
    return <LoadingSpinner message="Executing exploratory statistical pipelines..." />;
  }

  const {
    stats_usd,
    stats_inr_24k,
    cleaning_summary,
    price_distribution,
    return_distribution = [],
    return_stats = null,
    yearly_stats = [],
    correlation_matrix,
    box_plot_metrics,
  } = edaData;
  const currentStats = activeStatTab === 'usd' ? stats_usd : stats_inr_24k;
  const unitPrefix = activeStatTab === 'usd' ? '$' : '₹';

  // Correlation heatmap matrix keys
  const corrCols = Object.keys(correlation_matrix);

  return (
    <div className="space-y-12">
      
      {/* Page Header */}
      <div className="pb-4 border-b border-amber-500/20">
        <div className="flex items-center space-x-2 text-xs font-mono font-semibold text-amber-400 uppercase tracking-widest mb-1">
          <Layers className="w-4 h-4" />
          <span>DATA SCIENCE & STATISTICAL TELEMETRY</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          Exploratory Data Analysis (EDA)
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Detailed breakdown of econometric distribution, parametric moments, data cleaning audit, and correlation dynamics.
        </p>
      </div>

      {/* SECTION A: Data Overview Cards */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center space-x-2">
          <Binary className="w-5 h-5 text-amber-400" />
          <span>Section A: Data Overview & Sampling Bounds</span>
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-[#0b1220] p-5 rounded-2xl border border-slate-800">
            <span className="text-[11px] font-mono text-slate-400 uppercase block">Total Cleaned Rows</span>
            <div className="text-2xl font-black font-mono text-white mt-1">
              {edaData.total_records.toLocaleString()}
            </div>
            <span className="text-[11px] text-emerald-400 font-mono">100% Validated</span>
          </div>

          <div className="bg-[#0b1220] p-5 rounded-2xl border border-slate-800">
            <span className="text-[11px] font-mono text-slate-400 uppercase block">Chronological Origin</span>
            <div className="text-lg font-bold font-mono text-white mt-1">
              {edaData.first_date}
            </div>
            <span className="text-[11px] text-slate-400 font-mono">First observation</span>
          </div>

          <div className="bg-[#0b1220] p-5 rounded-2xl border border-slate-800">
            <span className="text-[11px] font-mono text-slate-400 uppercase block">Latest Telemetry</span>
            <div className="text-lg font-bold font-mono text-white mt-1">
              {edaData.last_date}
            </div>
            <span className="text-[11px] text-slate-400 font-mono">Recent close</span>
          </div>

          <div className="bg-[#0b1220] p-5 rounded-2xl border border-slate-800">
            <span className="text-[11px] font-mono text-slate-400 uppercase block">Missing Values / Dupes</span>
            <div className="text-2xl font-black font-mono text-emerald-400 mt-1">
              0 / 0
            </div>
            <span className="text-[11px] text-slate-400 font-mono">Clean pipeline state</span>
          </div>
        </div>
      </section>

      {/* SECTION B: Statistical Moments Table */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center space-x-2">
              <TableIcon className="w-5 h-5 text-amber-400" />
              <span>Section B: Parametric & Non-Parametric Statistics</span>
            </h2>
            <p className="text-xs text-slate-400">
              Moments of distribution calculated using NumPy and SciPy.
            </p>
          </div>

          {/* Currency / Unit Selector */}
          <div className="flex bg-[#070b14] p-1 rounded-xl border border-slate-800 text-xs font-mono font-semibold">
            <button
              onClick={() => setActiveStatTab('usd')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeStatTab === 'usd' ? 'bg-amber-500 text-black shadow font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              USD ($ / troy oz)
            </button>
            <button
              onClick={() => setActiveStatTab('inr')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeStatTab === 'inr' ? 'bg-amber-500 text-black shadow font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              INR (₹ / gram 24K)
            </button>
          </div>
        </div>

        <div className="bg-[#0b1220] rounded-2xl border border-amber-500/20 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-[#070b14] text-amber-400 border-b border-slate-800 uppercase text-[11px]">
                <tr>
                  <th className="py-3.5 px-6">Metric Designation</th>
                  <th className="py-3.5 px-6">Statistical Value</th>
                  <th className="py-3.5 px-6">Mathematical Meaning</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-300">
                <tr>
                  <td className="py-3 px-6 font-semibold text-white">Sample Mean (μ)</td>
                  <td className="py-3 px-6 text-amber-300 font-bold">{unitPrefix}{currentStats.mean.toLocaleString()}</td>
                  <td className="py-3 px-6 text-slate-400">Arithmetic central tendency across the 10-year horizon.</td>
                </tr>
                <tr>
                  <td className="py-3 px-6 font-semibold text-white">Median (Q2 / 50th Percentile)</td>
                  <td className="py-3 px-6 text-amber-300 font-bold">{unitPrefix}{currentStats.median.toLocaleString()}</td>
                  <td className="py-3 px-6 text-slate-400">Robust middle value, unaffected by extreme price rallies.</td>
                </tr>
                <tr>
                  <td className="py-3 px-6 font-semibold text-white">Mode (Estimated)</td>
                  <td className="py-3 px-6 text-amber-300 font-bold">{unitPrefix}{currentStats.mode?.toLocaleString() || 'N/A'}</td>
                  <td className="py-3 px-6 text-slate-400">Most recurrent price bracket in historical trading sessions.</td>
                </tr>
                <tr>
                  <td className="py-3 px-6 font-semibold text-white">Standard Deviation (σ)</td>
                  <td className="py-3 px-6 text-white font-bold">{unitPrefix}{currentStats.std_dev.toLocaleString()}</td>
                  <td className="py-3 px-6 text-slate-400">Dispersion measure around the historical mean price.</td>
                </tr>
                <tr>
                  <td className="py-3 px-6 font-semibold text-white">Sample Variance (σ²)</td>
                  <td className="py-3 px-6 text-white">{currentStats.variance.toLocaleString()}</td>
                  <td className="py-3 px-6 text-slate-400">Second central moment measuring spread magnitude.</td>
                </tr>
                <tr>
                  <td className="py-3 px-6 font-semibold text-white">Minimum Recorded</td>
                  <td className="py-3 px-6 text-rose-400 font-bold">{unitPrefix}{currentStats.min.toLocaleString()}</td>
                  <td className="py-3 px-6 text-slate-400">Lowest closing benchmark in recorded dataset.</td>
                </tr>
                <tr>
                  <td className="py-3 px-6 font-semibold text-white">Maximum Recorded</td>
                  <td className="py-3 px-6 text-emerald-400 font-bold">{unitPrefix}{currentStats.max.toLocaleString()}</td>
                  <td className="py-3 px-6 text-slate-400">Historical peak bullion benchmark recorded.</td>
                </tr>
                <tr>
                  <td className="py-3 px-6 font-semibold text-white">First Quartile (Q1 - 25%)</td>
                  <td className="py-3 px-6 text-white">{unitPrefix}{currentStats.q1.toLocaleString()}</td>
                  <td className="py-3 px-6 text-slate-400">25% of trading days occurred at or below this value.</td>
                </tr>
                <tr>
                  <td className="py-3 px-6 font-semibold text-white">Third Quartile (Q3 - 75%)</td>
                  <td className="py-3 px-6 text-white">{unitPrefix}{currentStats.q3.toLocaleString()}</td>
                  <td className="py-3 px-6 text-slate-400">75% of trading days occurred at or below this value.</td>
                </tr>
                <tr>
                  <td className="py-3 px-6 font-semibold text-white">Interquartile Range (IQR)</td>
                  <td className="py-3 px-6 text-white">{unitPrefix}{currentStats.iqr.toLocaleString()}</td>
                  <td className="py-3 px-6 text-slate-400">Q3 - Q1 range containing the central 50% of market sessions.</td>
                </tr>
                <tr>
                  <td className="py-3 px-6 font-semibold text-white">Skewness (Fisher-Pearson)</td>
                  <td className="py-3 px-6 text-amber-300 font-bold">{currentStats.skewness}</td>
                  <td className="py-3 px-6 text-slate-400">Positive skew confirms right-tail extension from modern historic bull rallies.</td>
                </tr>
                <tr>
                  <td className="py-3 px-6 font-semibold text-white">Kurtosis (Excess)</td>
                  <td className="py-3 px-6 text-amber-300 font-bold">{currentStats.kurtosis}</td>
                  <td className="py-3 px-6 text-slate-400">Measures tail heaviness compared to a standard Gaussian normal curve.</td>
                </tr>
                {currentStats.range_val !== undefined && (
                  <tr>
                    <td className="py-3 px-6 font-semibold text-white">Total Price Range (Max − Min)</td>
                    <td className="py-3 px-6 text-white font-bold">{unitPrefix}{Number(currentStats.range_val).toLocaleString()}</td>
                    <td className="py-3 px-6 text-slate-400">Full historical spread between peak and trough closes.</td>
                  </tr>
                )}
                {currentStats.cv_pct !== undefined && (
                  <tr>
                    <td className="py-3 px-6 font-semibold text-white">Coefficient of Variation (CV)</td>
                    <td className="py-3 px-6 text-amber-300 font-bold">{currentStats.cv_pct}%</td>
                    <td className="py-3 px-6 text-slate-400">Relative dispersion (σ / μ × 100%) — measures volatility relative to mean price.</td>
                  </tr>
                )}
                {currentStats.p10 !== undefined && currentStats.p90 !== undefined && (
                  <tr>
                    <td className="py-3 px-6 font-semibold text-white">10th / 90th Percentiles (P10 – P90)</td>
                    <td className="py-3 px-6 text-white font-bold">{unitPrefix}{Number(currentStats.p10).toLocaleString()} – {unitPrefix}{Number(currentStats.p90).toLocaleString()}</td>
                    <td className="py-3 px-6 text-slate-400">Central 80% of all historical trading days lie inside this price band.</td>
                  </tr>
                )}
                {currentStats.ci_95_lower !== undefined && currentStats.ci_95_upper !== undefined && (
                  <tr>
                    <td className="py-3 px-6 font-semibold text-white">95% Confidence Interval of Mean</td>
                    <td className="py-3 px-6 text-emerald-400 font-bold">{unitPrefix}{Number(currentStats.ci_95_lower).toLocaleString()} – {unitPrefix}{Number(currentStats.ci_95_upper).toLocaleString()}</td>
                    <td className="py-3 px-6 text-slate-400">μ ± 1.96 × (σ / √n) range estimating the true population mean price.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* SECTION C: Data Visualizations (Histogram, Boxplot & Heatmap) */}
      <section className="space-y-8">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center space-x-2">
            <BarChart className="w-5 h-5 text-amber-400" />
            <span>Section C: Empirical Distributions & Correlation Heatmap</span>
          </h2>
          <p className="text-xs text-slate-400">
            Visual inspection of frequency bins, box plot bounds, and inter-feature linear dependencies.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Price Distribution Histogram */}
          <div className="bg-[#0b1220] p-6 rounded-2xl border border-amber-500/20 gold-border-glow space-y-4">
            <div>
              <h3 className="text-base font-bold text-white">Gold Price Frequency Distribution Histogram</h3>
              <p className="text-xs text-slate-400">
                Number of trading days within each USD/oz price bracket.
              </p>
            </div>

            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsBarChart data={price_distribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="range_label" stroke="#64748b" tick={{ fontSize: 9 }} angle={-25} textAnchor="end" height={60} />
                  <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const d = payload[0].payload;
                        return (
                          <div className="bg-[#070b14] p-3 rounded-xl border border-amber-500/30 font-mono text-xs shadow-xl">
                            <span className="text-amber-400 font-bold">{d.range_label}</span>
                            <div className="text-white mt-1">Trading Sessions: {d.count} days</div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="count" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </RechartsBarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Box Plot Metrics & Outlier Visualizer */}
          <div className="bg-[#0b1220] p-6 rounded-2xl border border-amber-500/20 gold-border-glow space-y-4 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Tukey Box Plot Quartile Bounds (USD)</h3>
              <p className="text-xs text-slate-400">
                Distribution boundaries based on the 1.5 * IQR criterion.
              </p>
            </div>

            {/* Visual Box Diagram */}
            <div className="space-y-4 font-mono text-xs">
              <div className="p-4 rounded-xl bg-[#070b14] border border-slate-800 space-y-3">
                <div className="flex justify-between items-center text-emerald-400">
                  <span>Upper Whisker / Max:</span>
                  <span className="font-bold">${box_plot_metrics.upper_whisker}</span>
                </div>
                <div className="flex justify-between items-center text-amber-300">
                  <span>Q3 (75th Percentile):</span>
                  <span className="font-bold">${box_plot_metrics.q3}</span>
                </div>
                <div className="flex justify-between items-center text-amber-400 font-extrabold text-sm py-1 border-y border-amber-500/20">
                  <span>Median (50th Percentile):</span>
                  <span>${box_plot_metrics.median}</span>
                </div>
                <div className="flex justify-between items-center text-amber-300">
                  <span>Q1 (25th Percentile):</span>
                  <span className="font-bold">${box_plot_metrics.q1}</span>
                </div>
                <div className="flex justify-between items-center text-rose-400">
                  <span>Lower Whisker / Min:</span>
                  <span className="font-bold">${box_plot_metrics.lower_whisker}</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-slate-300 text-[11px] leading-relaxed">
                <strong>Analytical Insight:</strong> Sessions above ${box_plot_metrics.upper_whisker} reflect recent historic bullion rallies in 2025–2026 driven by sovereign central bank accumulation and global macro hedging.
              </div>
            </div>
          </div>

        </div>

        {/* Correlation Heatmap */}
        <div className="bg-[#0b1220] p-6 rounded-2xl border border-amber-500/20 gold-border-glow space-y-4">
          <div>
            <h3 className="text-base font-bold text-white">Pearson Correlation Matrix Heatmap</h3>
            <p className="text-xs text-slate-400">
              Values range from -1.0 (inverse correlation) to +1.0 (perfect positive correlation).
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-center text-xs font-mono">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="p-3 text-left text-slate-400">Variable</th>
                  {corrCols.map((col) => (
                    <th key={col} className="p-3 text-amber-400 uppercase text-[10px]">
                      {col.replace('_usd', '').replace('_per_gram', '')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {corrCols.map((rowCol) => (
                  <tr key={rowCol}>
                    <td className="p-3 text-left font-semibold text-slate-300 uppercase text-[10px]">
                      {rowCol.replace('_usd', '').replace('_per_gram', '')}
                    </td>
                    {corrCols.map((colCol) => {
                      const val = correlation_matrix[rowCol]?.[colCol] ?? 0;
                      // Heatmap color logic
                      const isHigh = val > 0.85;
                      const isMed = val > 0.4 && val <= 0.85;
                      const isLow = val <= 0.4 && val >= -0.4;
                      const isNeg = val < -0.4;
                      return (
                        <td key={colCol} className="p-2">
                          <span className={`inline-block w-14 py-1 rounded font-bold ${
                            isHigh
                              ? 'bg-amber-500 text-black shadow'
                              : isMed
                              ? 'bg-amber-500/30 text-amber-300'
                              : isLow
                              ? 'bg-slate-800 text-slate-400'
                              : 'bg-rose-950 text-rose-300'
                          }`}>
                            {val.toFixed(2)}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* SECTION D: Data Cleaning Audit Summary */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center space-x-2">
            <FileCheck2 className="w-5 h-5 text-amber-400" />
            <span>Section D: Data Cleaning & Preprocessing Audit Log</span>
          </h2>
          <p className="text-xs text-slate-400">
            Formal audit trail documenting pipeline integrity, deduplication, and missing value treatment.
          </p>
        </div>

        <div className="bg-[#0b1220] rounded-2xl p-6 border border-amber-500/20 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-6 border-b border-slate-800 font-mono text-xs">
            <div>
              <span className="text-slate-400 block mb-1">Initial Raw Rows:</span>
              <span className="text-base font-bold text-white">{cleaning_summary.initial_rows}</span>
            </div>
            <div>
              <span className="text-slate-400 block mb-1">Duplicates Removed:</span>
              <span className="text-base font-bold text-emerald-400">{cleaning_summary.duplicates_removed}</span>
            </div>
            <div>
              <span className="text-slate-400 block mb-1">Missing Imputed:</span>
              <span className="text-base font-bold text-emerald-400">{cleaning_summary.missing_values_handled}</span>
            </div>
            <div>
              <span className="text-slate-400 block mb-1">Outliers Flagged:</span>
              <span className="text-base font-bold text-amber-300">{cleaning_summary.outliers_detected}</span>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase text-amber-400 font-mono tracking-wider">
              Verification Steps Applied:
            </h4>
            <div className="space-y-2">
              {cleaning_summary.cleaning_steps.map((step, idx) => (
                <div key={idx} className="flex items-start space-x-2.5 text-xs text-slate-300">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION E: Risk, Volatility & Return Statistics */}
      {return_stats && (
        <section className="space-y-6">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center space-x-2">
              <Activity className="w-5 h-5 text-amber-400" />
              <span>Section E: Risk, Volatility & Daily Return Statistics</span>
            </h2>
            <p className="text-xs text-slate-400">
              Quantitative risk metrics derived from daily percentage returns (USD spot series).
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-[#0b1220] p-5 rounded-2xl border border-amber-500/20">
              <span className="text-[11px] font-mono text-slate-400 uppercase block">Annualized Return</span>
              <div className={`text-2xl font-black font-mono mt-1 ${return_stats.annualized_return_pct >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {return_stats.annualized_return_pct > 0 ? '+' : ''}{return_stats.annualized_return_pct}%
              </div>
              <span className="text-[11px] text-slate-400 font-mono">Mean daily: {return_stats.mean_daily_return_pct}%</span>
            </div>

            <div className="bg-[#0b1220] p-5 rounded-2xl border border-amber-500/20">
              <span className="text-[11px] font-mono text-slate-400 uppercase block">Annualized Volatility</span>
              <div className="text-2xl font-black font-mono text-amber-300 mt-1">
                {return_stats.annualized_volatility_pct}%
              </div>
              <span className="text-[11px] text-slate-400 font-mono">Daily σ: {return_stats.daily_volatility_pct}%</span>
            </div>

            <div className="bg-[#0b1220] p-5 rounded-2xl border border-slate-800">
              <span className="text-[11px] font-mono text-slate-400 uppercase block">Sharpe Ratio (Est.)</span>
              <div className="text-2xl font-black font-mono text-white mt-1">
                {return_stats.sharpe_ratio_est}
              </div>
              <span className="text-[11px] text-slate-400 font-mono">Assuming 0% risk-free rate</span>
            </div>

            <div className="bg-[#0b1220] p-5 rounded-2xl border border-slate-800">
              <span className="text-[11px] font-mono text-slate-400 uppercase block">Positive Day Win Rate</span>
              <div className="text-2xl font-black font-mono text-emerald-400 mt-1">
                {return_stats.win_rate_pct}%
              </div>
              <span className="text-[11px] text-slate-400 font-mono">
                {return_stats.positive_days} up / {return_stats.negative_days} down
              </span>
            </div>

            <div className="bg-[#0b1220] p-5 rounded-2xl border border-emerald-500/25">
              <span className="text-[11px] font-mono text-emerald-400 uppercase block">Best Single Day</span>
              <div className="text-2xl font-black font-mono text-emerald-400 mt-1">
                +{return_stats.best_day_pct}%
              </div>
              <span className="text-[11px] text-slate-400 font-mono">{return_stats.best_day_date}</span>
            </div>

            <div className="bg-[#0b1220] p-5 rounded-2xl border border-rose-500/25">
              <span className="text-[11px] font-mono text-rose-400 uppercase block">Worst Single Day</span>
              <div className="text-2xl font-black font-mono text-rose-400 mt-1">
                {return_stats.worst_day_pct}%
              </div>
              <span className="text-[11px] text-slate-400 font-mono">{return_stats.worst_day_date}</span>
            </div>

            <div className="bg-[#0b1220] p-5 rounded-2xl border border-rose-500/25">
              <span className="text-[11px] font-mono text-rose-400 uppercase block">Maximum Drawdown</span>
              <div className="text-2xl font-black font-mono text-rose-400 mt-1">
                {return_stats.max_drawdown_pct}%
              </div>
              <span className="text-[10px] text-slate-400 font-mono">
                {return_stats.drawdown_peak_date} → {return_stats.drawdown_trough_date}
              </span>
            </div>

            <div className="bg-[#0b1220] p-5 rounded-2xl border border-amber-500/25">
              <span className="text-[11px] font-mono text-amber-400 uppercase block">VaR / CVaR (95%)</span>
              <div className="text-2xl font-black font-mono text-amber-300 mt-1">
                {return_stats.var_95_pct}%
              </div>
              <span className="text-[11px] text-slate-400 font-mono">
                Expected Shortfall: {return_stats.cvar_95_pct}%
              </span>
            </div>
          </div>

          {/* Jarque-Bera Normality Test Box */}
          <div className="bg-[#0b1220] rounded-2xl p-6 border border-amber-500/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center space-x-2 text-amber-400 font-mono font-bold text-xs uppercase">
                <ShieldAlert className="w-4 h-4" />
                <span>Jarque-Bera Normality Hypothesis Test (Daily Returns)</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
                {return_stats.is_normal_at_5pct
                  ? 'At the 5% significance level (p ≥ 0.05), daily gold returns do not significantly deviate from a normal bell curve.'
                  : 'At the 5% significance level (p < 0.05), we reject the null hypothesis of normality — confirming real gold returns exhibit fat tails (extreme up/down days occur more often than a standard normal distribution predicts).'}
              </p>
            </div>
            <div className="flex items-center space-x-4 font-mono text-xs shrink-0">
              <div className="p-3 rounded-xl bg-[#070b14] border border-slate-800 text-center">
                <span className="text-[10px] text-slate-400 block uppercase">JB Statistic</span>
                <span className="text-base font-bold text-white">{return_stats.jb_statistic.toLocaleString()}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#070b14] border border-slate-800 text-center">
                <span className="text-[10px] text-slate-400 block uppercase">p-value</span>
                <span className={`text-base font-bold ${return_stats.is_normal_at_5pct ? 'text-emerald-400' : 'text-amber-300'}`}>
                  {return_stats.jb_p_value < 0.0001 ? '< 0.0001' : return_stats.jb_p_value}
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION F: Daily Return Distribution Histogram */}
      {return_distribution.length > 0 && (
        <section className="bg-[#0b1220] p-6 rounded-2xl border border-amber-500/20 gold-border-glow space-y-4">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center space-x-2">
              <BarChart className="w-5 h-5 text-amber-400" />
              <span>Section F: Daily Return Distribution Histogram (%)</span>
            </h2>
            <p className="text-xs text-slate-400">
              Frequency of daily percentage gains and losses across 15 intervals — reveals central clustering and extreme tail events.
            </p>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsBarChart data={return_distribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="range_label" stroke="#64748b" tick={{ fontSize: 9 }} angle={-25} textAnchor="end" height={65} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const d = payload[0].payload;
                      return (
                        <div className="bg-[#070b14] p-3 rounded-xl border border-amber-500/30 font-mono text-xs shadow-xl">
                          <span className="text-amber-400 font-bold">{d.range_label}</span>
                          <div className="text-white mt-1">Trading Days: {d.count}</div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="count" fill="#fbbf24" radius={[4, 4, 0, 0]} />
              </RechartsBarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* SECTION G: Year-by-Year Statistical Breakdown */}
      {yearly_stats.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-amber-400" />
              <span>Section G: Year-by-Year Statistical Breakdown (USD/oz)</span>
            </h2>
            <p className="text-xs text-slate-400">
              Annual sample size, mean price, standard deviation, range, return, and annualized volatility per calendar year.
            </p>
          </div>
          <div className="bg-[#0b1220] rounded-2xl border border-amber-500/20 overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-[#070b14] text-amber-400 border-b border-slate-800 uppercase text-[11px]">
                  <tr>
                    <th className="py-3 px-4">Year</th>
                    <th className="py-3 px-4">Sessions</th>
                    <th className="py-3 px-4">Mean (μ)</th>
                    <th className="py-3 px-4">Std Dev (σ)</th>
                    <th className="py-3 px-4">Min</th>
                    <th className="py-3 px-4">Max</th>
                    <th className="py-3 px-4">Annual Return</th>
                    <th className="py-3 px-4">Ann. Volatility</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-slate-300">
                  {yearly_stats.map((row) => (
                    <tr key={row.year} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4 font-bold text-white">{row.year}</td>
                      <td className="py-3 px-4">{row.trading_days}</td>
                      <td className="py-3 px-4 text-amber-300 font-semibold">${row.mean_usd.toLocaleString()}</td>
                      <td className="py-3 px-4">${row.std_dev_usd.toLocaleString()}</td>
                      <td className="py-3 px-4 text-rose-400">${row.min_usd.toLocaleString()}</td>
                      <td className="py-3 px-4 text-emerald-400">${row.max_usd.toLocaleString()}</td>
                      <td className={`py-3 px-4 font-bold ${row.annual_return_pct >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {row.annual_return_pct > 0 ? '+' : ''}{row.annual_return_pct}%
                      </td>
                      <td className="py-3 px-4 text-amber-300">{row.annualized_volatility_pct}%</td>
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
