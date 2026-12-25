import React from 'react';
import { Coins, ShieldAlert, Database, Cpu, ExternalLink } from 'lucide-react';

export default function Footer({ setActiveTab }) {
  return (
    <footer className="bg-[#05080f] border-t border-amber-500/20 text-slate-400 mt-20 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          
          {/* Brand Col */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-amber-700 flex items-center justify-center">
                <Coins className="w-4 h-4 text-black" />
              </div>
              <span className="text-base font-bold text-white tracking-wide">
                Gold<span className="gold-gradient-text">Vision</span>
              </span>
            </div>
            <p className="text-slate-400 leading-relaxed text-xs">
              Professional financial analytics and machine learning price forecasting engine for precious metals.
              Designed for market researchers, analysts, and institutional investors.
            </p>
          </div>

          {/* Quick Navigation */}
          <div>
            <h4 className="text-amber-400 font-semibold mb-3 tracking-wider uppercase text-[11px]">Platform Modules</h4>
            <ul className="space-y-2">
              {['home', 'live', 'historical', 'eda', 'prediction', 'insights', 'about'].map((id) => (
                <li key={id}>
                  <button
                    onClick={() => setActiveTab(id)}
                    className="capitalize hover:text-amber-300 transition-colors"
                  >
                    {id === 'eda' ? 'Exploratory EDA' : id === 'live' ? 'Live Gold Terminal' : id}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Data Sources & Stack */}
          <div>
            <h4 className="text-amber-400 font-semibold mb-3 tracking-wider uppercase text-[11px]">Architecture Stack</h4>
            <ul className="space-y-2 text-slate-400">
              <li className="flex items-center space-x-2">
                <Database className="w-3.5 h-3.5 text-amber-500/80" />
                <span>COMEX GC=F & SQLite ORM</span>
              </li>
              <li className="flex items-center space-x-2">
                <Cpu className="w-3.5 h-3.5 text-amber-500/80" />
                <span>FastAPI Async Python 3.14</span>
              </li>
              <li className="flex items-center space-x-2">
                <ExternalLink className="w-3.5 h-3.5 text-amber-500/80" />
                <span>Scikit-Learn ML Engines</span>
              </li>
              <li className="flex items-center space-x-2">
                <Coins className="w-3.5 h-3.5 text-amber-500/80" />
                <span>Vite + React + Tailwind CSS</span>
              </li>
            </ul>
          </div>

          {/* Academic Disclaimer */}
          <div className="p-4 rounded-xl bg-[#0b1220] border border-amber-500/20 space-y-2">
            <div className="flex items-center space-x-1.5 text-amber-400 font-semibold">
              <ShieldAlert className="w-4 h-4" />
              <span>Academic Project Notice</span>
            </div>
            <p className="text-slate-400 leading-normal text-[11px]">
              GoldVision is an academic analytical simulation. Machine learning models produce probabilistic estimations.
              Predictions do not constitute financial or investment advice.
            </p>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-slate-400">
          <p>© {new Date().getFullYear()} GoldVision Platform. Developed for Data Analytics & ML Engineering.</p>
          <div className="flex items-center space-x-4 mt-4 sm:mt-0">
            <span>24K (99.9%)</span>
            <span>•</span>
            <span>22K (91.6%)</span>
            <span>•</span>
            <span>18K (75.0%)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
