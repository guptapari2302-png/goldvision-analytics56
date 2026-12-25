import React from 'react';
import { 
  TrendingUp, 
  ArrowRight, 
  Coins, 
  ShieldCheck, 
  Activity, 
  BrainCircuit, 
  BarChart3, 
  DollarSign, 
  Clock, 
  Scale, 
  Sparkles,
  Layers,
  ChevronRight
} from 'lucide-react';
import MetricCard from '../components/MetricCard';
import PurityCalculator from '../components/PurityCalculator';

export default function Home({ liveData, summaryData, currency, setCurrency, setActiveTab, loadingLive = false, apiError = null }) {
  const isPos = liveData ? liveData.daily_change >= 0 : true;
  const hasLive = Boolean(liveData && typeof liveData.price_usd_oz === 'number');
  const formatNum = (val, decimals = 2) =>
    typeof val === 'number' && !Number.isNaN(val)
      ? val.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
      : null;
  const placeholder = loadingLive ? 'Loading...' : '--';

  return (
    <div className="space-y-16">
      
      {/* Hero Section */}
      <section className="relative rounded-3xl overflow-hidden border border-amber-500/25 bg-gradient-to-b from-[#0e172a]/95 via-[#0a0f1d]/90 to-[#070b14] p-8 sm:p-12 lg:p-16 gold-glow">
        
        {/* Background Overlay with Unsplash Gold Bullion */}
        <div 
          className="absolute inset-0 opacity-15 bg-cover bg-center pointer-events-none mix-blend-luminosity"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1610375461246-83df859d849d?auto=format&fit=crop&w=1920&q=80')`,
          }}
        />

        {/* Ambient Gold Radial Gradients */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 -mb-24 w-80 h-80 bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-4xl space-y-6">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-semibold tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>INSTITUTIONAL PRECIOUS METALS INTELLIGENCE</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight">
            Understand Gold. <br />
            <span className="gold-gradient-text">Predict the Future.</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            GoldVision integrates real-time global commodity feeds, ten years of econometric data,
            and machine learning regression models to provide institutional-grade analytics,
            purity pricing, and probabilistic price forecasting.
          </p>

          <div className="flex flex-wrap gap-4 pt-4">
            <button
              onClick={() => setActiveTab('live')}
              className="flex items-center space-x-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 text-black font-bold text-sm shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 hover:scale-[1.02] transition-all"
            >
              <Activity className="w-4 h-4" />
              <span>Explore Live Market</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>

            <button
              onClick={() => setActiveTab('prediction')}
              className="flex items-center space-x-2 px-6 py-3.5 rounded-xl bg-[#111827] hover:bg-[#1a2336] text-amber-300 font-semibold text-sm border border-amber-500/30 hover:border-amber-500/60 transition-all"
            >
              <BrainCircuit className="w-4 h-4 text-amber-400" />
              <span>Predict Gold Price</span>
            </button>

            <button
              onClick={() => setActiveTab('eda')}
              className="flex items-center space-x-2 px-6 py-3.5 rounded-xl bg-slate-900/60 hover:bg-slate-800 text-slate-300 font-medium text-sm border border-slate-800 transition-all"
            >
              <BarChart3 className="w-4 h-4 text-slate-400" />
              <span>Exploratory EDA</span>
            </button>
          </div>
        </div>

        {/* Live Market Bar inside Hero */}
        {liveData && (
          <div className="relative z-10 mt-12 pt-8 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <span className="text-[11px] text-slate-400 uppercase font-mono block">Spot Benchmark</span>
              <span className="text-lg sm:text-xl font-bold font-mono text-white">
                {currency === 'USD' ? `$${liveData.price_usd_oz.toLocaleString()}/oz` : `₹${liveData.price_inr_gram_24k.toLocaleString()}/g`}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 uppercase font-mono block">24-Hour Change</span>
              <span className={`text-lg sm:text-xl font-bold font-mono ${isPos ? 'text-emerald-400' : 'text-rose-400'}`}>
                {isPos ? '+' : ''}{liveData.daily_change} ({isPos ? '+' : ''}{liveData.daily_pct_change}%)
              </span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 uppercase font-mono block">Market Feed</span>
              <span className="text-sm font-semibold text-amber-400 font-mono flex items-center mt-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 mr-2 animate-ping" />
                {liveData.market_status}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 uppercase font-mono block">Last Telemetry</span>
              <span className="text-xs text-slate-300 font-mono block mt-1 truncate" title={liveData.last_updated}>
                {liveData.last_updated}
              </span>
            </div>
          </div>
        )}
      </section>

      {/* Primary Market Cards: 24K, 22K, 18K & Spot */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight flex items-center space-x-2">
              <Coins className="w-6 h-6 text-amber-400" />
              <span>Live Gold Prices by Purity Grade</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Real-time spot rates formatted in {currency === 'USD' ? 'USD ($)' : 'INR (₹)'}. Toggle currency in top navigation.
            </p>
          </div>

          <div className="flex items-center space-x-2 text-xs text-slate-400 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>
              Updated: {hasLive ? liveData.last_updated : loadingLive ? 'Connecting...' : 'Backend unavailable'}
            </span>
          </div>
        </div>

        {!hasLive && apiError && (
          <div className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-500/40 text-amber-200 text-xs">
            <strong>Live Feed Notice:</strong> {apiError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* 24K Card */}
          <MetricCard
            title="24K Pure Gold"
            value={
              !hasLive
                ? placeholder
                : currency === 'USD'
                ? `$${formatNum(liveData.price_usd_gram)}/g`
                : `₹${formatNum(liveData.price_inr_gram_24k)}/g`
            }
            subtitle={
              !hasLive
                ? (loadingLive ? 'Fetching live quote' : 'Waiting for API')
                : currency === 'USD'
                ? `$${formatNum(liveData.price_usd_oz)}/oz`
                : `₹${formatNum(liveData.price_inr_gram_24k * 10, 0)}/10g`
            }
            change={hasLive ? liveData.daily_pct_change : undefined}
            changeType={isPos ? 'positive' : 'negative'}
            icon={Coins}
            badge="99.9% PURE"
            tooltip="Pure investment bullion grade with no alloy metals."
          />

          {/* 22K Card */}
          <MetricCard
            title="22K Standard Gold"
            value={
              !hasLive
                ? placeholder
                : currency === 'USD'
                ? `$${formatNum(liveData.price_usd_gram * (22 / 24))}/g`
                : `₹${formatNum(liveData.price_inr_gram_22k)}/g`
            }
            subtitle={
              !hasLive
                ? (loadingLive ? 'Fetching live quote' : 'Waiting for API')
                : currency === 'USD'
                ? 'Jewellery Standard'
                : `₹${formatNum(liveData.price_inr_gram_22k * 10, 0)}/10g`
            }
            change={hasLive ? liveData.daily_pct_change : undefined}
            changeType={isPos ? 'positive' : 'negative'}
            icon={ShieldCheck}
            badge="91.6% PURITY"
            tooltip="Traditional jewellery grade alloyed with copper/silver for strength."
          />

          {/* 18K Card */}
          <MetricCard
            title="18K Modern Gold"
            value={
              !hasLive
                ? placeholder
                : currency === 'USD'
                ? `$${formatNum(liveData.price_usd_gram * (18 / 24))}/g`
                : `₹${formatNum(liveData.price_inr_gram_18k)}/g`
            }
            subtitle={
              !hasLive
                ? (loadingLive ? 'Fetching live quote' : 'Waiting for API')
                : currency === 'USD'
                ? 'Diamond Jewellery'
                : `₹${formatNum(liveData.price_inr_gram_18k * 10, 0)}/10g`
            }
            change={hasLive ? liveData.daily_pct_change : undefined}
            changeType={isPos ? 'positive' : 'negative'}
            icon={Scale}
            badge="75.0% PURITY"
            tooltip="Commonly used for stone-studded and luxury designer jewellery."
          />

          {/* Spot Futures / Benchmark */}
          <MetricCard
            title="COMEX Spot (USD/oz)"
            value={hasLive ? `$${formatNum(liveData.price_usd_oz)}` : placeholder}
            subtitle={
              hasLive
                ? `USD/INR: ₹${formatNum(liveData.usd_inr_rate)}`
                : (loadingLive ? 'Fetching FX rate' : 'Waiting for API')
            }
            change={hasLive ? liveData.daily_pct_change : undefined}
            changeType={isPos ? 'positive' : 'negative'}
            icon={DollarSign}
            badge="GLOBAL BENCHMARK"
            tooltip="New York COMEX gold futures active contract price per troy ounce."
          />
        </div>

        {/* Purity Disclaimer Notice */}
        <div className="p-4 rounded-xl bg-[#090e1c] border border-amber-500/20 text-slate-400 text-xs flex items-start space-x-3">
          <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-amber-300">Purity Estimation Methodology:</strong> 22K (91.67%) and 18K (75.0%) prices are analytically estimated from the global 24K spot bullion price. Retail jeweler showroom rates typically include retail making charges (typically 6%–18%), local hallmark inspection fees, and government taxes (such as 3% GST in India).
          </p>
        </div>
      </section>

      {/* Interactive Purity Calculator */}
      <section>
        <PurityCalculator liveData={liveData} defaultCurrency={currency} />
      </section>

      {/* Platform Core Capabilities Showcase */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-semibold text-amber-400 tracking-wider uppercase font-mono">
            ANALYTICAL MODULES
          </span>
          <h2 className="text-3xl font-bold text-white">Full-Stack Data Science & Market Intelligence</h2>
          <p className="text-slate-400 text-xs">
            Engineered from ground up with clean machine learning pipelines and real commodity data.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1 */}
          <div 
            onClick={() => setActiveTab('live')}
            className="cursor-pointer bg-[#0b1220] rounded-2xl p-6 border border-amber-500/20 hover:border-amber-500/50 gold-border-glow transition-all group"
          >
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 mb-4 group-hover:scale-110 transition-transform">
              <Activity className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2 group-hover:text-amber-300 transition-colors">
              Live Price Telemetry
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Continuous live polling from COMEX futures and global spot APIs with daily high/low channels, spread calculation, and responsive chart ranges.
            </p>
            <div className="flex items-center text-xs font-semibold text-amber-400 space-x-1 group-hover:translate-x-1 transition-transform">
              <span>Open Live Dashboard</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>

          {/* Card 2 */}
          <div 
            onClick={() => setActiveTab('eda')}
            className="cursor-pointer bg-[#0b1220] rounded-2xl p-6 border border-amber-500/20 hover:border-amber-500/50 gold-border-glow transition-all group"
          >
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 mb-4 group-hover:scale-110 transition-transform">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2 group-hover:text-amber-300 transition-colors">
              Exploratory Data Analysis
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Statistical moments, skewness, kurtosis, IQR outlier audits, price distribution histograms, and multi-factor Pearson correlation heatmaps.
            </p>
            <div className="flex items-center text-xs font-semibold text-amber-400 space-x-1 group-hover:translate-x-1 transition-transform">
              <span>Explore EDA Findings</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>

          {/* Card 3 */}
          <div 
            onClick={() => setActiveTab('prediction')}
            className="cursor-pointer bg-[#0b1220] rounded-2xl p-6 border border-amber-500/20 hover:border-amber-500/50 gold-border-glow transition-all group"
          >
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 mb-4 group-hover:scale-110 transition-transform">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2 group-hover:text-amber-300 transition-colors">
              Machine Learning Prediction
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Rigorous time-series forecasting using Linear Regression and differenced Random Forest. Features 7-day and 30-day confidence intervals.
            </p>
            <div className="flex items-center text-xs font-semibold text-amber-400 space-x-1 group-hover:translate-x-1 transition-transform">
              <span>View Predictions</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>

        </div>
      </section>

      {/* Visual Showcase: Physical Gold Bullion */}
      <section className="rounded-2xl overflow-hidden border border-amber-500/20 bg-[#090f1d] grid grid-cols-1 lg:grid-cols-2">
        <div className="p-8 sm:p-12 flex flex-col justify-center space-y-4">
          <div className="inline-flex items-center space-x-2 text-xs font-mono font-semibold text-amber-400 uppercase">
            <Coins className="w-4 h-4" />
            <span>COMMODITY RESERVE ATTRIBUTES</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
            The World’s Premier Store of Value for 5,000 Years
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Unlike fiat currencies that suffer debasement through expansionary monetary policies, physical gold maintains unforgeable scarcity. Central banks globally added over 1,000 metric tonnes annually to sovereign reserves in recent years, demonstrating enduring institutional confidence.
          </p>
          <div className="pt-2 flex items-center space-x-4 text-xs font-mono text-amber-300">
            <div>
              <span className="block text-xl font-bold text-white">31.1035 g</span>
              <span className="text-slate-400">1 Troy Ounce</span>
            </div>
            <div className="h-8 w-px bg-slate-700" />
            <div>
              <span className="block text-xl font-bold text-white">99.99%</span>
              <span className="text-slate-400">London Good Delivery</span>
            </div>
            <div className="h-8 w-px bg-slate-700" />
            <div>
              <span className="block text-xl font-bold text-white">0%</span>
              <span className="text-slate-400">Default Risk</span>
            </div>
          </div>
        </div>
        <div className="relative min-h-[260px] lg:min-h-full">
          <img
            src="https://images.unsplash.com/photo-1610375461246-83df859d849d?auto=format&fit=crop&w=1200&q=80"
            alt="Gold bullion bars in vault"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#090f1d] via-transparent to-transparent"></div>
        </div>
      </section>

    </div>
  );
}
