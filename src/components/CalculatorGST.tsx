/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { calculateGST, formatNumber } from '../utils/calc';
import { CalculationHistoryItem, FavoriteItem } from '../types';
import { playClickSound, playHapticSound } from '../utils/audio';
import { Star, Check, Copy, Share2 } from 'lucide-react';

interface CalculatorGSTProps {
  onAddHistory: (item: Omit<CalculationHistoryItem, 'id' | 'timestamp'>) => void;
  onAddFavorite: (item: Omit<FavoriteItem, 'id' | 'timestamp'>) => void;
  soundEnabled: boolean;
  hapticEnabled: boolean;
  triggerHapticFeedback: () => void;
}

export default function CalculatorGST({
  onAddHistory,
  onAddFavorite,
  soundEnabled,
  hapticEnabled,
  triggerHapticFeedback
}: CalculatorGSTProps) {
  const [amountInput, setAmountInput] = useState('10000');
  const [selectedRate, setSelectedRate] = useState<number>(18);
  const [isInclusive, setIsInclusive] = useState(false);
  const [customRateInput, setCustomRateInput] = useState('15');
  const [isCustomRate, setIsCustomRate] = useState(false);
  const [favoritesStatus, setFavoritesStatus] = useState(false);
  const [copied, setCopied] = useState(false);

  const rates = [5, 12, 18, 28];

  const handleFeedback = () => {
    if (soundEnabled) playClickSound();
    if (hapticEnabled) {
      playHapticSound();
      triggerHapticFeedback();
    }
  };

  const amount = parseFloat(amountInput) || 0;
  const rate = isCustomRate ? (parseFloat(customRateInput) || 0) : selectedRate;
  const result = calculateGST(amount, rate, isInclusive);

  const handleCalculate = () => {
    handleFeedback();
    onAddHistory({
      category: isInclusive ? 'Reverse GST' : 'GST',
      title: `${isInclusive ? 'Reverse GST' : 'GST'} (${rate}%)`,
      expression: `${formatNumber(amount)} @ ${rate}% (${isInclusive ? 'Incl.' : 'Excl.'})`,
      result: formatNumber(result.gstAmount),
      details: {
        "Base Amount": result.exclusiveAmount,
        "GST Rate": `${rate}%`,
        "CGST (Central)": result.cgstAmount,
        "SGST (State)": result.sgstAmount,
        "Total Amount": result.inclusiveAmount
      }
    });

    // Reset favorites status
    setFavoritesStatus(false);
  };

  const handleFavoriteClick = () => {
    handleFeedback();
    onAddFavorite({
      category: isInclusive ? 'Reverse GST' : 'GST',
      name: `${isInclusive ? 'Reverse GST' : 'GST'} (${rate}%) - ${formatNumber(amount)}`,
      expression: `${formatNumber(amount)} @ ${rate}% (${isInclusive ? 'Incl.' : 'Excl.'})`,
      result: formatNumber(result.gstAmount),
      details: {
        "Base Amount": result.exclusiveAmount,
        "GST Rate": `${rate}%`,
        "CGST (Central)": result.cgstAmount,
        "SGST (State)": result.sgstAmount,
        "Total Amount": result.inclusiveAmount
      }
    });
    setFavoritesStatus(true);
  };

  const handleCopy = () => {
    handleFeedback();
    const textToCopy = `GST Calculation Report:
Amount: ₹${formatNumber(amount)}
Type: ${isInclusive ? 'Inclusive of GST' : 'Exclusive of GST'}
GST Rate: ${rate}%
Original Base Price: ₹${formatNumber(result.exclusiveAmount)}
Total GST: ₹${formatNumber(result.gstAmount)}
CGST (50%): ₹${formatNumber(result.cgstAmount)}
SGST (50%): ₹${formatNumber(result.sgstAmount)}
Total Invoice Price: ₹${formatNumber(result.inclusiveAmount)}`;
    
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#080B15] overflow-y-auto pb-8 p-5">
      
      <div className="flex flex-col gap-1 mb-5">
        <h2 className="text-xl font-bold text-white tracking-wide">GST / Reverse GST</h2>
        <p className="text-xs text-blue-400">Calculate CGST, SGST, and net tax values instantly.</p>
      </div>

      {/* Input Slabs */}
      <div className="flex flex-col gap-4 bg-[#0F1424] p-4.5 rounded-2xl border border-blue-900/10 mb-5 shadow-lg">
        
        {/* Toggle add/remove GST */}
        <div className="flex bg-[#070913] p-1 rounded-xl">
          <button
            onClick={() => { handleFeedback(); setIsInclusive(false); }}
            className={`flex-1 py-2 text-xs font-bold rounded-lg cursor-pointer transition-all ${
              !isInclusive ? 'bg-blue-600 text-white shadow' : 'text-gray-400 hover:text-white'
            }`}
          >
            Add GST (Exclusive)
          </button>
          <button
            onClick={() => { handleFeedback(); setIsInclusive(true); }}
            className={`flex-1 py-2 text-xs font-bold rounded-lg cursor-pointer transition-all ${
              isInclusive ? 'bg-blue-600 text-white shadow' : 'text-gray-400 hover:text-white'
            }`}
          >
            Remove GST (Inclusive)
          </button>
        </div>

        {/* Input amount */}
        <div>
          <label className="text-[10px] uppercase tracking-wider text-blue-400 font-bold block mb-1.5">
            Transaction Amount (₹)
          </label>
          <input
            type="number"
            value={amountInput}
            onChange={(e) => { setAmountInput(e.target.value); setFavoritesStatus(false); }}
            className="w-full bg-[#070913] border border-blue-950/40 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-lg font-mono font-semibold focus:outline-none"
            placeholder="Enter gross amount"
          />
        </div>

        {/* Slabs List */}
        <div>
          <label className="text-[10px] uppercase tracking-wider text-blue-400 font-bold block mb-2">
            Select GST Rate (%)
          </label>
          <div className="grid grid-cols-4 gap-2 mb-2">
            {rates.map((r) => (
              <button
                key={r}
                onClick={() => {
                  handleFeedback();
                  setSelectedRate(r);
                  setIsCustomRate(false);
                  setFavoritesStatus(false);
                }}
                className={`py-2.5 rounded-xl text-xs font-bold tracking-wider cursor-pointer border transition-all ${
                  selectedRate === r && !isCustomRate
                    ? 'bg-blue-600 border-blue-500 text-white shadow-md'
                    : 'bg-[#070913] border-blue-950/20 text-gray-300 hover:bg-[#11162B]'
                }`}
              >
                {r}%
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              handleFeedback();
              setIsCustomRate(true);
              setFavoritesStatus(false);
            }}
            className={`w-full py-2.5 rounded-xl text-xs font-bold tracking-wider cursor-pointer border transition-all ${
              isCustomRate
                ? 'bg-blue-600 border-blue-500 text-white shadow-md'
                : 'bg-[#070913]/50 border-blue-950/20 text-gray-400 hover:bg-[#11162B]'
            }`}
          >
            Use Custom Tax Rate %
          </button>
        </div>

        {/* Custom rate input */}
        {isCustomRate && (
          <div className="animate-fade-in">
            <label className="text-[10px] uppercase tracking-wider text-blue-400 font-bold block mb-1.5">
              Enter Custom GST Rate (%)
            </label>
            <input
              type="number"
              value={customRateInput}
              onChange={(e) => { setCustomRateInput(e.target.value); setFavoritesStatus(false); }}
              className="w-full bg-[#070913] border border-blue-950/40 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white text-sm font-mono focus:outline-none"
              placeholder="e.g. 15"
            />
          </div>
        )}

        <button
          onClick={handleCalculate}
          className="w-full mt-2 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl transition-all active:scale-98 cursor-pointer shadow-lg border border-blue-400/10 text-xs tracking-wider uppercase"
        >
          Compute & Add History
        </button>

      </div>

      {/* Numerical GST Breakdown Card */}
      <div className="flex flex-col gap-4 bg-[#0F1424] p-5 rounded-2xl border border-blue-900/10 shadow-xl">
        
        <h3 className="text-xs uppercase font-extrabold tracking-wider text-gray-300 pb-2.5 border-b border-blue-900/10">
          Calculation Breakdown
        </h3>

        <div className="flex flex-col gap-3.5 text-sm">
          
          <div className="flex items-center justify-between">
            <span className="text-gray-400">Base Price (Exclusive)</span>
            <span className="text-white font-bold font-mono">₹{formatNumber(result.exclusiveAmount)}</span>
          </div>

          <div className="flex items-center justify-between text-blue-300">
            <span>CGST (Central GST - {rate / 2}%)</span>
            <span className="font-semibold font-mono">₹{formatNumber(result.cgstAmount)}</span>
          </div>

          <div className="flex items-center justify-between text-blue-300">
            <span>SGST (State GST - {rate / 2}%)</span>
            <span className="font-semibold font-mono">₹{formatNumber(result.sgstAmount)}</span>
          </div>

          <div className="flex items-center justify-between text-emerald-400 font-semibold border-t border-blue-900/15 pt-3.5">
            <span>Total GST Amount ({rate}%)</span>
            <span className="font-bold font-mono">₹{formatNumber(result.gstAmount)}</span>
          </div>

          <div className="flex items-center justify-between text-white font-extrabold text-base border-t border-blue-900/15 pt-3.5">
            <span>Total Invoice Value (Inclusive)</span>
            <span className="font-mono text-lg text-amber-500">₹{formatNumber(result.inclusiveAmount)}</span>
          </div>

        </div>

        {/* Operational buttons */}
        <div className="grid grid-cols-3 gap-2 mt-2">
          <button
            onClick={handleCopy}
            className="py-2.5 px-2 bg-white/5 border border-white/10 rounded-xl text-[10px] font-bold text-gray-300 hover:bg-white/10 cursor-pointer flex items-center justify-center gap-1.5 transition-all"
          >
            <Copy className="w-3 h-3 text-blue-400" />
            {copied ? 'Copied' : 'Copy'}
          </button>
          
          <button
            onClick={() => {
              handleFeedback();
              const shareText = `GST calculation on ₹${formatNumber(amount)} at ${rate}%: GST = ₹${formatNumber(result.gstAmount)}, Total = ₹${formatNumber(result.inclusiveAmount)}`;
              navigator.clipboard.writeText(shareText);
              alert("Calculation copied to clipboard as quick shareable link!");
            }}
            className="py-2.5 px-2 bg-white/5 border border-white/10 rounded-xl text-[10px] font-bold text-gray-300 hover:bg-white/10 cursor-pointer flex items-center justify-center gap-1.5 transition-all"
          >
            <Share2 className="w-3 h-3 text-blue-400" />
            Share
          </button>

          <button
            onClick={handleFavoriteClick}
            disabled={favoritesStatus}
            className={`py-2.5 px-2 rounded-xl text-[10px] font-bold border cursor-pointer flex items-center justify-center gap-1.5 transition-all ${
              favoritesStatus
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
            }`}
          >
            <Star className="w-3 h-3 fill-current text-amber-400" />
            {favoritesStatus ? 'Saved' : 'Save'}
          </button>
        </div>

      </div>

    </div>
  );
}
