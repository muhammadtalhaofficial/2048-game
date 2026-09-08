import React from 'react';
import { Trophy, BarChart3, Volume2, VolumeX, Moon, Sun, Settings as SettingsIcon } from 'lucide-react';
import { GameMode } from '../types';

interface HeaderProps {
  mode: GameMode;
  isDark: boolean;
  isMuted: boolean;
  onOpenLeaderboard: () => void;
  onOpenStats: () => void;
  onToggleSound: () => void;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  mode,
  isDark,
  isMuted,
  onOpenLeaderboard,
  onOpenStats,
  onToggleSound,
  onToggleTheme,
  onOpenSettings,
}) => {
  const getModeLabel = (m: GameMode) => {
    switch (m) {
      case 'classic':
        return 'Classic';
      case '5x5':
        return '5×5 Grid';
      case 'timed':
        return 'Timed';
      case 'endless':
        return 'Endless';
      case 'daily':
        return 'Daily';
    }
  };

  return (
    <header
      id="app-header"
      className="w-full pt-safe z-30 shrink-0 border-b border-[#E5DFD7] dark:border-[#272133] bg-[#F7F5F2]/95 dark:bg-[#15121E]/95 backdrop-blur-md transition-colors"
    >
      <div className="max-w-md mx-auto h-12 sm:h-14 px-4 flex items-center justify-between">
        {/* Brand & Mode Tag */}
        <div className="flex items-center gap-2.5">
          <div
            id="brand-logo"
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#6C4AB6] flex items-center justify-center shadow-xs text-white font-extrabold text-[13px] tracking-tight"
          >
            2k
          </div>
          <span className="font-extrabold text-[19px] sm:text-[20px] tracking-tight text-[#4A4038] dark:text-[#F7F5F2]">
            2048
          </span>
          <span
            id="header-mode-badge"
            className="text-[11px] font-bold text-[#6C4AB6] dark:text-[#B39DDB] bg-[#6C4AB6]/10 dark:bg-[#6C4AB6]/20 border border-[#6C4AB6]/25 dark:border-[#6C4AB6]/35 px-2 py-0.5 rounded-full ml-0.5"
          >
            {getModeLabel(mode)}
          </span>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-0.5">
          <button
            id="btn-header-leaderboard"
            type="button"
            onClick={onOpenLeaderboard}
            aria-label="View Daily Global Leaderboard"
            title="Daily Global Leaderboard"
            className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center rounded-xl text-[#6C4AB6] dark:text-[#B39DDB] hover:bg-[#6C4AB6]/10 dark:hover:bg-[#6C4AB6]/20 active:scale-95 transition-all cursor-pointer"
          >
            <Trophy className="w-5 h-5" />
          </button>

          <button
            id="btn-stats"
            type="button"
            onClick={onOpenStats}
            aria-label="View Statistics & Achievements"
            className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center rounded-xl text-[#7A6E65] dark:text-[#A89DAF] hover:text-[#4A4038] dark:hover:text-[#F7F5F2] hover:bg-[#EAE4DC] dark:hover:bg-[#231E2F] active:scale-95 transition-all cursor-pointer"
          >
            <BarChart3 className="w-5 h-5" />
          </button>

          <button
            id="btn-sound"
            type="button"
            onClick={onToggleSound}
            aria-label="Toggle sound effects"
            className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center rounded-xl text-[#7A6E65] dark:text-[#A89DAF] hover:text-[#4A4038] dark:hover:text-[#F7F5F2] hover:bg-[#EAE4DC] dark:hover:bg-[#231E2F] active:scale-95 transition-all cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>

          <button
            id="btn-theme"
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle dark and light theme"
            className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center rounded-xl text-[#7A6E65] dark:text-[#A89DAF] hover:text-[#4A4038] dark:hover:text-[#F7F5F2] hover:bg-[#EAE4DC] dark:hover:bg-[#231E2F] active:scale-95 transition-all cursor-pointer"
          >
            {isDark ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          </button>

          <button
            id="btn-settings"
            type="button"
            onClick={onOpenSettings}
            aria-label="Open Settings"
            className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center rounded-xl text-[#7A6E65] dark:text-[#A89DAF] hover:text-[#4A4038] dark:hover:text-[#F7F5F2] hover:bg-[#EAE4DC] dark:hover:bg-[#231E2F] active:scale-95 transition-all cursor-pointer"
          >
            <SettingsIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};
