import React, { useState } from 'react';
import { Calculator, Sparkles, CheckCircle2, ShieldCheck, ArrowRight } from 'lucide-react';

export default function PurityCalculator({ liveData, defaultCurrency = 'INR' }) {
  const [weight, setWeight] = useState(10);
  const [unit, setUnit] = useState('grams'); // grams, ounces
  const [karat, setKarat] = useState(24);
  const [includeRetailAddons, setIncludeRetailAddons] = useState(false);
  const [makingChargePct, setMakingChargePct] = useState(10); // 10%
  const [gstPct, setGstPct] = useState(3); // 3% GST in India

  const usdPriceGram = liveData?.price_usd_gram || 116.83;
  const inrPriceGram24k = liveData?.price_inr_gram_24k || 9860.50;
  const usdRate = liveData?.usd_inr_rate || 84.4;

  const purityRatios = {
    24: 1.0,
    22: 22 / 24, // 0.9167
    18: 18 / 24, // 0.7500
    14: 14 / 24, // 0.5833
    10: 10 / 24, // 0.4167
  };

  const currentRatio = purityRatios[karat] || 1.0;
  const weightInGrams = unit === 'ounces' ? weight * 31.1034768 : weight;

  // Metal Base Value
  const baseValueUSD = weightInGrams * usdPriceGram * currentRatio;
  const baseValueINR = weightInGrams * inrPriceGram24k * currentRatio;

  // Making charges and GST
  const makingChargeINR = includeRetailAddons ? baseValueINR * (makingChargePct / 100) : 0;
  const makingChargeUSD = includeRetailAddons ? baseValueUSD * (makingChargePct / 100) : 0;

  const subtotalINR = baseValueINR + makingChargeINR;
  const subtotalUSD = baseValueUSD + makingChargeUSD;

  const taxINR = includeRetailAddons ? subtotalINR * (gstPct / 100) : 0;
  const taxUSD = includeRetailAddons ? subtotalUSD * (gstPct / 100) : 0;

  const totalINR = baseValueINR + makingChargeINR + taxINR;
  const totalUSD = baseValueUSD + makingChargeUSD + taxUSD;

  return (
    <div className="bg-[#0b1220]/90 rounded-2xl p-6 sm:p-8 border border-amber-500/20 gold-border-glow">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-800/80 mb-6 gap-4">
        <div>
          <div className="flex items-center space-x-2 text-amber-400 font-semibold text-xs tracking-wider uppercase mb-1">
            <Calculator className="w-4 h-4" />
            <span>Interactive Tool</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-white">Gold Valuation & Purity Calculator</h3>
          <p className="text-xs text-slate-400 mt-1">
            Calculate accurate intrinsic metal worth and retail jewellery estimates in real-time.
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs font-mono text-amber-300 bg-amber-500/10 px-3 py-1.5 rounded-lg border border-amber-500/20">
          <ShieldCheck className="w-4 h-4 text-amber-400" />
          <span>Hallmark BIS Standards</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Input Parameters */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Weight & Unit */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Asset Weight & Unit
            </label>
            <div className="flex items-center space-x-3">
              <input
                type="number"
                min="0.1"
                step="0.5"
                value={weight}
                onChange={(e) => setWeight(Math.max(0.1, parseFloat(e.target.value) || 0))}
                className="flex-1 bg-[#070b14] border border-slate-700 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl px-4 py-2.5 text-white font-mono font-bold text-lg outline-none"
              />
              <div className="flex bg-[#070b14] p-1 rounded-xl border border-slate-700">
                <button
                  type="button"
                  onClick={() => setUnit('grams')}
                  className={`px-3 py-2 text-xs font-semibold rounded-lg transition-all ${
                    unit === 'grams' ? 'bg-amber-500 text-black shadow' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Grams (g)
                </button>
                <button
                  type="button"
                  onClick={() => setUnit('ounces')}
                  className={`px-3 py-2 text-xs font-semibold rounded-lg transition-all ${
                    unit === 'ounces' ? 'bg-amber-500 text-black shadow' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Troy Oz (oz)
                </button>
              </div>
            </div>
          </div>

          {/* Karat Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Select Gold Purity (Karats)
            </label>
            <div className="grid grid-cols-5 gap-2">
              {[24, 22, 18, 14, 10].map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKarat(k)}
                  className={`py-2.5 rounded-xl text-center border transition-all ${
                    karat === k
                      ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-md font-bold'
                      : 'bg-[#070b14] border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <span className="block text-sm">{k}K</span>
                  <span className="block text-[10px] text-slate-400 font-mono">
                    {Math.round(purityRatios[k] * 1000) / 10}%
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Toggle Retail Add-ons */}
          <div className="p-4 rounded-xl bg-[#070b14] border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-white block">Include Retail Jewellery Charges</span>
                <span className="text-[11px] text-slate-400">Add local goldsmith making charges and GST</span>
              </div>
              <input
                type="checkbox"
                checked={includeRetailAddons}
                onChange={(e) => setIncludeRetailAddons(e.target.checked)}
                className="w-5 h-5 accent-amber-500 rounded cursor-pointer"
              />
            </div>

            {includeRetailAddons && (
              <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-800 text-xs">
                <div>
                  <span className="text-slate-400 block mb-1">Making Charges ({makingChargePct}%)</span>
                  <input
                    type="range"
                    min="3"
                    max="25"
                    value={makingChargePct}
                    onChange={(e) => setMakingChargePct(Number(e.target.value))}
                    className="w-full accent-amber-500"
                  />
                </div>
                <div>
                  <span className="text-slate-400 block mb-1">GST / Local Tax ({gstPct}%)</span>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={gstPct}
                    onChange={(e) => setGstPct(Number(e.target.value))}
                    className="w-full accent-amber-500"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Calculated Result Display Card */}
        <div className="lg:col-span-5 bg-gradient-to-b from-[#111a30] to-[#0a1020] rounded-2xl p-6 border border-amber-500/30 flex flex-col justify-between shadow-xl">
          <div>
            <span className="text-xs font-semibold text-amber-400 uppercase tracking-widest block font-mono mb-1">
              ESTIMATED MARKET VALUATION
            </span>
            <div className="text-3xl sm:text-4xl font-extrabold text-white font-mono tracking-tight my-2">
              ₹{Math.round(totalINR).toLocaleString()}
            </div>
            <div className="text-sm font-mono text-slate-300">
              ≈ ${Math.round(totalUSD).toLocaleString()} USD
            </div>

            <div className="space-y-3 mt-6 pt-6 border-t border-slate-700/60 text-xs font-mono">
              <div className="flex justify-between text-slate-300">
                <span>Net Gold Weight:</span>
                <span className="text-white font-semibold">
                  {weight} {unit} ({weightInGrams.toFixed(2)} g)
                </span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Purity Ratio:</span>
                <span className="text-amber-400 font-semibold">
                  {karat} Karat ({Math.round(currentRatio * 1000) / 10}%)
                </span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Base Bullion Value:</span>
                <span className="text-white font-semibold">₹{Math.round(baseValueINR).toLocaleString()}</span>
              </div>

              {includeRetailAddons && (
                <>
                  <div className="flex justify-between text-slate-300">
                    <span>Making Charges ({makingChargePct}%):</span>
                    <span className="text-amber-300">+₹{Math.round(makingChargeINR).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>GST ({gstPct}%):</span>
                    <span className="text-amber-300">+₹{Math.round(taxINR).toLocaleString()}</span>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800 text-[11px] text-slate-400 leading-relaxed">
            * Estimated based on spot bullion rate of ₹{Math.round(inrPriceGram24k).toLocaleString()}/g 24K and ${usdPriceGram.toFixed(2)}/g USD. Actual retail quotes vary by jeweler.
          </div>
        </div>

      </div>
    </div>
  );
}
