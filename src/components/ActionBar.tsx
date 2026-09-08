import React from 'react';
import { Undo2, RotateCcw, Sparkles } from 'lucide-react';
import { GameMode } from '../types';

interface ActionBarProps {
  undoCount: number;
  suggestionsRemaining: number;
  isSuggesting?: boolean;
  moves: number;
  elapsedSeconds: number;
  mode: GameMode;
  onUndo: () => void;
  onSuggestMove: () => void;
  onRestart: () => void;
}

export const ActionBar: React.FC<ActionBarProps> = ({
  undoCount,
  suggestionsRemaining,
  isSuggesting = false,
  moves,
  elapsedSeconds,
  mode,
  onUndo,
  onSuggestMove,
  onRestart,
}) => {
  const formatTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div id="action-bar" className="w-full flex items-center justify-between gap-1.5 sm:gap-2 shrink-0">
      {/* Undo & Suggest Assistance Tools */}
      <div className="flex items-center gap-1.5">
        {/* Undo Button */}
        <button
          id="btn-undo"
          type="button"
          onClick={onUndo}
          disabled={undoCount === 0}
          aria-label={`Undo last move. ${undoCount} undos available`}
          className="min-h-[44px] flex items-center gap-1.5 bg-white dark:bg-[#1E192B] border border-[#DDD5CC] dark:border-[#362E48] hover:bg-[#EAE4DC] dark:hover:bg-[#282136] active:scale-[0.96] disabled:opacity-40 disabled:pointer-events-none text-[#4A4038] dark:text-[#F7F5F2] px-2.5 sm:px-3 py-2 rounded-xl transition-all shadow-xs cursor-pointer"
        >
          <Undo2 className="w-4 h-4 text-[#7C7067] dark:text-[#A89DAF]" />
          <span className="hidden xs:inline text-[13px] font-semibold">Undo</span>
          <span
            id="undo-counter"
            className="font-mono-num text-[10px] font-bold text-[#6C4AB6] dark:text-[#B39DDB] bg-[#6C4AB6]/10 dark:bg-[#6C4AB6]/25 px-1.5 py-0.5 rounded-md"
          >
            {undoCount}
          </span>
        </button>

        {/* Suggest Move (Minimax AI) Button */}
        <button
          id="btn-suggest-move"
          type="button"
          onClick={onSuggestMove}
          disabled={suggestionsRemaining === 0 || isSuggesting}
          aria-label={`Suggest next best move using Minimax algorithm. ${suggestionsRemaining} uses remaining this game session.`}
          title={`Minimax Move Suggestion (${suggestionsRemaining}/3 left)`}
          className={`min-h-[44px] flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl transition-all shadow-xs active:scale-[0.96] cursor-pointer ${
            suggestionsRemaining > 0
              ? 'bg-[#6C4AB6]/10 dark:bg-[#6C4AB6]/20 border border-[#6C4AB6]/30 dark:border-[#6C4AB6]/40 text-[#6C4AB6] dark:text-[#B39DDB] hover:bg-[#6C4AB6]/20'
              : 'bg-white dark:bg-[#1E192B] border border-[#DDD5CC] dark:border-[#362E48] text-[#7C7067] dark:text-[#A89DAF] opacity-40 cursor-not-allowed pointer-events-none'
          }`}
        >
          <Sparkles className={`w-4 h-4 ${isSuggesting ? 'animate-spin text-[#6C4AB6]' : 'text-[#6C4AB6] dark:text-[#B39DDB]'}`} />
          <span className="hidden xs:inline text-[13px] font-semibold">Hint</span>
          <span
            id="suggest-counter"
            className={`font-mono-num text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
              suggestionsRemaining > 0
                ? 'bg-[#6C4AB6]/20 dark:bg-[#6C4AB6]/30 text-[#6C4AB6] dark:text-[#E9D5FF]'
                : 'bg-slate-200 dark:bg-[#282136] text-slate-400 dark:text-slate-500'
            }`}
          >
            {suggestionsRemaining}
          </span>
        </button>
      </div>

      {/* Telemetry Center Pod */}
      <div
        id="telemetry-pod"
        className="min-h-[44px] flex items-center gap-1.5 sm:gap-3 px-2.5 sm:px-3 py-1.5 bg-white/80 dark:bg-[#1E192B]/80 border border-[#DDD5CC] dark:border-[#362E48] rounded-xl text-[11px] sm:text-[12px] font-medium text-[#7C7067] dark:text-[#A89DAF]"
      >
        <div className="flex items-center gap-1">
          <span className="text-[10px] uppercase tracking-wider text-[#A3978E] dark:text-[#7A6E82]">
            Moves
          </span>
          <span
            id="moves-telemetry"
            className="font-mono-num text-[#4A4038] dark:text-[#F7F5F2] font-bold"
          >
            {moves}
          </span>
        </div>

        <span className="w-1 h-1 rounded-full bg-[#DDD5CC] dark:bg-[#4E4460]" />

        <div className="flex items-center gap-1">
          <span className="text-[10px] uppercase tracking-wider text-[#A3978E] dark:text-[#7A6E82]">
            {mode === 'timed' ? 'Left' : 'Time'}
          </span>
          <span
            id="timer-telemetry"
            className="font-mono-num text-[#4A4038] dark:text-[#F7F5F2] font-bold"
          >
            {formatTime(elapsedSeconds)}
          </span>
        </div>
      </div>

      {/* New Game Button */}
      <button
        id="btn-restart"
        type="button"
        onClick={onRestart}
        aria-label="Start new game"
        className="min-h-[44px] flex items-center gap-1.5 bg-white dark:bg-[#1E192B] border border-[#DDD5CC] dark:border-[#362E48] hover:bg-[#EAE4DC] dark:hover:bg-[#282136] active:scale-[0.96] text-[#4A4038] dark:text-[#F7F5F2] px-2.5 sm:px-3.5 py-2 rounded-xl transition-all shadow-xs cursor-pointer"
      >
        <RotateCcw className="w-4 h-4 text-[#7C7067] dark:text-[#A89DAF]" />
        <span className="text-[13px] font-semibold">New</span>
      </button>
    </div>
  );
};
