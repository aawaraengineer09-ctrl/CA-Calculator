/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { playClickSound, playHapticSound } from '../utils/audio';
import { Send, Sparkles, BookOpen, GraduationCap, ChevronRight, MessageSquareCode } from 'lucide-react';

interface AITutorPanelProps {
  chatHistory: ChatMessage[];
  onAddChatMessage: (msg: ChatMessage) => void;
  soundEnabled: boolean;
  hapticEnabled: boolean;
  triggerHapticFeedback: () => void;
}

export default function AITutorPanel({
  chatHistory,
  onAddChatMessage,
  soundEnabled,
  hapticEnabled,
  triggerHapticFeedback
}: AITutorPanelProps) {
  const [userInput, setUserInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleFeedback = () => {
    if (soundEnabled) playClickSound();
    if (hapticEnabled) {
      playHapticSound();
      triggerHapticFeedback();
    }
  };

  const predefinedPrompts = [
    { title: "Direct Tax Slabs", query: "Explain the latest New Tax Regime slabs (Finance Act 2024 / FY 2024-25) vs Old Tax Regime slabs in India, with Section 87A rebate rules." },
    { title: "TDS Section 194J", query: "Explain TDS Section 194J regarding Professional and Technical services. What are the threshold limits and tax rates?" },
    { title: "WDV Depreciation", query: "What is Written Down Value (WDV) Depreciation method in accounting? Explain with a simple mathematical example and formula." },
    { title: "CA Study Tips", query: "Give me structured study tips to clear my upcoming CA Intermediate taxation and accounting papers." }
  ];

  useEffect(() => {
    // Auto scroll chat list to bottom on new messages
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory, isTyping]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;
    handleFeedback();
    
    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toISOString()
    };
    onAddChatMessage(userMsg);
    setUserInput('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textToSend,
          history: chatHistory.slice(-10) // Send trailing 10 messages for context
        })
      });

      const data = await response.json();
      const aiReply = data.reply || "Sorry, I had trouble contacting the tax engine. Please check your internet connection.";
      
      const aiMsg: ChatMessage = {
        id: Math.random().toString(),
        sender: 'ai',
        text: aiReply,
        timestamp: new Date().toISOString()
      };
      onAddChatMessage(aiMsg);
    } catch (err) {
      console.error("AI Assistant Error:", err);
      const errMsg: ChatMessage = {
        id: Math.random().toString(),
        sender: 'ai',
        text: "I was unable to connect to the server. Please verify your internet connection or try again. Note that the AI companion requires a backend connection, whereas all mathematical and financial tools run 100% offline locally!",
        timestamp: new Date().toISOString()
      };
      onAddChatMessage(errMsg);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#080B15] h-full overflow-hidden">
      
      {/* Top Header info */}
      <div className="p-4 bg-gradient-to-r from-[#11182B] to-[#121932] border-b border-blue-900/10 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-blue-400" />
          <div className="flex flex-col">
            <h3 className="text-xs uppercase font-extrabold tracking-wider text-white">
              AI CA Study Tutor
            </h3>
            <span className="text-[9px] text-gray-400 font-medium">Smart Tax, Audit, and Law Assistant</span>
          </div>
        </div>
        <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest bg-emerald-950/35 px-2 py-0.5 rounded-full border border-emerald-500/10 flex items-center gap-1.5 animate-pulse">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
          Connected
        </span>
      </div>

      {/* Message scrolling view */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        
        {chatHistory.length === 0 ? (
          /* Introduction / Predefined Prompt Grid */
          <div className="my-auto flex flex-col gap-6 p-2 animate-fade-in">
            <div className="text-center flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 border border-blue-400/20 flex items-center justify-center shadow-lg">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <h4 className="text-sm font-bold text-white tracking-wide">Ask your Mission CA Companion</h4>
              <p className="text-xs text-gray-400 max-w-xs mx-auto leading-relaxed">
                Clear direct-tax equations, understand TDS rules, resolve auditing standards, or get accounting formulas explained in real-time.
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              <span className="text-[10px] uppercase tracking-wider text-blue-400 font-extrabold block mb-0.5">Quick Study Prompts</span>
              <div className="grid grid-cols-1 gap-2.5">
                {predefinedPrompts.map((p) => (
                  <button
                    key={p.title}
                    onClick={() => handleSendMessage(p.query)}
                    className="p-3.5 bg-[#0F1424] hover:bg-[#141B32] border border-blue-900/10 text-left rounded-xl cursor-pointer flex items-center justify-between group transition-all text-xs"
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="font-bold text-gray-200 group-hover:text-blue-400 transition-colors">{p.title}</span>
                      <span className="text-[10px] text-gray-400 line-clamp-1">{p.query}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-blue-400 transition-colors shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Actual Message Bubble List */
          <div className="flex flex-col gap-4">
            {chatHistory.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col max-w-[85%] ${
                  msg.sender === 'user' ? 'self-end items-end' : 'self-start items-start'
                }`}
              >
                <div
                  className={`p-3.5 rounded-2xl text-xs leading-relaxed border ${
                    msg.sender === 'user'
                      ? 'bg-blue-600 border-blue-500 text-white rounded-tr-none shadow-[0_4px_12px_rgba(37,99,235,0.2)]'
                      : 'bg-[#0F1424] border-blue-900/10 text-gray-200 rounded-tl-none shadow-md'
                  }`}
                >
                  {/* Message body with basic line break rendering and simple formatting */}
                  <div className="whitespace-pre-wrap break-words font-sans prose prose-invert max-w-none prose-xs">
                    {msg.text}
                  </div>
                </div>
                <span className="text-[8px] text-gray-500 font-semibold mt-1 font-mono">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}

            {isTyping && (
              <div className="flex flex-col max-w-[85%] self-start items-start">
                <div className="p-3.5 rounded-2xl bg-[#0F1424] border border-blue-900/10 text-gray-400 rounded-tl-none flex items-center gap-1.5 shadow-md">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
          </div>
        )}

      </div>

      {/* Message input bar */}
      <div className="p-3.5 bg-[#0F1424] border-t border-blue-900/10 flex items-center gap-2 shrink-0">
        <input
          type="text"
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSendMessage(userInput);
          }}
          className="flex-1 bg-[#070913] border border-blue-950/40 rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 font-medium"
          placeholder={isTyping ? "Tutor is drafting an answer..." : "Ask tax rules, sections, auditing standards..."}
          disabled={isTyping}
        />
        <button
          onClick={() => handleSendMessage(userInput)}
          disabled={isTyping || !userInput.trim()}
          className={`p-2.5 rounded-xl cursor-pointer active:scale-95 transition-all shrink-0 ${
            userInput.trim() && !isTyping
              ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg'
              : 'bg-[#070913] border border-blue-950/30 text-gray-500 cursor-not-allowed'
          }`}
        >
          <Send className="w-4.5 h-4.5 fill-current" />
        </button>
      </div>

    </div>
  );
}
