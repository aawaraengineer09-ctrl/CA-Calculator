/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { calculateDepreciation, formatNumber } from '../utils/calc';
import { CalculationHistoryItem, FavoriteItem } from '../types';
import { playClickSound, playHapticSound } from '../utils/audio';
import { Star, Landmark, ShieldCheck, HelpCircle } from 'lucide-react';

interface DepreciationCalculatorProps {
  onAddHistory: (item: Omit<CalculationHistoryItem, 'id' | 'timestamp'>) => void;
  onAddFavorite: (item: Omit<FavoriteItem, 'id' | 'timestamp'>) => void;
  soundEnabled: boolean;
  hapticEnabled: boolean;
  triggerHapticFeedback: () => void;
}

export default function DepreciationCalculator({
  onAddHistory,
  onAddFavorite,
  soundEnabled,
  hapticEnabled,
  triggerHapticFeedback
}: DepreciationCalculatorProps) {
  const [assetCost, setAssetCost] = useState('100000');
  const [salvageValue, setSalvageValue] = useState('10000');
  const [deprRate, setDeprRate] = useState('15');
  const [usefulLife, setUsefulLife] = useState('5');
  const [deprMethod, setDeprMethod] = useState<'SLM' | 'WDV'>('SLM');
  const [favoritesStatus, setFavoritesStatus] = useState(false);

  const handleFeedback = () => {
    if (soundEnabled) playClickSound();
    if (hapticEnabled) {
      playHapticSound();
      triggerHapticFeedback();
    }
  };

  const cost = parseFloat(assetCost) || 0;
  const salvage = parseFloat(salvageValue) || 0;
  const rate = parseFloat(deprRate) || 0;
  const life = Math.min(50, Math.max(1, parseInt(usefulLife) || 1));

  const result = calculateDepreciation(cost, salvage, rate, life, deprMethod);

  const handleCalculate = () => {
    handleFeedback();
    onAddHistory({
      category: 'Depreciation',
      title: `Depr. (${deprMethod})`,
      expression: `Cost: ₹${formatNumber(cost)} | Salvage: ₹${formatNumber(salvage)} | ${life} Yrs`,
      result: `${deprMethod} Schedule`,
      details: {
        "Asset Cost": cost,
        "Salvage Value": salvage,
        "Annual Rate (for WDV)": `${rate}%`,
        "Useful Life": `${life} Years`,
        "Method": deprMethod,
        "Schedule Rows": result.schedule.length
      }
    });
    setFavoritesStatus(false);
  };

  const handleFavoriteClick = () => {
    handleFeedback();
    onAddFavorite({
      category: 'Depreciation',
      name: `Depr ${deprMethod} - Cost: ${formatNumber(cost)}`,
      expression: `${deprMethod} Method for ${life} Yrs`,
      result: `Salvage: ₹${formatNumber(salvage)}`,
      details: {
        "Asset Cost": cost,
        "Salvage": salvage
      }
    });
    setFavoritesStatus(true);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#080B15] overflow-y-auto pb-8 p-5">
      
      <div className="flex flex-col gap-1 mb-5">
        <h2 className="text-xl font-bold text-white tracking-wide">Depreciation Planner</h2>
        <p className="text-xs text-blue-400 font-medium">Straight Line (SLM) & Written Down Value (WDV) asset depreciation models.</p>
      </div>

      {/* Input panel */}
      <div className="flex flex-col gap-4 bg-[#0F1424] p-4.5 rounded-2xl border border-blue-900/10 mb-5 shadow-lg">
        
        {/* Toggle method */}
        <div className="flex bg-[#070913] p-1 rounded-xl">
          <button
            onClick={() => { handleFeedback(); setDeprMethod('SLM'); setFavoritesStatus(false); }}
            className={`flex-1 py-2 text-xs font-bold rounded-lg cursor-pointer transition-all ${
              deprMethod === 'SLM' ? 'bg-blue-600 text-white shadow' : 'text-gray-400 hover:text-white'
            }`}
          >
            Straight Line (SLM)
          </button>
          <button
            onClick={() => { handleFeedback(); setDeprMethod('WDV'); setFavoritesStatus(false); }}
            className={`flex-1 py-2 text-xs font-bold rounded-lg cursor-pointer transition-all ${
              deprMethod === 'WDV' ? 'bg-blue-600 text-white shadow' : 'text-gray-400 hover:text-white'
            }`}
          >
            Written Down Value (WDV)
          </button>
        </div>

        <div>
          <label className="text-[10px] uppercase tracking-wider text-blue-400 font-bold block mb-1.5">
            Initial Asset Cost / Original Value (₹)
          </label>
          <input
            type="number"
            value={assetCost}
            onChange={(e) => { setAssetCost(e.target.value); setFavoritesStatus(false); }}
            className="w-full bg-[#070913] border border-blue-950/40 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white font-mono font-semibold focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-[10px] uppercase tracking-wider text-blue-400 font-bold block mb-1.5">
              Salvage / Scrap Value (₹)
            </label>
            <input
              type="number"
              value={salvageValue}
              onChange={(e) => { setSalvageValue(e.target.value); setFavoritesStatus(false); }}
              className="w-full bg-[#070913] border border-blue-950/40 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white font-mono font-semibold focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[10px] uppercase tracking-wider text-blue-400 font-bold block mb-1.5">
              Useful Life (Years)
            </label>
            <input
              type="number"
              value={usefulLife}
              onChange={(e) => { setUsefulLife(e.target.value); setFavoritesStatus(false); }}
              className="w-full bg-[#070913] border border-blue-950/40 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white font-mono font-semibold focus:outline-none"
              placeholder="e.g. 5"
            />
          </div>
        </div>

        {deprMethod === 'WDV' && (
          <div className="animate-fade-in">
            <label className="text-[10px] uppercase tracking-wider text-blue-400 font-bold block mb-1.5">
              Annual Depreciation Rate (%)
            </label>
            <input
              type="number"
              value={deprRate}
              onChange={(e) => { setDeprRate(e.target.value); setFavoritesStatus(false); }}
              className="w-full bg-[#070913] border border-blue-950/40 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white font-mono font-semibold focus:outline-none"
              placeholder="e.g. 15"
            />
          </div>
        )}

        <button
          onClick={handleCalculate}
          className="w-full mt-2 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl transition-all active:scale-98 cursor-pointer shadow-lg border border-blue-400/10 text-xs tracking-wider uppercase font-semibold"
        >
          Compute & Add History
        </button>

      </div>

      {/* Depreciation Schedule Card and Table */}
      <div className="flex flex-col bg-[#0F1424] rounded-2xl border border-blue-900/10 overflow-hidden shadow-xl mb-5">
        
        <div className="p-4 bg-gradient-to-r from-[#11182B] to-[#121932] border-b border-blue-900/10 flex items-center justify-between">
          <h3 className="text-xs uppercase font-extrabold tracking-wider text-gray-300">
            Depreciation Amortization Table
          </h3>
          <button
            onClick={handleFavoriteClick}
            disabled={favoritesStatus}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[10px] font-bold cursor-pointer transition-all ${
              favoritesStatus
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
            }`}
          >
            <Star className="w-3 h-3 fill-current text-amber-400" />
            {favoritesStatus ? 'Saved' : 'Save'}
          </button>
        </div>

        <div className="overflow-x-auto max-h-80">
          <table className="w-full text-left border-collapse text-xs font-medium">
            <thead>
              <tr className="bg-[#0A0D1A] text-gray-400 border-b border-blue-900/10 font-bold">
                <th className="py-2.5 px-3.5">Year</th>
                <th className="py-2.5 px-2.5">Opening Value (₹)</th>
                <th className="py-2.5 px-2.5">Depr. Amount (₹)</th>
                <th className="py-2.5 px-3.5 text-right">Book Value (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-900/5 font-mono">
              {result.schedule.map((row) => (
                <tr key={row.year} className="hover:bg-white/2 text-gray-300 transition-colors">
                  <td className="py-2.5 px-3.5 font-bold text-blue-400">Yr {row.year}</td>
                  <td className="py-2.5 px-2.5 text-gray-400">{formatNumber(row.openingValue, 0)}</td>
                  <td className="py-2.5 px-2.5 text-red-400">-{formatNumber(row.depreciation, 0)}</td>
                  <td className="py-2.5 px-3.5 text-right text-white font-bold">{formatNumber(row.closingValue, 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}
