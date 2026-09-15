import React, { useState, useEffect, useRef } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  CartesianGrid,
} from 'recharts';
import {
  Flame,
  Calendar as CalendarIcon,
  BarChart2,
  Trophy,
  CheckCircle2,
  CircleDot,
  Zap,
  Sparkles,
} from 'lucide-react';
import { DailyActivityRecord, getStreakHistory } from '../utils/streakHistory';

interface StreakHistoryTabProps {
  streakDays?: number;
  onOpenCelebration?: () => void;
  onSetStreak?: (days: number) => void;
}

export const StreakHistoryTab: React.FC<StreakHistoryTabProps> = ({
  streakDays = 3,
  onOpenCelebration,
  onSetStreak,
}) => {
  const [viewMode, setViewMode] = useState<'chart' | 'calendar'>('chart');
  const [selectedDay, setSelectedDay] = useState<DailyActivityRecord | null>(null);

  // Track streak increments for smooth CSS spring animation
  const prevStreakRef = useRef<number>(streakDays);
  const [isSpringIncrement, setIsSpringIncrement] = useState<boolean>(false);
  const [springKey, setSpringKey] = useState<number>(0);

  useEffect(() => {
    if (streakDays > prevStreakRef.current) {
      setIsSpringIncrement(true);
      setSpringKey((k) => k + 1);
      const timer = setTimeout(() => setIsSpringIncrement(false), 900);
      prevStreakRef.current = streakDays;
      return () => clearTimeout(timer);
    }
    prevStreakRef.current = streakDays;
  }, [streakDays]);

  const history = getStreakHistory(streakDays);

  // Prepare data for Recharts
  const chartData = history.records.map((r) => ({
    dateStr: r.dateStr,
    dayLabel: `${r.dayOfMonth}`,
    shortLabel: r.shortLabel,
    dayOfWeek: r.dayOfWeek,
    score: r.score,
    maxTile: r.maxTile,
    played: r.played,
    isStreakDay: r.isStreakDay,
    isToday: r.isToday,
  }));

  // Recharts Custom Tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-[#1E192B] border border-[#362E48] rounded-xl p-2.5 shadow-xl text-xs text-white z-50">
          <div className="flex items-center justify-between gap-3 mb-1">
            <span className="font-bold text-[#F7F5F2]">
              {data.shortLabel} ({data.dayOfWeek})
            </span>
            {data.isToday && (
              <span className="px-1.5 py-0.2 text-[9px] font-extrabold uppercase rounded bg-[#6C4AB6] text-white">
                Today
              </span>
            )}
          </div>
          {data.played ? (
            <div className="space-y-0.5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#A89DAF]">Score:</span>
                <span className="font-mono-num font-extrabold text-[#DFAF00]">
                  {data.score.toLocaleString()} pts
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#A89DAF]">Max Tile:</span>
                <span className="font-mono-num font-bold text-[#B39DDB]">
                  {data.maxTile}
                </span>
              </div>
              {data.isStreakDay && (
                <div className="flex items-center gap-1 mt-1 pt-1 border-t border-[#362E48] text-[10px] font-bold text-amber-400">
                  <Flame className="w-3 h-3 fill-amber-400" />
                  <span>Streak Active</span>
                </div>
              )}
            </div>
          ) : (
            <span className="text-[11px] text-[#A89DAF] italic">No challenge played</span>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-4">
      {/* 1. Header Streak KPI Cards */}
      <div className="grid grid-cols-3 gap-2">
        {/* Current Streak */}
        <div
          className={`bg-[#F7F5F2] dark:bg-[#15121E] border p-3 rounded-xl text-center flex flex-col items-center justify-center transition-all ${
            isSpringIncrement
              ? 'border-amber-500/80 ring-2 ring-amber-400/30 animate-streak-badge-glow'
              : 'border-[#DDD5CC] dark:border-[#362E48]'
          }`}
        >
          <div className="flex items-center gap-1 mb-0.5">
            <span
              key={`kpi-flame-${springKey}`}
              className={`inline-flex items-center justify-center origin-bottom ${
                isSpringIncrement ? 'animate-streak-spring' : ''
              }`}
            >
              <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
            </span>
            <span className="text-[10px] uppercase font-bold text-[#7C7067] dark:text-[#A89DAF]">
              Current
            </span>
          </div>
          <span
            key={`kpi-num-${springKey}`}
            className={`font-mono-num font-black text-xl text-amber-700 dark:text-amber-300 ${
              isSpringIncrement ? 'animate-streak-number-pop text-amber-600 dark:text-amber-400' : ''
            }`}
          >
            {history.currentStreak} <span className="text-xs font-bold text-[#7C7067] dark:text-[#A89DAF]">days</span>
          </span>
        </div>

        {/* 30-day Completion */}
        <div className="bg-[#F7F5F2] dark:bg-[#15121E] border border-[#DDD5CC] dark:border-[#362E48] p-3 rounded-xl text-center flex flex-col items-center justify-center">
          <div className="flex items-center gap-1 mb-0.5">
            <CalendarIcon className="w-4 h-4 text-[#6C4AB6] dark:text-[#B39DDB]" />
            <span className="text-[10px] uppercase font-bold text-[#7C7067] dark:text-[#A89DAF]">
              30-Day
            </span>
          </div>
          <span className="font-mono-num font-extrabold text-xl text-[#4A4038] dark:text-[#F7F5F2]">
            {history.daysPlayedLast30} <span className="text-xs font-bold text-[#7C7067] dark:text-[#A89DAF]">/ 30</span>
          </span>
        </div>

        {/* Best Score in 30 days */}
        <div className="bg-[#F7F5F2] dark:bg-[#15121E] border border-[#DDD5CC] dark:border-[#362E48] p-3 rounded-xl text-center flex flex-col items-center justify-center">
          <div className="flex items-center gap-1 mb-0.5">
            <Trophy className="w-4 h-4 text-[#DFAF00]" />
            <span className="text-[10px] uppercase font-bold text-[#7C7067] dark:text-[#A89DAF]">
              Best Run
            </span>
          </div>
          <span className="font-mono-num font-extrabold text-sm sm:text-base text-[#DFAF00] truncate max-w-full">
            {history.bestScoreLast30 > 0 ? history.bestScoreLast30.toLocaleString() : '—'}
          </span>
        </div>
      </div>

      {/* 7-Day Streak Milestone Card */}
      <div className="bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/35 dark:border-amber-500/40 rounded-2xl p-3 sm:p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0 transition-all ${
                isSpringIncrement ? 'ring-2 ring-amber-400/60 shadow-sm' : ''
              }`}
            >
              <span
                key={`milestone-flame-${springKey}`}
                className={`inline-flex items-center justify-center origin-bottom ${
                  isSpringIncrement ? 'animate-streak-spring' : ''
                }`}
              >
                <Flame className="w-4 h-4 fill-amber-500 text-amber-500" />
              </span>
            </div>
            <div>
              <span className="text-xs font-black text-[#4A4038] dark:text-[#F7F5F2] flex items-center gap-1.5">
                <span>7-Day Streak Milestone</span>
                {streakDays >= 7 && (
                  <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                    UNLOCKED
                  </span>
                )}
              </span>
              <span className="text-[10px] text-[#7C7067] dark:text-[#A89DAF] block">
                {streakDays >= 7
                  ? 'Solar Flare Board Theme unlocked & active'
                  : 'Play 7 days in a row to unlock the Solar Flare theme'}
              </span>
            </div>
          </div>

          {streakDays >= 7 ? (
            <button
              id="btn-view-milestone-celebration"
              type="button"
              onClick={onOpenCelebration}
              className="py-1 px-2.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 text-white font-bold text-[11px] flex items-center gap-1 shadow-xs hover:from-amber-600 hover:to-amber-700 active:scale-95 transition-all cursor-pointer shrink-0"
            >
              <Sparkles className="w-3 h-3" />
              <span>Celebrate</span>
            </button>
          ) : (
            <span className="font-mono-num font-extrabold text-xs text-amber-700 dark:text-amber-300">
              {streakDays}/7d
            </span>
          )}
        </div>

        {/* Progress Bar */}
        <div className="space-y-1">
          <div className="w-full bg-[#EAE4DC] dark:bg-[#251E33] h-2 rounded-full overflow-hidden border border-[#DDD5CC] dark:border-[#382F48]">
            <div
              className="h-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, Math.round((streakDays / 7) * 100))}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[9px] text-[#7C7067] dark:text-[#A89DAF]">
            <span>Start (Day 1)</span>
            <span>Solar Flare Reward (Day 7)</span>
          </div>
        </div>

        {/* Quick test control for simulation */}
        {onSetStreak && (
          <div className="pt-1 flex items-center justify-between border-t border-amber-500/20 text-[10px]">
            <span className="text-[#7C7067] dark:text-[#A89DAF] italic">
              Testing simulator:
            </span>
            <div className="flex items-center gap-1.5">
              <button
                id="btn-increment-streak-test"
                type="button"
                onClick={() => onSetStreak(streakDays + 1)}
                className="px-2 py-0.5 rounded bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-bold transition-all cursor-pointer flex items-center gap-1 shadow-xs"
                title="Increment streak by 1 to test spring animation"
              >
                <Flame className="w-3 h-3 fill-white" />
                <span>+1 Streak</span>
              </button>
              {streakDays < 7 ? (
                <button
                  type="button"
                  onClick={() => onSetStreak(7)}
                  className="px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-800 dark:text-amber-300 font-bold transition-colors cursor-pointer"
                >
                  ⚡ Set Streak to 7
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onSetStreak(3)}
                  className="px-2 py-0.5 rounded bg-[#EAE4DC] dark:bg-[#251E33] hover:bg-[#DDD5CC] text-[#7C7067] dark:text-[#A89DAF] font-bold transition-colors cursor-pointer"
                >
                  Reset Streak to 3
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 2. Visual View Switcher (Bar Chart vs Calendar View) */}
      <div className="flex items-center justify-between gap-2 border-b border-[#DDD5CC] dark:border-[#362E48] pb-2">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-bold text-[#4A4038] dark:text-[#F7F5F2]">
            Daily Challenge Activity (Last 30 Days)
          </span>
        </div>

        <div className="flex items-center p-0.5 rounded-lg bg-[#EAE4DC] dark:bg-[#15121E] border border-[#DDD5CC] dark:border-[#362E48] text-xs">
          <button
            type="button"
            onClick={() => setViewMode('chart')}
            className={`px-2.5 py-1 rounded-md flex items-center gap-1 font-semibold transition-all cursor-pointer ${
              viewMode === 'chart'
                ? 'bg-[#6C4AB6] text-white shadow-xs'
                : 'text-[#7C7067] dark:text-[#A89DAF] hover:text-[#4A4038] dark:hover:text-white'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" />
            <span>Chart</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('calendar')}
            className={`px-2.5 py-1 rounded-md flex items-center gap-1 font-semibold transition-all cursor-pointer ${
              viewMode === 'calendar'
                ? 'bg-[#6C4AB6] text-white shadow-xs'
                : 'text-[#7C7067] dark:text-[#A89DAF] hover:text-[#4A4038] dark:hover:text-white'
            }`}
          >
            <CalendarIcon className="w-3.5 h-3.5" />
            <span>Calendar</span>
          </button>
        </div>
      </div>

      {/* 3A. RECHARTS BAR CHART VIEW */}
      {viewMode === 'chart' && (
        <div className="bg-[#F7F5F2] dark:bg-[#15121E] border border-[#DDD5CC] dark:border-[#362E48] rounded-2xl p-3 sm:p-4">
          <div className="flex items-center justify-between text-[11px] text-[#7C7067] dark:text-[#A89DAF] mb-3">
            <span className="font-semibold">Daily Score History</span>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#F59E0B]" /> Active Streak
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#6C4AB6]" /> Completed
              </span>
            </div>
          </div>

          <div className="w-full h-44 sm:h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#88888820" vertical={false} />
                <XAxis
                  dataKey="dayLabel"
                  tick={{ fontSize: 9, fill: '#888888' }}
                  tickLine={false}
                  axisLine={{ stroke: '#88888830' }}
                  interval={4}
                />
                <YAxis
                  tick={{ fontSize: 9, fill: '#888888' }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => (val >= 1000 ? `${Math.round(val / 1000)}k` : `${val}`)}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: '#88888815' }} />
                <Bar
                  dataKey="score"
                  radius={[3, 3, 0, 0]}
                  onClick={(data: any) => {
                    const original = history.records.find((r) => r.dateStr === data.dateStr);
                    if (original) setSelectedDay(original);
                  }}
                >
                  {chartData.map((entry, index) => {
                    let fillColor = '#DDD5CC'; // unplayed
                    if (entry.played) {
                      fillColor = entry.isStreakDay ? '#F59E0B' : '#6C4AB6';
                    }
                    return (
                      <Cell
                        key={`cell-${index}`}
                        fill={fillColor}
                        className="cursor-pointer transition-opacity hover:opacity-80"
                      />
                    );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <p className="text-[10px] text-center text-[#7C7067] dark:text-[#A89DAF] mt-2">
            Tap on any bar to view that day&apos;s run details
          </p>
        </div>
      )}

      {/* 3B. 30-DAY CALENDAR VIEW */}
      {viewMode === 'calendar' && (
        <div className="bg-[#F7F5F2] dark:bg-[#15121E] border border-[#DDD5CC] dark:border-[#362E48] rounded-2xl p-3 sm:p-4">
          <div className="flex items-center justify-between text-[11px] text-[#7C7067] dark:text-[#A89DAF] mb-3">
            <span className="font-semibold">30-Day Activity Grid</span>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1">
                <Flame className="w-3 h-3 text-amber-500 fill-amber-500" /> Streak Active
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-[#6C4AB6] dark:text-[#B39DDB]" /> Completed
              </span>
            </div>
          </div>

          {/* 30-day Calendar Grid: 6 columns x 5 rows */}
          <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
            {history.records.map((r) => {
              const isSelected = selectedDay?.dateStr === r.dateStr;
              return (
                <button
                  key={r.dateStr}
                  type="button"
                  onClick={() => setSelectedDay(r)}
                  className={`relative p-2 rounded-xl border flex flex-col items-center justify-between min-h-[58px] transition-all cursor-pointer ${
                    isSelected
                      ? 'ring-2 ring-[#6C4AB6] border-transparent scale-102 shadow-sm'
                      : r.isStreakDay
                      ? 'bg-amber-500/10 border-amber-500/35 hover:bg-amber-500/20'
                      : r.played
                      ? 'bg-[#6C4AB6]/10 border-[#6C4AB6]/30 hover:bg-[#6C4AB6]/20'
                      : 'bg-white dark:bg-[#1E192B] border-[#DDD5CC] dark:border-[#362E48] opacity-60 hover:opacity-100'
                  }`}
                >
                  <div className="w-full flex items-center justify-between text-[10px] leading-none">
                    <span className="font-bold text-[#7C7067] dark:text-[#A89DAF]">
                      {r.dayOfWeek.slice(0, 1)}
                    </span>
                    <span className="font-mono-num font-extrabold text-[#4A4038] dark:text-[#F7F5F2]">
                      {r.dayOfMonth}
                    </span>
                  </div>

                  <div className="my-1">
                    {r.isStreakDay ? (
                      <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
                    ) : r.played ? (
                      <CheckCircle2 className="w-4 h-4 text-[#6C4AB6] dark:text-[#B39DDB]" />
                    ) : (
                      <CircleDot className="w-3.5 h-3.5 text-[#DDD5CC] dark:text-[#362E48]" />
                    )}
                  </div>

                  <span className="font-mono-num text-[9px] font-bold truncate max-w-full text-[#4A4038] dark:text-[#DDD5CC]">
                    {r.played ? (r.score >= 1000 ? `${Math.round(r.score / 1000)}k` : r.score) : '—'}
                  </span>

                  {r.isToday && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[#6C4AB6] ring-1 ring-white" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Selected Day Inspector Card */}
      {selectedDay && (
        <div className="p-3 bg-[#6C4AB6]/10 border border-[#6C4AB6]/30 rounded-xl flex items-center justify-between text-xs animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#6C4AB6] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
              {selectedDay.dayOfMonth}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-[#4A4038] dark:text-[#F7F5F2]">
                  {selectedDay.shortLabel} ({selectedDay.dayOfWeek})
                </span>
                {selectedDay.isToday && (
                  <span className="px-1.5 py-0.2 rounded bg-[#6C4AB6] text-white text-[9px] font-black uppercase">
                    Today
                  </span>
                )}
                {selectedDay.isStreakDay && (
                  <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-[9px] font-bold flex items-center gap-0.5">
                    <Flame className="w-2.5 h-2.5 fill-amber-500" /> Streak
                  </span>
                )}
              </div>
              <span className="text-[10px] text-[#7C7067] dark:text-[#A89DAF] block">
                {selectedDay.played
                  ? `Max Tile reached: ${selectedDay.maxTile} • ${selectedDay.moves} moves`
                  : 'Daily challenge was not attempted on this date'}
              </span>
            </div>
          </div>

          {selectedDay.played && (
            <div className="text-right shrink-0">
              <span className="text-[9px] uppercase font-bold text-[#7C7067] dark:text-[#A89DAF] block">
                Score
              </span>
              <span className="font-mono-num font-extrabold text-sm text-[#DFAF00]">
                {selectedDay.score.toLocaleString()}
              </span>
            </div>
          )}
        </div>
      )}

      {/* 5. Streak Guidance Note */}
      <div className="p-3 bg-[#F7F5F2] dark:bg-[#15121E] border border-[#DDD5CC] dark:border-[#362E48] rounded-xl flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-500 shrink-0" />
          <span className="text-[11px] text-[#7C7067] dark:text-[#A89DAF]">
            Complete at least one Daily Challenge run every 24 hours to keep your streak flame alive!
          </span>
        </div>
      </div>
    </div>
  );
};
