import React from 'react';
import { Play, RotateCcw, CheckCircle, Clock, X } from 'lucide-react';
import { GameMode } from '../types';
import { formatSaveAge } from '../utils/persistence';

interface ContinueGameBannerProps {
  score: number;
  mode: GameMode;
  moves: number;
  highestTile: number;
  savedTimestamp?: number;
  onContinue: () => void;
  onNewGame: () => void;
  onDismiss: () => void;
}

export const ContinueGameBanner: React.FC<ContinueGameBannerProps> = ({
  score,
  mode,
  moves,
  highestTile,
  savedTimestamp,
  onContinue,
  onNewGame,
  onDismiss,
}) => {
  const modeDisplay = mode.charAt(0).toUpperCase() + mode.slice(1);
  const timeDisplay = savedTimestamp ? formatSaveAge(savedTimestamp) : 'Saved locally';

  return (
    <div
      id="continue-game-banner"
      role="region"
      aria-label="Saved Game in Progress"
      className="w-full bg-white dark:bg-[#1E192B] border border-[#6C4AB6]/30 dark:border-[#6C4AB6]/40 rounded-2xl p-3 sm:p-3.5 shadow-sm space-y-2 shrink-0 backdrop-blur-xs transition-all animate-in fade-in slide-in-from-top-2 duration-200"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-[#6C4AB6]/15 border border-[#6C4AB6]/30 flex items-center justify-center text-[#6C4AB6] dark:text-[#B39DDB] shrink-0">
            <Play className="w-4 h-4 fill-current" />
          </div>
          <div className="truncate">
            <div className="flex items-center gap-2">
              <span className="text-[13px] font-black text-[#4A4038] dark:text-[#F7F5F2] tracking-tight">
                Continue Game
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-md bg-[#6C4AB6]/15 text-[#6C4AB6] dark:text-[#B39DDB]">
                {modeDisplay}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#7C7067] dark:text-[#A89DAF] font-medium">
              <span>Score:</span>
              <span className="font-mono-num font-extrabold text-[#6C4AB6] dark:text-[#B39DDB] text-sm">
                {score.toLocaleString()}
              </span>
              <span className="text-[#DDD5CC] dark:text-[#4A3F55]">•</span>
              <span className="text-[11px] text-[#7C7067] dark:text-[#A89DAF]">{moves} moves</span>
              {highestTile > 2 && (
                <>
                  <span className="text-[#DDD5CC] dark:text-[#4A3F55]">•</span>
                  <span className="text-[11px] text-[#7C7067] dark:text-[#A89DAF]">Tile {highestTile}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="text-[#7C7067] hover:text-[#4A4038] dark:hover:text-[#F7F5F2] p-1 rounded-lg transition-colors cursor-pointer"
          aria-label="Dismiss banner"
          title="Dismiss"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#6C4AB6]/20">
        <div className="flex items-center gap-1 text-[11px] text-[#7C7067] dark:text-[#A89DAF]">
          <Clock className="w-3 h-3 text-[#6C4AB6] dark:text-[#B39DDB]" />
          <span>{timeDisplay}</span>
          <span className="hidden xs:inline">• Offline Persistent Save</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            id="btn-continue-game"
            type="button"
            onClick={onContinue}
            className="min-h-[34px] px-3.5 py-1 bg-[#6C4AB6] hover:bg-[#5B39A8] active:scale-95 text-white font-black text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Continue</span>
          </button>

          <button
            id="btn-continue-new-game"
            type="button"
            onClick={onNewGame}
            title="Start a new game (resets current saved game)"
            className="min-h-[34px] px-2.5 py-1 bg-[#F7F5F2] dark:bg-[#251E33] hover:bg-[#EAE4DC] dark:hover:bg-[#2E263E] text-[#4A4038] dark:text-[#DDD5CC] text-xs font-semibold rounded-xl transition-all border border-[#DDD5CC] dark:border-[#382F48] cursor-pointer flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>New Game</span>
          </button>
        </div>
      </div>
    </div>
  );
};
