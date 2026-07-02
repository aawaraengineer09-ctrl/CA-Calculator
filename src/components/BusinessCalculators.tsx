/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { calculateDiscount, calculateProfitLoss, calculateBreakEven, formatNumber } from '../utils/calc';
import { CalculationHistoryItem, FavoriteItem } from '../types';
import { playClickSound, playHapticSound } from '../utils/audio';
import { Star, Tag, ShoppingCart, Percent, TrendingUp, HelpCircle } from 'lucide-react';

interface BusinessCalculatorsProps {
  onAddHistory: (item: Omit<CalculationHistoryItem, 'id' | 'timestamp'>) => void;
  onAddFavorite: (item: Omit<FavoriteItem, 'id' | 'timestamp'>) => void;
  soundEnabled: boolean;
  hapticEnabled: boolean;
  triggerHapticFeedback: () => void;
}

export default function BusinessCalculators({
  onAddHistory,
  onAddFavorite,
  soundEnabled,
  hapticEnabled,
  triggerHapticFeedback
}: BusinessCalculatorsProps) {
  const [activeTab, setActiveTab] = useState<'discount' | 'pl' | 'breakeven'>('discount');

  // Discount states
  const [discOriginal, setDiscOriginal] = useState('1500');
  const [discPercent, setDiscPercent] = useState('25');

  // Profit/Loss states
  const [plCost, setPlCost] = useState('8000');
  const [plSelling, setPlSelling] = useState('11500');

  // Break-even states
  const [beFixed, setBeFixed] = useState('50000');
  const [beVariable, setBeVariable] = useState('15');
  const [beSelling, setBeSelling] = useState('25');

  const [favoritesStatus, setFavoritesStatus] = useState(false);

  const handleFeedback = () => {
    if (soundEnabled) playClickSound();
    if (hapticEnabled) {
      playHapticSound();
      triggerHapticFeedback();
    }
  };

  // Perform Calculations
  const discountRes = calculateDiscount(parseFloat(discOriginal) || 0, parseFloat(discPercent) || 0);
  const plRes = calculateProfitLoss(parseFloat(plCost) || 0, parseFloat(plSelling) || 0);
  const beRes = calculateBreakEven(parseFloat(beFixed) || 0, parseFloat(beVariable) || 0, parseFloat(beSelling) || 0);

  const handleCalculate = () => {
    handleFeedback();
    if (activeTab === 'discount') {
      onAddHistory({
        category: 'Discount',
        title: `Discount (${discPercent}%)`,
        expression: `₹${formatNumber(discountRes.originalPrice)} with ${discPercent}% Discount`,
        result: formatNumber(discountRes.finalPrice),
        details: {
          "Original Price": discountRes.originalPrice,
          "Discount Rate": `${discPercent}%`,
          "Total Savings": discountRes.discountAmount,
          "Net Payable Price": discountRes.finalPrice
        }
      });
    } else if (activeTab === 'pl') {
      onAddHistory({
        category: 'Profit & Loss',
        title: `P&L (${plRes.isProfit ? 'Profit' : 'Loss'})`,
        expression: `CP: ₹${formatNumber(plRes.costPrice)} | SP: ₹${formatNumber(plRes.sellingPrice)}`,
        result: `${plRes.isProfit ? '+' : '-'}₹${formatNumber(plRes.amount)}`,
        details: {
          "Cost Price": plRes.costPrice,
          "Selling Price": plRes.sellingPrice,
          "Status": plRes.isProfit ? 'Profit' : 'Loss',
          "Gain/Loss amount": plRes.amount,
          "Markup (on Cost)": `${plRes.markupPercentage}%`,
          "Margin (on Selling)": `${plRes.marginPercentage}%`
        }
      });
    } else {
      onAddHistory({
        category: 'Break-even',
        title: 'Break-even Analysis',
        expression: `FC: ₹${formatNumber(beRes.fixedCosts)} | VC: ₹${beRes.variableCostPerUnit}/unit | Price: ₹${beRes.sellingPricePerUnit}/unit`,
        result: `${beRes.breakEvenUnits} Units`,
        details: {
          "Fixed Cost": beRes.fixedCosts,
          "Variable Cost per Unit": beRes.variableCostPerUnit,
          "Selling Price per Unit": beRes.sellingPricePerUnit,
          "Contribution Margin": beRes.contributionMargin,
          "Contribution Ratio": `${beRes.contributionMarginRatio}%`,
          "Break-even Output": `${beRes.breakEvenUnits} Units`,
          "Break-even Turnover": beRes.breakEvenSales
        }
      });
    }
    setFavoritesStatus(false);
  };

  const handleFavoriteClick = () => {
    handleFeedback();
    if (activeTab === 'discount') {
      onAddFavorite({
        category: 'Discount',
        name: `Disc ${discPercent}% on ${formatNumber(discountRes.originalPrice)}`,
        expression: `₹${formatNumber(discountRes.originalPrice)} with ${discPercent}% Discount`,
        result: formatNumber(discountRes.finalPrice),
        details: { "Savings": discountRes.discountAmount }
      });
    } else if (activeTab === 'pl') {
      onAddFavorite({
        category: 'Profit & Loss',
        name: `P&L CP:${formatNumber(plRes.costPrice)} SP:${formatNumber(plRes.sellingPrice)}`,
        expression: `CP: ₹${formatNumber(plRes.costPrice)} | SP: ₹${formatNumber(plRes.sellingPrice)}`,
        result: `${plRes.isProfit ? '+' : '-'}₹${formatNumber(plRes.amount)}`,
        details: { "Margin": `${plRes.marginPercentage}%` }
      });
    } else {
      onAddFavorite({
        category: 'Break-even',
        name: `BEP FC:${formatNumber(beRes.fixedCosts)}`,
        expression: `Fixed Costs: ₹${formatNumber(beRes.fixedCosts)}`,
        result: `${beRes.breakEvenUnits} Units`,
        details: { "BEP Sales": beRes.breakEvenSales }
      });
    }
    setFavoritesStatus(true);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#080B15] overflow-y-auto pb-8 p-5">
      
      <div className="flex flex-col gap-1 mb-5">
        <h2 className="text-xl font-bold text-white tracking-wide">Business Calculators</h2>
        <p className="text-xs text-blue-400">Essential utilities for pricing, markup-margin, and cost volume analysis.</p>
      </div>

      {/* Mode selectors */}
      <div className="grid grid-cols-3 bg-[#0F1424] p-1 rounded-xl mb-5 border border-blue-900/10">
        <button
          onClick={() => { handleFeedback(); setActiveTab('discount'); setFavoritesStatus(false); }}
          className={`py-2 text-[10px] font-bold rounded-lg cursor-pointer transition-all flex flex-col items-center justify-center gap-1 ${
            activeTab === 'discount' ? 'bg-blue-600 text-white shadow' : 'text-gray-400 hover:text-white'
          }`}
        >
          <Tag className="w-3.5 h-3.5" />
          Discount
        </button>
        <button
          onClick={() => { handleFeedback(); setActiveTab('pl'); setFavoritesStatus(false); }}
          className={`py-2 text-[10px] font-bold rounded-lg cursor-pointer transition-all flex flex-col items-center justify-center gap-1 ${
            activeTab === 'pl' ? 'bg-blue-600 text-white shadow' : 'text-gray-400 hover:text-white'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          Profit & Loss
        </button>
        <button
          onClick={() => { handleFeedback(); setActiveTab('breakeven'); setFavoritesStatus(false); }}
          className={`py-2 text-[10px] font-bold rounded-lg cursor-pointer transition-all flex flex-col items-center justify-center gap-1 ${
            activeTab === 'breakeven' ? 'bg-blue-600 text-white shadow' : 'text-gray-400 hover:text-white'
          }`}
        >
          <ShoppingCart className="w-3.5 h-3.5" />
          Break-even
        </button>
      </div>

      {/* Main Form Fields depending on selection */}
      <div className="flex flex-col gap-4 bg-[#0F1424] p-4.5 rounded-2xl border border-blue-900/10 mb-5 shadow-lg">
        
        {activeTab === 'discount' && (
          <div className="flex flex-col gap-3.5 animate-fade-in">
            <div>
              <label className="text-[10px] uppercase tracking-wider text-blue-400 font-bold block mb-1.5">Original Item Price (₹)</label>
              <input
                type="number"
                value={discOriginal}
                onChange={(e) => { setDiscOriginal(e.target.value); setFavoritesStatus(false); }}
                className="w-full bg-[#070913] border border-blue-950/40 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white font-mono font-semibold focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-wider text-blue-400 font-bold block mb-1.5">Discount Rate (%)</label>
              <input
                type="number"
                value={discPercent}
                onChange={(e) => { setDiscPercent(e.target.value); setFavoritesStatus(false); }}
                className="w-full bg-[#070913] border border-blue-950/40 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white font-mono font-semibold focus:outline-none"
              />
            </div>
          </div>
        )}

        {activeTab === 'pl' && (
          <div className="flex flex-col gap-3.5 animate-fade-in">
            <div>
              <label className="text-[10px] uppercase tracking-wider text-blue-400 font-bold block mb-1.5">Cost Price (CP) (₹)</label>
              <input
                type="number"
                value={plCost}
                onChange={(e) => { setPlCost(e.target.value); setFavoritesStatus(false); }}
                className="w-full bg-[#070913] border border-blue-950/40 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white font-mono font-semibold focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-wider text-blue-400 font-bold block mb-1.5">Selling Price (SP) (₹)</label>
              <input
                type="number"
                value={plSelling}
                onChange={(e) => { setPlSelling(e.target.value); setFavoritesStatus(false); }}
                className="w-full bg-[#070913] border border-blue-950/40 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white font-mono font-semibold focus:outline-none"
              />
            </div>
          </div>
        )}

        {activeTab === 'breakeven' && (
          <div className="flex flex-col gap-3.5 animate-fade-in">
            <div>
              <label className="text-[10px] uppercase tracking-wider text-blue-400 font-bold block mb-1.5">Total Fixed Costs (₹)</label>
              <input
                type="number"
                value={beFixed}
                onChange={(e) => { setBeFixed(e.target.value); setFavoritesStatus(false); }}
                className="w-full bg-[#070913] border border-blue-950/40 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white font-mono font-semibold focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] uppercase tracking-wider text-blue-400 font-bold block mb-1.5">VC per Unit (₹)</label>
                <input
                  type="number"
                  value={beVariable}
                  onChange={(e) => { setBeVariable(e.target.value); setFavoritesStatus(false); }}
                  className="w-full bg-[#070913] border border-blue-950/40 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white font-mono font-semibold focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-blue-400 font-bold block mb-1.5">SP per Unit (₹)</label>
                <input
                  type="number"
                  value={beSelling}
                  onChange={(e) => { setBeSelling(e.target.value); setFavoritesStatus(false); }}
                  className="w-full bg-[#070913] border border-blue-950/40 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white font-mono font-semibold focus:outline-none"
                />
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
      <div className="flex flex-col gap-4 bg-[#0F1424] p-5 rounded-2xl border border-blue-900/10 shadow-xl">
        
        <div className="flex items-center justify-between pb-2.5 border-b border-blue-900/10">
          <h3 className="text-xs uppercase font-extrabold tracking-wider text-gray-300">
            Computation Outcomes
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

        {activeTab === 'discount' && (
          <div className="flex flex-col gap-3.5 text-sm animate-fade-in">
            <div className="flex justify-between items-center text-gray-400">
              <span>Original Listed Price</span>
              <span className="font-mono text-white font-semibold">₹{formatNumber(discountRes.originalPrice)}</span>
            </div>
            <div className="flex justify-between items-center text-emerald-400 font-semibold">
              <span>Total Amount Saved ({discPercent}%)</span>
              <span className="font-mono font-bold">-₹{formatNumber(discountRes.discountAmount)}</span>
            </div>
            <div className="flex justify-between items-center text-white font-extrabold border-t border-blue-900/15 pt-3">
              <span>Final Billable Price</span>
              <span className="font-mono text-lg text-amber-500">₹{formatNumber(discountRes.finalPrice)}</span>
            </div>
          </div>
        )}

        {activeTab === 'pl' && (
          <div className="flex flex-col gap-3.5 text-sm animate-fade-in">
            <div className="flex justify-between items-center text-gray-400">
              <span>Cost Price (CP)</span>
              <span className="font-mono text-white font-semibold">₹{formatNumber(plRes.costPrice)}</span>
            </div>
            <div className="flex justify-between items-center text-gray-400">
              <span>Selling Price (SP)</span>
              <span className="font-mono text-white font-semibold">₹{formatNumber(plRes.sellingPrice)}</span>
            </div>
            <div className={`flex justify-between items-center font-bold border-t border-blue-900/15 pt-3 ${
              plRes.isProfit ? 'text-emerald-400' : 'text-red-400'
            }`}>
              <span>Trading Outcome</span>
              <span className="font-mono text-base">
                {plRes.isProfit ? 'Profit' : 'Loss'} of ₹{formatNumber(plRes.amount)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-1">
              <div className="bg-[#070913]/40 p-2.5 rounded-lg border border-white/2">
                <span className="text-[9px] text-gray-400 uppercase font-bold">Markup % (on cost)</span>
                <p className="text-sm font-bold text-white font-mono">{plRes.markupPercentage}%</p>
              </div>
              <div className="bg-[#070913]/40 p-2.5 rounded-lg border border-white/2">
                <span className="text-[9px] text-gray-400 uppercase font-bold">Margin % (on sales)</span>
                <p className="text-sm font-bold text-white font-mono">{plRes.marginPercentage}%</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'breakeven' && (
          <div className="flex flex-col gap-3.5 text-sm animate-fade-in">
            <div className="flex justify-between items-center text-gray-400">
              <span>Contribution Margin (per Unit)</span>
              <span className="font-mono text-white font-semibold">₹{formatNumber(beRes.contributionMargin)}</span>
            </div>
            <div className="flex justify-between items-center text-gray-400">
              <span>P/V Ratio (Contribution Ratio)</span>
              <span className="font-mono text-white font-semibold">{beRes.contributionMarginRatio}%</span>
            </div>
            <div className="flex justify-between items-center text-white font-extrabold border-t border-blue-900/15 pt-3">
              <span>Break-even Sales Volume</span>
              <span className="font-mono text-base text-blue-400">{beRes.breakEvenUnits} Units</span>
            </div>
            <div className="flex justify-between items-center text-white font-extrabold border-t border-blue-900/15 pt-3">
              <span>Break-even Sales Turnover</span>
              <span className="font-mono text-lg text-amber-500">₹{formatNumber(beRes.breakEvenSales)}</span>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
