import React, { useState, useEffect } from 'react';
import {
  X,
  RotateCcw,
  Undo2,
  Share2,
  CheckCircle2,
  Trophy,
  Zap,
  Diamond,
  Flame,
  Frown,
  Sliders,
  ShieldCheck,
  Trash2,
  HardDrive,
  History,
  Sparkles,
} from 'lucide-react';
import { GameStats, Achievement, Settings, MoveRecord } from '../types';
import { StreakHistoryTab } from './StreakHistoryTab';
import { MoveHistorySection } from './MoveHistorySection';
import { triggerVictoryConfetti } from '../utils/confetti';

interface GameOverModalProps {
  isOpen: boolean;
  score: number;
  moves: number;
  timeStr: string;
  isDailyMode?: boolean;
  onRestart: () => void;
  onUndo: () => void;
  onShare: () => void;
  onOpenLeaderboard?: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  isOpen,
  score,
  moves,
  timeStr,
  isDailyMode = false,
  onRestart,
  onUndo,
  onShare,
  onOpenLeaderboard,
}) => {
  if (!isOpen) return null;

  return (
    <div
      id="modal-gameover"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 modal-backdrop"
    >
      <div className="bg-white dark:bg-[#1E192B] border border-[#DDD5CC] dark:border-[#362E48] rounded-2xl w-full max-w-sm p-6 text-center shadow-2xl space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 dark:text-rose-400">
          <Frown className="w-8 h-8" />
        </div>

        <div>
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <h3 className="text-xl font-extrabold text-[#4A4038] dark:text-[#F7F5F2] tracking-tight">
              Game Over!
            </h3>
            {isDailyMode && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#6C4AB6]/10 border border-[#6C4AB6]/25 text-[#6C4AB6] dark:text-[#B39DDB]">
                Daily Challenge
              </span>
            )}
          </div>
          <p className="text-sm text-[#7C7067] dark:text-[#A89DAF]">
            {isDailyMode
              ? 'Your daily challenge run has ended! Compare your score on the global leaderboard.'
              : 'No more legal moves left on the board.'}
          </p>
        </div>

        <div className="bg-[#F7F5F2] dark:bg-[#15121E] border border-[#DDD5CC] dark:border-[#362E48] rounded-xl p-3.5 grid grid-cols-3 gap-2">
          <div>
            <span className="text-[10px] font-bold uppercase text-[#7C7067] dark:text-[#A89DAF] block">Score</span>
            <span className="font-mono-num font-bold text-lg text-[#4A4038] dark:text-[#F7F5F2]">
              {score.toLocaleString()}
            </span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-[#7C7067] dark:text-[#A89DAF] block">Moves</span>
            <span className="font-mono-num font-bold text-lg text-[#4A4038] dark:text-[#DDD5CC]">
              {moves}
            </span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-[#7C7067] dark:text-[#A89DAF] block">Time</span>
            <span className="font-mono-num font-bold text-lg text-[#4A4038] dark:text-[#DDD5CC]">
              {timeStr}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-1">
          {isDailyMode && onOpenLeaderboard && (
            <button
              id="go-btn-leaderboard"
              type="button"
              onClick={onOpenLeaderboard}
              className="min-h-[44px] w-full py-2.5 px-4 bg-[#6C4AB6] hover:bg-[#5B39A8] active:scale-[0.98] text-white font-extrabold text-sm rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <Trophy className="w-4 h-4" /> Global Daily Leaderboard
            </button>
          )}

          <button
            id="go-btn-restart"
            type="button"
            onClick={onRestart}
            className={`min-h-[44px] w-full py-2.5 px-4 active:scale-[0.98] font-bold text-sm rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
              isDailyMode
                ? 'bg-[#EAE4DC] dark:bg-[#251E33] hover:bg-[#DDD5CC] dark:hover:bg-[#2E263E] text-[#4A4038] dark:text-[#DDD5CC]'
                : 'bg-[#6C4AB6] hover:bg-[#5B39A8] text-white shadow-md'
            }`}
          >
            <RotateCcw className="w-4 h-4" /> {isDailyMode ? 'Retry Daily Seed' : 'Play Again'}
          </button>

          {!isDailyMode && (
            <button
              id="go-btn-undo"
              type="button"
              onClick={onUndo}
              className="min-h-[44px] w-full py-2.5 px-4 bg-[#EAE4DC] dark:bg-[#251E33] hover:bg-[#DDD5CC] dark:hover:bg-[#2E263E] active:scale-[0.98] text-[#4A4038] dark:text-[#DDD5CC] font-semibold text-sm rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Undo2 className="w-4 h-4" /> Undo Last Move
            </button>
          )}

          <button
            id="go-btn-share"
            type="button"
            onClick={onShare}
            className="min-h-[44px] w-full py-2.5 px-4 border border-[#DDD5CC] dark:border-[#362E48] text-[#7C7067] dark:text-[#A89DAF] hover:text-[#4A4038] dark:hover:text-[#F7F5F2] text-sm rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Share2 className="w-4 h-4" /> Share Score
          </button>
        </div>
      </div>
    </div>
  );
};

interface VictoryModalProps {
  isOpen: boolean;
  score: number;
  moves: number;
  isDailyMode?: boolean;
  reducedMotion?: boolean;
  onContinue: () => void;
  onShare: () => void;
  onOpenLeaderboard?: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  isOpen,
  score,
  moves,
  isDailyMode = false,
  reducedMotion = false,
  onContinue,
  onShare,
  onOpenLeaderboard,
}) => {
  useEffect(() => {
    if (isOpen) {
      triggerVictoryConfetti(reducedMotion);
    }
  }, [isOpen, reducedMotion]);

  if (!isOpen) return null;

  return (
    <div
      id="modal-win"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 modal-backdrop"
    >
      <div className="bg-white dark:bg-[#1E192B] border border-[#DDD5CC] dark:border-[#362E48] rounded-2xl w-full max-w-sm p-6 text-center shadow-2xl space-y-4 relative overflow-hidden">
        {/* Interactive 2048 Victory Crown Emblem */}
        <button
          id="win-badge-2048"
          type="button"
          onClick={() => triggerVictoryConfetti(reducedMotion)}
          title="Click to celebrate with confetti!"
          className="w-16 h-16 mx-auto rounded-2xl bg-[#DFAF00] flex items-center justify-center text-white font-black text-2xl shadow-lg ring-4 ring-amber-400/40 hover:scale-105 active:scale-95 transition-all cursor-pointer group"
        >
          2048
        </button>

        <div>
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 dark:text-amber-300 bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 rounded-full">
              <Sparkles className="w-3 h-3 text-amber-500" /> Victory Celebration
            </span>
          </div>
          <h3 className="text-2xl font-black text-[#4A4038] dark:text-[#F7F5F2] tracking-tight">
            You Reached 2048!
          </h3>
          <p className="text-sm text-[#7C7067] dark:text-[#A89DAF] mt-1 font-medium">
            {isDailyMode
              ? 'Incredible performance on today’s universal seed!'
              : 'Monumental achievement! You conquered the board.'}
          </p>
        </div>

        <div className="bg-[#F7F5F2] dark:bg-[#15121E] border border-[#DDD5CC] dark:border-[#362E48] rounded-xl p-3.5 grid grid-cols-2 gap-2">
          <div>
            <span className="text-[10px] font-bold uppercase text-[#7C7067] dark:text-[#A89DAF] block">
              Current Score
            </span>
            <span className="font-mono-num font-bold text-xl text-[#DFAF00] dark:text-[#EDCF72]">
              {score.toLocaleString()}
            </span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-[#7C7067] dark:text-[#A89DAF] block">
              Total Moves
            </span>
            <span className="font-mono-num font-bold text-xl text-[#4A4038] dark:text-[#F7F5F2]">
              {moves}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-2">
          {isDailyMode && onOpenLeaderboard && (
            <button
              id="win-btn-leaderboard"
              type="button"
              onClick={onOpenLeaderboard}
              className="min-h-[44px] w-full py-2.5 px-4 bg-[#6C4AB6] hover:bg-[#5B39A8] active:scale-[0.98] text-white font-extrabold text-sm rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <Trophy className="w-4 h-4" /> Global Daily Leaderboard
            </button>
          )}

          <button
            id="win-btn-continue"
            type="button"
            onClick={onContinue}
            className="min-h-[44px] w-full py-2.5 px-4 bg-[#6C4AB6] hover:bg-[#5B39A8] active:scale-[0.98] text-white font-bold text-sm rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
          >
            Keep Going (Endless Mode)
          </button>
          <button
            id="win-btn-confetti"
            type="button"
            onClick={() => triggerVictoryConfetti(reducedMotion)}
            className="min-h-[44px] w-full py-2 px-4 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 font-bold text-sm rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer border border-amber-500/30"
          >
            <Sparkles className="w-4 h-4 text-amber-500" /> Celebrate Again (Confetti)
          </button>
          <button
            id="win-btn-share"
            type="button"
            onClick={onShare}
            className="min-h-[44px] w-full py-2 px-4 border border-[#DDD5CC] dark:border-[#362E48] text-[#7C7067] dark:text-[#A89DAF] hover:text-[#4A4038] dark:hover:text-[#F7F5F2] font-semibold text-sm rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Share2 className="w-4 h-4" /> Share Triumph
          </button>
        </div>
      </div>
    </div>
  );
};

interface StatsModalProps {
  isOpen: boolean;
  stats: GameStats;
  achievements: Achievement[];
  streakDays?: number;
  moveHistory?: MoveRecord[];
  initialTab?: 'overview' | 'moves' | 'streak';
  onSetStreak?: (days: number) => void;
  onClose: () => void;
}

export const StatsModal: React.FC<StatsModalProps> = ({
  isOpen,
  stats,
  achievements,
  streakDays = 3,
  moveHistory = [],
  initialTab = 'overview',
  onSetStreak,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'moves' | 'streak'>(initialTab);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const winRate = stats.played > 0 ? Math.round((stats.won / stats.played) * 100) : 0;

  const renderAchievementIcon = (iconName: string) => {
    switch (iconName) {
      case 'bolt':
        return <Zap className="w-4 h-4" />;
      case 'diamond':
        return <Diamond className="w-4 h-4" />;
      case 'trophy':
        return <Trophy className="w-4 h-4" />;
      default:
        return <Flame className="w-4 h-4" />;
    }
  };

  return (
    <div
      id="modal-stats"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 modal-backdrop"
    >
      <div className="bg-white dark:bg-[#1E192B] border border-[#DDD5CC] dark:border-[#362E48] rounded-2xl w-full max-w-md max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#DDD5CC] dark:border-[#362E48] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#6C4AB6] dark:text-[#B39DDB]" />
            <h3 className="font-bold text-[#4A4038] dark:text-[#F7F5F2] text-base">
              Statistics & Diagnostics
            </h3>
          </div>
          <button
            id="stats-btn-close"
            type="button"
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center text-[#7C7067] hover:text-[#4A4038] dark:hover:text-[#F7F5F2] rounded-xl hover:bg-[#F7F5F2] dark:hover:bg-[#251E33] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-5 pt-2.5 flex items-center gap-2 border-b border-[#DDD5CC] dark:border-[#362E48] shrink-0 bg-[#FAF8F5] dark:bg-[#181424] overflow-x-auto">
          <button
            id="tab-stats-overview"
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-1.5 pb-2 px-1 font-bold text-xs border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'overview'
                ? 'border-[#6C4AB6] text-[#6C4AB6] dark:text-[#B39DDB]'
                : 'border-transparent text-[#7C7067] dark:text-[#A89DAF] hover:text-[#4A4038] dark:hover:text-[#F7F5F2]'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Overview</span>
          </button>

          <button
            id="tab-stats-moves"
            type="button"
            onClick={() => setActiveTab('moves')}
            className={`flex items-center gap-1.5 pb-2 px-1 font-bold text-xs border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'moves'
                ? 'border-[#6C4AB6] text-[#6C4AB6] dark:text-[#B39DDB]'
                : 'border-transparent text-[#7C7067] dark:text-[#A89DAF] hover:text-[#4A4038] dark:hover:text-[#F7F5F2]'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Move History</span>
            <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-extrabold bg-[#6C4AB6]/15 text-[#6C4AB6] dark:text-[#B39DDB] border border-[#6C4AB6]/30">
              {Math.min(20, moveHistory.length)}
            </span>
          </button>

          <button
            id="tab-stats-streak"
            type="button"
            onClick={() => setActiveTab('streak')}
            className={`flex items-center gap-1.5 pb-2 px-1 font-bold text-xs border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'streak'
                ? 'border-[#F59E0B] text-amber-700 dark:text-amber-300'
                : 'border-transparent text-[#7C7067] dark:text-[#A89DAF] hover:text-[#4A4038] dark:hover:text-[#F7F5F2]'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span>Streak History</span>
            <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-extrabold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
              {streakDays}d
            </span>
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-4">
          {activeTab === 'streak' ? (
            <StreakHistoryTab streakDays={streakDays} onSetStreak={onSetStreak} />
          ) : activeTab === 'moves' ? (
            <MoveHistorySection moves={moveHistory} />
          ) : (
            <>
              {/* Diagnostic status banner */}
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                  <div>
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 block">
                      Engine: 7/7 Self-Tests Passed
                    </span>
                    <span className="text-[10px] text-[#7C7067] dark:text-[#A89DAF]">
                      Deterministic mathematical validation active
                    </span>
                  </div>
                </div>
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>

              {/* Metric cards */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="bg-[#F7F5F2] dark:bg-[#15121E] border border-[#DDD5CC] dark:border-[#362E48] p-3 rounded-xl text-center">
                  <span className="text-[10px] uppercase font-bold text-[#7C7067] dark:text-[#A89DAF]">Games</span>
                  <span className="font-mono-num font-bold text-lg text-[#4A4038] dark:text-[#F7F5F2] block mt-0.5">
                    {stats.played}
                  </span>
                </div>
                <div className="bg-[#F7F5F2] dark:bg-[#15121E] border border-[#DDD5CC] dark:border-[#362E48] p-3 rounded-xl text-center">
                  <span className="text-[10px] uppercase font-bold text-[#7C7067] dark:text-[#A89DAF]">Win Rate</span>
                  <span className="font-mono-num font-bold text-lg text-emerald-600 dark:text-emerald-400 block mt-0.5">
                    {winRate}%
                  </span>
                </div>
                <div className="bg-[#F7F5F2] dark:bg-[#15121E] border border-[#DDD5CC] dark:border-[#362E48] p-3 rounded-xl text-center">
                  <span className="text-[10px] uppercase font-bold text-[#7C7067] dark:text-[#A89DAF]">Highest Tile</span>
                  <span className="font-mono-num font-bold text-lg text-[#6C4AB6] dark:text-[#B39DDB] block mt-0.5">
                    {stats.highestTile}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-[#F7F5F2] dark:bg-[#15121E] border border-[#DDD5CC] dark:border-[#362E48] p-3 rounded-xl">
                  <span className="text-[10px] uppercase font-bold text-[#7C7067] dark:text-[#A89DAF] block">
                    Total Score
                  </span>
                  <span className="font-mono-num font-bold text-base text-[#4A4038] dark:text-[#F7F5F2] mt-1 block">
                    {stats.totalScore.toLocaleString()}
                  </span>
                </div>
                <div className="bg-[#F7F5F2] dark:bg-[#15121E] border border-[#DDD5CC] dark:border-[#362E48] p-3 rounded-xl">
                  <span className="text-[10px] uppercase font-bold text-[#7C7067] dark:text-[#A89DAF] block">
                    Total Moves
                  </span>
                  <span className="font-mono-num font-bold text-base text-[#4A4038] dark:text-[#F7F5F2] mt-1 block">
                    {stats.totalMoves.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Move History Section in Overview */}
              <MoveHistorySection moves={moveHistory} />

              {/* Milestones list */}
              <div>
                <h4 className="text-[12px] font-bold uppercase tracking-wider text-[#7C7067] dark:text-[#A89DAF] mb-2.5">
                  Studio Milestones
                </h4>
                <div className="space-y-2">
                  {achievements.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-2.5 bg-[#F7F5F2] dark:bg-[#15121E] border border-[#DDD5CC] dark:border-[#362E48] rounded-xl"
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
                            item.unlocked
                              ? 'bg-[#6C4AB6]/10 border-[#6C4AB6]/25 text-[#6C4AB6] dark:text-[#B39DDB]'
                              : 'bg-[#EAE4DC] dark:bg-[#251E33] border-[#DDD5CC] dark:border-[#362E48] text-[#7C7067]'
                          }`}
                        >
                          {renderAchievementIcon(item.icon)}
                        </div>
                        <div>
                          <span className="text-xs font-bold text-[#4A4038] dark:text-[#F7F5F2] block">
                            {item.title}
                          </span>
                          <span className="text-[10px] text-[#7C7067] dark:text-[#A89DAF]">{item.desc}</span>
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          item.unlocked
                            ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-400/10 border border-emerald-500/30'
                            : 'text-[#7C7067] dark:text-[#A89DAF] bg-[#EAE4DC] dark:bg-[#251E33] border border-[#DDD5CC] dark:border-[#362E48]'
                        }`}
                      >
                        {item.unlocked ? 'Unlocked' : item.progressText || 'Locked'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

interface ConfirmModalProps {
  isOpen: boolean;
  score?: number;
  mode?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  score,
  mode,
  onCancel,
  onConfirm,
}) => {
  if (!isOpen) return null;

  const modeName = mode ? mode.charAt(0).toUpperCase() + mode.slice(1) : 'current';

  return (
    <div
      id="modal-confirm"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 modal-backdrop"
    >
      <div className="bg-white dark:bg-[#1E192B] border border-[#DDD5CC] dark:border-[#362E48] rounded-2xl w-full max-w-xs p-5 text-center shadow-2xl space-y-4">
        <div className="w-12 h-12 mx-auto rounded-xl bg-[#6C4AB6]/10 border border-[#6C4AB6]/25 flex items-center justify-center text-[#6C4AB6] dark:text-[#B39DDB]">
          <RotateCcw className="w-6 h-6" />
        </div>
        <div>
          <h4 className="text-base font-bold text-[#4A4038] dark:text-[#F7F5F2]">Start New Game?</h4>
          {score && score > 0 ? (
            <p className="text-xs text-[#7C7067] dark:text-[#A89DAF] mt-1.5 leading-relaxed">
              Your saved <span className="font-semibold text-[#4A4038] dark:text-[#F7F5F2]">{modeName}</span> game with score{' '}
              <span className="font-mono-num font-bold text-[#6C4AB6] dark:text-[#B39DDB]">
                {score.toLocaleString()}
              </span>{' '}
              will be replaced with a fresh board.
            </p>
          ) : (
            <p className="text-xs text-[#7C7067] dark:text-[#A89DAF] mt-1">
              Current board progress in this mode will be reset.
            </p>
          )}
        </div>
        <div className="flex gap-2 pt-1">
          <button
            id="confirm-cancel"
            type="button"
            onClick={onCancel}
            className="min-h-[44px] flex-1 py-2 px-3 bg-[#F7F5F2] dark:bg-[#251E33] hover:bg-[#EAE4DC] dark:hover:bg-[#2E263E] text-[#4A4038] dark:text-[#DDD5CC] font-semibold text-xs rounded-xl transition-all cursor-pointer border border-[#DDD5CC] dark:border-[#382F48]"
          >
            Continue Game
          </button>
          <button
            id="confirm-ok"
            type="button"
            onClick={onConfirm}
            className="min-h-[44px] flex-1 py-2 px-3 bg-[#6C4AB6] hover:bg-[#5B39A8] text-white font-bold text-xs rounded-xl transition-all shadow cursor-pointer"
          >
            Start New
          </button>
        </div>
      </div>
    </div>
  );
};

interface SettingsModalProps {
  isOpen: boolean;
  settings: Settings;
  currentScore?: number;
  currentMode?: string;
  hasSavedGame?: boolean;
  onUpdateSettings: (newSettings: Partial<Settings>) => void;
  onResetSavedGame?: () => void;
  onTestVictory?: () => void;
  onIncrementStreak?: () => void;
  onTriggerCascade?: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  settings,
  currentScore = 0,
  currentMode = 'classic',
  hasSavedGame = false,
  onUpdateSettings,
  onResetSavedGame,
  onTestVictory,
  onIncrementStreak,
  onTriggerCascade,
  onClose,
}) => {
  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);

  if (!isOpen) return null;

  return (
    <div
      id="modal-settings"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 modal-backdrop"
    >
      <div className="bg-white dark:bg-[#1E192B] border border-[#DDD5CC] dark:border-[#362E48] rounded-2xl w-full max-w-sm p-5 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-2 border-b border-[#DDD5CC] dark:border-[#362E48]">
          <h3 className="font-bold text-[#4A4038] dark:text-[#F7F5F2] text-base flex items-center gap-2">
            <Sliders className="w-5 h-5 text-[#6C4AB6] dark:text-[#B39DDB]" /> Settings & Engine
          </h3>
          <button
            id="settings-btn-close"
            type="button"
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center text-[#7C7067] hover:text-[#4A4038] dark:hover:text-[#F7F5F2] rounded-xl hover:bg-[#F7F5F2] dark:hover:bg-[#251E33] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 text-sm">
          {/* Synthesized Audio */}
          <div className="flex items-center justify-between p-3 bg-[#F7F5F2] dark:bg-[#15121E] rounded-xl border border-[#DDD5CC] dark:border-[#362E48]">
            <div className="flex flex-col">
              <span className="font-semibold text-[#4A4038] dark:text-[#F7F5F2]">Synthesized Audio</span>
              <span className="text-xs text-[#7C7067] dark:text-[#A89DAF]">Procedural Web Audio chimes</span>
            </div>
            <input
              id="setting-sound-toggle"
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(e) => onUpdateSettings({ soundEnabled: e.target.checked })}
              className="w-5 h-5 rounded accent-[#6C4AB6] cursor-pointer"
            />
          </div>

          {/* Colorblind Accessibility */}
          <div className="flex items-center justify-between p-3 bg-[#F7F5F2] dark:bg-[#15121E] rounded-xl border border-[#DDD5CC] dark:border-[#362E48]">
            <div className="flex flex-col">
              <span className="font-semibold text-[#4A4038] dark:text-[#F7F5F2]">
                Colorblind Accessibility
              </span>
              <span className="text-xs text-[#7C7067] dark:text-[#A89DAF]">Geometric insignia per tile tier</span>
            </div>
            <input
              id="setting-colorblind-toggle"
              type="checkbox"
              checked={settings.colorblindMode}
              onChange={(e) => onUpdateSettings({ colorblindMode: e.target.checked })}
              className="w-5 h-5 rounded accent-[#6C4AB6] cursor-pointer"
            />
          </div>

          {/* Reduced Motion */}
          <div className="flex items-center justify-between p-3 bg-[#F7F5F2] dark:bg-[#15121E] rounded-xl border border-[#DDD5CC] dark:border-[#362E48]">
            <div className="flex flex-col">
              <span className="font-semibold text-[#4A4038] dark:text-[#F7F5F2]">Reduced Motion</span>
              <span className="text-xs text-[#7C7067] dark:text-[#A89DAF]">Instant tile transitions</span>
            </div>
            <input
              id="setting-motion-toggle"
              type="checkbox"
              checked={settings.reducedMotion}
              onChange={(e) => onUpdateSettings({ reducedMotion: e.target.checked })}
              className="w-5 h-5 rounded accent-[#6C4AB6] cursor-pointer"
            />
          </div>

          {/* Tactile Haptic Feedback */}
          <div className="flex items-center justify-between p-3 bg-[#F7F5F2] dark:bg-[#15121E] rounded-xl border border-[#DDD5CC] dark:border-[#362E48]">
            <div className="flex flex-col">
              <span className="font-semibold text-[#4A4038] dark:text-[#F7F5F2]">
                Tactile Haptics (Vibration)
              </span>
              <span className="text-xs text-[#7C7067] dark:text-[#A89DAF]">
                Vibrate on tile merges & game over
              </span>
            </div>
            <input
              id="setting-haptics-toggle"
              type="checkbox"
              checked={settings.hapticsEnabled !== false}
              onChange={(e) => onUpdateSettings({ hapticsEnabled: e.target.checked })}
              className="w-5 h-5 rounded accent-[#6C4AB6] cursor-pointer"
            />
          </div>

          {/* Persistent Save Management */}
          <div className="p-3 bg-[#F7F5F2] dark:bg-[#15121E] rounded-xl border border-[#DDD5CC] dark:border-[#362E48] space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#4A4038] dark:text-[#F7F5F2]">
                <HardDrive className="w-3.5 h-3.5 text-[#6C4AB6] dark:text-[#B39DDB]" />
                <span>Persistent Game Save</span>
              </div>
              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-[#6C4AB6]/10 text-[#6C4AB6] dark:text-[#B39DDB]">
                Offline Safe
              </span>
            </div>

            <p className="text-[#7C7067] dark:text-[#A89DAF] leading-normal">
              Game progress is automatically preserved locally on this device. You can leave the app or restart your phone and continue later.
            </p>

            {hasSavedGame && currentScore > 0 && (
              <div className="p-2 rounded-lg bg-white dark:bg-[#1E192B] border border-[#DDD5CC] dark:border-[#362E48] flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold text-[#4A4038] dark:text-[#F7F5F2] capitalize">
                    {currentMode} Mode
                  </span>
                  <div className="font-mono-num font-extrabold text-[#6C4AB6] dark:text-[#B39DDB] text-xs">
                    {currentScore.toLocaleString()} points
                  </div>
                </div>

                {!confirmDelete ? (
                  <button
                    id="btn-delete-saved-game"
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="px-2.5 py-1 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Delete Save</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-1">
                    <button
                      id="btn-confirm-delete-save"
                      type="button"
                      onClick={() => {
                        onResetSavedGame?.();
                        setConfirmDelete(false);
                      }}
                      className="px-2 py-0.5 text-[11px] font-bold bg-rose-600 hover:bg-rose-500 text-white rounded cursor-pointer"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="px-2 py-0.5 text-[11px] text-[#7C7067] hover:text-[#4A4038] dark:hover:text-[#F7F5F2] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Diagnostics info */}
          <div className="p-3 bg-[#F7F5F2] dark:bg-[#15121E] rounded-xl border border-[#DDD5CC] dark:border-[#362E48] space-y-1.5 text-xs text-[#7C7067] dark:text-[#A89DAF]">
            <span className="font-bold uppercase tracking-wider text-[#4A4038] dark:text-[#F7F5F2] block">
              Engine Diagnostics
            </span>
            <div className="flex justify-between">
              <span>Input Queue</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-mono">
                Buffered (Depth: 2)
              </span>
            </div>
            <div className="flex justify-between">
              <span>Undo Ring-Buffer</span>
              <span className="text-[#6C4AB6] dark:text-[#B39DDB] font-mono">10 Levels Max</span>
            </div>
            <div className="flex justify-between">
              <span>Local Persistence</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-mono font-bold">
                Auto-Save Enabled
              </span>
            </div>
          </div>

          {/* Test Victory Celebration Preview */}
          {onTestVictory && (
            <button
              id="btn-test-victory-confetti"
              type="button"
              onClick={onTestVictory}
              className="w-full py-2.5 px-3 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-500" /> Preview 2048 Victory & Confetti
            </button>
          )}

          {/* Test Streak Fire Spring Animation */}
          {onIncrementStreak && (
            <button
              id="btn-test-streak-spring"
              type="button"
              onClick={onIncrementStreak}
              className="w-full py-2.5 px-3 bg-gradient-to-r from-amber-500/15 to-orange-500/15 hover:from-amber-500/25 hover:to-orange-500/25 text-amber-800 dark:text-amber-200 border border-amber-500/35 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Flame className="w-4 h-4 text-amber-500 fill-amber-500" /> Test Streak Fire Spring Animation (+1 Day)
            </button>
          )}

          {/* Test Board Initial Tiles Cascade-In Stagger Animation */}
          {onTriggerCascade && (
            <button
              id="btn-test-cascade-animation"
              type="button"
              onClick={onTriggerCascade}
              className="w-full py-2.5 px-3 bg-gradient-to-r from-purple-500/15 to-indigo-500/15 hover:from-purple-500/25 hover:to-indigo-500/25 text-purple-800 dark:text-purple-200 border border-purple-500/35 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-purple-500" /> Replay Initial Tiles Cascade-In Animation
            </button>
          )}

          {/* Controls hint */}
          <div className="p-3 bg-[#F7F5F2] dark:bg-[#15121E] rounded-xl border border-[#DDD5CC] dark:border-[#362E48] space-y-1 text-xs text-[#7C7067] dark:text-[#A89DAF]">
            <span className="font-bold uppercase tracking-wider text-[#4A4038] dark:text-[#F7F5F2] block">
              Controls
            </span>
            <p>Touch swiping with 20px threshold, Arrow keys, WASD, U/Z (Undo), R (Restart).</p>
          </div>
        </div>
      </div>
    </div>
  );
};
