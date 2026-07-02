/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Calculator, Percent, Coins, Landmark, TrendingUp } from 'lucide-react';
import { motion } from 'motion/react';

interface SplashScreenProps {
  onComplete: () => void;
}

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const duration = 3000; // 3 seconds
    const intervalTime = 30; // ms
    const increment = 100 / (duration / intervalTime);

    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = prev + increment;
        if (next >= 100) {
          clearInterval(timer);
          setTimeout(() => {
            onComplete();
          }, 300);
          return 100;
        }
        return next;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, [onComplete]);

  return (
    <div className="absolute inset-0 bg-[#060A13] flex flex-col items-center justify-between py-16 px-6 z-50 text-center select-none overflow-hidden">
      
      {/* Absolute Decorative Background Elements */}
      <div className="absolute top-1/4 left-10 opacity-5 blur-[2px] transform -rotate-12">
        <Percent className="w-16 h-16 text-blue-400" />
      </div>
      <div className="absolute bottom-1/4 right-12 opacity-5 blur-[2px] transform rotate-12">
        <Coins className="w-16 h-16 text-blue-400" />
      </div>
      <div className="absolute top-1/3 right-10 opacity-5 blur-[2px]">
        <Landmark className="w-12 h-12 text-blue-400" />
      </div>
      <div className="absolute bottom-1/3 left-12 opacity-5 blur-[2px]">
        <TrendingUp className="w-14 h-14 text-blue-400" />
      </div>

      {/* Decorative top header */}
      <div className="text-[10px] font-bold tracking-[0.2em] text-blue-500/80 uppercase">
        Chartered Accountant Prep Companion
      </div>

      {/* Main Branding Logo & Titles */}
      <div className="flex flex-col items-center gap-6 my-auto">
        <motion.div
          initial={{ scale: 0.6, rotate: -20, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 100, damping: 15 }}
          className="relative w-24 h-24 bg-gradient-to-br from-blue-600 to-[#102A6B] rounded-3xl flex items-center justify-center shadow-[0_15px_35px_rgba(37,99,235,0.3)] border border-blue-400/20"
        >
          <Calculator className="w-12 h-12 text-white" />
          <div className="absolute -bottom-1 -right-1 bg-amber-500 rounded-full p-1.5 shadow-md border border-amber-400/30">
            <Coins className="w-4 h-4 text-white" />
          </div>
        </motion.div>

        <div className="flex flex-col gap-2">
          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-3xl md:text-4xl font-black tracking-[0.1em] text-white"
          >
            MISSION CA
          </motion.h1>
          <motion.p
            initial={{ y: 15, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-xs md:text-sm font-medium text-blue-300 max-w-[280px] mx-auto leading-relaxed"
          >
            Smart Calculator & Taxation Toolkit for CA Students
          </motion.p>
        </div>
      </div>

      {/* Bottom Progress Tracker & Copyright */}
      <div className="w-full max-w-xs flex flex-col items-center gap-4">
        {/* Animated Custom Progress Bar */}
        <div className="w-full h-1.5 bg-blue-950/60 rounded-full overflow-hidden border border-white/5 p-px">
          <div
            className="h-full bg-gradient-to-r from-blue-500 via-sky-400 to-emerald-400 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex items-center justify-between w-full text-[10px] font-bold text-gray-400">
          <span>SECURE OFFLINE SYSTEM</span>
          <span className="text-blue-400 tabular-nums">{Math.round(progress)}%</span>
        </div>

        <div className="text-[10px] text-gray-500 font-medium tracking-wide mt-2">
          © {new Date().getFullYear()} MISSION CA. No Ads. Pure Study.
        </div>
      </div>

    </div>
  );
}
