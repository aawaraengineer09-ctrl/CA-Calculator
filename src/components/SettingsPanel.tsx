/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AppSettings, CA_EXAMS, ExamCountdown } from '../types';
import { playClickSound, playHapticSound } from '../utils/audio';
import { ShieldAlert, Volume2, VolumeX, Sparkles, Flame, Check, RefreshCcw, Bell, Calendar } from 'lucide-react';

interface SettingsPanelProps {
  settings: AppSettings;
  onUpdateSettings: (s: AppSettings) => void;
  onResetAllData: () => void;
  soundEnabled: boolean;
  hapticEnabled: boolean;
  triggerHapticFeedback: () => void;
}

export default function SettingsPanel({
  settings,
  onUpdateSettings,
  onResetAllData,
  soundEnabled,
  hapticEnabled,
  triggerHapticFeedback
}: SettingsPanelProps) {
  const [examIndex, setExamIndex] = useState(settings.activeExamIndex);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  const activeExam = CA_EXAMS[examIndex] || CA_EXAMS[0];

  const handleFeedback = () => {
    if (soundEnabled) playClickSound();
    if (hapticEnabled) {
      playHapticSound();
      triggerHapticFeedback();
    }
  };

  // Calculate Countdown
  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = +new Date(activeExam.date) - +new Date();
      let remaining = { days: 0, hours: 0, minutes: 0, seconds: 0 };

      if (difference > 0) {
        remaining = {
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        };
      }
      setTimeLeft(remaining);
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [examIndex, activeExam]);

  const toggleSound = () => {
    const nextSettings = { ...settings, soundEnabled: !settings.soundEnabled };
    onUpdateSettings(nextSettings);
    // Trigger feedback with current (before change) context
    if (!settings.soundEnabled) playClickSound();
    if (hapticEnabled) {
      playHapticSound();
      triggerHapticFeedback();
    }
  };

  const toggleHaptics = () => {
    const nextSettings = { ...settings, hapticEnabled: !settings.hapticEnabled };
    onUpdateSettings(nextSettings);
    if (soundEnabled) playClickSound();
    if (!settings.hapticEnabled) {
      playHapticSound();
      triggerHapticFeedback();
    }
  };

  const handleExamChange = (idx: number) => {
    handleFeedback();
    setExamIndex(idx);
    onUpdateSettings({ ...settings, activeExamIndex: idx });
  };

  const handleReset = () => {
    handleFeedback();
    const confirm = window.confirm("Are you absolutely sure you want to delete all historical logs and favorite bookmarks? This action is irreversible.");
    if (confirm) {
      onResetAllData();
      alert("Application data reset successfully.");
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#080B15] overflow-y-auto pb-8 p-5">
      
      <div className="flex flex-col gap-1 mb-5">
        <h2 className="text-xl font-bold text-white tracking-wide">Application Settings</h2>
        <p className="text-xs text-blue-400">Personalize sound effects, tactile haptics, and track upcoming CA exam countdowns.</p>
      </div>

      {/* Toggles panel */}
      <div className="flex flex-col gap-4 bg-[#0F1424] p-4.5 rounded-2xl border border-blue-900/10 mb-5 shadow-lg">
        
        <h3 className="text-xs uppercase font-extrabold tracking-wider text-gray-300 pb-2 border-b border-blue-900/10">
          Preferences
        </h3>

        {/* Audio click feedback toggle */}
        <div className="flex items-center justify-between py-1">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-bold text-gray-200">Button Click Sound</span>
            <span className="text-[10px] text-gray-500 font-medium">Plays mechanical clicking sounds upon button press</span>
          </div>
          <button
            onClick={toggleSound}
            className={`w-12 h-6 rounded-full p-1 transition-all duration-300 cursor-pointer ${
              settings.soundEnabled ? 'bg-blue-600' : 'bg-[#070913] border border-blue-950/40'
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full bg-white transition-all duration-300 ${
                settings.soundEnabled ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Tactical vibration haptic feedback */}
        <div className="flex items-center justify-between py-1 border-t border-blue-950/40 pt-3">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-bold text-gray-200">Haptic Tap Feedback</span>
            <span className="text-[10px] text-gray-500 font-medium">Triggers tactile sound vibration feedback on tap</span>
          </div>
          <button
            onClick={toggleHaptics}
            className={`w-12 h-6 rounded-full p-1 transition-all duration-300 cursor-pointer ${
              settings.hapticEnabled ? 'bg-blue-600' : 'bg-[#070913] border border-blue-950/40'
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full bg-white transition-all duration-300 ${
                settings.hapticEnabled ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

      </div>

      {/* CA Exam countdown component */}
      <div className="flex flex-col gap-4 bg-[#0F1424] p-5 rounded-2xl border border-blue-900/10 mb-5 shadow-xl">
        
        <div className="flex items-center gap-2 pb-2 border-b border-blue-900/10">
          <Calendar className="w-4 h-4 text-blue-400" />
          <h3 className="text-xs uppercase font-extrabold tracking-wider text-gray-300">
            CA Exams Ticker
          </h3>
        </div>

        <div>
          <label className="text-[10px] uppercase tracking-wider text-blue-400 font-bold block mb-1.5">Select Target CA Exam</label>
          <select
            value={examIndex}
            onChange={(e) => handleExamChange(parseInt(e.target.value))}
            className="w-full bg-[#070913] border border-blue-950/40 focus:border-blue-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none cursor-pointer font-semibold"
          >
            {CA_EXAMS.map((exam, idx) => (
              <option key={exam.name} value={idx}>
                {exam.name}
              </option>
            ))}
          </select>
        </div>

        {/* Ticking Numbers Grid */}
        <div className="bg-gradient-to-br from-indigo-950/30 to-blue-950/30 border border-blue-500/15 p-4 rounded-xl text-center">
          <span className="text-[9px] font-extrabold text-blue-400 tracking-widest uppercase">COUNTDOWN TO EXAM DATE</span>
          
          <div className="grid grid-cols-4 gap-2 mt-3.5">
            <div className="bg-[#070913]/80 p-2 rounded-lg">
              <span className="text-xl font-extrabold text-white font-mono block">{timeLeft.days}</span>
              <span className="text-[8px] text-gray-500 uppercase font-bold tracking-wider">Days</span>
            </div>
            <div className="bg-[#070913]/80 p-2 rounded-lg">
              <span className="text-xl font-extrabold text-white font-mono block">{String(timeLeft.hours).padStart(2, '0')}</span>
              <span className="text-[8px] text-gray-500 uppercase font-bold tracking-wider">Hrs</span>
            </div>
            <div className="bg-[#070913]/80 p-2 rounded-lg">
              <span className="text-xl font-extrabold text-white font-mono block">{String(timeLeft.minutes).padStart(2, '0')}</span>
              <span className="text-[8px] text-gray-500 uppercase font-bold tracking-wider">Mins</span>
            </div>
            <div className="bg-[#070913]/80 p-2 rounded-lg">
              <span className="text-xl font-extrabold text-amber-500 font-mono block animate-pulse">{String(timeLeft.seconds).padStart(2, '0')}</span>
              <span className="text-[8px] text-gray-500 uppercase font-bold tracking-wider">Secs</span>
            </div>
          </div>

          <p className="text-[10px] text-gray-400 mt-3 font-medium">
            Exam Date: <strong className="text-gray-300">{new Date(activeExam.date).toLocaleDateString([], { dateStyle: 'long' })}</strong>
          </p>
        </div>

      </div>

      {/* Dangerous/Data reset section */}
      <div className="flex flex-col gap-4 bg-red-950/10 p-5 rounded-2xl border border-red-500/15 shadow-xl">
        
        <div className="flex items-center gap-2 pb-2 border-b border-red-500/10">
          <ShieldAlert className="w-4 h-4 text-red-400" />
          <h3 className="text-xs uppercase font-extrabold tracking-wider text-red-400">
            Developer / Database Maintenance
          </h3>
        </div>

        <p className="text-[10px] text-gray-500 font-medium leading-relaxed">
          Wiping user storage deletes all previous operations recorded in calculation tapes, customized interest schedule charts, taxation comparatives, and favorited presets saved locally on this browser cache.
        </p>

        <button
          onClick={handleReset}
          className="w-full py-3 bg-red-600/15 border border-red-500/35 hover:bg-red-600/25 text-red-400 font-bold rounded-xl transition-all active:scale-98 cursor-pointer text-xs tracking-wider uppercase flex items-center justify-center gap-2"
        >
          <RefreshCcw className="w-3.5 h-3.5" />
          Reset All Saved App Data
        </button>

      </div>

    </div>
  );
}
