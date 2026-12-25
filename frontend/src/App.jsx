import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import GoldPriceTicker from './components/GoldPriceTicker';
import Home from './pages/Home';
import LiveMarket from './pages/LiveMarket';
import HistoricalAnalysis from './pages/HistoricalAnalysis';
import EDA from './pages/EDA';
import Prediction from './pages/Prediction';
import MarketInsights from './pages/MarketInsights';
import AboutProject from './pages/AboutProject';
import { goldApi } from './services/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [currency, setCurrency] = useState('USD'); // 'USD' or 'INR'
  const [liveData, setLiveData] = useState(null);
  const [summaryData, setSummaryData] = useState(null);
  const [loadingLive, setLoadingLive] = useState(true);
  const [apiError, setApiError] = useState(null);

  // Initial fetch of live quote and summary
  useEffect(() => {
    async function initData() {
      try {
        setLoadingLive(true);
        setApiError(null);
        const [live, summary] = await Promise.all([
          goldApi.getLivePrice(),
          goldApi.getMarketSummary(),
        ]);
        setLiveData(live);
        setSummaryData(summary);
      } catch (err) {
        console.error('Initialization error:', err);
        setApiError('Unable to reach backend API. If hosted on Render free tier, it may be waking up (30–60s). Verify VITE_API_BASE_URL is set in Netlify.');
      } finally {
        setLoadingLive(false);
      }
    }
    initData();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#070b14] text-slate-100 font-sans selection:bg-amber-500/30 selection:text-amber-200">
      
      {/* Navigation Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currency={currency}
        setCurrency={setCurrency}
        liveData={liveData}
      />

      {/* Global Scrolling Live Market Ticker */}
      <GoldPriceTicker liveData={liveData} currency={currency} />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {activeTab === 'home' && (
          <Home
            liveData={liveData}
            summaryData={summaryData}
            currency={currency}
            setCurrency={setCurrency}
            setActiveTab={setActiveTab}
            loadingLive={loadingLive}
            apiError={apiError}
          />
        )}

        {activeTab === 'live' && (
          <LiveMarket
            currency={currency}
            setCurrency={setCurrency}
            initialLive={liveData}
          />
        )}

        {activeTab === 'historical' && (
          <HistoricalAnalysis
            currency={currency}
          />
        )}

        {activeTab === 'eda' && (
          <EDA
            currency={currency}
          />
        )}

        {activeTab === 'prediction' && (
          <Prediction
            currency={currency}
          />
        )}

        {activeTab === 'insights' && (
          <MarketInsights />
        )}

        {activeTab === 'about' && (
          <AboutProject />
        )}
      </main>

      {/* Footer */}
      <Footer setActiveTab={setActiveTab} />

    </div>
  );
}
