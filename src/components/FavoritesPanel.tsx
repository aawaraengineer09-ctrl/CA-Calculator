/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { FavoriteItem } from '../types';
import { playClickSound, playHapticSound } from '../utils/audio';
import { Trash2, Star, Search, Copy, ClipboardCheck } from 'lucide-react';

interface FavoritesPanelProps {
  favorites: FavoriteItem[];
  onDeleteFavorite: (id: string) => void;
  soundEnabled: boolean;
  hapticEnabled: boolean;
  triggerHapticFeedback: () => void;
}

export default function FavoritesPanel({
  favorites,
  onDeleteFavorite,
  soundEnabled,
  hapticEnabled,
  triggerHapticFeedback
}: FavoritesPanelProps) {
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleFeedback = () => {
    if (soundEnabled) playClickSound();
    if (hapticEnabled) {
      playHapticSound();
      triggerHapticFeedback();
    }
  };

  const filteredFavorites = favorites.filter((item) => {
    const text = (item.name + ' ' + item.category + ' ' + (item.expression || '') + ' ' + item.result).toLowerCase();
    return text.includes(search.toLowerCase());
  });

  const handleCopy = (item: FavoriteItem) => {
    handleFeedback();
    let detailText = '';
    if (item.details) {
      detailText = '\nDetails:\n' + Object.entries(item.details)
        .map(([k, v]) => `• ${k}: ${v}`)
        .join('\n');
    }
    const textToCopy = `MISSION CA Favorite Calculation:
Name: ${item.name}
Category: ${item.category}
Calculation: ${item.expression || ''}
Result: ${item.result}${detailText}`;

    navigator.clipboard.writeText(textToCopy);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#080B15] overflow-y-auto pb-8 p-5">
      
      <div className="flex flex-col gap-1 mb-4">
        <h2 className="text-xl font-bold text-white tracking-wide">Saved Favorites</h2>
        <p className="text-xs text-blue-400">Manage bookmarks of your most frequent equations or computations.</p>
      </div>

      {/* Search Bar */}
      {favorites.length > 0 && (
        <div className="relative mb-5">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#0F1424] border border-blue-950/40 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
            placeholder="Search through favorites..."
          />
        </div>
      )}

      {filteredFavorites.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-gray-400 my-auto">
          <Star className="w-16 h-16 text-blue-950/60 mb-4 animate-pulse fill-blue-950/10" />
          <p className="font-semibold text-sm">No bookmarks recorded</p>
          <p className="text-xs text-gray-500 mt-1 max-w-[240px]">Click "Save Favorite" under any computation result to store references here.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3.5">
          {filteredFavorites.map((item) => (
            <div
              key={item.id}
              className="bg-[#0F1424] p-4.5 rounded-2xl border border-blue-900/10 shadow-md relative flex flex-col gap-2 transition-all hover:border-blue-500/20"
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
                    onClick={() => { handleFeedback(); onDeleteFavorite(item.id); }}
                    className="p-1.5 hover:bg-red-500/10 rounded-lg text-gray-400 hover:text-red-400 cursor-pointer transition-all"
                    title="Remove Favorite"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-col">
                <p className="text-xs font-bold text-white tracking-wide">{item.name}</p>
                {item.expression && <p className="text-[11px] text-gray-500 font-mono mt-1 break-all">{item.expression}</p>}
                <p className="text-lg font-black text-amber-500 font-mono mt-1 break-all">{item.result}</p>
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
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
