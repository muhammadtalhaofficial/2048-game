import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Trophy, BarChart3, Volume2, VolumeX, Moon, Sun, Settings as SettingsIcon, Flame } from 'lucide-react';
import { GameMode } from '../types';

interface HeaderProps {
  mode: GameMode;
  streakDays?: number;
  streakPulseTrigger?: number;
  reducedMotion?: boolean;
  isDark: boolean;
  isMuted: boolean;
  onOpenLeaderboard: (initialTab?: 'daily' | 'streak') => void;
  onOpenStats: (initialTab?: 'overview' | 'moves' | 'streak') => void;
  onToggleSound: () => void;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  mode,
  streakDays = 0,
  streakPulseTrigger = 0,
  reducedMotion = false,
  isDark,
  isMuted,
  onOpenLeaderboard,
  onOpenStats,
  onToggleSound,
  onToggleTheme,
  onOpenSettings,
}) => {
  // Track streak increments to trigger smooth CSS spring-like animation
  const prevStreakRef = useRef<number>(streakDays);
  const [isSpringIncrement, setIsSpringIncrement] = useState<boolean>(false);
  const [springKey, setSpringKey] = useState<number>(0);

  useEffect(() => {
    if (streakDays > prevStreakRef.current) {
      setIsSpringIncrement(true);
      setSpringKey((k) => k + 1);
      const timer = setTimeout(() => {
        setIsSpringIncrement(false);
      }, 900);
      prevStreakRef.current = streakDays;
      return () => clearTimeout(timer);
    }
    prevStreakRef.current = streakDays;
  }, [streakDays]);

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
      <div className="max-w-md mx-auto h-12 sm:h-14 px-3 sm:px-4 flex items-center justify-between">
        {/* Brand, Mode Tag & Streak Indicator */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div
            id="brand-logo"
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#6C4AB6] flex items-center justify-center shadow-xs text-white font-extrabold text-[13px] tracking-tight shrink-0"
          >
            2k
          </div>
          <span className="font-extrabold text-[18px] sm:text-[20px] tracking-tight text-[#4A4038] dark:text-[#F7F5F2] shrink-0">
            2048
          </span>
          <span
            id="header-mode-badge"
            className="hidden min-[400px]:inline-flex text-[11px] font-bold text-[#6C4AB6] dark:text-[#B39DDB] bg-[#6C4AB6]/10 dark:bg-[#6C4AB6]/20 border border-[#6C4AB6]/25 dark:border-[#6C4AB6]/35 px-2 py-0.5 rounded-full shrink-0"
          >
            {getModeLabel(mode)}
          </span>

          {/* Daily Challenge Streak with Fire Icon */}
          <button
            id="header-streak-badge"
            type="button"
            onClick={() => onOpenStats('streak')}
            aria-label={`Daily challenge streak: ${streakDays} day${streakDays === 1 ? '' : 's'}. Click to view streak history`}
            title={`Daily Challenge Streak: ${streakDays} day${streakDays === 1 ? '' : 's'} (click to view streak history)`}
            className={`relative flex items-center gap-1 text-[11px] font-bold text-amber-700 dark:text-amber-300 bg-amber-500/10 dark:bg-amber-500/20 border border-amber-500/25 dark:border-amber-500/35 px-2 py-0.5 rounded-full hover:bg-amber-500/20 dark:hover:bg-amber-500/30 active:scale-95 transition-all cursor-pointer shrink-0 ${
              isSpringIncrement
                ? 'animate-streak-badge-glow border-amber-500/70 dark:border-amber-400/80 ring-2 ring-amber-400/30'
                : ''
            }`}
          >
            {isSpringIncrement && (
              <span
                key={`halo-${springKey}`}
                className="absolute inset-0 rounded-full bg-amber-400/20 animate-ping pointer-events-none"
              />
            )}
            <motion.span
              key={`pulse-${streakPulseTrigger}`}
              initial={false}
              animate={
                !isSpringIncrement && streakPulseTrigger && streakPulseTrigger > 0
                  ? {
                      scale: reducedMotion ? [1, 1.15, 1] : [1, 1.45, 0.92, 1],
                      filter: [
                        'drop-shadow(0 0 0px rgba(245, 158, 11, 0))',
                        'drop-shadow(0 0 6px rgba(245, 158, 11, 0.75))',
                        'drop-shadow(0 0 0px rgba(245, 158, 11, 0))',
                      ],
                    }
                  : undefined
              }
              transition={{
                duration: 0.35,
                ease: [0.34, 1.56, 0.64, 1],
              }}
              className="inline-flex items-center justify-center shrink-0 origin-bottom"
            >
              <span
                key={`flame-${springKey}`}
                className={`inline-flex items-center justify-center origin-bottom ${
                  isSpringIncrement ? 'animate-streak-spring' : ''
                }`}
              >
                <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              </span>
            </motion.span>
            <span
              key={`num-${springKey}`}
              className={`font-mono-num font-extrabold ${
                isSpringIncrement ? 'animate-streak-number-pop text-amber-600 dark:text-amber-400' : ''
              }`}
            >
              {streakDays}
            </span>
          </button>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
          <button
            id="btn-header-leaderboard"
            type="button"
            onClick={onOpenLeaderboard}
            aria-label="View Daily Global Leaderboard"
            title="Daily Global Leaderboard"
            className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl text-[#6C4AB6] dark:text-[#B39DDB] hover:bg-[#6C4AB6]/10 dark:hover:bg-[#6C4AB6]/20 active:scale-95 transition-all cursor-pointer"
          >
            <Trophy className="w-5 h-5" />
          </button>

          <button
            id="btn-stats"
            type="button"
            onClick={onOpenStats}
            aria-label="View Statistics & Achievements"
            className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl text-[#7A6E65] dark:text-[#A89DAF] hover:text-[#4A4038] dark:hover:text-[#F7F5F2] hover:bg-[#EAE4DC] dark:hover:bg-[#231E2F] active:scale-95 transition-all cursor-pointer"
          >
            <BarChart3 className="w-5 h-5" />
          </button>

          {/* Quick Sound Toggle Button (Speaker Icon) */}
          <button
            id="btn-sound"
            type="button"
            onClick={onToggleSound}
            aria-label={isMuted ? 'Unmute game sound effects' : 'Mute game sound effects'}
            aria-pressed={!isMuted}
            title={isMuted ? 'Sound Effects: Muted (click to unmute)' : 'Sound Effects: Enabled (click to mute)'}
            className={`w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl relative transition-all active:scale-90 cursor-pointer ${
              isMuted
                ? 'text-[#8C827A] dark:text-[#8E8299] hover:text-[#4A4038] dark:hover:text-[#F7F5F2] hover:bg-[#EAE4DC] dark:hover:bg-[#231E2F]'
                : 'text-[#6C4AB6] dark:text-[#B39DDB] hover:bg-[#6C4AB6]/10 dark:hover:bg-[#6C4AB6]/20'
            }`}
          >
            {isMuted ? (
              <VolumeX className="w-5 h-5 opacity-70" />
            ) : (
              <Volume2 className="w-5 h-5" />
            )}
            {/* Subtle active state indicator dot */}
            {!isMuted && (
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-xs ring-1 ring-white dark:ring-[#15121E]" />
            )}
          </button>

          <button
            id="btn-theme"
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle dark and light theme"
            className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl text-[#7A6E65] dark:text-[#A89DAF] hover:text-[#4A4038] dark:hover:text-[#F7F5F2] hover:bg-[#EAE4DC] dark:hover:bg-[#231E2F] active:scale-95 transition-all cursor-pointer"
          >
            {isDark ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          </button>

          <button
            id="btn-settings"
            type="button"
            onClick={onOpenSettings}
            aria-label="Open Settings"
            className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl text-[#7A6E65] dark:text-[#A89DAF] hover:text-[#4A4038] dark:hover:text-[#F7F5F2] hover:bg-[#EAE4DC] dark:hover:bg-[#231E2F] active:scale-95 transition-all cursor-pointer"
          >
            <SettingsIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};
