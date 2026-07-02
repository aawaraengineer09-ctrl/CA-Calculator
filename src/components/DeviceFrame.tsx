/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Smartphone, Monitor, Wifi, Battery, Bell, Volume2, Moon, Sun } from 'lucide-react';

interface DeviceFrameProps {
  children: React.ReactNode;
  theme: 'dark' | 'light';
  soundEnabled: boolean;
}

export default function DeviceFrame({ children, theme, soundEnabled }: DeviceFrameProps) {
  const [time, setTime] = useState('');
  const [enableFrame, setEnableFrame] = useState(true);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      let hrs = now.getHours();
      const mins = String(now.getMinutes()).padStart(2, '0');
      const ampm = hrs >= 12 ? 'PM' : 'AM';
      hrs = hrs % 12 || 12;
      setTime(`${hrs}:${mins} ${ampm}`);
    };
    updateTime();
    const timer = setInterval(updateTime, 60000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-[#070913] bg-radial-at-t from-[#0e162f] via-[#070913] to-[#030408] text-gray-100 flex flex-col items-center justify-center p-0 md:p-6 select-none overflow-hidden font-sans">
      
      {/* Upper Control Bar (Only visible on desktop) */}
      <div className="hidden md:flex items-center justify-between w-full max-w-sm mb-4 bg-[#111827]/80 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/5 shadow-2xl z-10">
        <div className="flex items-center gap-2">
          <Smartphone className={`w-4.5 h-4.5 ${enableFrame ? 'text-blue-400' : 'text-gray-400'}`} />
          <span className="text-xs font-semibold tracking-wider uppercase text-gray-300">Android Frame</span>
        </div>
        <button
          onClick={() => setEnableFrame(!enableFrame)}
          className="flex items-center gap-1.5 px-3 py-1 bg-blue-600/15 hover:bg-blue-600/25 border border-blue-500/20 active:scale-95 transition text-xs font-medium text-blue-300 rounded-lg cursor-pointer"
        >
          {enableFrame ? <Monitor className="w-3.5 h-3.5" /> : <Smartphone className="w-3.5 h-3.5" />}
          {enableFrame ? 'Toggle Desktop View' : 'Toggle Mobile Frame'}
        </button>
      </div>

      {/* Main Container */}
      {enableFrame ? (
        /* Immersive Smartphone Body */
        <div className="relative w-full h-screen md:w-[410px] md:h-[840px] bg-[#0A0E1A] md:rounded-[50px] md:border-[10px] md:border-[#1E293B] shadow-[0_0_80px_rgba(0,0,0,0.8),_inset_0_0_20px_rgba(0,0,0,0.6)] flex flex-col overflow-hidden transition-all duration-300">
          
          {/* Punch-hole Camera / Dynamic Notch */}
          <div className="hidden md:block absolute top-3 left-1/2 transform -translate-x-1/2 w-32 h-6 bg-[#000000] rounded-full z-40 flex items-center justify-center border border-white/5">
            <div className="w-3.5 h-3.5 bg-[#101015] rounded-full mr-20 border border-white/10 flex items-center justify-center">
              <div className="w-1.5 h-1.5 bg-[#0000ff]/30 rounded-full"></div>
            </div>
          </div>

          {/* Physical Side Buttons (Aesthetics) */}
          <div className="hidden md:block absolute right-[-14px] top-32 w-[4px] h-12 bg-[#334155] rounded-l-md"></div>
          <div className="hidden md:block absolute right-[-14px] top-48 w-[4px] h-20 bg-[#334155] rounded-l-md"></div>

          {/* Android Status Bar */}
          <div className="h-10 px-6 flex items-center justify-between bg-black/40 text-[11px] font-semibold tracking-wide text-gray-300 select-none z-30 shrink-0">
            <span>{time}</span>
            <div className="flex items-center gap-2">
              <Wifi className="w-3.5 h-3.5 text-blue-400" />
              <Volume2 className={`w-3.5 h-3.5 ${soundEnabled ? 'text-blue-400' : 'text-gray-500'}`} />
              <Battery className="w-4 h-4 text-emerald-400" />
              <span className="text-[10px] font-medium text-gray-400">98%</span>
            </div>
          </div>

          {/* Virtual Mobile Screen Content */}
          <div className="flex-1 w-full relative overflow-hidden flex flex-col bg-[#0A0E1A]">
            {children}
          </div>

          {/* Virtual Home Bar / Bottom Gesture Indicator */}
          <div className="h-6 bg-[#030712] flex items-center justify-center select-none z-30 shrink-0">
            <div className="w-28 h-1 bg-gray-600/60 rounded-full"></div>
          </div>

        </div>
      ) : (
        /* Native Desktop View (No Frame) */
        <div className="w-full max-w-7xl h-screen md:h-[90vh] bg-[#0A0E1A] md:rounded-3xl md:border border-white/5 shadow-2xl flex flex-col overflow-hidden transition-all duration-300">
          {children}
        </div>
      )}

    </div>
  );
}
