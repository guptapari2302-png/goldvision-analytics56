import React from 'react';
import { 
  Info, 
  Code2, 
  Cpu, 
  Database, 
  Server, 
  ShieldCheck, 
  Sparkles, 
  Layers, 
  CheckCircle2, 
  BookOpen, 
  Terminal, 
  ExternalLink 
} from 'lucide-react';

export default function AboutProject() {
  return (
    <div className="space-y-12 max-w-5xl mx-auto">
      
      {/* Page Header */}
      <div className="pb-4 border-b border-amber-500/20">
        <div className="flex items-center space-x-2 text-xs font-mono font-semibold text-amber-400 uppercase tracking-widest mb-1">
          <Info className="w-4 h-4" />
          <span>ACADEMIC CAPSTONE SPECIFICATION</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          About the GoldVision Project
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          A Data Analytics & Machine Learning Academic Platform engineered for institutional commodity intelligence.
        </p>
      </div>

      {/* Abstract Card */}
      <section className="bg-[#0b1220] rounded-2xl p-6 sm:p-8 border border-amber-500/20 gold-border-glow space-y-4">
        <div className="flex items-center space-x-2 text-amber-400 font-bold text-sm uppercase font-mono">
          <Sparkles className="w-4 h-4" />
          <span>Project Abstract & Academic Objectives</span>
        </div>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          <strong>GoldVision</strong> is a full-stack financial technology application developed to explore econometric time-series modeling, automated data cleaning pipelines, and supervised machine learning forecasting on gold bullion assets. The project synthesizes ten years of historical COMEX futures observations and live market telemetries to offer transparent mathematical analysis, interactive parametric visualizations, and multi-step recursive price predictions.
        </p>
      </section>

      {/* System Architecture Diagram */}
      <section className="bg-[#0b1220] rounded-2xl p-6 sm:p-8 border border-slate-800 space-y-6">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center space-x-2">
            <Layers className="w-5 h-5 text-amber-400" />
            <span>End-to-End System Architecture</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Decoupled microservice architecture separating client-side rendering from asynchronous Python computation.
          </p>
        </div>

        {/* Architecture Flow Diagram */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono">
          
          {/* Layer 1: Ingestion */}
          <div className="p-4 rounded-xl bg-[#070b14] border border-amber-500/20 space-y-2">
            <span className="text-[10px] text-amber-400 font-bold uppercase block">1. Ingestion Layer</span>
            <h3 className="font-bold text-white text-sm">Data Providers</h3>
            <ul className="text-slate-400 space-y-1 text-[11px]">
              <li>• COMEX Gold Futures (GC=F)</li>
              <li>• Forex Spot USD/INR (USDINR=X)</li>
              <li>• GoldAPI.io / Metals-API</li>
              <li>• 10-Yr Historical CSV Data</li>
            </ul>
          </div>

          {/* Layer 2: Cleaning & Storage */}
          <div className="p-4 rounded-xl bg-[#070b14] border border-amber-500/20 space-y-2">
            <span className="text-[10px] text-amber-400 font-bold uppercase block">2. Persistence & EDA</span>
            <h3 className="font-bold text-white text-sm">Pipeline Engine</h3>
            <ul className="text-slate-400 space-y-1 text-[11px]">
              <li>• SQLite & SQLAlchemy ORM</li>
              <li>• Pandas Cleaning & Imputation</li>
              <li>• IQR Outlier Audit Filter</li>
              <li>• SciPy Parametric Moments</li>
            </ul>
          </div>

          {/* Layer 3: Machine Learning */}
          <div className="p-4 rounded-xl bg-[#070b14] border border-amber-500/20 space-y-2">
            <span className="text-[10px] text-amber-400 font-bold uppercase block">3. Machine Learning</span>
            <h3 className="font-bold text-white text-sm">Forecasting Models</h3>
            <ul className="text-slate-400 space-y-1 text-[11px]">
              <li>• Linear Regression (Level)</li>
              <li>• Random Forest (Differenced)</li>
              <li>• Chronological Split (No Leakage)</li>
              <li>• 95% Expanding Fan Bounds</li>
            </ul>
          </div>

          {/* Layer 4: Client Presentation */}
          <div className="p-4 rounded-xl bg-[#070b14] border border-amber-500/20 space-y-2">
            <span className="text-[10px] text-amber-400 font-bold uppercase block">4. UI / UX Interface</span>
            <h3 className="font-bold text-white text-sm">React 18 + Vite</h3>
            <ul className="text-slate-400 space-y-1 text-[11px]">
              <li>• Tailwind CSS Modern Theme</li>
              <li>• Recharts Interactive Charts</li>
              <li>• Real-time Polling & Ticker</li>
              <li>• Purity Calculator & USD/INR</li>
            </ul>
          </div>

        </div>
      </section>

      {/* Machine Learning Methodology & Guardrails */}
      <section className="bg-[#0b1220] rounded-2xl p-6 sm:p-8 border border-slate-800 space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center space-x-2">
          <Cpu className="w-5 h-5 text-amber-400" />
          <span>Core Machine Learning Methodology & Academic Innovations</span>
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-300 leading-relaxed font-mono">
          <div className="p-4 rounded-xl bg-[#070b14] border border-slate-800 space-y-2">
            <h4 className="font-bold text-amber-400 text-sm">1. Zero-Lookahead Chronological Splitting</h4>
            <p>
              In traditional machine learning, data is randomly shuffled into k-folds. However, doing so with financial time-series causes catastrophic data leakage (predicting yesterday based on tomorrow). GoldVision enforces strict chronological splitting (first 80% train, last 20% test).
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#070b14] border border-slate-800 space-y-2">
            <h4 className="font-bold text-amber-400 text-sm">2. Tree Extrapolation & Differencing</h4>
            <p>
              Decision trees cannot extrapolate values outside their historical training ranges. Because gold experienced unprecedented rallies in 2024–2026, raw tree regressors clip at the maximum training threshold. GoldVision solves this by training Random Forest on 1-step returns (differencing), enabling it to reach an impressive <strong>0.985 R² score</strong>.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#070b14] border border-slate-800 space-y-2">
            <h4 className="font-bold text-amber-400 text-sm">3. Dynamic Feature Engineering</h4>
            <p>
              Features include 1, 2, 3, 7, 14, and 30-day autoregressive lags, 7/30/50-day rolling moving averages, 7-day rolling historical volatility, and calendar cyclical indicators (quarter, day of week, month).
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#070b14] border border-slate-800 space-y-2">
            <h4 className="font-bold text-amber-400 text-sm">4. Statistical Fan Uncertainty Intervals</h4>
            <p>
              Future price forecasts explicitly compute 95% confidence bands using empirical residual standard error scaled by horizon step: <code className="text-amber-300">σ * √(1 + 0.06 * step)</code>.
            </p>
          </div>
        </div>
      </section>

      {/* Tech Stack Table */}
      <section className="bg-[#0b1220] rounded-2xl p-6 sm:p-8 border border-slate-800 space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center space-x-2">
          <Code2 className="w-5 h-5 text-amber-400" />
          <span>Technology Stack Specifications</span>
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#070b14] text-amber-400 uppercase text-[11px] border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Component</th>
                <th className="py-3 px-4">Technology</th>
                <th className="py-3 px-4">Role in Project</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-300">
              <tr>
                <td className="py-2.5 px-4 font-bold text-white">Frontend Framework</td>
                <td className="py-2.5 px-4 text-amber-300 font-semibold">React 18 & Vite</td>
                <td className="py-2.5 px-4 text-slate-400">High-performance SPA with fast HMR bundling</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-bold text-white">Styling System</td>
                <td className="py-2.5 px-4 text-amber-300 font-semibold">Tailwind CSS</td>
                <td className="py-2.5 px-4 text-slate-400">Dark navy financial terminal aesthetics & gold accents</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-bold text-white">Data Visualization</td>
                <td className="py-2.5 px-4 text-amber-300 font-semibold">Recharts</td>
                <td className="py-2.5 px-4 text-slate-400">Interactive SVG area, line, bar, and fan charts</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-bold text-white">Backend Server</td>
                <td className="py-2.5 px-4 text-amber-300 font-semibold">FastAPI & Uvicorn</td>
                <td className="py-2.5 px-4 text-slate-400">Asynchronous high-throughput Python API</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-bold text-white">Machine Learning</td>
                <td className="py-2.5 px-4 text-amber-300 font-semibold">Scikit-learn</td>
                <td className="py-2.5 px-4 text-slate-400">Linear Regression & Random Forest regressors</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-bold text-white">Data Processing</td>
                <td className="py-2.5 px-4 text-amber-300 font-semibold">Pandas, NumPy, SciPy</td>
                <td className="py-2.5 px-4 text-slate-400">Cleaning, deduplication, moving averages, statistical moments</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-bold text-white">Database</td>
                <td className="py-2.5 px-4 text-amber-300 font-semibold">SQLite & SQLAlchemy</td>
                <td className="py-2.5 px-4 text-slate-400">Persistent historical sessions and model evaluation storage</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

    </div>
  );
}
