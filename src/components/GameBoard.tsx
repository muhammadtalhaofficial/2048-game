import React, { useRef, useEffect, useCallback } from 'react';
import { Direction, TileItem } from '../types';
import { getTileStyle } from '../utils/engine';

interface GameBoardProps {
  size: number;
  tiles: TileItem[];
  colorblindMode: boolean;
  reducedMotion: boolean;
  onMove: (direction: Direction) => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  size,
  tiles,
  colorblindMode,
  reducedMotion,
  onMove,
}) => {
  const boardRef = useRef<HTMLDivElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const gestureConsumedRef = useRef<boolean>(false);

  const handleTouchStart = useCallback((e: TouchEvent) => {
    if (e.touches.length > 1) return;
    const touch = e.touches[0];
    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now(),
    };
    gestureConsumedRef.current = false;
  }, []);

  const handleTouchMove = useCallback(
    (e: TouchEvent) => {
      if (e.cancelable) {
        e.preventDefault();
      }
      if (!touchStartRef.current || gestureConsumedRef.current) return;

      const touch = e.touches[0];
      const dx = touch.clientX - touchStartRef.current.x;
      const dy = touch.clientY - touchStartRef.current.y;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);

      // Fast trigger threshold during move
      if (absX > 32 || absY > 32) {
        gestureConsumedRef.current = true;
        if (absX > absY) {
          onMove(dx > 0 ? 1 : 3); // Right or Left
        } else {
          onMove(dy > 0 ? 2 : 0); // Down or Up
        }
      }
    },
    [onMove]
  );

  const handleTouchEnd = useCallback(
    (e: TouchEvent) => {
      if (!touchStartRef.current) return;
      if (gestureConsumedRef.current) {
        touchStartRef.current = null;
        return;
      }

      const touch = e.changedTouches[0];
      const dx = touch.clientX - touchStartRef.current.x;
      const dy = touch.clientY - touchStartRef.current.y;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);

      // Minimum displacement threshold 20px
      if (absX >= 20 || absY >= 20) {
        gestureConsumedRef.current = true;
        if (absX > absY) {
          onMove(dx > 0 ? 1 : 3);
        } else {
          onMove(dy > 0 ? 2 : 0);
        }
      }
      touchStartRef.current = null;
    },
    [onMove]
  );

  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;

    el.addEventListener('touchstart', handleTouchStart, { passive: false });
    el.addEventListener('touchmove', handleTouchMove, { passive: false });
    el.addEventListener('touchend', handleTouchEnd, { passive: false });
    el.addEventListener('touchcancel', () => {
      touchStartRef.current = null;
    });
    el.addEventListener('contextmenu', (e) => e.preventDefault());

    return () => {
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchmove', handleTouchMove);
      el.removeEventListener('touchend', handleTouchEnd);
    };
  }, [handleTouchStart, handleTouchMove, handleTouchEnd]);

  // Compute cell geometry with percentages
  const gapPercent = size === 5 ? 2 : 2.5;
  const totalGap = gapPercent * (size - 1);
  const cellPercent = (100 - totalGap) / size;

  return (
    <div
      id="board-wrapper"
      className="w-full flex items-center justify-center my-auto shrink-0 select-none py-1"
    >
      <div
        ref={boardRef}
        id="game-board"
        className="tactile-board w-full max-w-[380px] aspect-square p-2.5 sm:p-3 rounded-2xl relative touch-none overflow-hidden"
      >
        {/* Background Grid Cells */}
        <div
          id="grid-cells-layer"
          className="w-full h-full grid"
          style={{
            gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${size}, minmax(0, 1fr))`,
            gap: size === 5 ? '8px' : '10px',
          }}
        >
          {Array.from({ length: size * size }).map((_, idx) => (
            <div
              key={`bg-cell-${idx}`}
              className="grid-cell-bg w-full h-full rounded-xl transition-colors"
            />
          ))}
        </div>

        {/* Dynamic Animated Tiles Layer */}
        <div id="tiles-layer" className="absolute inset-2.5 sm:inset-3 pointer-events-none">
          {tiles.map((tile) => {
            const style = getTileStyle(tile.val, size === 5);
            const leftPercent = tile.c * (cellPercent + gapPercent);
            const topPercent = tile.r * (cellPercent + gapPercent);

            return (
              <div
                key={tile.id}
                id={`tile-${tile.id}`}
                className={`absolute flex flex-col items-center justify-center rounded-xl font-sans select-none ${style.bg} ${style.textColor} ${style.glow || ''} ${
                  tile.isNew && !reducedMotion ? 'animate-pop-spawn' : ''
                } ${tile.isMerged && !reducedMotion ? 'animate-pulse-merge z-10' : ''}`}
                style={{
                  width: `${cellPercent}%`,
                  height: `${cellPercent}%`,
                  left: `${leftPercent}%`,
                  top: `${topPercent}%`,
                  transition: reducedMotion
                    ? 'none'
                    : 'left 110ms cubic-bezier(0.2, 0, 0.1, 1), top 110ms cubic-bezier(0.2, 0, 0.1, 1)',
                  boxShadow:
                    'inset 0 1.5px 0 0 rgba(255, 255, 255, 0.25), 0 3px 6px rgba(0, 0, 0, 0.35)',
                }}
              >
                <span className={`${style.fontSize} tracking-tight leading-none font-extrabold`}>
                  {tile.val}
                </span>

                {colorblindMode && style.symbol && (
                  <span className="text-[10px] sm:text-[11px] opacity-75 font-mono mt-0.5 leading-none">
                    {style.symbol}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
