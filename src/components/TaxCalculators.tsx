/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { calculateIncomeTax, calculateTDS, TDS_SECTIONS, formatNumber } from '../utils/calc';
import { CalculationHistoryItem, FavoriteItem } from '../types';
import { playClickSound, playHapticSound } from '../utils/audio';
import { Star, Landmark, Award, ShieldAlert, CheckCircle, Scale, ChevronRight } from 'lucide-react';

interface TaxCalculatorsProps {
  onAddHistory: (item: Omit<CalculationHistoryItem, 'id' | 'timestamp'>) => void;
  onAddFavorite: (item: Omit<FavoriteItem, 'id' | 'timestamp'>) => void;
  soundEnabled: boolean;
  hapticEnabled: boolean;
  triggerHapticFeedback: () => void;
}

export default function TaxCalculators({
  onAddHistory,
  onAddFavorite,
  soundEnabled,
  hapticEnabled,
  triggerHapticFeedback
}: TaxCalculatorsProps) {
  const [activeTab, setActiveTab] = useState<'income' | 'tds'>('income');

  // Income Tax states
  const [grossSalary, setGrossSalary] = useState('1200000');
  const [deductions80C, setDeductions80C] = useState('150000'); // Standard Sec 80C cap is 1.5L
  const [deductions80D, setDeductions80D] = useState('25000');  // Standard Sec 80D is 25K/50K
  const [otherExemptions, setOtherExemptions] = useState('50000'); // Standard Rent/HRA etc
  const [isSalaried, setIsSalaried] = useState(true);

  // TDS states
  const [tdsAmountInput, setTdsAmountInput] = useState('50000');
  const [selectedSectionIndex, setSelectedSectionIndex] = useState(1); // Default 194J
  const [payeeType, setPayeeType] = useState<'Individual' | 'Other'>('Individual');
  const [forceTDS, setForceTDS] = useState(false);

  const [favoritesStatus, setFavoritesStatus] = useState(false);

  const handleFeedback = () => {
    if (soundEnabled) playClickSound();
    if (hapticEnabled) {
      playHapticSound();
      triggerHapticFeedback();
    }
  };

  // Run income tax calculations
  const totalDeductionsOld = (parseFloat(deductions80C) || 0) + (parseFloat(deductions80D) || 0) + (parseFloat(otherExemptions) || 0);
  const taxResult = calculateIncomeTax(parseFloat(grossSalary) || 0, totalDeductionsOld, 0, isSalaried);

  // Run TDS calculations
  const tdsResult = calculateTDS(parseFloat(tdsAmountInput) || 0, selectedSectionIndex, payeeType, forceTDS);

  const handleCalculate = () => {
    handleFeedback();
    if (activeTab === 'income') {
      const bestRegime = taxResult.savingsRegime;
      const savings = taxResult.savingsAmount;
      onAddHistory({
        category: 'Income Tax',
        title: 'Income Tax Comparison',
        expression: `Gross: ₹${formatNumber(parseFloat(grossSalary) || 0)} | Best: ${bestRegime}`,
        result: `New: ₹${formatNumber(taxResult.newRegime.totalTax)} | Old: ₹${formatNumber(taxResult.oldRegime.totalTax)}`,
        details: {
          "Gross Income": parseFloat(grossSalary) || 0,
          "Salaried Standard Ded.": isSalaried ? "Yes" : "No",
          "Deductions (Old Regime)": totalDeductionsOld,
          "New Regime Tax": taxResult.newRegime.totalTax,
          "Old Regime Tax": taxResult.oldRegime.totalTax,
          "Best Choice": bestRegime,
          "Annual Savings": savings
        }
      });
    } else {
      onAddHistory({
        category: 'TDS',
        title: `TDS Sec ${tdsResult.sectionCode}`,
        expression: `₹${formatNumber(tdsResult.paymentAmount)} u/s ${tdsResult.sectionCode}`,
        result: `TDS: ₹${formatNumber(tdsResult.tdsAmount)}`,
        details: {
          "Section Code": tdsResult.sectionCode,
          "Section Name": tdsResult.sectionName,
          "Invoice Amount": tdsResult.paymentAmount,
          "TDS Rate Applied": `${tdsResult.rateUsed}%`,
          "TDS Deducted": tdsResult.tdsAmount,
          "Net Disbursed Amount": tdsResult.netPayment
        }
      });
    }
    setFavoritesStatus(false);
  };

  const handleFavoriteClick = () => {
    handleFeedback();
    if (activeTab === 'income') {
      onAddFavorite({
        category: 'Income Tax',
        name: `Tax Comp ${formatNumber(parseFloat(grossSalary) || 0)}`,
        expression: `Gross: ₹${formatNumber(parseFloat(grossSalary) || 0)}`,
        result: `New: ₹${formatNumber(taxResult.newRegime.totalTax)} | Old: ₹${formatNumber(taxResult.oldRegime.totalTax)}`,
        details: {
          "Best Option": taxResult.savingsRegime,
          "Savings": taxResult.savingsAmount
        }
      });
    } else {
      onAddFavorite({
        category: 'TDS',
        name: `TDS Sec ${tdsResult.sectionCode} - ${formatNumber(tdsResult.paymentAmount)}`,
        expression: `Sec ${tdsResult.sectionCode} @ ${tdsResult.rateUsed}%`,
        result: `TDS: ₹${formatNumber(tdsResult.tdsAmount)}`,
        details: {
          "Disbursed Amount": tdsResult.netPayment
        }
      });
    }
    setFavoritesStatus(true);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#080B15] overflow-y-auto pb-8 p-5">
      
      <div className="flex flex-col gap-1 mb-5">
        <h2 className="text-xl font-bold text-white tracking-wide">Taxation Suite (India)</h2>
        <p className="text-xs text-blue-400">Professional Indian Income Tax comparison (AY 2025-26) and active TDS schedules.</p>
      </div>

      {/* Selector tab */}
      <div className="flex bg-[#0F1424] p-1 rounded-xl mb-5 border border-blue-900/10">
        <button
          onClick={() => { handleFeedback(); setActiveTab('income'); setFavoritesStatus(false); }}
          className={`flex-1 py-2 text-xs font-bold rounded-lg cursor-pointer transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'income' ? 'bg-blue-600 text-white shadow' : 'text-gray-400 hover:text-white'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          Income Tax
        </button>
        <button
          onClick={() => { handleFeedback(); setActiveTab('tds'); setFavoritesStatus(false); }}
          className={`flex-1 py-2 text-xs font-bold rounded-lg cursor-pointer transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'tds' ? 'bg-blue-600 text-white shadow' : 'text-gray-400 hover:text-white'
          }`}
        >
          <Landmark className="w-3.5 h-3.5" />
          TDS Calculator
        </button>
      </div>

      {/* Main Form Fields */}
      <div className="flex flex-col gap-4 bg-[#0F1424] p-4.5 rounded-2xl border border-blue-900/10 mb-5 shadow-lg">
        
        {activeTab === 'income' && (
          <div className="flex flex-col gap-3 animate-fade-in">
            <div>
              <label className="text-[10px] uppercase tracking-wider text-blue-400 font-bold block mb-1">Gross Annual Income (₹)</label>
              <input
                type="number"
                value={grossSalary}
                onChange={(e) => { setGrossSalary(e.target.value); setFavoritesStatus(false); }}
                className="w-full bg-[#070913] border border-blue-950/40 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white font-mono font-semibold focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between bg-[#070913]/50 p-2 px-3.5 rounded-xl border border-blue-950/30">
              <span className="text-xs text-gray-300 font-medium">Salaried Employee Standard Ded.</span>
              <button
                onClick={() => { handleFeedback(); setIsSalaried(!isSalaried); setFavoritesStatus(false); }}
                className={`px-3.5 py-1 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                  isSalaried ? 'bg-emerald-600 text-white shadow' : 'bg-gray-800 text-gray-400'
                }`}
              >
                {isSalaried ? 'Applied' : 'Disabled'}
              </button>
            </div>

            <div className="border-t border-blue-950/50 pt-2 flex flex-col gap-3">
              <span className="text-[10px] uppercase tracking-wider text-blue-400 font-extrabold">Deductions (For Old Regime only)</span>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-gray-400 font-semibold block mb-1">Section 80C (Max 1.5L)</label>
                  <input
                    type="number"
                    value={deductions80C}
                    onChange={(e) => { setDeductions80C(e.target.value); setFavoritesStatus(false); }}
                    className="w-full bg-[#070913] border border-blue-950/40 focus:border-blue-500 rounded-xl px-3 py-2 text-white font-mono text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 font-semibold block mb-1">Section 80D (Health)</label>
                  <input
                    type="number"
                    value={deductions80D}
                    onChange={(e) => { setDeductions80D(e.target.value); setFavoritesStatus(false); }}
                    className="w-full bg-[#070913] border border-blue-950/40 focus:border-blue-500 rounded-xl px-3 py-2 text-white font-mono text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-gray-400 font-semibold block mb-1">HRA, Home Loan Interest, etc.</label>
                <input
                  type="number"
                  value={otherExemptions}
                  onChange={(e) => { setOtherExemptions(e.target.value); setFavoritesStatus(false); }}
                  className="w-full bg-[#070913] border border-blue-950/40 focus:border-blue-500 rounded-xl px-3 py-2 text-white font-mono text-xs focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'tds' && (
          <div className="flex flex-col gap-3.5 animate-fade-in">
            <div>
              <label className="text-[10px] uppercase tracking-wider text-blue-400 font-bold block mb-1.5">Invoice / Payment Amount (₹)</label>
              <input
                type="number"
                value={tdsAmountInput}
                onChange={(e) => { setTdsAmountInput(e.target.value); setFavoritesStatus(false); }}
                className="w-full bg-[#070913] border border-blue-950/40 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white font-mono font-semibold focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[10px] uppercase tracking-wider text-blue-400 font-bold block mb-1.5 font-sans">TDS Category Section</label>
              <select
                value={selectedSectionIndex}
                onChange={(e) => { setSelectedSectionIndex(parseInt(e.target.value)); setFavoritesStatus(false); }}
                className="w-full bg-[#070913] border border-blue-950/40 focus:border-blue-500 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none cursor-pointer font-medium"
              >
                {TDS_SECTIONS.map((sec, idx) => (
                  <option key={sec.code} value={idx}>
                    Sec {sec.code} - {sec.name} ({sec.rateIndividual}%)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] uppercase tracking-wider text-blue-400 font-bold block mb-1.5">Payee Entity</label>
                <div className="flex bg-[#070913] p-1 rounded-xl border border-blue-950/20">
                  <button
                    onClick={() => { handleFeedback(); setPayeeType('Individual'); setFavoritesStatus(false); }}
                    className={`flex-1 py-1 text-[10px] font-bold rounded-lg cursor-pointer ${
                      payeeType === 'Individual' ? 'bg-blue-600 text-white' : 'text-gray-400'
                    }`}
                  >
                    Ind/HUF
                  </button>
                  <button
                    onClick={() => { handleFeedback(); setPayeeType('Other'); setFavoritesStatus(false); }}
                    className={`flex-1 py-1 text-[10px] font-bold rounded-lg cursor-pointer ${
                      payeeType === 'Other' ? 'bg-blue-600 text-white' : 'text-gray-400'
                    }`}
                  >
                    Others/Co.
                  </button>
                </div>
              </div>

              <div className="flex flex-col justify-end">
                <button
                  onClick={() => { handleFeedback(); setForceTDS(!forceTDS); setFavoritesStatus(false); }}
                  className={`w-full py-2 border rounded-xl text-[10px] font-bold cursor-pointer transition-all ${
                    forceTDS
                      ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                      : 'bg-[#070913] border-blue-950/20 text-gray-400 hover:text-white'
                  }`}
                >
                  {forceTDS ? 'Force Deduction On' : 'Check Threshold'}
                </button>
              </div>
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

      {/* Results Display */}
      {activeTab === 'income' ? (
        /* Side-by-Side Income Tax Comparison Grid */
        <div className="flex flex-col gap-4 bg-[#0F1424] p-5 rounded-2xl border border-blue-900/10 shadow-xl animate-fade-in">
          
          <div className="flex items-center justify-between pb-2 border-b border-blue-900/10">
            <h3 className="text-xs uppercase font-extrabold tracking-wider text-gray-300">
              Comparative Analysis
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

          {/* Advice alert */}
          <div className="bg-gradient-to-r from-indigo-950/40 to-blue-950/30 p-3.5 rounded-xl border border-blue-500/15 flex items-center gap-2.5 text-xs">
            <Scale className="w-5 h-5 text-amber-500 shrink-0" />
            <div className="text-gray-300 leading-relaxed">
              Recommendation: Choose <strong className="text-emerald-400 font-bold">{taxResult.savingsRegime}</strong>. 
              {taxResult.savingsAmount > 0 ? (
                <span> You will save <strong className="text-white font-mono font-bold">₹{formatNumber(taxResult.savingsAmount, 0)}</strong> annually!</span>
              ) : (
                <span> Both tax regimes yield identical tax liabilities for this income.</span>
              )}
            </div>
          </div>

          {/* Side by side columns */}
          <div className="grid grid-cols-2 gap-3.5 text-[11px] font-semibold">
            
            {/* New Regime */}
            <div className="bg-blue-950/15 p-3 rounded-xl border border-blue-900/10">
              <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">New Regime (FA 24)</span>
              
              <div className="flex flex-col gap-2.5 mt-2.5">
                <div className="flex justify-between border-b border-blue-900/5 pb-1">
                  <span className="text-gray-400">Gross</span>
                  <span className="font-mono text-gray-200">₹{formatNumber(taxResult.newRegime.grossSalary, 0)}</span>
                </div>
                <div className="flex justify-between border-b border-blue-900/5 pb-1">
                  <span className="text-gray-400">Std Ded</span>
                  <span className="font-mono text-red-400">-₹{formatNumber(taxResult.newRegime.standardDeduction, 0)}</span>
                </div>
                <div className="flex justify-between border-b border-blue-900/5 pb-1">
                  <span className="text-gray-400">Taxable</span>
                  <span className="font-mono text-gray-200">₹{formatNumber(taxResult.newRegime.taxableIncome, 0)}</span>
                </div>
                <div className="flex justify-between border-b border-blue-900/5 pb-1">
                  <span className="text-gray-400">Rebate 87A</span>
                  <span className="font-mono text-emerald-400">₹{formatNumber(taxResult.newRegime.rebate87A, 0)}</span>
                </div>
                <div className="flex justify-between font-bold pt-1.5 text-white">
                  <span>Net Tax</span>
                  <span className="font-mono text-blue-400 text-sm">₹{formatNumber(taxResult.newRegime.totalTax, 0)}</span>
                </div>
              </div>
            </div>

            {/* Old Regime */}
            <div className="bg-blue-950/5 p-3 rounded-xl border border-blue-900/5">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Old Regime</span>
              
              <div className="flex flex-col gap-2.5 mt-2.5">
                <div className="flex justify-between border-b border-blue-900/5 pb-1">
                  <span className="text-gray-400">Gross</span>
                  <span className="font-mono text-gray-300">₹{formatNumber(taxResult.oldRegime.grossSalary, 0)}</span>
                </div>
                <div className="flex justify-between border-b border-blue-900/5 pb-1">
                  <span className="text-gray-400">Total Ded</span>
                  <span className="font-mono text-red-400">-₹{formatNumber(taxResult.oldRegime.deductions, 0)}</span>
                </div>
                <div className="flex justify-between border-b border-blue-900/5 pb-1">
                  <span className="text-gray-400">Taxable</span>
                  <span className="font-mono text-gray-300">₹{formatNumber(taxResult.oldRegime.taxableIncome, 0)}</span>
                </div>
                <div className="flex justify-between border-b border-blue-900/5 pb-1">
                  <span className="text-gray-400">Rebate 87A</span>
                  <span className="font-mono text-emerald-400">₹{formatNumber(taxResult.oldRegime.rebate87A, 0)}</span>
                </div>
                <div className="flex justify-between font-bold pt-1.5 text-white">
                  <span>Net Tax</span>
                  <span className="font-mono text-gray-300 text-sm">₹{formatNumber(taxResult.oldRegime.totalTax, 0)}</span>
                </div>
              </div>
            </div>

          </div>

        </div>
      ) : (
        /* TDS calculation breakdown */
        <div className="flex flex-col gap-4 bg-[#0F1424] p-5 rounded-2xl border border-blue-900/10 shadow-xl animate-fade-in text-sm font-semibold">
          
          <div className="flex items-center justify-between pb-2 border-b border-blue-900/10">
            <h3 className="text-xs uppercase font-extrabold tracking-wider text-gray-300">
              TDS Invoice Breakdown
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

          <div className="flex flex-col gap-3">
            <div className="flex justify-between">
              <span className="text-gray-400">Section Reference</span>
              <span className="text-white text-xs font-bold">Section {tdsResult.sectionCode} - {tdsResult.sectionName}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-400">Applicable Rate</span>
              <span className="text-white font-mono">{tdsResult.rateUsed}%</span>
            </div>

            <div className="flex justify-between border-b border-blue-900/10 pb-2.5">
              <span className="text-gray-400">Section Threshold</span>
              <span className="text-amber-500 font-mono">₹{formatNumber(tdsResult.threshold, 0)}</span>
            </div>

            {tdsResult.isBelowThreshold && !forceTDS ? (
              <div className="bg-amber-500/10 border border-amber-500/25 p-3 rounded-xl flex items-start gap-2 text-xs">
                <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div className="text-amber-400">
                  Transaction amount (₹{formatNumber(tdsResult.paymentAmount, 0)}) is <strong>below threshold</strong> (₹{formatNumber(tdsResult.threshold, 0)}). 
                  No TDS deducted. Click "Force Deduction" to bypass.
                </div>
              </div>
            ) : null}

            <div className="flex justify-between text-red-400">
              <span>TDS Withholding Amount</span>
              <span className="font-mono font-bold">-₹{formatNumber(tdsResult.tdsAmount)}</span>
            </div>

            <div className="flex justify-between text-white border-t border-blue-900/15 pt-3 font-extrabold text-base">
              <span>Net Pay to Payee</span>
              <span className="font-mono text-emerald-400">₹{formatNumber(tdsResult.netPayment)}</span>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
