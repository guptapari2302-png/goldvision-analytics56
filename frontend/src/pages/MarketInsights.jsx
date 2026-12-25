import React, { useState } from 'react';
import { 
  BookOpen, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Scale, 
  Globe2, 
  ShieldCheck, 
  Sparkles,
  HelpCircle,
  Landmark,
  Pickaxe,
  Gem,
  Flame,
  ArrowRight
} from 'lucide-react';

export default function MarketInsights() {
  const [selectedFactor, setSelectedFactor] = useState('inflation');

  const macroFactors = [
    {
      id: 'inflation',
      title: 'Inflation & Purchasing Power Debasement',
      short: 'Inflation Hedge',
      icon: Flame,
      summary: 'When fiat currencies lose purchasing power due to expansionary money supply, gold acts as the definitive store of value.',
      detail: 'Unlike paper currency, which central banks can print in unlimited quantities, physical gold possesses natural geological scarcity. Historically, during periods of stagflation and high CPI prints (such as the 1970s and 2021–2024), gold rallies strongly as investors reallocate capital from depreciating cash and negative real-yield bonds into precious metals.',
      impact: 'Bullish (+)',
      image: 'https://images.unsplash.com/photo-1580519542036-c47de6196ba5?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'usd',
      title: 'US Dollar Index (DXY) & Currency Moves',
      short: 'Dollar Dynamics',
      icon: DollarSign,
      summary: 'Because COMEX gold is denominated globally in USD, an inverse relationship exists between the Greenback and bullion.',
      detail: 'When the US Dollar strengthens, gold becomes more expensive for holders of international currencies (such as Euro, INR, or Yen), which tends to dampen non-dollar physical demand. Conversely, when the Dollar weakens or faces sovereign debt concerns, gold experiences sharp rallies as a non-sovereign monetary alternative.',
      impact: 'Inverse Correlation (-)',
      image: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'central_banks',
      title: 'Sovereign Central Bank Reserve Diversification',
      short: 'Central Banks',
      icon: Landmark,
      summary: 'Central banks in Asia, the Middle East, and Europe have purchased record tonnages of bullion to de-risk reserves.',
      detail: 'Following the weaponization of SWIFT financial sanctions and the freezing of foreign reserves in 2022, sovereign nations accelerated "de-dollarization" by converting foreign reserves into unseizable physical bullion stored inside domestic vaults. In 2022–2025, central banks bought over 1,000 metric tonnes each year, establishing a structural price floor.',
      impact: 'Strongly Bullish (+)',
      image: 'https://images.unsplash.com/photo-1610375461246-83df859d849d?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'interest_rates',
      title: 'Real Interest Rates & Federal Reserve Policy',
      short: 'Interest Rates',
      icon: Scale,
      summary: 'Gold yields no dividend or coupon; thus, opportunity cost drops dramatically when real interest rates fall.',
      detail: 'The true driver of bullion is not nominal interest rates, but "Real Yields" (Nominal Interest Rate minus Expected Inflation). When real yields turn negative, holding cash guarantees a loss in purchasing power, causing institutional capital to flood into gold. When central banks initiate rate-cutting cycles, gold typically enters strong multi-year bull markets.',
      impact: 'Inverse to Real Yields',
      image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'geopolitics',
      title: 'Geopolitical Conflicts & Safe-Haven Flights',
      short: 'Geopolitical Risk',
      icon: Globe2,
      summary: 'War, regional instability, and trade disputes trigger immediate safe-haven institutional flight into bullion.',
      detail: 'Physical gold carries zero counterparty credit risk and cannot default. During crises—such as international conflicts, supply chain embargoes, and banking collapses (e.g. SVB & Credit Suisse in 2023)—investors seek the liquidity and sovereign independence of physical precious metals.',
      impact: 'Bullish (+)',
      image: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'supply_demand',
      title: 'Mining Scarcity & Global Jewellery Consumption',
      short: 'Supply & Demand',
      icon: Pickaxe,
      summary: 'Deep mine production is capital intensive with peak ore grade decline, while Indian & Chinese consumption remains robust.',
      detail: 'All the gold ever mined in human history would fit into a cube roughly 22 meters on each side. Mining all-in sustaining costs (AISC) have surged beyond $1,400/oz due to labor, fuel, and environmental permitting. Meanwhile, cultural demand in India (Dhanteras/Diwali/Weddings) and China creates massive seasonal consumption floors.',
      impact: 'Fundamental Floor',
      image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80',
    },
  ];

  const currentFactor = macroFactors.find((f) => f.id === selectedFactor) || macroFactors[0];

  return (
    <div className="space-y-16">
      
      {/* Page Header */}
      <div className="pb-4 border-b border-amber-500/20">
        <div className="flex items-center space-x-2 text-xs font-mono font-semibold text-amber-400 uppercase tracking-widest mb-1">
          <BookOpen className="w-4 h-4" />
          <span>MACROECONOMIC KNOWLEDGE BASE</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          Gold Market Insights & Economic Dynamics
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Understand the fundamental macroeconomic forces, sovereign reserves, and geopolitical catalysts governing gold prices.
        </p>
      </div>

      {/* Interactive Drivers Explorer */}
      <section className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <span>The Six Pillars Driving Global Gold Prices</span>
          </h2>
          <p className="text-xs text-slate-400">
            Select a pillar to explore econometric mechanics and empirical historical impacts.
          </p>
        </div>

        {/* Pillar Selection Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {macroFactors.map((factor) => {
            const Icon = factor.icon;
            const isSelected = selectedFactor === factor.id;
            return (
              <button
                key={factor.id}
                onClick={() => setSelectedFactor(factor.id)}
                className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-lg shadow-amber-500/10'
                    : 'bg-[#0b1220] border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <Icon className={`w-5 h-5 mb-2 ${isSelected ? 'text-amber-400' : 'text-slate-400'}`} />
                <span className="text-xs font-bold font-mono">{factor.short}</span>
              </button>
            );
          })}
        </div>

        {/* Selected Factor Deep-Dive Card */}
        <div className="bg-[#0b1220] rounded-2xl border border-amber-500/30 overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-2xl gold-border-glow">
          <div className="lg:col-span-7 p-6 sm:p-8 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center space-x-2 text-xs font-mono text-amber-400">
                <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 uppercase font-semibold">
                  Impact: {currentFactor.impact}
                </span>
              </div>
              <h3 className="text-2xl font-bold text-white">{currentFactor.title}</h3>
              <p className="text-sm font-semibold text-amber-300/90 leading-relaxed">
                {currentFactor.summary}
              </p>
              <p className="text-xs text-slate-300 leading-relaxed pt-2 border-t border-slate-800">
                {currentFactor.detail}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono text-slate-400">
              <span>Macro Category: Econometric Fundamental</span>
              <span className="text-amber-400 font-semibold">GoldVision Research</span>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-full">
            <img
              src={currentFactor.image}
              alt={currentFactor.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#0b1220] via-transparent to-transparent"></div>
          </div>
        </div>
      </section>

      {/* Dedicated Section: "Why Gold Prices Rise and Fall?" */}
      <section className="bg-gradient-to-b from-[#0e172a] to-[#070b14] rounded-3xl p-8 sm:p-12 border border-amber-500/20 space-y-8">
        <div className="max-w-3xl space-y-2">
          <span className="text-xs font-mono font-semibold text-amber-400 uppercase tracking-widest">
            EDUCATIONAL GUIDE FOR INVESTORS & STUDENTS
          </span>
          <h2 className="text-3xl font-extrabold text-white">Why Do Gold Prices Rise and Fall?</h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Unlike stocks which derive valuation from corporate quarterly earnings, or fiat currencies backed by governments, gold is an elemental commodity whose valuation fluctuates based on a unique balance of fear, debasement, and opportunity cost.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Reasons Prices Rise */}
          <div className="bg-[#0b1220] p-6 rounded-2xl border border-emerald-500/30 space-y-4">
            <div className="flex items-center space-x-2 text-emerald-400 font-bold text-base">
              <TrendingUp className="w-5 h-5" />
              <span>Catalysts That Cause Gold to Rise</span>
            </div>
            <ul className="space-y-3 text-xs text-slate-300 font-mono">
              <li className="flex items-start space-x-2">
                <span className="text-emerald-400 font-bold">1.</span>
                <span><strong>Central Bank Interest Rate Cuts:</strong> Lower deposit yields reduce the opportunity cost of holding non-yielding bullion.</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-emerald-400 font-bold">2.</span>
                <span><strong>Accelerating Inflation & Deficit Spending:</strong> Rapid expansion of government debt erodes purchasing power of paper money.</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-emerald-400 font-bold">3.</span>
                <span><strong>Geopolitical Shocks & Military Conflicts:</strong> Heightened risk spurs flight into safe haven physical assets.</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-emerald-400 font-bold">4.</span>
                <span><strong>Weakening US Dollar:</strong> Makes gold more affordable for non-USD international buyers, driving global demand.</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-emerald-400 font-bold">5.</span>
                <span><strong>Sovereign Gold Reserves Stockpiling:</strong> Massive institutional purchases by BRICS+ nations create supply deficits.</span>
              </li>
            </ul>
          </div>

          {/* Reasons Prices Fall */}
          <div className="bg-[#0b1220] p-6 rounded-2xl border border-rose-500/30 space-y-4">
            <div className="flex items-center space-x-2 text-rose-400 font-bold text-base">
              <TrendingDown className="w-5 h-5" />
              <span>Catalysts That Cause Gold to Fall</span>
            </div>
            <ul className="space-y-3 text-xs text-slate-300 font-mono">
              <li className="flex items-start space-x-2">
                <span className="text-rose-400 font-bold">1.</span>
                <span><strong>Aggressive Interest Rate Hikes:</strong> High Treasury yields make government bonds more attractive than non-dividend assets.</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-rose-400 font-bold">2.</span>
                <span><strong>Surging US Dollar (Strong DXY):</strong> A surging dollar makes commodities priced in USD significantly more expensive worldwide.</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-rose-400 font-bold">3.</span>
                <span><strong>Economic Stability & High Growth:</strong> During peaceful economic booms, capital rotates from defensive gold into high-growth equities.</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-rose-400 font-bold">4.</span>
                <span><strong>Central Bank Gold Sales:</strong> Occasional reserve liquidations to stabilize sovereign currencies increase market supply.</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-rose-400 font-bold">5.</span>
                <span><strong>Decreased Consumer Demand:</strong> Discretionary jewellery buying contracts during prolonged recessions or extreme price spikes.</span>
              </li>
            </ul>
          </div>

        </div>
      </section>

      {/* Visual Infographic Gallery: Mining, Minting, and Trade */}
      <section className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <Gem className="w-5 h-5 text-amber-400" />
            <span>The Physical Lifecycle of Gold</span>
          </h2>
          <p className="text-xs text-slate-400">
            From deep geological extraction through London Good Delivery refining to jewelry hallmark.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl overflow-hidden border border-slate-800 bg-[#0b1220] group">
            <div className="h-48 overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=800&q=80"
                alt="Gold ore extraction"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="p-5 space-y-2">
              <h4 className="text-sm font-bold text-white">1. Extraction & Refining</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Modern hard-rock mines process several metric tonnes of ore to yield a single troy ounce of gold. Doré bars are sent to certified refineries like Argor-Heraeus and Valcambi to achieve 99.99% purity.
              </p>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-slate-800 bg-[#0b1220] group">
            <div className="h-48 overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1610375461246-83df859d849d?auto=format&fit=crop&w=800&q=80"
                alt="Institutional Bullion Bars"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="p-5 space-y-2">
              <h4 className="text-sm font-bold text-white">2. Vaulting & COMEX Settlement</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Refined 400-ounce bars (approx 12.5 kg) are stored in deep subterranean vaults in London, New York, and Zurich to back exchange-traded futures contracts and sovereign reserves.
              </p>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-slate-800 bg-[#0b1220] group">
            <div className="h-48 overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80"
                alt="Gold jewellery craftsmanship"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="p-5 space-y-2">
              <h4 className="text-sm font-bold text-white">3. Jewellery & Retail Hallmarking</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Pure gold is alloyed into 22K (91.6%) and 18K (75.0%) for durable artisanal jewelry, stamped with government laser hallmarking (BIS in India, Assay Offices in the UK).
              </p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
