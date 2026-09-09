import React, { useState, useEffect } from 'react';
import {
  X,
  Trophy,
  Crown,
  Medal,
  Calendar,
  Share2,
  CheckCircle2,
  ShieldCheck,
  Clock,
  Zap,
  User,
  ChevronRight,
  Filter,
  Flame,
} from 'lucide-react';
import { LeaderboardEntry } from '../types';
import {
  getLeaderboardForDate,
  submitDailyChallengeScore,
  getStoredPlayerName,
  setStoredPlayerName,
  formatDailyDate,
  getTimeUntilNextDaily,
  fetchStreakLeaderboard,
  StreakLeaderboardResponse,
} from '../utils/leaderboard';
import { getDailyDateString, getDailySeed } from '../utils/engine';
import { StreakLeaderboardSection } from './StreakLeaderboardSection';

interface LeaderboardModalProps {
  isOpen: boolean;
  currentScore?: number;
  currentMaxTile?: number;
  currentMoves?: number;
  currentElapsedSeconds?: number;
  isCleanRun?: boolean;
  streakDays?: number;
  initialTab?: 'daily' | 'streak';
  onClose: () => void;
  onShare: (customText?: string) => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  isOpen,
  currentScore = 0,
  currentMaxTile = 2,
  currentMoves = 0,
  currentElapsedSeconds = 0,
  isCleanRun = true,
  streakDays = 0,
  initialTab = 'daily',
  onClose,
  onShare,
}) => {
  const [leaderboardTab, setLeaderboardTab] = useState<'daily' | 'streak'>(initialTab);
  const [selectedDateOffset, setSelectedDateOffset] = useState<number>(0); // 0 = Today, -1 = Yesterday
  const [cleanOnly, setCleanOnly] = useState<boolean>(false);
  const [playerName, setPlayerName] = useState<string>(getStoredPlayerName());
  const [isEditingName, setIsEditingName] = useState<boolean>(false);
  const [tempName, setTempName] = useState<string>('');
  const [submissionFeedback, setSubmissionFeedback] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<string>('');
  const [streakData, setStreakData] = useState<StreakLeaderboardResponse | null>(null);
  const [isLoadingStreak, setIsLoadingStreak] = useState<boolean>(false);

  const todayStr = getDailyDateString(0);
  const yesterdayStr = getDailyDateString(-1);
  const activeDateStr = selectedDateOffset === 0 ? todayStr : yesterdayStr;
  const activeSeed = getDailySeed(activeDateStr);
  const seedHash = `#${activeDateStr.replace(/-/g, '')}`;

  // Countdown timer loop
  useEffect(() => {
    const update = () => {
      setCountdown(getTimeUntilNextDaily().formatted);
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  // Sync player name on mount
  useEffect(() => {
    setPlayerName(getStoredPlayerName());
  }, [isOpen]);

  // Sync active tab on open
  useEffect(() => {
    if (isOpen && initialTab) {
      setLeaderboardTab(initialTab);
    }
  }, [isOpen, initialTab]);

  // Fetch streak leaderboard data from simulated API
  useEffect(() => {
    if (!isOpen) return;
    setIsLoadingStreak(true);
    fetchStreakLeaderboard(streakDays)
      .then((res) => {
        setStreakData(res);
      })
      .finally(() => {
        setIsLoadingStreak(false);
      });
  }, [isOpen, streakDays, playerName]);

  if (!isOpen) return null;

  const { entries, userBestEntry } = getLeaderboardForDate(activeDateStr);

  // Filter entries
  const displayedEntries = cleanOnly ? entries.filter((e) => e.cleanRun) : entries;

  // Handle score submission
  const handleSubmitCurrentScore = () => {
    if (currentScore <= 0) return;

    const result = submitDailyChallengeScore({
      playerName: playerName.trim() || 'Anonymous Player',
      score: currentScore,
      maxTile: currentMaxTile,
      moves: currentMoves,
      elapsedSeconds: currentElapsedSeconds,
      dateStr: activeDateStr,
      cleanRun: isCleanRun,
    });

    setSubmissionFeedback(
      `🎉 Score recorded! You ranked #${result.rank} out of ${result.totalCompetitors} players today!`
    );
    setTimeout(() => setSubmissionFeedback(null), 5000);
  };

  // Handle name save
  const handleSaveName = () => {
    if (tempName.trim()) {
      setStoredPlayerName(tempName.trim());
      setPlayerName(tempName.trim());
      setIsEditingName(false);
    }
  };

  // Share daily rank or streak standing
  const handleShareLeaderboard = () => {
    if (leaderboardTab === 'streak') {
      const userRank = streakData?.userRank || 1;
      const total = streakData?.totalCompetitors || 20;
      const shareText = `🔥 2048 Streak Leaderboard\nRank #${userRank} of ${total} with a ${streakDays}-day active daily challenge streak!\nCan you beat my streak?`;
      onShare(shareText);
    } else {
      const rankText = userBestEntry ? `Rank #${userBestEntry.rank}` : `Competing`;
      const scoreText = userBestEntry
        ? `${userBestEntry.score.toLocaleString()} pts`
        : `${currentScore.toLocaleString()} pts`;
      const shareText = `🏆 2048 Daily Challenge (${formatDailyDate(activeDateStr)})\nSeed: ${seedHash}\nScore: ${scoreText} (${rankText})\nEveryone receives the exact same board layout! Can you beat my score?`;
      onShare(shareText);
    }
  };

  const top3 = displayedEntries.slice(0, 3);
  const restEntries = displayedEntries.slice(3);

  return (
    <div
      id="modal-global-leaderboard"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 modal-backdrop backdrop-blur-xs"
    >
      <div className="bg-white dark:bg-[#1E192B] border border-[#DDD5CC] dark:border-[#362E48] rounded-3xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="px-5 py-3.5 border-b border-[#DDD5CC] dark:border-[#362E48] flex items-center justify-between gap-3 bg-[#F7F5F2]/50 dark:bg-[#15121E]/50">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center text-white font-extrabold shadow-sm transition-colors ${
                leaderboardTab === 'streak' ? 'bg-amber-600' : 'bg-[#6C4AB6]'
              }`}
            >
              {leaderboardTab === 'streak' ? (
                <Flame className="w-5 h-5 fill-white text-white" />
              ) : (
                <Trophy className="w-5 h-5" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-extrabold text-[#4A4038] dark:text-[#F7F5F2] tracking-tight">
                  {leaderboardTab === 'streak' ? 'Streak Leaderboard' : 'Daily Leaderboard'}
                </h3>
                {leaderboardTab === 'daily' && (
                  <span className="font-mono-num text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#6C4AB6]/10 border border-[#6C4AB6]/25 text-[#6C4AB6] dark:text-[#B39DDB]">
                    {seedHash}
                  </span>
                )}
                {leaderboardTab === 'streak' && (
                  <span className="font-mono-num text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300">
                    🔥 Global
                  </span>
                )}
              </div>
              <p className="text-xs text-[#7C7067] dark:text-[#A89DAF] flex items-center gap-1.5 mt-0.5">
                {leaderboardTab === 'daily' ? (
                  <>
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{formatDailyDate(activeDateStr)}</span>
                    {selectedDateOffset === 0 && (
                      <>
                        <span>•</span>
                        <span className="text-[#6C4AB6] dark:text-[#B39DDB] font-medium">
                          Reset: {countdown}
                        </span>
                      </>
                    )}
                  </>
                ) : (
                  <span>Ranked by consecutive daily challenge completion days</span>
                )}
              </p>
            </div>
          </div>

          <button
            id="btn-close-leaderboard"
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#7C7067] hover:text-[#4A4038] dark:hover:text-[#F7F5F2] hover:bg-[#F7F5F2] dark:hover:bg-[#251E33] transition-colors cursor-pointer"
            aria-label="Close Leaderboard"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Top-Level Tab Switcher: Daily Challenge vs Streak Leaderboard */}
        <div
          id="leaderboard-tab-switcher"
          className="px-5 pt-2.5 flex items-center gap-2 border-b border-[#DDD5CC] dark:border-[#362E48] bg-[#F7F5F2] dark:bg-[#181424]"
        >
          <button
            id="tab-leaderboard-daily"
            type="button"
            onClick={() => setLeaderboardTab('daily')}
            className={`flex items-center gap-1.5 pb-2.5 px-3 font-bold text-xs border-b-2 transition-all cursor-pointer ${
              leaderboardTab === 'daily'
                ? 'border-[#6C4AB6] text-[#6C4AB6] dark:text-[#B39DDB]'
                : 'border-transparent text-[#7C7067] dark:text-[#A89DAF] hover:text-[#4A4038] dark:hover:text-[#F7F5F2]'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Daily Challenge</span>
          </button>

          <button
            id="tab-leaderboard-streak"
            type="button"
            onClick={() => setLeaderboardTab('streak')}
            className={`flex items-center gap-1.5 pb-2.5 px-3 font-bold text-xs border-b-2 transition-all cursor-pointer ${
              leaderboardTab === 'streak'
                ? 'border-amber-500 text-amber-700 dark:text-amber-300'
                : 'border-transparent text-[#7C7067] dark:text-[#A89DAF] hover:text-[#4A4038] dark:hover:text-[#F7F5F2]'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span>Streak Leaderboard</span>
            <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-extrabold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
              {streakDays}d
            </span>
          </button>
        </div>

        {/* Tab Content: Daily Leaderboard */}
        {leaderboardTab === 'daily' && (
          <>
            {/* Date Selector & Filter Tabs */}
            <div className="px-5 py-2.5 bg-[#F7F5F2] dark:bg-[#15121E] border-b border-[#DDD5CC] dark:border-[#362E48] flex items-center justify-between gap-2 flex-wrap">
              {/* Today / Yesterday switcher */}
              <div className="flex items-center gap-1 bg-white dark:bg-[#1E192B] p-0.5 rounded-xl border border-[#DDD5CC] dark:border-[#362E48] text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setSelectedDateOffset(0)}
                  className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                    selectedDateOffset === 0
                      ? 'bg-[#6C4AB6] text-white font-bold shadow-xs'
                      : 'text-[#7C7067] dark:text-[#A89DAF] hover:text-[#4A4038] dark:hover:text-white'
                  }`}
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDateOffset(-1)}
                  className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                    selectedDateOffset === -1
                      ? 'bg-[#6C4AB6] text-white font-bold shadow-xs'
                      : 'text-[#7C7067] dark:text-[#A89DAF] hover:text-[#4A4038] dark:hover:text-white'
                  }`}
                >
                  Yesterday
                </button>
              </div>

              {/* Clean Run filter */}
              <button
                type="button"
                onClick={() => setCleanOnly(!cleanOnly)}
                className={`px-2.5 py-1 text-xs rounded-xl font-medium border transition-all flex items-center gap-1 cursor-pointer ${
                  cleanOnly
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                    : 'bg-white dark:bg-[#1E192B] border-[#DDD5CC] dark:border-[#362E48] text-[#7C7067] dark:text-[#A89DAF]'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>Clean Runs Only</span>
              </button>
            </div>

            {/* User Standing & Profile Banner */}
            <div className="px-5 py-3 bg-[#F7F5F2]/50 dark:bg-[#15121E]/60 border-b border-[#DDD5CC] dark:border-[#362E48] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#EAE4DC] dark:bg-[#251E33] flex items-center justify-center text-[#4A4038] dark:text-[#DDD5CC] text-xs font-bold shrink-0">
                  <User className="w-4 h-4" />
                </div>

                {isEditingName ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={tempName}
                      onChange={(e) => setTempName(e.target.value)}
                      maxLength={16}
                      placeholder="Enter nickname"
                      className="px-2 py-0.5 text-xs rounded bg-white dark:bg-[#1E192B] border border-[#6C4AB6] text-[#4A4038] dark:text-white outline-none"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={handleSaveName}
                      className="px-2 py-0.5 bg-[#6C4AB6] text-white text-xs font-bold rounded cursor-pointer"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditingName(false)}
                      className="text-xs text-[#7C7067] hover:text-[#4A4038] dark:hover:text-[#DDD5CC] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-xs font-extrabold text-[#4A4038] dark:text-[#F7F5F2]">
                      {playerName}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setTempName(playerName);
                        setIsEditingName(true);
                      }}
                      className="text-[10px] text-[#6C4AB6] dark:text-[#B39DDB] hover:underline cursor-pointer"
                    >
                      Edit name
                    </button>
                  </div>
                )}
              </div>

              {/* User's Best Rank or Submit option */}
              <div className="flex items-center gap-2">
                {userBestEntry ? (
                  <div className="flex items-center gap-2 bg-[#6C4AB6]/10 border border-[#6C4AB6]/25 px-3 py-1 rounded-xl text-xs font-bold text-[#6C4AB6] dark:text-[#B39DDB]">
                    <span>Rank #{userBestEntry.rank}</span>
                    <span className="font-mono-num">
                      {userBestEntry.score.toLocaleString()} pts
                    </span>
                  </div>
                ) : (
                  <span className="text-xs text-[#7C7067] dark:text-[#A89DAF]">
                    No score submitted yet
                  </span>
                )}

                {/* Submit current run button if in today's challenge with active score */}
                {selectedDateOffset === 0 && currentScore > 0 && (
                  <button
                    id="btn-submit-active-score"
                    type="button"
                    onClick={handleSubmitCurrentScore}
                    className="px-3 py-1 bg-[#6C4AB6] hover:bg-[#5B39A8] active:scale-95 text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-1 shrink-0"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Submit Run ({currentScore.toLocaleString()})</span>
                  </button>
                )}
              </div>
            </div>

            {/* Feedback message */}
            {submissionFeedback && (
              <div className="px-5 py-2 bg-emerald-500/15 border-b border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-1.5 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{submissionFeedback}</span>
              </div>
            )}

            {/* Scrollable Leaderboard Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Top 3 Podium */}
              {top3.length > 0 && (
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {/* Silver #2 */}
                  {top3[1] ? (
                    <div
                      className={`flex flex-col items-center justify-end p-2.5 rounded-2xl border text-center transition-all ${
                        top3[1].isCurrentPlayer
                          ? 'bg-[#6C4AB6]/10 border-[#6C4AB6]/50 shadow-sm'
                          : 'bg-[#F7F5F2] dark:bg-[#15121E] border-[#DDD5CC] dark:border-[#362E48]'
                      }`}
                    >
                      <div className="w-6 h-6 rounded-full bg-[#CDC4BC] dark:bg-[#382F48] text-[#4A4038] dark:text-white text-xs font-extrabold flex items-center justify-center mb-1">
                        2
                      </div>
                      <span className="text-xs font-bold text-[#4A4038] dark:text-[#F7F5F2] truncate max-w-full">
                        {top3[1].playerName}
                      </span>
                      <span className="text-[10px] text-[#7C7067] dark:text-[#A89DAF]">
                        Tile {top3[1].maxTile}
                      </span>
                      <span className="font-mono-num text-xs font-extrabold text-[#4A4038] dark:text-[#DDD5CC] mt-1">
                        {top3[1].score.toLocaleString()}
                      </span>
                    </div>
                  ) : (
                    <div />
                  )}

                  {/* Gold #1 */}
                  {top3[0] && (
                    <div
                      className={`flex flex-col items-center justify-end p-3 rounded-2xl border text-center relative -translate-y-1 shadow-md transition-all ${
                        top3[0].isCurrentPlayer
                          ? 'bg-[#6C4AB6]/15 border-[#6C4AB6] shadow-[#6C4AB6]/10'
                          : 'bg-gradient-to-b from-[#DFAF00]/15 to-[#F7F5F2] dark:to-[#15121E] border-[#DFAF00]/40'
                      }`}
                    >
                      <div className="absolute -top-2.5 w-6 h-6 rounded-full bg-[#DFAF00] text-white flex items-center justify-center shadow-sm">
                        <Crown className="w-3.5 h-3.5" />
                      </div>
                      <div className="w-7 h-7 rounded-full bg-[#DFAF00] text-white text-xs font-black flex items-center justify-center mb-1 mt-1">
                        1
                      </div>
                      <span className="text-xs font-black text-[#4A4038] dark:text-[#F7F5F2] truncate max-w-full">
                        {top3[0].playerName}
                      </span>
                      <span className="text-[10px] text-[#DFAF00] dark:text-[#EDCF72] font-semibold">
                        Tile {top3[0].maxTile}
                      </span>
                      <span className="font-mono-num text-sm font-black text-[#DFAF00] dark:text-[#EDCF72] mt-1">
                        {top3[0].score.toLocaleString()}
                      </span>
                    </div>
                  )}

                  {/* Bronze #3 */}
                  {top3[2] ? (
                    <div
                      className={`flex flex-col items-center justify-end p-2.5 rounded-2xl border text-center transition-all ${
                        top3[2].isCurrentPlayer
                          ? 'bg-[#6C4AB6]/10 border-[#6C4AB6]/50 shadow-sm'
                          : 'bg-[#F7F5F2] dark:bg-[#15121E] border-[#DDD5CC] dark:border-[#362E48]'
                      }`}
                    >
                      <div className="w-6 h-6 rounded-full bg-[#F2B179] text-white text-xs font-extrabold flex items-center justify-center mb-1">
                        3
                      </div>
                      <span className="text-xs font-bold text-[#4A4038] dark:text-[#F7F5F2] truncate max-w-full">
                        {top3[2].playerName}
                      </span>
                      <span className="text-[10px] text-[#7C7067] dark:text-[#A89DAF]">
                        Tile {top3[2].maxTile}
                      </span>
                      <span className="font-mono-num text-xs font-extrabold text-[#4A4038] dark:text-[#DDD5CC] mt-1">
                        {top3[2].score.toLocaleString()}
                      </span>
                    </div>
                  ) : (
                    <div />
                  )}
                </div>
              )}

              {/* Full Ranked Table */}
              <div className="space-y-1.5">
                <div className="px-3 py-1 text-[11px] font-bold text-[#7C7067] dark:text-[#A89DAF] uppercase tracking-wider flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-6 text-center">#</span>
                    <span>Challenger</span>
                  </div>
                  <div className="flex items-center gap-4 text-right">
                    <span className="w-14 text-center">Max Tile</span>
                    <span className="w-16">Score</span>
                  </div>
                </div>

                {displayedEntries.map((entry) => {
                  const isMe = entry.isCurrentPlayer;
                  return (
                    <div
                      key={entry.id}
                      className={`px-3 py-2 rounded-xl flex items-center justify-between text-xs transition-all ${
                        isMe
                          ? 'bg-[#6C4AB6]/15 border border-[#6C4AB6]/40 text-[#4A4038] dark:text-white shadow-xs font-bold'
                          : 'bg-[#F7F5F2] dark:bg-[#15121E] border border-[#DDD5CC] dark:border-[#362E48] text-[#4A4038] dark:text-[#DDD5CC]'
                      }`}
                    >
                      {/* Left: Rank & Player Info */}
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-6 text-center font-mono-num font-extrabold ${
                            entry.rank === 1
                              ? 'text-[#DFAF00]'
                              : entry.rank === 2
                              ? 'text-[#7C7067] dark:text-[#A89DAF]'
                              : entry.rank === 3
                              ? 'text-[#F2B179]'
                              : 'text-[#7C7067]'
                          }`}
                        >
                          {entry.rank}
                        </span>

                        <div className="flex items-center gap-1.5 truncate">
                          <span className="truncate font-semibold text-[#4A4038] dark:text-[#F7F5F2]">
                            {entry.playerName}
                          </span>
                          {isMe && (
                            <span className="px-1.5 py-0.2 rounded bg-[#6C4AB6] text-white text-[9px] font-black uppercase tracking-wider">
                              YOU
                            </span>
                          )}
                          {entry.cleanRun && (
                            <span
                              title="Verified Clean Run (No Undo or Hints)"
                              className="text-emerald-500"
                            >
                              <ShieldCheck className="w-3 h-3 inline" />
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Right: Max Tile & Score */}
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-mono-num text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#EAE4DC] dark:bg-[#251E33] text-[#4A4038] dark:text-[#DDD5CC] w-14 text-center">
                          {entry.maxTile}
                        </span>

                        <span className="font-mono-num text-xs font-extrabold text-[#4A4038] dark:text-[#F7F5F2] w-16 text-right">
                          {entry.score.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  );
                })}

                {displayedEntries.length === 0 && (
                  <div className="text-center py-8 text-[#7C7067] dark:text-[#A89DAF] text-xs">
                    No entries found matching this filter.
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* Tab Content: Streak Leaderboard */}
        {leaderboardTab === 'streak' && (
          <StreakLeaderboardSection
            streakData={streakData}
            isLoading={isLoadingStreak}
            playerName={playerName}
            isEditingName={isEditingName}
            tempName={tempName}
            onStartEditName={() => {
              setTempName(playerName);
              setIsEditingName(true);
            }}
            onChangeTempName={setTempName}
            onSaveName={handleSaveName}
            onCancelEditName={() => setIsEditingName(false)}
            userStreakDays={streakDays}
          />
        )}

        {/* Modal Footer */}
        <div className="p-4 border-t border-[#DDD5CC] dark:border-[#362E48] bg-[#F7F5F2]/50 dark:bg-[#15121E]/50 flex items-center justify-between gap-2">
          <button
            id="btn-share-daily-rank"
            type="button"
            onClick={handleShareLeaderboard}
            className="min-h-[42px] px-4 py-2 border border-[#DDD5CC] dark:border-[#362E48] hover:bg-[#EAE4DC] dark:hover:bg-[#251E33] text-[#4A4038] dark:text-[#DDD5CC] text-xs font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>{leaderboardTab === 'streak' ? 'Share My Streak' : 'Share My Standing'}</span>
          </button>

          <button
            id="btn-done-leaderboard"
            type="button"
            onClick={onClose}
            className={`min-h-[42px] px-6 py-2 active:scale-95 text-white font-extrabold text-xs rounded-xl shadow-sm transition-all cursor-pointer ${
              leaderboardTab === 'streak'
                ? 'bg-amber-600 hover:bg-amber-700'
                : 'bg-[#6C4AB6] hover:bg-[#5B39A8]'
            }`}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
