/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { calculateSimpleInterest, calculateCompoundInterest, formatNumber } from '../utils/calc';
import { CalculationHistoryItem, FavoriteItem } from '../types';
import { playClickSound, playHapticSound } from '../utils/audio';
import { Star, Landmark, TrendingUp, Calendar, ChevronRight } from 'lucide-react';

interface InterestCalculatorsProps {
  onAddHistory: (item: Omit<CalculationHistoryItem, 'id' | 'timestamp'>) => void;
  onAddFavorite: (item: Omit<FavoriteItem, 'id' | 'timestamp'>) => void;
  soundEnabled: boolean;
  hapticEnabled: boolean;
  triggerHapticFeedback: () => void;
}

export default function InterestCalculators({
  onAddHistory,
  onAddFavorite,
  soundEnabled,
  hapticEnabled,
  triggerHapticFeedback
}: InterestCalculatorsProps) {
  const [activeTab, setActiveTab] = useState<'SI' | 'CI'>('SI');
  
  // Shared Inputs
  const [principalInput, setPrincipalInput] = useState('100000');
  const [rateInput, setRateInput] = useState('8.5');
  const [timeInput, setTimeInput] = useState('5');

  // CI specific
  const [frequency, setFrequency] = useState<number>(1); // 1 = Yearly, 4 = Quarterly, 12 = Monthly

  const [favoritesStatus, setFavoritesStatus] = useState(false);

  const handleFeedback = () => {
    if (soundEnabled) playClickSound();
    if (hapticEnabled) {
      playHapticSound();
      triggerHapticFeedback();
    }
  };

  const principal = parseFloat(principalInput) || 0;
  const rate = parseFloat(rateInput) || 0;
  const time = parseFloat(timeInput) || 0;

  const siResult = calculateSimpleInterest(principal, rate, time);
  const ciResult = calculateCompoundInterest(principal, rate, time, frequency);

  const handleCalculate = () => {
    handleFeedback();
    if (activeTab === 'SI') {
      onAddHistory({
        category: 'Simple Interest',
        title: 'Simple Interest',
        expression: `₹${formatNumber(principal)} @ ${rate}% for ${time} Years`,
        result: formatNumber(siResult.interest),
        details: {
          "Principal Amount": siResult.principal,
          "Rate of Interest": `${siResult.rate}% p.a.`,
          "Time Period": `${siResult.timeYears} Years`,
          "Interest Earned": siResult.interest,
          "Maturity Value": siResult.totalAmount
        }
      });
    } else {
      const freqName = frequency === 12 ? 'Monthly' : frequency === 4 ? 'Quarterly' : frequency === 2 ? 'Half-Yearly' : 'Yearly';
      onAddHistory({
        category: 'Compound Interest',
        title: `CI (${freqName})`,
        expression: `₹${formatNumber(principal)} @ ${rate}% for ${time} Years`,
        result: formatNumber(ciResult.interest),
        details: {
          "Principal Amount": ciResult.principal,
          "Rate of Interest": `${ciResult.rate}% p.a.`,
          "Time Period": `${ciResult.timeYears} Years`,
          "Compounding": freqName,
          "Total Interest": ciResult.interest,
          "Maturity Value": ciResult.totalAmount
        }
      });
    }
    setFavoritesStatus(false);
  };

  const handleFavoriteClick = () => {
    handleFeedback();
    if (activeTab === 'SI') {
      onAddFavorite({
        category: 'Simple Interest',
        name: `SI ${formatNumber(principal)} @ ${rate}%`,
        expression: `₹${formatNumber(principal)} @ ${rate}% for ${time} Years`,
        result: formatNumber(siResult.interest),
        details: {
          "Principal Amount": siResult.principal,
          "Rate of Interest": `${siResult.rate}% p.a.`,
          "Time Period": `${siResult.timeYears} Years`,
          "Maturity Value": siResult.totalAmount
        }
      });
    } else {
      const freqName = frequency === 12 ? 'Monthly' : frequency === 4 ? 'Quarterly' : frequency === 2 ? 'Half-Yearly' : 'Yearly';
      onAddFavorite({
        category: 'Compound Interest',
        name: `CI ${formatNumber(principal)} @ ${rate}% (${freqName})`,
        expression: `₹${formatNumber(principal)} @ ${rate}% for ${time} Years`,
        result: formatNumber(ciResult.interest),
        details: {
          "Principal": ciResult.principal,
          "Rate": `${ciResult.rate}%`,
          "Time": `${ciResult.timeYears} yrs`,
          "Maturity": ciResult.totalAmount
        }
      });
    }
    setFavoritesStatus(true);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#080B15] overflow-y-auto pb-8 p-5">
      
      {/* Upper header selection */}
      <div className="flex flex-col gap-1 mb-5">
        <h2 className="text-xl font-bold text-white tracking-wide">Interest Calculators</h2>
        <p className="text-xs text-blue-400 font-medium">Simple & Compound Interest computation with growth metrics.</p>
      </div>

      {/* Main Mode Toggle Tab */}
      <div className="flex bg-[#0F1424] p-1 rounded-xl mb-5 border border-blue-900/10">
        <button
          onClick={() => { handleFeedback(); setActiveTab('SI'); setFavoritesStatus(false); }}
          className={`flex-1 py-2 text-xs font-bold rounded-lg cursor-pointer transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'SI' ? 'bg-blue-600 text-white shadow' : 'text-gray-400 hover:text-white'
          }`}
        >
          <Landmark className="w-3.5 h-3.5" />
          Simple Interest
        </button>
        <button
          onClick={() => { handleFeedback(); setActiveTab('CI'); setFavoritesStatus(false); }}
          className={`flex-1 py-2 text-xs font-bold rounded-lg cursor-pointer transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'CI' ? 'bg-blue-600 text-white shadow' : 'text-gray-400 hover:text-white'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          Compound Interest
        </button>
      </div>

      {/* Shared Inputs Panel */}
      <div className="flex flex-col gap-4 bg-[#0F1424] p-4.5 rounded-2xl border border-blue-900/10 mb-5 shadow-lg">
        
        <div>
          <label className="text-[10px] uppercase tracking-wider text-blue-400 font-bold block mb-1.5">
            Principal Amount (₹)
          </label>
          <input
            type="number"
            value={principalInput}
            onChange={(e) => { setPrincipalInput(e.target.value); setFavoritesStatus(false); }}
            className="w-full bg-[#070913] border border-blue-950/40 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white font-mono font-semibold focus:outline-none"
            placeholder="Enter starting principal"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-[10px] uppercase tracking-wider text-blue-400 font-bold block mb-1.5">
              Interest Rate (% p.a.)
            </label>
            <input
              type="number"
              step="0.01"
              value={rateInput}
              onChange={(e) => { setRateInput(e.target.value); setFavoritesStatus(false); }}
              className="w-full bg-[#070913] border border-blue-950/40 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white font-mono font-semibold focus:outline-none"
              placeholder="e.g. 8.5"
            />
          </div>

          <div>
            <label className="text-[10px] uppercase tracking-wider text-blue-400 font-bold block mb-1.5">
              Duration (Years)
            </label>
            <input
              type="number"
              step="0.1"
              value={timeInput}
              onChange={(e) => { setTimeInput(e.target.value); setFavoritesStatus(false); }}
              className="w-full bg-[#070913] border border-blue-950/40 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white font-mono font-semibold focus:outline-none"
              placeholder="e.g. 5"
            />
          </div>
        </div>

        {/* Compound Interest Specific Frequency Dropdown */}
        {activeTab === 'CI' && (
          <div className="animate-fade-in">
            <label className="text-[10px] uppercase tracking-wider text-blue-400 font-bold block mb-1.5">
              Compounding Frequency
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { label: 'Monthly', value: 12 },
                { label: 'Quarterly', value: 4 },
                { label: 'Yearly', value: 1 },
              ].map((f) => (
                <button
                  key={f.value}
                  onClick={() => { handleFeedback(); setFrequency(f.value); setFavoritesStatus(false); }}
                  className={`py-2 rounded-xl text-xs font-semibold cursor-pointer border transition-all ${
                    frequency === f.value
                      ? 'bg-blue-600 border-blue-500 text-white'
                      : 'bg-[#070913] border-blue-950/20 text-gray-400 hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <button
          onClick={handleCalculate}
          className="w-full mt-2 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl transition-all active:scale-98 cursor-pointer shadow-lg border border-blue-400/10 text-xs tracking-wider uppercase font-semibold"
        >
          Compute & Add History
        </button>

      </div>

      {/* Main results cards */}
      <div className="flex flex-col gap-4 bg-[#0F1424] p-5 rounded-2xl border border-blue-900/10 shadow-xl mb-5">
        
        <div className="flex items-center justify-between pb-2.5 border-b border-blue-900/10">
          <h3 className="text-xs uppercase font-extrabold tracking-wider text-gray-300">
            Growth Summary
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
            {favoritesStatus ? 'Favorited' : 'Save'}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-1">
          <div className="bg-[#070913]/40 p-3.5 rounded-xl border border-white/2">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Principal Deposited</span>
            <p className="text-lg font-bold text-white font-mono mt-1">₹{formatNumber(principal)}</p>
          </div>

          <div className="bg-[#070913]/40 p-3.5 rounded-xl border border-white/2">
            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wide">Interest Earned</span>
            <p className="text-lg font-bold text-emerald-400 font-mono mt-1">
              ₹{formatNumber(activeTab === 'SI' ? siResult.interest : ciResult.interest)}
            </p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-indigo-950/20 to-blue-950/25 p-4 rounded-xl border border-blue-900/15 text-center mt-1">
          <span className="text-[10px] font-extrabold text-blue-300 uppercase tracking-widest">Maturity / Total Value</span>
          <p className="text-2xl font-black text-amber-500 font-mono mt-1.5">
            ₹{formatNumber(activeTab === 'SI' ? siResult.totalAmount : ciResult.totalAmount)}
          </p>
        </div>

      </div>

      {/* Year-by-year schedule table for Compound Interest */}
      {activeTab === 'CI' && ciResult.schedule.length > 0 && (
        <div className="flex flex-col bg-[#0F1424] rounded-2xl border border-blue-900/10 overflow-hidden shadow-xl animate-fade-in">
          <div className="p-4 bg-gradient-to-r from-[#11182B] to-[#121932] border-b border-blue-900/10">
            <h3 className="text-xs uppercase font-extrabold tracking-wider text-gray-300 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-blue-400" />
              Year-by-Year Growth Table
            </h3>
          </div>
          
          <div className="overflow-x-auto max-h-72">
            <table className="w-full text-left border-collapse text-xs font-medium">
              <thead>
                <tr className="bg-[#0A0D1A] text-gray-400 border-b border-blue-900/10 font-bold">
                  <th className="py-2.5 px-4">Year</th>
                  <th className="py-2.5 px-3">Opening (₹)</th>
                  <th className="py-2.5 px-3">Interest (₹)</th>
                  <th className="py-2.5 px-4 text-right">Closing (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-900/5 font-mono">
                {ciResult.schedule.map((row) => (
                  <tr key={row.year} className="hover:bg-white/2 text-gray-300 transition-colors">
                    <td className="py-2.5 px-4 font-bold text-blue-400">Yr {row.year}</td>
                    <td className="py-2.5 px-3">{formatNumber(row.openingBalance, 0)}</td>
                    <td className="py-2.5 px-3 text-emerald-400">+{formatNumber(row.interestEarned, 0)}</td>
                    <td className="py-2.5 px-4 text-right text-white font-bold">{formatNumber(row.closingBalance, 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
