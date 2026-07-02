/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Delete, History, Star, HelpCircle, Check, Play, BookOpen } from 'lucide-react';
import { CalculationHistoryItem, FavoriteItem } from '../types';
import { playClickSound, playHapticSound } from '../utils/audio';

interface CalculatorNormalProps {
  onAddHistory: (item: Omit<CalculationHistoryItem, 'id' | 'timestamp'>) => void;
  onAddFavorite: (item: Omit<FavoriteItem, 'id' | 'timestamp'>) => void;
  soundEnabled: boolean;
  hapticEnabled: boolean;
  triggerHapticFeedback: () => void;
}

export default function CalculatorNormal({
  onAddHistory,
  onAddFavorite,
  soundEnabled,
  hapticEnabled,
  triggerHapticFeedback
}: CalculatorNormalProps) {
  const [equation, setEquation] = useState('');
  const [display, setDisplay] = useState('0');
  const [isScientific, setIsScientific] = useState(false);
  const [memory, setMemory] = useState(0);
  const [isEvaluated, setIsEvaluated] = useState(false);
  const [favoritesStatus, setFavoritesStatus] = useState(false);

  // Sound & haptic triggering
  const handleFeedback = () => {
    if (soundEnabled) playClickSound();
    if (hapticEnabled) {
      playHapticSound();
      triggerHapticFeedback();
    }
  };

  const handleClear = () => {
    handleFeedback();
    setEquation('');
    setDisplay('0');
    setIsEvaluated(false);
    setFavoritesStatus(false);
  };

  const handleBackspace = () => {
    handleFeedback();
    if (isEvaluated) {
      handleClear();
      return;
    }
    if (display.length > 1) {
      setDisplay(display.slice(0, -1));
    } else {
      setDisplay('0');
    }
  };

  const handleNumber = (num: string) => {
    handleFeedback();
    if (isEvaluated) {
      setDisplay(num);
      setIsEvaluated(false);
      setFavoritesStatus(false);
      return;
    }
    if (display === '0') {
      setDisplay(num);
    } else {
      setDisplay(display + num);
    }
  };

  const handleDecimal = () => {
    handleFeedback();
    if (isEvaluated) {
      setDisplay('0.');
      setIsEvaluated(false);
      setFavoritesStatus(false);
      return;
    }
    if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  };

  const handleOperator = (op: string) => {
    handleFeedback();
    let currentEq = equation;
    if (isEvaluated) {
      currentEq = display;
      setIsEvaluated(false);
      setFavoritesStatus(false);
    } else {
      currentEq += display;
    }
    setEquation(currentEq + ' ' + op + ' ');
    setDisplay('0');
  };

  // Evaluate normal math string safely
  const handleEqual = () => {
    handleFeedback();
    if (!isEvaluated) {
      const fullExpression = equation + display;
      try {
        // Sanitize string and evaluate mathematically
        // Replace visual symbols with js-executable equivalents
        let execExpr = fullExpression
          .replace(/×/g, '*')
          .replace(/÷/g, '/')
          .replace(/%/g, '/100')
          .replace(/sin\(/g, 'Math.sin(')
          .replace(/cos\(/g, 'Math.cos(')
          .replace(/tan\(/g, 'Math.tan(')
          .replace(/log\(/g, 'Math.log10(')
          .replace(/ln\(/g, 'Math.log(')
          .replace(/π/g, 'Math.PI')
          .replace(/e/g, 'Math.E')
          .replace(/√\(/g, 'Math.sqrt(');

        // Simple check to close any open brackets if scientific
        const openBrackets = (execExpr.match(/\(/g) || []).length;
        const closeBrackets = (execExpr.match(/\)/g) || []).length;
        if (openBrackets > closeBrackets) {
          execExpr += ')'.repeat(openBrackets - closeBrackets);
        }

        // Evaluate safely
        const evalResult = Function(`"use strict"; return (${execExpr})`)();
        
        if (evalResult === undefined || isNaN(evalResult) || !isFinite(evalResult)) {
          throw new Error("Invalid operation");
        }

        const formattedResult = Number(Number(evalResult).toFixed(6)).toString(); // Remove trailing zeroes
        
        setEquation(fullExpression + ' =');
        setDisplay(formattedResult);
        setIsEvaluated(true);

        // Add to global application history
        onAddHistory({
          category: 'Normal',
          title: 'Basic Calculation',
          expression: fullExpression,
          result: formattedResult
        });

      } catch (err) {
        setDisplay('Error');
        setIsEvaluated(true);
      }
    }
  };

  // Memory buttons
  const handleMemory = (action: string) => {
    handleFeedback();
    const currentVal = parseFloat(display) || 0;
    switch (action) {
      case 'MC':
        setMemory(0);
        break;
      case 'MR':
        setDisplay(memory.toString());
        setIsEvaluated(false);
        break;
      case 'M+':
        setMemory(memory + currentVal);
        break;
      case 'M-':
        setMemory(memory - currentVal);
        break;
    }
  };

  // Advanced calculations
  const handleSquare = () => {
    handleFeedback();
    const val = parseFloat(display) || 0;
    const res = val * val;
    const formatted = Number(res.toFixed(6)).toString();
    
    onAddHistory({
      category: 'Normal',
      title: 'Square',
      expression: `${val}²`,
      result: formatted
    });

    setDisplay(formatted);
    setIsEvaluated(true);
  };

  const handleSqrt = () => {
    handleFeedback();
    const val = parseFloat(display) || 0;
    if (val < 0) {
      setDisplay('Error');
      setIsEvaluated(true);
      return;
    }
    const res = Math.sqrt(val);
    const formatted = Number(res.toFixed(6)).toString();

    onAddHistory({
      category: 'Normal',
      title: 'Square Root',
      expression: `√(${val})`,
      result: formatted
    });

    setDisplay(formatted);
    setIsEvaluated(true);
  };

  // Scientific helper functions
  const handleSciFunction = (func: string) => {
    handleFeedback();
    if (isEvaluated) {
      setEquation(func + '(');
      setDisplay('0');
      setIsEvaluated(false);
    } else {
      setEquation(equation + display + ' ' + func + '(');
      setDisplay('0');
    }
  };

  const handleConstant = (constName: string) => {
    handleFeedback();
    const val = constName === 'π' ? Math.PI.toString() : Math.E.toString();
    setDisplay(val);
    if (isEvaluated) {
      setIsEvaluated(false);
    }
  };

  const handleBracket = (bracket: string) => {
    handleFeedback();
    if (isEvaluated) {
      setEquation(bracket);
      setDisplay('0');
      setIsEvaluated(false);
    } else {
      setEquation(equation + display + bracket);
      setDisplay('0');
    }
  };

  const handleFavoriteClick = () => {
    if (!isEvaluated || display === 'Error') return;
    handleFeedback();
    onAddFavorite({
      category: 'Normal',
      name: `Calculation ${equation.split('=')[0].trim()}`,
      expression: equation.split('=')[0].trim(),
      result: display
    });
    setFavoritesStatus(true);
  };

  return (
    <div className="flex-1 flex flex-col justify-between bg-[#080B15]">
      
      {/* Dynamic Upper Panel: Screen / Display */}
      <div className="p-6 flex flex-col justify-end text-right min-h-[140px] bg-gradient-to-b from-[#0F1424] to-[#080B15] border-b border-blue-900/10">
        
        {/* Memory Indicator */}
        {memory !== 0 && (
          <div className="text-[10px] font-bold text-amber-500 tracking-wider mb-1">
            MEM Active: {memory}
          </div>
        )}

        {/* Math equation log */}
        <div className="text-gray-400 text-sm font-medium min-h-[20px] tracking-wide break-all font-mono">
          {equation}
        </div>

        {/* Main numeric digits display */}
        <div className="text-white text-4xl md:text-5xl font-bold tracking-tight mt-2 overflow-x-auto whitespace-nowrap scrollbar-none font-mono selection:bg-blue-600/30">
          {display}
        </div>

        {/* Actions panel after evaluation */}
        {isEvaluated && display !== 'Error' && (
          <div className="flex items-center justify-end gap-3 mt-4">
            <button
              onClick={handleFavoriteClick}
              disabled={favoritesStatus}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-all active:scale-95 ${
                favoritesStatus
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                  : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
              }`}
            >
              <Star className="w-3.5 h-3.5 fill-current" />
              {favoritesStatus ? 'Favorited' : 'Save Favorite'}
            </button>
            <button
              onClick={() => {
                handleFeedback();
                navigator.clipboard.writeText(display);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 rounded-lg text-xs font-semibold cursor-pointer transition-all active:scale-95"
            >
              Copy Result
            </button>
          </div>
        )}
      </div>

      {/* Calculator Buttons Layout */}
      <div className="p-4 flex flex-col gap-2 bg-[#080B15]">
        
        {/* Mode & Memory buttons row */}
        <div className="grid grid-cols-5 gap-1.5 mb-1.5">
          <button
            onClick={() => {
              handleFeedback();
              setIsScientific(!isScientific);
            }}
            className={`py-2 rounded-xl text-xs font-bold tracking-wider uppercase border cursor-pointer transition-all ${
              isScientific
                ? 'bg-blue-600 border-blue-500 text-white'
                : 'bg-[#12182D] border-blue-950/20 text-blue-400 hover:bg-[#161F3D]'
            }`}
          >
            SCI
          </button>
          <button onClick={() => handleMemory('MC')} className="py-2 bg-[#101424] text-[10px] font-bold text-gray-400 hover:bg-[#151B30] rounded-xl border border-white/2 cursor-pointer">MC</button>
          <button onClick={() => handleMemory('MR')} className="py-2 bg-[#101424] text-[10px] font-bold text-gray-400 hover:bg-[#151B30] rounded-xl border border-white/2 cursor-pointer">MR</button>
          <button onClick={() => handleMemory('M+')} className="py-2 bg-[#101424] text-[10px] font-bold text-blue-400 hover:bg-[#151B30] rounded-xl border border-white/2 cursor-pointer">M+</button>
          <button onClick={() => handleMemory('M-')} className="py-2 bg-[#101424] text-[10px] font-bold text-blue-400 hover:bg-[#151B30] rounded-xl border border-white/2 cursor-pointer">M-</button>
        </div>

        {/* Scientific Expanded Buttons Panel */}
        {isScientific && (
          <div className="grid grid-cols-5 gap-1.5 bg-[#0F1427] p-2 rounded-2xl border border-blue-900/10 mb-1">
            <button onClick={() => handleSciFunction('sin')} className="py-2 bg-[#161D3A] text-xs font-semibold text-blue-300 rounded-lg hover:bg-blue-900/20 cursor-pointer">sin</button>
            <button onClick={() => handleSciFunction('cos')} className="py-2 bg-[#161D3A] text-xs font-semibold text-blue-300 rounded-lg hover:bg-blue-900/20 cursor-pointer">cos</button>
            <button onClick={() => handleSciFunction('tan')} className="py-2 bg-[#161D3A] text-xs font-semibold text-blue-300 rounded-lg hover:bg-blue-900/20 cursor-pointer">tan</button>
            <button onClick={() => handleSciFunction('log')} className="py-2 bg-[#161D3A] text-xs font-semibold text-blue-300 rounded-lg hover:bg-blue-900/20 cursor-pointer">log</button>
            <button onClick={() => handleSciFunction('ln')} className="py-2 bg-[#161D3A] text-xs font-semibold text-blue-300 rounded-lg hover:bg-blue-900/20 cursor-pointer">ln</button>
            
            <button onClick={() => handleConstant('π')} className="py-2 bg-[#161D3A] text-xs font-semibold text-blue-300 rounded-lg hover:bg-blue-900/20 cursor-pointer">π</button>
            <button onClick={() => handleConstant('e')} className="py-2 bg-[#161D3A] text-xs font-semibold text-blue-300 rounded-lg hover:bg-blue-900/20 cursor-pointer">e</button>
            <button onClick={() => handleBracket('(')} className="py-2 bg-[#161D3A] text-xs font-semibold text-blue-300 rounded-lg hover:bg-blue-900/20 cursor-pointer">(</button>
            <button onClick={() => handleBracket(')')} className="py-2 bg-[#161D3A] text-xs font-semibold text-blue-300 rounded-lg hover:bg-blue-900/20 cursor-pointer">)</button>
            <button onClick={() => handleOperator('**')} className="py-2 bg-[#161D3A] text-xs font-semibold text-amber-500 rounded-lg hover:bg-blue-900/20 cursor-pointer">x^y</button>
          </div>
        )}

        {/* Main Keyboard Grid */}
        <div className="grid grid-cols-4 gap-2 text-lg">
          
          {/* Row 1 */}
          <button
            onClick={handleClear}
            className="py-4.5 bg-[#EF4444]/15 border border-[#EF4444]/25 text-[#FF5A5A] font-bold rounded-2xl hover:bg-[#EF4444]/25 active:scale-95 transition-all cursor-pointer flex items-center justify-center shadow-lg"
          >
            AC
          </button>
          <button
            onClick={handleSqrt}
            className="py-4.5 bg-[#12182D] border border-blue-950/20 text-blue-400 font-semibold rounded-2xl hover:bg-[#161F3D] active:scale-95 transition-all cursor-pointer flex items-center justify-center shadow-md"
          >
            √
          </button>
          <button
            onClick={handleSquare}
            className="py-4.5 bg-[#12182D] border border-blue-950/20 text-blue-400 font-semibold rounded-2xl hover:bg-[#161F3D] active:scale-95 transition-all cursor-pointer flex items-center justify-center shadow-md"
          >
            x²
          </button>
          <button
            onClick={() => handleOperator('÷')}
            className="py-4.5 bg-[#1E293B]/60 border border-blue-950/30 text-amber-500 font-bold rounded-2xl hover:bg-[#1E293B] active:scale-95 transition-all cursor-pointer flex items-center justify-center shadow-md"
          >
            ÷
          </button>

          {/* Row 2 */}
          <button
            onClick={() => handleNumber('7')}
            className="py-4.5 bg-[#101424] border border-white/1 text-white hover:bg-[#141A30] active:scale-95 rounded-2xl transition-all cursor-pointer shadow-md font-mono"
          >
            7
          </button>
          <button
            onClick={() => handleNumber('8')}
            className="py-4.5 bg-[#101424] border border-white/1 text-white hover:bg-[#141A30] active:scale-95 rounded-2xl transition-all cursor-pointer shadow-md font-mono"
          >
            8
          </button>
          <button
            onClick={() => handleNumber('9')}
            className="py-4.5 bg-[#101424] border border-white/1 text-white hover:bg-[#141A30] active:scale-95 rounded-2xl transition-all cursor-pointer shadow-md font-mono"
          >
            9
          </button>
          <button
            onClick={() => handleOperator('×')}
            className="py-4.5 bg-[#1E293B]/60 border border-blue-950/30 text-amber-500 font-bold rounded-2xl hover:bg-[#1E293B] active:scale-95 transition-all cursor-pointer flex items-center justify-center shadow-md"
          >
            ×
          </button>

          {/* Row 3 */}
          <button
            onClick={() => handleNumber('4')}
            className="py-4.5 bg-[#101424] border border-white/1 text-white hover:bg-[#141A30] active:scale-95 rounded-2xl transition-all cursor-pointer shadow-md font-mono"
          >
            4
          </button>
          <button
            onClick={() => handleNumber('5')}
            className="py-4.5 bg-[#101424] border border-white/1 text-white hover:bg-[#141A30] active:scale-95 rounded-2xl transition-all cursor-pointer shadow-md font-mono"
          >
            5
          </button>
          <button
            onClick={() => handleNumber('6')}
            className="py-4.5 bg-[#101424] border border-white/1 text-white hover:bg-[#141A30] active:scale-95 rounded-2xl transition-all cursor-pointer shadow-md font-mono"
          >
            6
          </button>
          <button
            onClick={() => handleOperator('-')}
            className="py-4.5 bg-[#1E293B]/60 border border-blue-950/30 text-amber-500 font-bold rounded-2xl hover:bg-[#1E293B] active:scale-95 transition-all cursor-pointer flex items-center justify-center shadow-md"
          >
            -
          </button>

          {/* Row 4 */}
          <button
            onClick={() => handleNumber('1')}
            className="py-4.5 bg-[#101424] border border-white/1 text-white hover:bg-[#141A30] active:scale-95 rounded-2xl transition-all cursor-pointer shadow-md font-mono"
          >
            1
          </button>
          <button
            onClick={() => handleNumber('2')}
            className="py-4.5 bg-[#101424] border border-white/1 text-white hover:bg-[#141A30] active:scale-95 rounded-2xl transition-all cursor-pointer shadow-md font-mono"
          >
            2
          </button>
          <button
            onClick={() => handleNumber('3')}
            className="py-4.5 bg-[#101424] border border-white/1 text-white hover:bg-[#141A30] active:scale-95 rounded-2xl transition-all cursor-pointer shadow-md font-mono"
          >
            3
          </button>
          <button
            onClick={() => handleOperator('+')}
            className="py-4.5 bg-[#1E293B]/60 border border-blue-950/30 text-amber-500 font-bold rounded-2xl hover:bg-[#1E293B] active:scale-95 transition-all cursor-pointer flex items-center justify-center shadow-md"
          >
            +
          </button>

          {/* Row 5 */}
          <button
            onClick={() => handleOperator('%')}
            className="py-4.5 bg-[#12182D] border border-blue-950/20 text-blue-400 font-semibold rounded-2xl hover:bg-[#161F3D] active:scale-95 transition-all cursor-pointer flex items-center justify-center shadow-md font-mono"
          >
            %
          </button>
          <button
            onClick={() => handleNumber('0')}
            className="py-4.5 bg-[#101424] border border-white/1 text-white hover:bg-[#141A30] active:scale-95 rounded-2xl transition-all cursor-pointer shadow-md font-mono"
          >
            0
          </button>
          <button
            onClick={handleDecimal}
            className="py-4.5 bg-[#101424] border border-white/1 text-white hover:bg-[#141A30] active:scale-95 rounded-2xl transition-all cursor-pointer shadow-md font-mono"
          >
            .
          </button>
          <button
            onClick={handleBackspace}
            className="py-4.5 bg-[#12182D] border border-[#1e293b] text-gray-300 rounded-2xl hover:bg-slate-800 active:scale-95 transition-all cursor-pointer flex items-center justify-center shadow-md"
          >
            <Delete className="w-5 h-5 text-red-400" />
          </button>

        </div>

        {/* Big Blue Equals '=' Button */}
        <div className="w-full mt-2">
          <button
            onClick={handleEqual}
            className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-98 border border-blue-400/20 text-white font-black rounded-2xl transition-all cursor-pointer flex items-center justify-center gap-2 shadow-[0_4px_20px_rgba(37,99,235,0.4)]"
          >
            <Play className="w-4.5 h-4.5 fill-current" />
            EQUALS
          </button>
        </div>

      </div>

    </div>
  );
}
