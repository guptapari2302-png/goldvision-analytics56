import React from 'react';
import { ArrowUpRight, ArrowDownRight, Activity, DollarSign, Scale, Globe2 } from 'lucide-react';

export default function GoldPriceTicker({ liveData, currency }) {
  if (!liveData) return null;

  const isPositive = liveData.daily_change >= 0;

  const items = [
    {
      label: 'Spot Gold (USD/oz)',
      value: `$${liveData.price_usd_oz.toLocaleString()}`,
      change: `${isPositive ? '+' : ''}${liveData.daily_change} (${isPositive ? '+' : ''}${liveData.daily_pct_change}%)`,
      isPos: isPositive,
    },
    {
      label: '24K Pure Gold (INR/g)',
      value: `₹${liveData.price_inr_gram_24k.toLocaleString()}`,
      change: '99.9% Purity',
      isPos: true,
    },
    {
      label: '22K Jewellery (INR/g)',
      value: `₹${liveData.price_inr_gram_22k.toLocaleString()}`,
      change: '91.6% Purity',
      isPos: true,
    },
    {
      label: '18K Standard (INR/g)',
      value: `₹${liveData.price_inr_gram_18k.toLocaleString()}`,
      change: '75.0% Purity',
      isPos: true,
    },
    {
      label: 'USD / INR Rate',
      value: `₹${liveData.usd_inr_rate.toFixed(2)}`,
      change: 'Forex Spot',
      isPos: true,
    },
    {
      label: 'Day High / Low (USD)',
      value: `$${liveData.high_usd || liveData.price_usd_oz} / $${liveData.low_usd || liveData.price_usd_oz}`,
      change: 'Session Range',
      isPos: true,
    },
    {
      label: 'Market State',
      value: liveData.market_status,
      change: liveData.is_live ? 'Live Data Feed' : 'Cached Benchmark',
      isPos: liveData.is_live,
    },
  ];

  return (
    <div className="bg-[#05080f] border-b border-amber-500/15 overflow-hidden py-2.5">
      <div className="max-w-7xl mx-auto px-4 flex items-center space-x-6 overflow-x-auto no-scrollbar scroll-smooth">
        <div className="flex items-center space-x-2 text-[11px] font-mono text-amber-400 font-semibold uppercase tracking-wider shrink-0 bg-amber-500/10 px-2.5 py-1 rounded border border-amber-500/20">
          <Activity className="w-3.5 h-3.5 animate-pulse" />
          <span>MARKET TICKER</span>
        </div>

        <div className="flex items-center space-x-8 shrink-0">
          {items.map((item, idx) => (
            <div key={idx} className="flex items-center space-x-2 text-xs shrink-0">
              <span className="text-slate-400 font-medium">{item.label}:</span>
              <span className="text-white font-mono font-bold">{item.value}</span>
              <span
                className={`flex items-center text-[11px] font-mono font-semibold px-1.5 py-0.5 rounded ${
                  item.isPos
                    ? 'text-emerald-400 bg-emerald-950/50'
                    : 'text-rose-400 bg-rose-950/50'
                }`}
              >
                {item.isPos ? <ArrowUpRight className="w-3 h-3 mr-0.5" /> : <ArrowDownRight className="w-3 h-3 mr-0.5" />}
                {item.change}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
