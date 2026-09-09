import React from 'react';
import {
  ArrowUp,
  ArrowRight,
  ArrowDown,
  ArrowLeft,
  History,
  Zap,
  TrendingUp,
  Compass,
} from 'lucide-react';
import { MoveRecord, Direction } from '../types';

interface MoveHistorySectionProps {
  moves: MoveRecord[];
  className?: string;
}

export const MoveHistorySection: React.FC<MoveHistorySectionProps> = ({
  moves,
  className = '',
}) => {
  // Last 20 moves max
  const recentMoves = moves.slice(0, 20);

  // Statistics over the last 20 moves
  const totalScoreGained = recentMoves.reduce((acc, m) => acc + m.scoreDelta, 0);
  const mergeMovesCount = recentMoves.filter((m) => m.scoreDelta > 0).length;

  const directionCounts: Record<Direction, number> = { 0: 0, 1: 0, 2: 0, 3: 0 };
  for (const m of recentMoves) {
    directionCounts[m.direction] = (directionCounts[m.direction] || 0) + 1;
  }

  const getDirectionMeta = (dir: Direction) => {
    switch (dir) {
      case 0:
        return {
          name: 'Up',
          icon: <ArrowUp className="w-3.5 h-3.5" />,
          color: 'text-sky-600 dark:text-sky-400 bg-sky-500/10 border-sky-500/25',
        };
      case 1:
        return {
          name: 'Right',
          icon: <ArrowRight className="w-3.5 h-3.5" />,
          color: 'text-violet-600 dark:text-violet-400 bg-violet-500/10 border-violet-500/25',
        };
      case 2:
        return {
          name: 'Down',
          icon: <ArrowDown className="w-3.5 h-3.5" />,
          color: 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/25',
        };
      case 3:
        return {
          name: 'Left',
          icon: <ArrowLeft className="w-3.5 h-3.5" />,
          color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/25',
        };
    }
  };

  const formatRelativeTime = (timestamp?: number) => {
    if (!timestamp) return '';
    const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
    if (diffSec < 5) return 'just now';
    if (diffSec < 60) return `${diffSec}s ago`;
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    return `${Math.floor(diffMin / 60)}h ago`;
  };

  return (
    <div
      id="section-move-history"
      className={`bg-[#F7F5F2] dark:bg-[#15121E] border border-[#DDD5CC] dark:border-[#362E48] rounded-2xl p-4 space-y-3.5 ${className}`}
    >
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#6C4AB6]/10 dark:bg-[#6C4AB6]/20 border border-[#6C4AB6]/25 flex items-center justify-center text-[#6C4AB6] dark:text-[#B39DDB]">
            <History className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-xs uppercase tracking-wider text-[#4A4038] dark:text-[#F7F5F2]">
              Move History
            </h4>
            <span className="text-[10px] text-[#7C7067] dark:text-[#A89DAF] block">
              Last {recentMoves.length > 0 ? recentMoves.length : 20} moves played
            </span>
          </div>
        </div>

        <span
          id="move-history-count-badge"
          className="font-mono-num text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-[#EAE4DC] dark:bg-[#251E33] text-[#7C7067] dark:text-[#A89DAF] border border-[#DDD5CC] dark:border-[#362E48]"
        >
          {recentMoves.length} / 20
        </span>
      </div>

      {recentMoves.length > 0 ? (
        <>
          {/* Quick Metrics Strip */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-white dark:bg-[#1E192B] border border-[#DDD5CC] dark:border-[#362E48] p-2 rounded-xl">
              <span className="text-[9px] uppercase font-bold text-[#7C7067] dark:text-[#A89DAF] block">
                Points Gained
              </span>
              <span className="font-mono-num font-extrabold text-xs text-emerald-600 dark:text-emerald-400 block mt-0.5">
                +{totalScoreGained.toLocaleString()}
              </span>
            </div>

            <div className="bg-white dark:bg-[#1E192B] border border-[#DDD5CC] dark:border-[#362E48] p-2 rounded-xl">
              <span className="text-[9px] uppercase font-bold text-[#7C7067] dark:text-[#A89DAF] block">
                Merges
              </span>
              <span className="font-mono-num font-extrabold text-xs text-[#6C4AB6] dark:text-[#B39DDB] block mt-0.5">
                {mergeMovesCount} / {recentMoves.length}
              </span>
            </div>

            <div className="bg-white dark:bg-[#1E192B] border border-[#DDD5CC] dark:border-[#362E48] p-2 rounded-xl">
              <span className="text-[9px] uppercase font-bold text-[#7C7067] dark:text-[#A89DAF] block">
                Directions
              </span>
              <span className="font-mono-num font-extrabold text-[10px] text-[#4A4038] dark:text-[#F7F5F2] block mt-0.5 truncate">
                ↑{directionCounts[0]} →{directionCounts[1]} ↓{directionCounts[2]} ←{directionCounts[3]}
              </span>
            </div>
          </div>

          {/* Moves Scrollable List */}
          <div
            id="move-history-list"
            className="space-y-1.5 max-h-[260px] overflow-y-auto pr-1"
          >
            {recentMoves.map((move, index) => {
              const meta = getDirectionMeta(move.direction);
              const isRecent = index === 0;

              return (
                <div
                  key={move.id || `move-${move.moveNumber}-${index}`}
                  id={`move-item-${index}`}
                  className={`flex items-center justify-between p-2 rounded-xl border transition-colors ${
                    isRecent
                      ? 'bg-white dark:bg-[#1E192B] border-[#6C4AB6]/40 shadow-xs'
                      : 'bg-white/70 dark:bg-[#1E192B]/60 border-[#DDD5CC] dark:border-[#362E48]'
                  }`}
                >
                  {/* Left: Move Number & Direction */}
                  <div className="flex items-center gap-2">
                    <span className="font-mono-num text-[10px] font-bold text-[#7C7067] dark:text-[#A89DAF] w-7 shrink-0 text-left">
                      #{move.moveNumber}
                    </span>

                    <div
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[11px] font-bold ${meta.color}`}
                    >
                      {meta.icon}
                      <span>{meta.name}</span>
                    </div>

                    {isRecent && (
                      <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded-full bg-[#6C4AB6]/10 text-[#6C4AB6] dark:text-[#B39DDB]">
                        Latest
                      </span>
                    )}
                  </div>

                  {/* Right: Score Delta and Time */}
                  <div className="flex items-center gap-2">
                    {move.timestamp && (
                      <span className="text-[10px] text-[#7C7067] dark:text-[#A89DAF] hidden sm:inline">
                        {formatRelativeTime(move.timestamp)}
                      </span>
                    )}

                    <span
                      className={`font-mono-num font-bold text-xs px-2 py-0.5 rounded-lg border text-right min-w-[56px] ${
                        move.scoreDelta > 0
                          ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border-emerald-500/25'
                          : 'text-[#7C7067] dark:text-[#A89DAF] bg-[#EAE4DC]/50 dark:bg-[#251E33]/50 border-transparent'
                      }`}
                    >
                      {move.scoreDelta > 0 ? `+${move.scoreDelta}` : '+0'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        /* Empty State */
        <div
          id="move-history-empty"
          className="text-center py-6 px-4 bg-white/60 dark:bg-[#1E192B]/60 border border-dashed border-[#DDD5CC] dark:border-[#362E48] rounded-xl flex flex-col items-center gap-2"
        >
          <div className="w-10 h-10 rounded-full bg-[#EAE4DC] dark:bg-[#251E33] flex items-center justify-center text-[#7C7067] dark:text-[#A89DAF]">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-[#4A4038] dark:text-[#F7F5F2] block">
              No moves recorded yet
            </span>
            <p className="text-[11px] text-[#7C7067] dark:text-[#A89DAF] max-w-[240px] mt-0.5">
              Slide tiles using arrow keys or swipe gestures. The last 20 moves will appear here with direction and score changes.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
