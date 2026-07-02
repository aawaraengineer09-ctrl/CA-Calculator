/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CalculationHistoryItem } from '../types';
import { playClickSound, playHapticSound } from '../utils/audio';
import { Trash2, History, Search, Copy, Share2, ClipboardCheck } from 'lucide-react';

interface HistoryPanelProps {
  history: CalculationHistoryItem[];
  onClearAll: () => void;
  onDeleteItem: (id: string) => void;
  soundEnabled: boolean;
  hapticEnabled: boolean;
  triggerHapticFeedback: () => void;
}

export default function HistoryPanel({
  history,
  onClearAll,
  onDeleteItem,
  soundEnabled,
  hapticEnabled,
  triggerHapticFeedback
}: HistoryPanelProps) {
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleFeedback = () => {
    if (soundEnabled) playClickSound();
    if (hapticEnabled) {
      playHapticSound();
      triggerHapticFeedback();
    }
  };

  const filteredHistory = history.filter((item) => {
    const text = (item.title + ' ' + item.category + ' ' + (item.expression || '') + ' ' + item.result).toLowerCase();
    return text.includes(search.toLowerCase());
  });

  const handleCopy = (item: CalculationHistoryItem) => {
    handleFeedback();
    let detailText = '';
    if (item.details) {
      detailText = '\nDetails:\n' + Object.entries(item.details)
        .map(([k, v]) => `• ${k}: ${v}`)
        .join('\n');
    }
    const textToCopy = `MISSION CA Calculation Report:
Category: ${item.category}
Calculation: ${item.expression || item.title}
Result: ${item.result}${detailText}`;

    navigator.clipboard.writeText(textToCopy);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#080B15] overflow-y-auto pb-8 p-5">
      
      <div className="flex items-center justify-between mb-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-bold text-white tracking-wide">Calculation History</h2>
          <p className="text-xs text-blue-400">Review your past equations and financial calculations.</p>
        </div>
        {history.length > 0 && (
          <button
            onClick={() => { handleFeedback(); onClearAll(); }}
            className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl cursor-pointer border border-red-500/20 active:scale-95 transition-all text-xs font-bold"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Search Bar */}
      {history.length > 0 && (
        <div className="relative mb-5">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#0F1424] border border-blue-950/40 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
            placeholder="Search through calculations..."
          />
        </div>
      )}

      {filteredHistory.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-gray-400 my-auto">
          <History className="w-16 h-16 text-blue-950/60 mb-4 animate-pulse" />
          <p className="font-semibold text-sm">No calculations registered</p>
          <p className="text-xs text-gray-500 mt-1 max-w-[240px]">Past calculations from the math pad and student calculators will auto-save here.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3.5">
          {filteredHistory.map((item) => (
            <div
              key={item.id}
              className="bg-[#0F1424] p-4.5 rounded-2xl border border-blue-900/10 shadow-md relative group flex flex-col gap-2 transition-all hover:border-blue-500/20"
            >
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-bold text-blue-400 uppercase tracking-wider bg-blue-950/40 px-2 py-0.5 rounded-md">
                  {item.category}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleCopy(item)}
                    className="p-1.5 hover:bg-white/5 rounded-lg text-gray-400 hover:text-white cursor-pointer transition-all"
                    title="Copy calculation info"
                  >
                    {copiedId === item.id ? <ClipboardCheck className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={() => { handleFeedback(); onDeleteItem(item.id); }}
                    className="p-1.5 hover:bg-red-500/10 rounded-lg text-gray-400 hover:text-red-400 cursor-pointer transition-all"
                    title="Delete item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-col">
                <p className="text-xs text-gray-400 font-mono break-all">{item.expression}</p>
                <p className="text-lg font-black text-white font-mono mt-1 break-all">{item.result}</p>
              </div>

              {item.details && Object.keys(item.details).length > 0 && (
                <div className="mt-2 pt-2 border-t border-blue-950/40 grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] text-gray-400 font-mono">
                  {Object.entries(item.details).map(([key, value]) => (
                    <div key={key} className="flex justify-between border-b border-blue-950/10 py-0.5">
                      <span className="text-gray-500 shrink-0 mr-1">{key}</span>
                      <span className="text-gray-300 font-bold truncate">{value}</span>
                    </div>
                  ))}
                </div>
              )}

              <span className="text-[8px] text-gray-500 font-semibold self-end mt-1 font-mono">
                {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
