import React, { useEffect, useState } from 'react';
import { Calendar, Trophy, RotateCcw, Clock, ShieldCheck, AlertCircle } from 'lucide-react';
import { formatDailyDate, getTimeUntilNextDaily, getLeaderboardForDate } from '../utils/leaderboard';
import { getDailyDateString, getDailySeed } from '../utils/engine';

interface DailyChallengeBannerProps {
  score: number;
  moves: number;
  usedUndo: boolean;
  usedHint: boolean;
  onOpenLeaderboard: () => void;
  onRestartDaily: () => void;
}

export const DailyChallengeBanner: React.FC<DailyChallengeBannerProps> = ({
  score,
  moves,
  usedUndo,
  usedHint,
  onOpenLeaderboard,
  onRestartDaily,
}) => {
  const [countdown, setCountdown] = useState<string>('');
  const [userBestScore, setUserBestScore] = useState<number | null>(null);
  const [userRank, setUserRank] = useState<number | null>(null);

  const todayStr = getDailyDateString();
  const todaySeed = getDailySeed(todayStr);
  const seedHash = `#${todayStr.replace(/-/g, '')}`;

  // Countdown timer loop
  useEffect(() => {
    const updateCountdown = () => {
      setCountdown(getTimeUntilNextDaily().formatted);
    };
    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  // Fetch user's current daily standing
  useEffect(() => {
    const { userBestEntry } = getLeaderboardForDate(todayStr);
    if (userBestEntry) {
      setUserBestScore(userBestEntry.score);
      setUserRank(userBestEntry.rank || null);
    }
  }, [todayStr, score]);

  const isCleanRun = !usedUndo && !usedHint;

  return (
    <div
      id="daily-challenge-banner"
      className="w-full bg-white dark:bg-[#1E192B] border border-[#DDD5CC] dark:border-[#362E48] rounded-2xl p-3 sm:p-3.5 shadow-sm space-y-2 shrink-0 backdrop-blur-xs transition-colors"
    >
      {/* Top row: Mode Title, Date & Seed Hash */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <div className="w-6 h-6 rounded-lg bg-[#6C4AB6]/10 border border-[#6C4AB6]/25 flex items-center justify-center text-[#6C4AB6] dark:text-[#B39DDB] shrink-0">
            <Calendar className="w-3.5 h-3.5" />
          </div>
          <div className="flex items-baseline gap-1.5 truncate">
            <span className="text-[13px] font-extrabold text-[#4A4038] dark:text-[#F7F5F2] tracking-tight">
              Daily Challenge
            </span>
            <span className="text-[11px] font-semibold text-[#7C7067] dark:text-[#A89DAF] hidden xs:inline">
              {formatDailyDate(todayStr)}
            </span>
          </div>
        </div>

        {/* Universal Seed Tag */}
        <div className="flex items-center gap-1 shrink-0">
          <span
            title={`Seed: ${todaySeed}. Every player in the world starts with the exact same initial layout and tile sequence for today.`}
            className="font-mono-num text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#6C4AB6]/10 border border-[#6C4AB6]/25 text-[#6C4AB6] dark:text-[#B39DDB]"
          >
            {seedHash}
          </span>
        </div>
      </div>

      {/* Middle row: Live Reset & Status Badges */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-0.5">
        <div className="flex items-center gap-2">
          {/* Reset countdown */}
          <div className="flex items-center gap-1 text-[11px] font-medium text-[#7C7067] dark:text-[#A89DAF]">
            <Clock className="w-3.5 h-3.5 text-[#6C4AB6] dark:text-[#B39DDB]" />
            <span>Resets in:</span>
            <span className="font-mono-num font-bold text-[#4A4038] dark:text-[#F7F5F2]">
              {countdown || '...'}
            </span>
          </div>

          {/* Clean Run status */}
          <div className="flex items-center gap-1">
            {isCleanRun ? (
              <span
                title="Clean Run: No Undo or Hint assists used in this run"
                className="inline-flex items-center gap-0.5 text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
              >
                <ShieldCheck className="w-3 h-3" />
                Pure Run
              </span>
            ) : (
              <span
                title="Assisted Run: Undo or Hint was used"
                className="inline-flex items-center gap-0.5 text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-slate-200 dark:bg-[#282136] text-slate-600 dark:text-slate-400"
              >
                <AlertCircle className="w-3 h-3" />
                Assisted
              </span>
            )}
          </div>
        </div>

        {/* Current user best standing */}
        {userBestScore !== null && userRank !== null && (
          <div className="text-[11px] font-semibold text-[#6C4AB6] dark:text-[#B39DDB] flex items-center gap-1">
            <span>Today's Best:</span>
            <span className="font-mono-num font-extrabold text-[#4A4038] dark:text-[#F7F5F2]">
              {userBestScore.toLocaleString()}
            </span>
            <span className="bg-[#6C4AB6]/15 px-1.5 py-0.2 rounded text-[10px] font-bold">
              Rank #{userRank}
            </span>
          </div>
        )}
      </div>

      {/* Bottom row: Global Leaderboard & Restart buttons */}
      <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#DDD5CC] dark:border-[#362E48]">
        <span className="text-[10px] text-[#7C7067] dark:text-[#A89DAF] truncate">
          Universal seed for all players worldwide
        </span>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            id="btn-view-global-leaderboard"
            type="button"
            onClick={onOpenLeaderboard}
            className="min-h-[34px] px-2.5 sm:px-3 py-1 bg-[#6C4AB6] hover:bg-[#5B39A8] active:scale-95 text-white font-bold text-xs rounded-lg transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Global Leaderboard</span>
          </button>

          <button
            id="btn-restart-daily"
            type="button"
            onClick={onRestartDaily}
            title="Restart today's daily challenge seed"
            className="min-h-[34px] px-2 py-1 bg-[#F7F5F2] dark:bg-[#251E33] hover:bg-[#EAE4DC] dark:hover:bg-[#2E263E] text-[#4A4038] dark:text-[#DDD5CC] text-xs font-semibold rounded-lg transition-all border border-[#DDD5CC] dark:border-[#382F48] cursor-pointer flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Restart</span>
          </button>
        </div>
      </div>
    </div>
  );
};
