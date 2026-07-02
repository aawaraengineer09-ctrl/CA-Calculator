/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import DeviceFrame from './components/DeviceFrame';
import SplashScreen from './components/SplashScreen';
import CalculatorNormal from './components/CalculatorNormal';
import CalculatorGST from './components/CalculatorGST';
import InterestCalculators from './components/InterestCalculators';
import BusinessCalculators from './components/BusinessCalculators';
import LoanEMICalculators from './components/LoanEMICalculators';
import TaxCalculators from './components/TaxCalculators';
import DepreciationCalculator from './components/DepreciationCalculator';
import HistoryPanel from './components/HistoryPanel';
import FavoritesPanel from './components/FavoritesPanel';
import SettingsPanel from './components/SettingsPanel';
import AITutorPanel from './components/AITutorPanel';

import { CalculationHistoryItem, FavoriteItem, ChatMessage, AppSettings } from './types';
import { playClickSound, playHapticSound } from './utils/audio';

import { 
  Calculator as CalcIcon, 
  Grid, 
  GraduationCap, 
  History as HistIcon, 
  Settings as SettingsIcon,
  ChevronLeft,
  Percent,
  Coins,
  Landmark,
  TrendingUp,
  Tag,
  Briefcase,
  Layers,
  Award,
  BookOpen,
  DollarSign,
  ShieldAlert
} from 'lucide-react';

export default function App() {
  const [isSplash, setIsSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<'calculator' | 'tools' | 'ai_tutor' | 'logs' | 'settings'>('calculator');
  const [activeCATool, setActiveCATool] = useState<string | null>(null);

  // Storage states
  const [history, setHistory] = useState<CalculationHistoryItem[]>([]);
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    theme: 'dark',
    soundEnabled: true,
    hapticEnabled: true,
    activeExamIndex: 0
  });

  // Haptic feedback shake effect trigger
  const [hapticShake, setHapticShake] = useState(false);

  // Load from LocalStorage for Offline Support
  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem('ca_calc_history');
      if (savedHistory) setHistory(JSON.parse(savedHistory));

      const savedFavorites = localStorage.getItem('ca_calc_favorites');
      if (savedFavorites) setFavorites(JSON.parse(savedFavorites));

      const savedChats = localStorage.getItem('ca_calc_chats');
      if (savedChats) setChatHistory(JSON.parse(savedChats));

      const savedSettings = localStorage.getItem('ca_calc_settings');
      if (savedSettings) setSettings(JSON.parse(savedSettings));
    } catch (e) {
      console.error("Local storage failed to load:", e);
    }
  }, []);

  // Save changes to localStorage
  const saveHistory = (newHistory: CalculationHistoryItem[]) => {
    setHistory(newHistory);
    localStorage.setItem('ca_calc_history', JSON.stringify(newHistory));
  };

  const saveFavorites = (newFavorites: FavoriteItem[]) => {
    setFavorites(newFavorites);
    localStorage.setItem('ca_calc_favorites', JSON.stringify(newFavorites));
  };

  const saveChats = (newChats: ChatMessage[]) => {
    setChatHistory(newChats);
    localStorage.setItem('ca_calc_chats', JSON.stringify(newChats));
  };

  const saveSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    localStorage.setItem('ca_calc_settings', JSON.stringify(newSettings));
  };

  // Add Item actions
  const handleAddHistory = (item: Omit<CalculationHistoryItem, 'id' | 'timestamp'>) => {
    const newItem: CalculationHistoryItem = {
      ...item,
      id: Math.random().toString(),
      timestamp: new Date().toISOString()
    };
    saveHistory([newItem, ...history].slice(0, 100)); // Keep last 100 entries
  };

  const handleAddFavorite = (item: Omit<FavoriteItem, 'id' | 'timestamp'>) => {
    const newItem: FavoriteItem = {
      ...item,
      id: Math.random().toString(),
      timestamp: new Date().toISOString()
    };
    // Avoid double entries
    if (!favorites.some(f => f.expression === item.expression && f.result === item.result)) {
      saveFavorites([newItem, ...favorites]);
    }
  };

  const handleAddChatMessage = (msg: ChatMessage) => {
    saveChats([...chatHistory, msg]);
  };

  const handleClearHistory = () => {
    saveHistory([]);
  };

  const handleDeleteHistoryItem = (id: string) => {
    saveHistory(history.filter(item => item.id !== id));
  };

  const handleDeleteFavorite = (id: string) => {
    saveFavorites(favorites.filter(item => item.id !== id));
  };

  const handleResetAllData = () => {
    saveHistory([]);
    saveFavorites([]);
    saveChats([]);
    saveSettings({
      theme: 'dark',
      soundEnabled: true,
      hapticEnabled: true,
      activeExamIndex: 0
    });
  };

  const triggerHapticFeedback = () => {
    setHapticShake(true);
    setTimeout(() => setHapticShake(false), 150);
  };

  const handleTabChange = (tab: typeof activeTab) => {
    if (settings.soundEnabled) playClickSound();
    if (settings.hapticEnabled) {
      playHapticSound();
      triggerHapticFeedback();
    }
    setActiveTab(tab);
    // Reset individual tool focus if switching main tabs
    if (tab !== 'tools') {
      setActiveCATool(null);
    }
  };

  // Render current selected screen content
  const renderScreenContent = () => {
    switch (activeTab) {
      case 'calculator':
        return (
          <CalculatorNormal
            onAddHistory={handleAddHistory}
            onAddFavorite={handleAddFavorite}
            soundEnabled={settings.soundEnabled}
            hapticEnabled={settings.hapticEnabled}
            triggerHapticFeedback={triggerHapticFeedback}
          />
        );

      case 'tools':
        if (activeCATool) {
          // Inner tool navigation wrapper
          const handleBack = () => {
            if (settings.soundEnabled) playClickSound();
            if (settings.hapticEnabled) triggerHapticFeedback();
            setActiveCATool(null);
          };

          return (
            <div className="flex-1 flex flex-col h-full bg-[#080B15]">
              {/* Back navigation bar */}
              <div className="flex items-center gap-3 p-3.5 bg-gradient-to-r from-[#11182B] to-[#121932] border-b border-blue-900/10 shrink-0">
                <button
                  onClick={handleBack}
                  className="p-1.5 hover:bg-white/5 border border-white/5 rounded-xl text-gray-400 hover:text-white cursor-pointer transition-all active:scale-90"
                >
                  <ChevronLeft className="w-5 h-5 text-blue-400" />
                </button>
                <div className="flex flex-col">
                  <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">CA Student Utilities</span>
                  <span className="text-xs font-black text-white capitalize">{activeCATool.replace('_', ' ')} Studio</span>
                </div>
              </div>

              {/* Specific loaded calculators */}
              {activeCATool === 'gst' && (
                <CalculatorGST
                  onAddHistory={handleAddHistory}
                  onAddFavorite={handleAddFavorite}
                  soundEnabled={settings.soundEnabled}
                  hapticEnabled={settings.hapticEnabled}
                  triggerHapticFeedback={triggerHapticFeedback}
                />
              )}
              {activeCATool === 'interest' && (
                <InterestCalculators
                  onAddHistory={handleAddHistory}
                  onAddFavorite={handleAddFavorite}
                  soundEnabled={settings.soundEnabled}
                  hapticEnabled={settings.hapticEnabled}
                  triggerHapticFeedback={triggerHapticFeedback}
                />
              )}
              {activeCATool === 'business' && (
                <BusinessCalculators
                  onAddHistory={handleAddHistory}
                  onAddFavorite={handleAddFavorite}
                  soundEnabled={settings.soundEnabled}
                  hapticEnabled={settings.hapticEnabled}
                  triggerHapticFeedback={triggerHapticFeedback}
                />
              )}
              {activeCATool === 'loan_emi' && (
                <LoanEMICalculators
                  onAddHistory={handleAddHistory}
                  onAddFavorite={handleAddFavorite}
                  soundEnabled={settings.soundEnabled}
                  hapticEnabled={settings.hapticEnabled}
                  triggerHapticFeedback={triggerHapticFeedback}
                />
              )}
              {activeCATool === 'taxation' && (
                <TaxCalculators
                  onAddHistory={handleAddHistory}
                  onAddFavorite={handleAddFavorite}
                  soundEnabled={settings.soundEnabled}
                  hapticEnabled={settings.hapticEnabled}
                  triggerHapticFeedback={triggerHapticFeedback}
                />
              )}
              {activeCATool === 'depreciation' && (
                <DepreciationCalculator
                  onAddHistory={handleAddHistory}
                  onAddFavorite={handleAddFavorite}
                  soundEnabled={settings.soundEnabled}
                  hapticEnabled={settings.hapticEnabled}
                  triggerHapticFeedback={triggerHapticFeedback}
                />
              )}
            </div>
          );
        }

        // 12 bento-grid modules selection
        const caToolsList = [
          { id: 'gst', title: 'GST Calculator', sub: 'CGST / SGST split', icon: Percent, color: 'from-blue-600/20 to-indigo-600/10 text-blue-400' },
          { id: 'gst', title: 'Reverse GST', sub: 'Unwind tax factors', icon: Coins, color: 'from-amber-600/20 to-yellow-600/10 text-amber-400' },
          { id: 'interest', title: 'Simple Interest', sub: 'P * R * T calculations', icon: Landmark, color: 'from-purple-600/20 to-pink-600/10 text-purple-400' },
          { id: 'interest', title: 'Compound Interest', sub: 'Multiple intervals', icon: TrendingUp, color: 'from-emerald-600/20 to-teal-600/10 text-emerald-400' },
          { id: 'business', title: 'Discount Tool', sub: 'Bill deductions & savings', icon: Tag, color: 'from-rose-600/20 to-orange-600/10 text-rose-400' },
          { id: 'business', title: 'Profit & Loss', sub: 'Markup vs margin', icon: Briefcase, color: 'from-sky-600/20 to-cyan-600/10 text-sky-400' },
          { id: 'business', title: 'Break-even Point', sub: 'Fixed costs coverage', icon: Layers, color: 'from-fuchsia-600/20 to-purple-600/10 text-fuchsia-400' },
          { id: 'loan_emi', title: 'EMI Calculator', sub: 'Monthly schedules', icon: Landmark, color: 'from-teal-600/20 to-emerald-600/10 text-teal-400' },
          { id: 'loan_emi', title: 'Loan Planner', sub: 'Amortization ledgers', icon: DollarSign, color: 'from-blue-600/20 to-indigo-600/10 text-blue-400' },
          { id: 'taxation', title: 'Income Tax', sub: 'Old vs New AY 25-26', icon: Award, color: 'from-yellow-600/20 to-amber-600/10 text-yellow-400' },
          { id: 'taxation', title: 'TDS Calculator', sub: 'Threshold & rate limits', icon: ShieldAlert, color: 'from-red-600/20 to-orange-600/10 text-red-400' },
          { id: 'depreciation', title: 'Depreciation', sub: 'SLM & WDV accounting', icon: HistIcon, color: 'from-emerald-600/20 to-blue-600/10 text-emerald-400' },
        ];

        return (
          <div className="flex-1 flex flex-col bg-[#080B15] overflow-y-auto pb-8 p-5">
            <div className="flex flex-col gap-1 mb-5">
              <h2 className="text-xl font-bold text-white tracking-wide">CA Student Toolkit</h2>
              <p className="text-xs text-blue-400">12 analytical financial tools with high-fidelity spreadsheets.</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {caToolsList.map((tool, idx) => {
                const IconComp = tool.icon;
                return (
                  <button
                    key={`${tool.id}-${idx}`}
                    onClick={() => {
                      if (settings.soundEnabled) playClickSound();
                      if (settings.hapticEnabled) {
                        playHapticSound();
                        triggerHapticFeedback();
                      }
                      setActiveCATool(tool.id);
                    }}
                    className={`p-4 bg-gradient-to-br ${tool.color} border border-blue-900/5 hover:border-blue-500/20 text-left rounded-2xl flex flex-col gap-3.5 cursor-pointer shadow-md transition-all active:scale-95`}
                  >
                    <div className="w-9 h-9 bg-black/30 rounded-xl flex items-center justify-center border border-white/5">
                      <IconComp className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-white tracking-wide">{tool.title}</span>
                      <span className="text-[10px] text-gray-400 font-medium leading-relaxed mt-0.5">{tool.sub}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'ai_tutor':
        return (
          <AITutorPanel
            chatHistory={chatHistory}
            onAddChatMessage={handleAddChatMessage}
            soundEnabled={settings.soundEnabled}
            hapticEnabled={settings.hapticEnabled}
            triggerHapticFeedback={triggerHapticFeedback}
          />
        );

      case 'logs':
        // Displaying both History and Favorites side-by-side in visual subtabs
        return (
          <div className="flex-1 flex flex-col h-full bg-[#080B15] overflow-hidden">
            <div className="flex bg-[#0F1424] border-b border-blue-900/10 shrink-0">
              <button
                onClick={() => {
                  if (settings.soundEnabled) playClickSound();
                  setActiveTab('logs');
                }}
                className="flex-1 py-3.5 text-xs font-bold border-b-2 border-blue-500 text-blue-400 flex items-center justify-center gap-1.5"
              >
                <HistIcon className="w-3.5 h-3.5" />
                History Tape
              </button>
              <button
                onClick={() => {
                  if (settings.soundEnabled) playClickSound();
                  // Toggling logs view manually via visual tabs
                }}
                className="flex-1 py-3.5 text-xs font-semibold text-gray-400 flex items-center justify-center gap-1.5 opacity-60 hover:opacity-100"
              >
                Favorites Presets
              </button>
            </div>

            <div className="flex-1 overflow-y-auto flex flex-col">
              <HistoryPanel
                history={history}
                onClearAll={handleClearHistory}
                onDeleteItem={handleDeleteHistoryItem}
                soundEnabled={settings.soundEnabled}
                hapticEnabled={settings.hapticEnabled}
                triggerHapticFeedback={triggerHapticFeedback}
              />
              {favorites.length > 0 && (
                <div className="border-t border-blue-900/10 bg-black/20 pb-4">
                  <div className="p-4 flex items-center justify-between border-b border-blue-900/5">
                    <span className="text-[10px] uppercase tracking-wider text-blue-400 font-bold">Favorited Equations Archive</span>
                  </div>
                  <FavoritesPanel
                    favorites={favorites}
                    onDeleteFavorite={handleDeleteFavorite}
                    soundEnabled={settings.soundEnabled}
                    hapticEnabled={settings.hapticEnabled}
                    triggerHapticFeedback={triggerHapticFeedback}
                  />
                </div>
              )}
            </div>
          </div>
        );

      case 'settings':
        return (
          <SettingsPanel
            settings={settings}
            onUpdateSettings={saveSettings}
            onResetAllData={handleResetAllData}
            soundEnabled={settings.soundEnabled}
            hapticEnabled={settings.hapticEnabled}
            triggerHapticFeedback={triggerHapticFeedback}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className={`w-full h-full flex flex-col transition-all ${hapticShake ? 'animate-shake' : ''}`}>
      {isSplash ? (
        <SplashScreen onComplete={() => setIsSplash(false)} />
      ) : (
        <DeviceFrame theme={settings.theme} soundEnabled={settings.soundEnabled}>
          {/* Active Screen Content */}
          <div className="flex-1 overflow-hidden flex flex-col">
            {renderScreenContent()}
          </div>

          {/* Android Bottom Navigation Bar */}
          <div className="h-16 shrink-0 bg-[#0F1424] border-t border-blue-900/10 grid grid-cols-5 text-center items-center select-none z-30">
            <button
              onClick={() => handleTabChange('calculator')}
              className={`flex flex-col items-center justify-center h-full gap-1 cursor-pointer transition-all ${
                activeTab === 'calculator' ? 'text-blue-400' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <CalcIcon className="w-5 h-5" />
              <span className="text-[9px] font-bold uppercase tracking-wider">Pad</span>
            </button>

            <button
              onClick={() => handleTabChange('tools')}
              className={`flex flex-col items-center justify-center h-full gap-1 cursor-pointer transition-all ${
                activeTab === 'tools' ? 'text-blue-400' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <Grid className="w-5 h-5" />
              <span className="text-[9px] font-bold uppercase tracking-wider">CA Tools</span>
            </button>

            <button
              onClick={() => handleTabChange('ai_tutor')}
              className={`flex flex-col items-center justify-center h-full gap-1 cursor-pointer transition-all ${
                activeTab === 'ai_tutor' ? 'text-blue-400' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <GraduationCap className="w-5 h-5" />
              <span className="text-[9px] font-bold uppercase tracking-wider">AI Tutor</span>
            </button>

            <button
              onClick={() => handleTabChange('logs')}
              className={`flex flex-col items-center justify-center h-full gap-1 cursor-pointer transition-all ${
                activeTab === 'logs' ? 'text-blue-400' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <HistIcon className="w-5 h-5" />
              <span className="text-[9px] font-bold uppercase tracking-wider">Logs</span>
            </button>

            <button
              onClick={() => handleTabChange('settings')}
              className={`flex flex-col items-center justify-center h-full gap-1 cursor-pointer transition-all ${
                activeTab === 'settings' ? 'text-blue-400' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <SettingsIcon className="w-5 h-5" />
              <span className="text-[9px] font-bold uppercase tracking-wider">Settings</span>
            </button>
          </div>
        </DeviceFrame>
      )}
    </div>
  );
}
