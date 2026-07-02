/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { calculateEMI, formatNumber } from '../utils/calc';
import { CalculationHistoryItem, FavoriteItem } from '../types';
import { playClickSound, playHapticSound } from '../utils/audio';
import { Star, Landmark, Calendar, ChevronDown, ChevronUp } from 'lucide-react';

interface LoanEMICalculatorsProps {
  onAddHistory: (item: Omit<CalculationHistoryItem, 'id' | 'timestamp'>) => void;
  onAddFavorite: (item: Omit<FavoriteItem, 'id' | 'timestamp'>) => void;
  soundEnabled: boolean;
  hapticEnabled: boolean;
  triggerHapticFeedback: () => void;
}

export default function LoanEMICalculators({
  onAddHistory,
  onAddFavorite,
  soundEnabled,
  hapticEnabled,
  triggerHapticFeedback
}: LoanEMICalculatorsProps) {
  const [loanAmount, setLoanAmount] = useState('500000');
  const [interestRate, setInterestRate] = useState('10.5');
  const [tenureYears, setTenureYears] = useState('5');
  const [tenureUnit, setTenureUnit] = useState<'Years' | 'Months'>('Years');
  const [showSchedule, setShowSchedule] = useState(false);
  const [favoritesStatus, setFavoritesStatus] = useState(false);

  const handleFeedback = () => {
    if (soundEnabled) playClickSound();
    if (hapticEnabled) {
      playHapticSound();
      triggerHapticFeedback();
    }
  };

  const principal = parseFloat(loanAmount) || 0;
  const rate = parseFloat(interestRate) || 0;
  const years = parseFloat(tenureYears) || 0;
  const tenureMonths = tenureUnit === 'Years' ? Math.round(years * 12) : Math.round(years);

  const emiResult = calculateEMI(principal, rate, tenureMonths);

  const handleCalculate = () => {
    handleFeedback();
    onAddHistory({
      category: 'EMI',
      title: 'EMI Calculator',
      expression: `₹${formatNumber(principal)} @ ${rate}% for ${tenureMonths} Months`,
      result: `₹${formatNumber(emiResult.monthlyEMI)}/mo`,
      details: {
        "Loan Amount": emiResult.principal,
        "Interest Rate": `${emiResult.rateAnnual}% p.a.`,
        "Tenure": `${emiResult.tenureMonths} Months`,
        "Monthly EMI": emiResult.monthlyEMI,
        "Total Interest": emiResult.totalInterest,
        "Total Payments": emiResult.totalPayment
      }
    });
    setFavoritesStatus(false);
  };

  const handleFavoriteClick = () => {
    handleFeedback();
    onAddFavorite({
      category: 'EMI',
      name: `EMI ${formatNumber(principal)} @ ${rate}%`,
      expression: `₹${formatNumber(principal)} @ ${rate}% for ${tenureMonths} Months`,
      result: `₹${formatNumber(emiResult.monthlyEMI)}/mo`,
      details: {
        "Total Interest": emiResult.totalInterest,
        "Total Paid": emiResult.totalPayment
      }
    });
    setFavoritesStatus(true);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#080B15] overflow-y-auto pb-8 p-5">
      
      <div className="flex flex-col gap-1 mb-5">
        <h2 className="text-xl font-bold text-white tracking-wide">EMI & Loan Planner</h2>
        <p className="text-xs text-blue-400">Model personal loans, commercial loans, and monthly amortization schedules.</p>
      </div>

      {/* Input panel */}
      <div className="flex flex-col gap-4 bg-[#0F1424] p-4.5 rounded-2xl border border-blue-900/10 mb-5 shadow-lg">
        
        <div>
          <label className="text-[10px] uppercase tracking-wider text-blue-400 font-bold block mb-1.5">
            Total Loan Amount / Principal (₹)
          </label>
          <input
            type="number"
            value={loanAmount}
            onChange={(e) => { setLoanAmount(e.target.value); setFavoritesStatus(false); }}
            className="w-full bg-[#070913] border border-blue-950/40 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white font-mono font-semibold focus:outline-none"
            placeholder="e.g. 5,00,000"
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
              value={interestRate}
              onChange={(e) => { setInterestRate(e.target.value); setFavoritesStatus(false); }}
              className="w-full bg-[#070913] border border-blue-950/40 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white font-mono font-semibold focus:outline-none"
              placeholder="e.g. 10.5"
            />
          </div>

          <div>
            <label className="text-[10px] uppercase tracking-wider text-blue-400 font-bold block mb-1.5">
              Tenure Unit
            </label>
            <div className="flex bg-[#070913] p-1 rounded-xl border border-blue-950/20">
              <button
                onClick={() => { handleFeedback(); setTenureUnit('Years'); setFavoritesStatus(false); }}
                className={`flex-1 py-1 text-[10px] font-bold rounded-lg cursor-pointer ${
                  tenureUnit === 'Years' ? 'bg-blue-600 text-white' : 'text-gray-400'
                }`}
              >
                Years
              </button>
              <button
                onClick={() => { handleFeedback(); setTenureUnit('Months'); setFavoritesStatus(false); }}
                className={`flex-1 py-1 text-[10px] font-bold rounded-lg cursor-pointer ${
                  tenureUnit === 'Months' ? 'bg-blue-600 text-white' : 'text-gray-400'
                }`}
              >
                Months
              </button>
            </div>
          </div>
        </div>

        <div>
          <label className="text-[10px] uppercase tracking-wider text-blue-400 font-bold block mb-1.5">
            Tenure Duration ({tenureUnit})
          </label>
          <input
            type="number"
            value={tenureYears}
            onChange={(e) => { setTenureYears(e.target.value); setFavoritesStatus(false); }}
            className="w-full bg-[#070913] border border-blue-950/40 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white font-mono font-semibold focus:outline-none"
            placeholder={tenureUnit === 'Years' ? "e.g. 5" : "e.g. 60"}
          />
        </div>

        <button
          onClick={handleCalculate}
          className="w-full mt-2 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl transition-all active:scale-98 cursor-pointer shadow-lg border border-blue-400/10 text-xs tracking-wider uppercase font-semibold"
        >
          Compute & Add History
        </button>

      </div>

      {/* Amortization Summary Card */}
      <div className="flex flex-col gap-4 bg-[#0F1424] p-5 rounded-2xl border border-blue-900/10 shadow-xl mb-5">
        
        <div className="flex items-center justify-between pb-2.5 border-b border-blue-900/10">
          <h3 className="text-xs uppercase font-extrabold tracking-wider text-gray-300">
            Repayment Matrix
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

        <div className="bg-[#070913]/50 p-4 rounded-xl border border-white/2 text-center">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Monthly Installment (EMI)</span>
          <p className="text-2xl font-black text-amber-500 font-mono mt-1">₹{formatNumber(emiResult.monthlyEMI)}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-1">
          <div className="bg-[#070913]/40 p-3.5 rounded-xl border border-white/2">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Principal Amount</span>
            <p className="text-base font-bold text-white font-mono mt-1">₹{formatNumber(principal)}</p>
          </div>

          <div className="bg-[#070913]/40 p-3.5 rounded-xl border border-white/2">
            <span className="text-[10px] font-bold text-red-400 uppercase tracking-wide">Interest Payable</span>
            <p className="text-base font-bold text-red-400 font-mono mt-1">₹{formatNumber(emiResult.totalInterest)}</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-indigo-950/20 to-blue-950/25 p-3.5 rounded-xl border border-blue-900/15 flex items-center justify-between text-sm mt-1">
          <span className="text-xs font-bold text-blue-300 uppercase tracking-wider">Total Repayment Sum</span>
          <span className="font-extrabold text-white font-mono">₹{formatNumber(emiResult.totalPayment)}</span>
        </div>

      </div>

      {/* Interactive Monthly Amortization Table */}
      <div className="flex flex-col bg-[#0F1424] rounded-2xl border border-blue-900/10 overflow-hidden shadow-xl">
        <button
          onClick={() => { handleFeedback(); setShowSchedule(!showSchedule); }}
          className="w-full p-4 bg-gradient-to-r from-[#11182B] to-[#121932] border-b border-blue-900/10 flex items-center justify-between text-xs uppercase font-extrabold tracking-wider text-gray-300 cursor-pointer hover:bg-white/2 transition-colors"
        >
          <span className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-blue-400" />
            Amortization Ledger ({emiResult.schedule.length} payments)
          </span>
          {showSchedule ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </button>

        {showSchedule && emiResult.schedule.length > 0 && (
          <div className="overflow-x-auto max-h-72 animate-fade-in">
            <table className="w-full text-left border-collapse text-xs font-medium">
              <thead>
                <tr className="bg-[#0A0D1A] text-gray-400 border-b border-blue-900/10 font-bold">
                  <th className="py-2 px-3">Mo.</th>
                  <th className="py-2 px-2.5">Principal (₹)</th>
                  <th className="py-2 px-2.5">Interest (₹)</th>
                  <th className="py-2 px-3 text-right">Balance (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-900/5 font-mono">
                {emiResult.schedule.map((row) => (
                  <tr key={row.month} className="hover:bg-white/2 text-gray-300 transition-colors">
                    <td className="py-2.5 px-3 font-bold text-blue-400">#{row.month}</td>
                    <td className="py-2.5 px-2.5 text-white">{formatNumber(row.principalPaid, 0)}</td>
                    <td className="py-2.5 px-2.5 text-red-400">{formatNumber(row.interestPaid, 0)}</td>
                    <td className="py-2.5 px-3 text-right text-gray-400">{formatNumber(row.closingBalance, 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
