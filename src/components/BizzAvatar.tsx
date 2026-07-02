import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Lightbulb, HelpCircle, Sparkles } from "lucide-react";
import { BizzMood } from "../types";

interface BizzAvatarProps {
  mood: BizzMood;
  bubbleText: string;
  isWriting?: boolean;
}

export default function BizzAvatar({ mood, bubbleText, isWriting = false }: BizzAvatarProps) {
  // Determine color accents and decorative icons based on mood
  const getMoodDecoration = () => {
    switch (mood) {
      case "excited":
        return <Sparkles className="w-5 h-5 text-yellow-400 absolute -top-4 -right-2 animate-bounce" />;
      case "idea":
        return (
          <motion.div
            initial={{ scale: 0, y: 10 }}
            animate={{ scale: [1, 1.3, 1], y: 0 }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="absolute -top-7 left-1/2 -translate-x-1/2"
          >
            <Lightbulb className="w-6 h-6 text-amber-400 fill-amber-300 drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]" />
          </motion.div>
        );
      case "thinking":
        return <HelpCircle className="w-5 h-5 text-indigo-400 absolute -top-4 -left-2 animate-pulse" />;
      case "curious":
        return <HelpCircle className="w-5 h-5 text-emerald-400 absolute -top-4 -right-2" />;
      default:
        return null;
    }
  };

  // Render different eye styles depending on mood
  const renderEyes = () => {
    switch (mood) {
      case "happy":
        return (
          <g>
            {/* Happy arch eyes */}
            <path d="M 12 18 Q 16 13 20 18" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <path d="M 28 18 Q 32 13 36 18" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </g>
        );
      case "excited":
        return (
          <g>
            {/* Star-like eyes */}
            <path d="M 11 16 L 15 20 M 15 16 L 11 20" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" />
            <path d="M 27 16 L 31 20 M 31 16 L 27 20" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case "thinking":
        return (
          <g>
            {/* Looking up and to the side */}
            <circle cx="15" cy="14" r="3.5" fill="#1e293b" />
            <circle cx="29" cy="14" r="3.5" fill="#1e293b" />
            {/* Thinking eyebrows */}
            <path d="M 11 11 Q 15 10 19 12" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" fill="none" />
            <path d="M 25 11 Q 29 8 33 11" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" fill="none" />
          </g>
        );
      case "curious":
        return (
          <g>
            {/* One wide eye, one squinting */}
            <circle cx="14" cy="17" r="4" fill="#1e293b" />
            <line x1="26" y1="17" x2="32" y2="17" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
            {/* Raised eyebrow */}
            <path d="M 10 11 Q 14 7 18 11" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" fill="none" />
          </g>
        );
      case "idea":
        return (
          <g>
            {/* Starry glowing pupils */}
            <circle cx="14" cy="17" r="4" fill="#1e293b" />
            <circle cx="30" cy="17" r="4" fill="#1e293b" />
            <circle cx="13" cy="16" r="1.5" fill="#ffffff" />
            <circle cx="29" cy="16" r="1.5" fill="#ffffff" />
          </g>
        );
      default: // neutral
        return (
          <g>
            {/* Round googly eyes with shine */}
            <circle cx="14" cy="17" r="4" fill="#1e293b" />
            <circle cx="30" cy="17" r="4" fill="#1e293b" />
            <circle cx="13" cy="15" r="1.2" fill="#ffffff" />
            <circle cx="29" cy="15" r="1.2" fill="#ffffff" />
          </g>
        );
    }
  };

  // Render different mouth styles depending on mood
  const renderMouth = () => {
    switch (mood) {
      case "happy":
      case "excited":
      case "idea":
        return (
          <path d="M 16 25 Q 22 32 28 25" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" fill="#f43f5e" />
        );
      case "thinking":
        return (
          <path d="M 18 25 Q 22 23 26 25" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        );
      case "curious":
        return (
          <circle cx="22" cy="25" r="2" fill="#1e293b" />
        );
      default: // neutral
        return (
          <path d="M 17 25 Q 22 29 27 25" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        );
    }
  };

  return (
    <div id="bizz-mascot-container" className="flex flex-col items-center w-full relative">
      
      {/* Speech bubble / Nube de diálogo */}
      <div className="w-full max-w-sm mb-4 px-2 relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={bubbleText}
            initial={{ opacity: 0, scale: 0.85, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -5 }}
            transition={{ type: "spring", stiffness: 150, damping: 15 }}
            className="bg-white border-2 border-slate-200 text-slate-800 rounded-2xl p-4 shadow-lg relative min-h-[70px] flex flex-col justify-center"
          >
            {/* Bubble arrow */}
            <div className="absolute bottom-[-10px] left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-r-2 border-b-2 border-slate-200 rotate-45"></div>
            
            {isWriting ? (
              <div className="flex items-center space-x-2 text-slate-400 py-1 justify-center">
                <span className="text-xs font-medium font-sans">Bizz está pensando...</span>
                <span className="flex space-x-1">
                  <span className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-bounce delay-100"></span>
                  <span className="w-2.5 h-2.5 bg-indigo-400 rounded-full animate-bounce delay-200"></span>
                  <span className="w-2.5 h-2.5 bg-indigo-300 rounded-full animate-bounce delay-300"></span>
                </span>
              </div>
            ) : (
              <p className="text-sm font-sans leading-relaxed text-center font-medium text-slate-700">
                {bubbleText}
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Mascot character block */}
      <motion.div
        animate={
          mood === "excited"
            ? { y: [0, -10, 0, -10, 0], scale: [1, 1.05, 1, 1.05, 1] }
            : mood === "idea"
            ? { y: [0, -15, 0], rotate: [0, 5, -5, 0] }
            : { y: [0, -4, 0] }
        }
        transition={
          mood === "excited"
            ? { duration: 0.8, repeat: Infinity }
            : mood === "idea"
            ? { duration: 1.2, repeat: Infinity, repeatDelay: 2 }
            : { duration: 3, repeat: Infinity, ease: "easeInOut" }
        }
        className="relative w-28 h-28 flex items-center justify-center cursor-pointer select-none"
      >
        {/* Mood accessory or glow */}
        {getMoodDecoration()}

        {/* Glow behind Bizz */}
        <div className="absolute inset-0 bg-indigo-100 rounded-full blur-xl opacity-40 scale-75"></div>

        {/* Clippy-like Retro Paperclip Body SVG */}
        <svg
          viewBox="0 0 50 50"
          className="w-24 h-24 drop-shadow-md relative z-1"
        >
          {/* Main Paperclip Wire (Nostalgic coiled metal look, stylized in a cute way) */}
          {/* Outer loop */}
          <path
            d="M 12 35 C 12 44, 32 44, 32 35 L 32 15 C 32 6, 18 6, 18 15 L 18 31 C 18 36, 26 36, 26 31 L 26 18"
            fill="none"
            stroke="#64748b"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Shiny overlay for metal clip */}
          <path
            d="M 13.5 35 C 13.5 42, 30.5 42, 30.5 35 L 30.5 15"
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="1"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.6"
          />

          {/* Glasses Frame (Clippy's classic smart look) */}
          <g opacity="0.95">
            {/* Left rim */}
            <circle cx="14" cy="17" r="6" stroke="#475569" strokeWidth="2" fill="rgba(224, 242, 254, 0.4)" />
            {/* Right rim */}
            <circle cx="30" cy="17" r="6" stroke="#475569" strokeWidth="2" fill="rgba(224, 242, 254, 0.4)" />
            {/* Bridge */}
            <line x1="20" y1="17" x2="24" y2="17" stroke="#475569" strokeWidth="2.5" />
            {/* Sides of glasses */}
            <path d="M 8 17 Q 6 15 4 17" stroke="#475569" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            <path d="M 36 17 Q 38 15 40 17" stroke="#475569" strokeWidth="1.5" strokeLinecap="round" fill="none" />
          </g>

          {/* Expressions Eyes (on top of glasses for readability) */}
          {renderEyes()}

          {/* Cute pink rosy cheeks */}
          <circle cx="8" cy="22" r="2" fill="#fda4af" opacity="0.7" />
          <circle cx="36" cy="22" r="2" fill="#fda4af" opacity="0.7" />

          {/* Mouth */}
          {renderMouth()}
        </svg>

        {/* Paperclip curls footer for realism */}
        <div className="absolute bottom-2 font-mono text-[9px] text-slate-400 font-semibold tracking-wider bg-slate-100 px-1.5 py-0.5 rounded-full border border-slate-200">
          BIZZ v1.0
        </div>
      </motion.div>
    </div>
  );
}
