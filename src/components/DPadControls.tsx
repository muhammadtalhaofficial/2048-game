import React from 'react';
import { ArrowLeft, ArrowUp, ArrowDown, ArrowRight, Smartphone, Sparkles, X } from 'lucide-react';
import { Direction, GameMode } from '../types';
import { MoveSuggestion } from '../utils/minimax';

interface DPadControlsProps {
  mode: GameMode;
  streakDays: number;
  activeSuggestion?: MoveSuggestion | null;
  onMove: (dir: Direction) => void;
  onApplySuggestion?: (dir: Direction) => void;
  onDismissSuggestion?: () => void;
}

export const DPadControls: React.FC<DPadControlsProps> = ({
  mode,
  streakDays,
  activeSuggestion = null,
  onMove,
  onApplySuggestion,
  onDismissSuggestion,
}) => {
  const isSuggested = (dir: Direction) => activeSuggestion?.direction === dir;

  return (
    <div id="controls-section" className="w-full flex flex-col gap-2 shrink-0">
      {/* Interactive Suggestion Banner (when AI has recommended a move) */}
      {activeSuggestion && (
        <div
          id="suggestion-callout"
          className="w-full flex items-center justify-between gap-2 px-3 py-2 bg-[#6C4AB6]/10 dark:bg-[#6C4AB6]/20 border border-[#6C4AB6]/30 dark:border-[#6C4AB6]/40 rounded-xl text-xs backdrop-blur-sm transition-all"
        >
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-[#6C4AB6]/20 border border-[#6C4AB6]/40 flex items-center justify-center shrink-0 text-[#6C4AB6] dark:text-[#B39DDB] font-extrabold text-base shadow-xs">
              {activeSuggestion.arrow}
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-[#6C4AB6] dark:text-[#B39DDB] uppercase tracking-wide text-[11px] flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-[#6C4AB6]" />
                  Best Move: {activeSuggestion.directionName}
                </span>
              </div>
              <span className="text-[10px] text-[#7C7067] dark:text-[#A89DAF] truncate font-medium">
                {activeSuggestion.reason}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {onApplySuggestion && (
              <button
                id="btn-apply-suggestion"
                type="button"
                onClick={() => onApplySuggestion(activeSuggestion.direction)}
                className="px-2.5 sm:px-3 py-1.5 bg-[#6C4AB6] hover:bg-[#5B39A8] active:scale-95 text-white font-bold rounded-lg text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1"
              >
                Play {activeSuggestion.arrow}
              </button>
            )}
            {onDismissSuggestion && (
              <button
                id="btn-dismiss-suggestion"
                type="button"
                onClick={onDismissSuggestion}
                className="w-7 h-7 flex items-center justify-center rounded-lg text-[#7C7067] hover:text-[#4A4038] dark:hover:text-[#F7F5F2] transition-all cursor-pointer"
                title="Dismiss hint"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Gesture Hint & Goal Milestone */}
      <div id="gesture-hint-bar" className="w-full flex items-center justify-between px-1 shrink-0">
        <div className="flex items-center gap-2 text-[11px] sm:text-[12px] font-medium text-[#7C7067] dark:text-[#A89DAF]">
          <span className="flex items-center gap-1 text-[#4A4038] dark:text-[#DDD5CC]">
            <Smartphone className="w-3.5 h-3.5 text-[#6C4AB6] dark:text-[#B39DDB]" />
            Swipe or Keys
          </span>
          <span
            id="streak-badge"
            className="text-[10px] font-mono text-[#6C4AB6] dark:text-[#B39DDB] bg-[#6C4AB6]/10 dark:bg-[#6C4AB6]/20 px-1.5 py-0.5 rounded border border-[#6C4AB6]/25"
          >
            Streak: {streakDays}d
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] sm:text-[12px] text-[#7C7067] dark:text-[#A89DAF]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#6C4AB6] dark:bg-[#B39DDB]" />
          <span id="goal-tag" className="font-semibold text-[#4A4038] dark:text-[#DDD5CC]">
            {mode === 'endless' ? 'Goal: ∞' : 'Goal: 2048'}
          </span>
        </div>
      </div>

      {/* On-Screen D-Pad Buttons */}
      <div id="dpad-cluster" className="w-full flex items-center justify-center shrink-0">
        <div className="inline-flex items-center gap-1 bg-[#EAE4DC] dark:bg-[#1E192B] border border-[#DDD5CC] dark:border-[#362E48] p-1 rounded-2xl shadow-inner">
          {/* Left */}
          <button
            id="dpad-left"
            type="button"
            onClick={() => onMove(3)}
            aria-label="Slide Left"
            className={`w-12 h-11 flex items-center justify-center rounded-xl transition-all cursor-pointer ${
              isSuggested(3)
                ? 'ring-2 ring-[#6C4AB6] bg-[#6C4AB6]/25 text-[#6C4AB6] dark:text-[#B39DDB] scale-105 shadow-[0_0_12px_rgba(108,74,182,0.4)] animate-pulse font-bold'
                : 'text-[#7C7067] dark:text-[#A89DAF] hover:text-[#4A4038] dark:hover:text-[#F7F5F2] hover:bg-white/60 dark:hover:bg-[#282136] active:scale-90 active:bg-[#6C4AB6]/20 active:text-[#6C4AB6]'
            }`}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          {/* Up / Down Column */}
          <div className="flex flex-col gap-1">
            <button
              id="dpad-up"
              type="button"
              onClick={() => onMove(0)}
              aria-label="Slide Up"
              className={`w-12 h-10 flex items-center justify-center rounded-xl transition-all cursor-pointer ${
                isSuggested(0)
                  ? 'ring-2 ring-[#6C4AB6] bg-[#6C4AB6]/25 text-[#6C4AB6] dark:text-[#B39DDB] scale-105 shadow-[0_0_12px_rgba(108,74,182,0.4)] animate-pulse font-bold'
                  : 'text-[#7C7067] dark:text-[#A89DAF] hover:text-[#4A4038] dark:hover:text-[#F7F5F2] hover:bg-white/60 dark:hover:bg-[#282136] active:scale-90 active:bg-[#6C4AB6]/20 active:text-[#6C4AB6]'
              }`}
            >
              <ArrowUp className="w-5 h-5" />
            </button>
            <button
              id="dpad-down"
              type="button"
              onClick={() => onMove(2)}
              aria-label="Slide Down"
              className={`w-12 h-10 flex items-center justify-center rounded-xl transition-all cursor-pointer ${
                isSuggested(2)
                  ? 'ring-2 ring-[#6C4AB6] bg-[#6C4AB6]/25 text-[#6C4AB6] dark:text-[#B39DDB] scale-105 shadow-[0_0_12px_rgba(108,74,182,0.4)] animate-pulse font-bold'
                  : 'text-[#7C7067] dark:text-[#A89DAF] hover:text-[#4A4038] dark:hover:text-[#F7F5F2] hover:bg-white/60 dark:hover:bg-[#282136] active:scale-90 active:bg-[#6C4AB6]/20 active:text-[#6C4AB6]'
              }`}
            >
              <ArrowDown className="w-5 h-5" />
            </button>
          </div>

          {/* Right */}
          <button
            id="dpad-right"
            type="button"
            onClick={() => onMove(1)}
            aria-label="Slide Right"
            className={`w-12 h-11 flex items-center justify-center rounded-xl transition-all cursor-pointer ${
              isSuggested(1)
                ? 'ring-2 ring-[#6C4AB6] bg-[#6C4AB6]/25 text-[#6C4AB6] dark:text-[#B39DDB] scale-105 shadow-[0_0_12px_rgba(108,74,182,0.4)] animate-pulse font-bold'
                : 'text-[#7C7067] dark:text-[#A89DAF] hover:text-[#4A4038] dark:hover:text-[#F7F5F2] hover:bg-white/60 dark:hover:bg-[#282136] active:scale-90 active:bg-[#6C4AB6]/20 active:text-[#6C4AB6]'
            }`}
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
