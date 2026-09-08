import React from 'react';

interface ScoreBoardProps {
  score: number;
  bestScore: number;
  scoreDelta: number | null;
  moves: number;
  maxTile: number;
}

export const ScoreBoard: React.FC<ScoreBoardProps> = ({
  score,
  bestScore,
  scoreDelta,
  moves,
  maxTile,
}) => {
  return (
    <div id="scoreboard-container" className="w-full grid grid-cols-2 gap-2.5 shrink-0">
      {/* Score Capsule */}
      <div
        id="card-score"
        className="tactile-card bg-white dark:bg-[#1E192B] border border-[#DDD5CC] dark:border-[#362E48] rounded-xl p-2.5 sm:p-3 flex flex-col justify-between relative overflow-hidden transition-colors"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#7C7067] dark:text-[#A89DAF]">
            Score
          </span>
          <div className="relative h-4 flex items-center">
            {scoreDelta && scoreDelta > 0 && (
              <span
                key={Date.now()}
                id="score-delta-badge"
                className="float-score font-mono-num text-[11px] font-bold text-[#6C4AB6] dark:text-[#B39DDB] bg-[#6C4AB6]/10 dark:bg-[#6C4AB6]/20 border border-[#6C4AB6]/25 px-1.5 py-0.5 rounded"
              >
                +{scoreDelta}
              </span>
            )}
          </div>
        </div>
        <div className="mt-0.5 sm:mt-1 flex items-baseline justify-between">
          <span
            id="score-value"
            className="font-mono-num text-[21px] sm:text-[23px] font-extrabold text-[#4A4038] dark:text-[#F7F5F2] tracking-tight leading-none"
          >
            {score.toLocaleString()}
          </span>
          <span
            id="score-status-tag"
            className="text-[10px] sm:text-[11px] font-medium text-[#7C7067] dark:text-[#A89DAF]"
          >
            {moves === 0 ? 'Ready' : `Max ${maxTile}`}
          </span>
        </div>
      </div>

      {/* Best Capsule */}
      <div
        id="card-best"
        className="tactile-card bg-white dark:bg-[#1E192B] border border-[#DDD5CC] dark:border-[#362E48] rounded-xl p-2.5 sm:p-3 flex flex-col justify-between transition-colors"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#7C7067] dark:text-[#A89DAF]">
            Best
          </span>
          <span
            id="best-rank-tag"
            className="text-[10px] font-semibold text-[#6C4AB6] dark:text-[#B39DDB] flex items-center gap-1"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#6C4AB6] dark:bg-[#B39DDB] animate-pulse" />
            Top 5%
          </span>
        </div>
        <div className="mt-0.5 sm:mt-1 flex items-baseline justify-between">
          <span
            id="best-value"
            className="font-mono-num text-[21px] sm:text-[23px] font-extrabold text-[#4A4038] dark:text-[#F7F5F2] tracking-tight leading-none"
          >
            {bestScore.toLocaleString()}
          </span>
          <span
            id="best-tile-tag"
            className="text-[10px] sm:text-[11px] font-medium text-[#7C7067] dark:text-[#A89DAF]"
          >
            Best {maxTile > 2 ? maxTile : 2048}
          </span>
        </div>
      </div>
    </div>
  );
};
