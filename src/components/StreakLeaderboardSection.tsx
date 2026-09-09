import React, { useState } from 'react';
import {
  Flame,
  Crown,
  Sparkles,
  User,
  CheckCircle2,
  Award,
} from 'lucide-react';
import { StreakLeaderboardEntry } from '../types';
import { StreakLeaderboardResponse } from '../utils/leaderboard';

interface StreakLeaderboardSectionProps {
  streakData: StreakLeaderboardResponse | null;
  isLoading: boolean;
  playerName: string;
  isEditingName: boolean;
  tempName: string;
  onStartEditName: () => void;
  onChangeTempName: (val: string) => void;
  onSaveName: () => void;
  onCancelEditName: () => void;
  userStreakDays: number;
}

export const StreakLeaderboardSection: React.FC<StreakLeaderboardSectionProps> = ({
  streakData,
  isLoading,
  playerName,
  isEditingName,
  tempName,
  onStartEditName,
  onChangeTempName,
  onSaveName,
  onCancelEditName,
  userStreakDays,
}) => {
  const [filterMode, setFilterMode] = useState<'all' | 'milestone' | 'elite'>('all');

  const allEntries = streakData?.entries || [];
  const userRank = streakData?.userRank || 1;
  const totalCount = streakData?.totalCompetitors || allEntries.length;

  const filteredEntries = allEntries.filter((e) => {
    if (filterMode === 'milestone') return e.streakDays >= 7;
    if (filterMode === 'elite') return e.streakDays >= 14;
    return true;
  });

  const top3 = filteredEntries.slice(0, 3);
  const restEntries = filteredEntries.slice(3);

  const isMilestoneUnlocked = userStreakDays >= 7;

  return (
    <div id="section-streak-leaderboard" className="flex flex-col h-full">
      {/* 1. Filter Strip */}
      <div
        id="streak-filter-strip"
        className="px-5 py-2.5 bg-[#F7F5F2] dark:bg-[#15121E] border-b border-[#DDD5CC] dark:border-[#362E48] flex items-center justify-between gap-2 flex-wrap"
      >
        <div className="flex items-center gap-1 bg-white dark:bg-[#1E192B] p-0.5 rounded-xl border border-[#DDD5CC] dark:border-[#362E48] text-xs font-semibold">
          <button
            id="btn-streak-filter-all"
            type="button"
            onClick={() => setFilterMode('all')}
            className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
              filterMode === 'all'
                ? 'bg-amber-600 text-white font-bold shadow-xs'
                : 'text-[#7C7067] dark:text-[#A89DAF] hover:text-[#4A4038] dark:hover:text-white'
            }`}
          >
            All Streaks
          </button>
          <button
            id="btn-streak-filter-milestone"
            type="button"
            onClick={() => setFilterMode('milestone')}
            className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
              filterMode === 'milestone'
                ? 'bg-amber-600 text-white font-bold shadow-xs'
                : 'text-[#7C7067] dark:text-[#A89DAF] hover:text-[#4A4038] dark:hover:text-white'
            }`}
          >
            <Sparkles className="w-3 h-3 text-amber-300" />
            <span>7+ Days</span>
          </button>
          <button
            id="btn-streak-filter-elite"
            type="button"
            onClick={() => setFilterMode('elite')}
            className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
              filterMode === 'elite'
                ? 'bg-amber-600 text-white font-bold shadow-xs'
                : 'text-[#7C7067] dark:text-[#A89DAF] hover:text-[#4A4038] dark:hover:text-white'
            }`}
          >
            <Crown className="w-3 h-3 text-amber-300" />
            <span>14+ Days</span>
          </button>
        </div>

        <span className="text-[11px] font-medium text-[#7C7067] dark:text-[#A89DAF]">
          {filteredEntries.length} {filteredEntries.length === 1 ? 'challenger' : 'challengers'}
        </span>
      </div>

      {/* 2. User Standing Card */}
      <div
        id="streak-user-standing-card"
        className="px-5 py-3 bg-amber-500/10 dark:bg-amber-500/15 border-b border-amber-500/25 dark:border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-700 dark:text-amber-300 shrink-0">
            <Flame className="w-5 h-5 fill-amber-500 text-amber-500" />
          </div>

          <div className="min-w-0">
            {isEditingName ? (
              <div className="flex items-center gap-1.5 mb-1">
                <input
                  id="input-streak-player-name"
                  type="text"
                  value={tempName}
                  onChange={(e) => onChangeTempName(e.target.value)}
                  maxLength={16}
                  placeholder="Enter nickname"
                  className="px-2 py-0.5 text-xs rounded bg-white dark:bg-[#1E192B] border border-amber-500 text-[#4A4038] dark:text-white outline-none"
                  autoFocus
                />
                <button
                  id="btn-save-streak-player-name"
                  type="button"
                  onClick={onSaveName}
                  className="px-2 py-0.5 bg-amber-600 text-white text-xs font-bold rounded cursor-pointer"
                >
                  Save
                </button>
                <button
                  id="btn-cancel-streak-player-name"
                  type="button"
                  onClick={onCancelEditName}
                  className="text-xs text-[#7C7067] hover:text-[#4A4038] dark:hover:text-[#DDD5CC] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <div className="flex items-baseline gap-2">
                <span className="text-xs font-extrabold text-[#4A4038] dark:text-[#F7F5F2]">
                  {playerName}
                </span>
                <button
                  id="btn-edit-streak-player-name"
                  type="button"
                  onClick={onStartEditName}
                  className="text-[10px] text-amber-700 dark:text-amber-300 hover:underline cursor-pointer"
                >
                  Edit name
                </button>
              </div>
            )}

            <div className="flex items-center gap-2 text-[11px] text-[#7C7067] dark:text-[#DDD5CC]">
              <span>Active Daily Streak:</span>
              <span className="font-mono-num font-black text-amber-700 dark:text-amber-300 flex items-center gap-0.5">
                <Flame className="w-3 h-3 fill-amber-500 text-amber-500" />
                {userStreakDays} {userStreakDays === 1 ? 'day' : 'days'}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Global Rank Badge & Milestone Status */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <div className="flex items-center gap-1.5 bg-white dark:bg-[#1E192B] border border-amber-500/30 px-3 py-1 rounded-xl text-xs font-bold text-[#4A4038] dark:text-[#F7F5F2] shadow-xs">
            <span className="text-[#7C7067] dark:text-[#A89DAF]">Global Rank:</span>
            <span className="font-mono-num font-extrabold text-amber-700 dark:text-amber-300">
              #{userRank}
            </span>
            <span className="text-[10px] text-[#7C7067] dark:text-[#A89DAF]">
              / {totalCount}
            </span>
          </div>

          {isMilestoneUnlocked ? (
            <div
              id="badge-milestone-achieved"
              className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-800 dark:text-amber-200 text-[11px] font-bold"
              title="7-Day Streak Milestone Achieved! Solar Flare board theme unlocked."
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>7d Milestone Active</span>
            </div>
          ) : (
            <div
              id="badge-milestone-pending"
              className="text-[11px] text-[#7C7067] dark:text-[#A89DAF] px-2.5 py-1 rounded-xl bg-white/50 dark:bg-[#15121E]/50 border border-[#DDD5CC] dark:border-[#362E48]"
            >
              <span>{7 - userStreakDays}d to 7-day milestone</span>
            </div>
          )}
        </div>
      </div>

      {/* 3. Scrollable Podium & Ranked List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12 text-[#7C7067] dark:text-[#A89DAF]">
            <div className="w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mb-2" />
            <span className="text-xs font-medium">Fetching global streak rankings...</span>
          </div>
        ) : (
          <>
            {/* Top 3 Podium for Streaks */}
            {top3.length > 0 && (
              <div id="streak-podium" className="grid grid-cols-3 gap-2 pt-1">
                {/* Silver #2 */}
                {top3[1] ? (
                  <div
                    className={`flex flex-col items-center justify-end p-2.5 rounded-2xl border text-center transition-all ${
                      top3[1].isCurrentPlayer
                        ? 'bg-amber-500/15 border-amber-500/50 shadow-sm'
                        : 'bg-[#F7F5F2] dark:bg-[#15121E] border-[#DDD5CC] dark:border-[#362E48]'
                    }`}
                  >
                    <div className="w-6 h-6 rounded-full bg-[#CDC4BC] dark:bg-[#382F48] text-[#4A4038] dark:text-white text-xs font-extrabold flex items-center justify-center mb-1">
                      2
                    </div>
                    <div className="flex items-center gap-1 max-w-full truncate mb-0.5">
                      <span className="text-xs">{top3[1].flag}</span>
                      <span className="text-xs font-bold text-[#4A4038] dark:text-[#F7F5F2] truncate">
                        {top3[1].playerName}
                      </span>
                    </div>
                    <span className="text-[10px] text-[#7C7067] dark:text-[#A89DAF]">
                      Tile {top3[1].highestTile}
                    </span>
                    <div className="flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-200 text-xs font-mono-num font-black">
                      <Flame className="w-3 h-3 fill-amber-500 text-amber-500" />
                      <span>{top3[1].streakDays}d</span>
                    </div>
                  </div>
                ) : (
                  <div />
                )}

                {/* Gold #1 */}
                {top3[0] && (
                  <div
                    className={`flex flex-col items-center justify-end p-3 rounded-2xl border text-center relative -translate-y-1 shadow-md transition-all ${
                      top3[0].isCurrentPlayer
                        ? 'bg-amber-500/20 border-amber-500 shadow-amber-500/10'
                        : 'bg-gradient-to-b from-[#DFAF00]/15 to-[#F7F5F2] dark:to-[#15121E] border-[#DFAF00]/40'
                    }`}
                  >
                    <div className="absolute -top-2.5 w-6 h-6 rounded-full bg-[#DFAF00] text-white flex items-center justify-center shadow-sm">
                      <Crown className="w-3.5 h-3.5" />
                    </div>
                    <div className="w-7 h-7 rounded-full bg-[#DFAF00] text-white text-xs font-black flex items-center justify-center mb-1 mt-1">
                      1
                    </div>
                    <div className="flex items-center gap-1 max-w-full truncate mb-0.5">
                      <span className="text-xs">{top3[0].flag}</span>
                      <span className="text-xs font-black text-[#4A4038] dark:text-[#F7F5F2] truncate">
                        {top3[0].playerName}
                      </span>
                    </div>
                    <span className="text-[10px] text-[#DFAF00] dark:text-[#EDCF72] font-semibold">
                      Tile {top3[0].highestTile}
                    </span>
                    <div className="flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-full bg-amber-500/25 text-amber-900 dark:text-amber-100 text-xs font-mono-num font-black">
                      <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      <span>{top3[0].streakDays} days</span>
                    </div>
                  </div>
                )}

                {/* Bronze #3 */}
                {top3[2] ? (
                  <div
                    className={`flex flex-col items-center justify-end p-2.5 rounded-2xl border text-center transition-all ${
                      top3[2].isCurrentPlayer
                        ? 'bg-amber-500/15 border-amber-500/50 shadow-sm'
                        : 'bg-[#F7F5F2] dark:bg-[#15121E] border-[#DDD5CC] dark:border-[#362E48]'
                    }`}
                  >
                    <div className="w-6 h-6 rounded-full bg-[#F2B179] text-white text-xs font-extrabold flex items-center justify-center mb-1">
                      3
                    </div>
                    <div className="flex items-center gap-1 max-w-full truncate mb-0.5">
                      <span className="text-xs">{top3[2].flag}</span>
                      <span className="text-xs font-bold text-[#4A4038] dark:text-[#F7F5F2] truncate">
                        {top3[2].playerName}
                      </span>
                    </div>
                    <span className="text-[10px] text-[#7C7067] dark:text-[#A89DAF]">
                      Tile {top3[2].highestTile}
                    </span>
                    <div className="flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-200 text-xs font-mono-num font-black">
                      <Flame className="w-3 h-3 fill-amber-500 text-amber-500" />
                      <span>{top3[2].streakDays}d</span>
                    </div>
                  </div>
                ) : (
                  <div />
                )}
              </div>
            )}

            {/* Ranked Streak Table */}
            <div id="streak-table-container" className="space-y-1.5">
              <div className="px-3 py-1 text-[11px] font-bold text-[#7C7067] dark:text-[#A89DAF] uppercase tracking-wider flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-6 text-center">#</span>
                  <span>Challenger</span>
                </div>
                <div className="flex items-center gap-4 text-right">
                  <span className="w-16 text-center">Milestone</span>
                  <span className="w-20 text-right">Active Streak</span>
                </div>
              </div>

              {filteredEntries.map((entry) => {
                const isMe = entry.isCurrentPlayer;
                const hasMilestone = entry.streakDays >= 7;

                return (
                  <div
                    key={entry.id}
                    id={`streak-row-${entry.rank}`}
                    className={`px-3 py-2 rounded-xl flex items-center justify-between text-xs transition-all ${
                      isMe
                        ? 'bg-amber-500/15 border border-amber-500/40 text-[#4A4038] dark:text-white shadow-xs font-bold'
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
                        <span className="text-sm shrink-0" title={entry.countryName}>
                          {entry.flag}
                        </span>
                        <span className="truncate font-semibold text-[#4A4038] dark:text-[#F7F5F2]">
                          {entry.playerName}
                        </span>
                        {isMe && (
                          <span className="px-1.5 py-0.2 rounded bg-amber-600 text-white text-[9px] font-black uppercase tracking-wider">
                            YOU
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Right: Milestone tag & Streak Days */}
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="w-16 text-center">
                        {entry.streakDays >= 14 ? (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-amber-500/20 text-amber-800 dark:text-amber-200 border border-amber-500/30">
                            <Crown className="w-3 h-3 text-amber-500" />
                            <span>14d+</span>
                          </span>
                        ) : hasMilestone ? (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25">
                            <Sparkles className="w-3 h-3 text-amber-500" />
                            <span>7d+</span>
                          </span>
                        ) : (
                          <span className="text-[10px] text-[#7C7067] dark:text-[#A89DAF]">
                            Standard
                          </span>
                        )}
                      </span>

                      <span className="font-mono-num text-xs font-black text-amber-700 dark:text-amber-300 w-20 text-right flex items-center justify-end gap-1">
                        <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500 shrink-0" />
                        <span>{entry.streakDays} {entry.streakDays === 1 ? 'day' : 'days'}</span>
                      </span>
                    </div>
                  </div>
                );
              })}

              {filteredEntries.length === 0 && (
                <div className="text-center py-8 text-[#7C7067] dark:text-[#A89DAF] text-xs">
                  No competitors found matching this streak filter.
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
