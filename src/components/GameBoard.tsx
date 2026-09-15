import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Direction, TileItem, BoardTheme } from '../types';
import { getTileStyle } from '../utils/engine';
import { sound } from '../utils/sound';

interface GameBoardProps {
  size: number;
  tiles: TileItem[];
  colorblindMode: boolean;
  reducedMotion: boolean;
  boardTheme?: BoardTheme;
  cascadeKey?: number;
  onMove: (direction: Direction) => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  size,
  tiles,
  colorblindMode,
  reducedMotion,
  boardTheme = 'classic',
  cascadeKey = 0,
  onMove,
}) => {
  const boardRef = useRef<HTMLDivElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const gestureConsumedRef = useRef<boolean>(false);

  // Size change animation state (4x4 <-> 5x5)
  const prevSizeRef = useRef<number>(size);
  const [isResizing, setIsResizing] = useState<boolean>(false);
  const [sizeChangeInfo, setSizeChangeInfo] = useState<{ from: number; to: number } | null>(null);
  const resizeTimerRef = useRef<number | null>(null);

  // Cascade-in stagger animation for initial board load (CSS transitions)
  const [cascadeActive, setCascadeActive] = useState<boolean>(false);
  const [cascadeSettled, setCascadeSettled] = useState<boolean>(true);
  const [isGridGlowing, setIsGridGlowing] = useState<boolean>(false);
  const cascadeTimersRef = useRef<number[]>([]);

  const hasInitialTiles = tiles.some((t) => t.isInitial);

  useEffect(() => {
    // Clear any pending timers
    cascadeTimersRef.current.forEach((id) => clearTimeout(id));
    cascadeTimersRef.current = [];

    if (!hasInitialTiles || reducedMotion) {
      setCascadeActive(true);
      setCascadeSettled(true);
      setIsGridGlowing(false);
      return;
    }

    // Start cascade sequence
    setCascadeActive(false);
    setCascadeSettled(false);
    setIsGridGlowing(true);

    // Give DOM consecutive animation frames to render the initial 'cascade-hidden' state
    const raf1 = requestAnimationFrame(() => {
      const raf2 = requestAnimationFrame(() => {
        setCascadeActive(true);

        // Play gentle cascade chime for each initial tile in stagger sequence
        tiles.forEach((t) => {
          if (t.isInitial && t.cascadeIndex !== undefined) {
            const delay = t.cascadeIndex * 110 + 20;
            const timer = window.setTimeout(() => {
              sound.playCascadePop(t.cascadeIndex);
            }, delay);
            cascadeTimersRef.current.push(timer);
          }
        });

        // Mark cascade as settled once animation completes
        const initialCount = tiles.filter((t) => t.isInitial).length;
        const settleDelay = Math.max(initialCount * 110 + 550, 700);
        const settleTimer = window.setTimeout(() => {
          setCascadeSettled(true);
          setIsGridGlowing(false);
        }, settleDelay);
        cascadeTimersRef.current.push(settleTimer);
      });
      cascadeTimersRef.current.push(raf2 as unknown as number);
    });
    cascadeTimersRef.current.push(raf1 as unknown as number);

    return () => {
      cascadeTimersRef.current.forEach((id) => clearTimeout(id));
      cascadeTimersRef.current = [];
    };
  }, [hasInitialTiles, cascadeKey, reducedMotion]);

  useEffect(() => {
    if (prevSizeRef.current !== size) {
      const from = prevSizeRef.current;
      const to = size;
      prevSizeRef.current = size;

      if (!reducedMotion) {
        setIsResizing(true);
        setSizeChangeInfo({ from, to });

        if (resizeTimerRef.current) {
          window.clearTimeout(resizeTimerRef.current);
        }
        resizeTimerRef.current = window.setTimeout(() => {
          setIsResizing(false);
          setSizeChangeInfo(null);
        }, 650);
      }
    }
    return () => {
      if (resizeTimerRef.current) {
        window.clearTimeout(resizeTimerRef.current);
      }
    };
  }, [size, reducedMotion]);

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
        className={`tactile-board theme-${boardTheme} w-full max-w-[380px] aspect-square p-2.5 sm:p-3 rounded-2xl relative touch-none overflow-hidden ${
          isResizing && !reducedMotion ? 'animate-board-resize' : ''
        } ${isGridGlowing && !reducedMotion ? 'animate-grid-cascade-glow' : ''}`}
      >
        {/* Background Grid Cells */}
        <div
          id="grid-cells-layer"
          className="w-full h-full grid"
          style={{
            gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${size}, minmax(0, 1fr))`,
            gap: size === 5 ? '8px' : '10px',
            transition: reducedMotion ? 'none' : 'gap 300ms cubic-bezier(0.2, 0, 0.1, 1)',
          }}
        >
          {Array.from({ length: size * size }).map((_, idx) => {
            const isExtraCell = size === 5 && idx >= 16;
            return (
              <div
                key={`bg-cell-${idx}`}
                className={`grid-cell-bg theme-${boardTheme} w-full h-full ${
                  size === 5 ? 'rounded-lg sm:rounded-xl' : 'rounded-xl'
                } ${isResizing && isExtraCell && !reducedMotion ? 'animate-cell-morph' : ''}`}
                style={{
                  animationDelay:
                    isResizing && isExtraCell && !reducedMotion
                      ? `${(idx - 16) * 22}ms`
                      : undefined,
                }}
              />
            );
          })}
        </div>

        {/* Dynamic Animated Tiles Layer */}
        <div id="tiles-layer" className="absolute inset-2.5 sm:inset-3 pointer-events-none">
          {tiles.map((tile) => {
            const style = getTileStyle(tile.val, size === 5);
            const leftPercent = tile.c * (cellPercent + gapPercent);
            const topPercent = tile.r * (cellPercent + gapPercent);

            const isCascadeTile = tile.isInitial && !cascadeSettled && !reducedMotion;
            const cascadeDelayMs = isCascadeTile ? (tile.cascadeIndex ?? 0) * 110 : 0;
            const cascadeClass = isCascadeTile
              ? `tile-cascade-item ${cascadeActive ? 'cascade-visible' : 'cascade-hidden'}`
              : '';

            return (
              <div
                key={tile.id}
                id={`tile-${tile.id}`}
                className={`absolute flex flex-col items-center justify-center rounded-xl font-sans select-none ${style.bg} ${style.textColor} ${style.glow || ''} ${cascadeClass} ${
                  tile.isNew && !isCascadeTile && !reducedMotion ? 'animate-pop-spawn' : ''
                } ${tile.isMerged && !reducedMotion ? 'animate-pulse-merge z-10' : ''}`}
                style={{
                  width: `${cellPercent}%`,
                  height: `${cellPercent}%`,
                  left: `${leftPercent}%`,
                  top: `${topPercent}%`,
                  transitionDelay: isCascadeTile ? `${cascadeDelayMs}ms` : undefined,
                  transition: reducedMotion
                    ? 'none'
                    : isCascadeTile
                    ? undefined
                    : isResizing
                    ? 'width 300ms cubic-bezier(0.2, 0, 0.1, 1), height 300ms cubic-bezier(0.2, 0, 0.1, 1), left 300ms cubic-bezier(0.2, 0, 0.1, 1), top 300ms cubic-bezier(0.2, 0, 0.1, 1), font-size 250ms ease, transform 300ms ease'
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

        {/* Temporary Board Size Switch Indicator Overlay */}
        {isResizing && sizeChangeInfo && !reducedMotion && (
          <div
            id="board-size-indicator"
            className="animate-size-badge pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 px-3.5 py-1.5 rounded-full bg-[#1E192B]/90 dark:bg-white/95 text-white dark:text-[#1E192B] text-xs font-black shadow-xl border border-white/20 dark:border-black/10 flex items-center gap-2 backdrop-blur-md"
          >
            <span className="opacity-75 font-mono text-[11px]">
              {sizeChangeInfo.from}×{sizeChangeInfo.from}
            </span>
            <span className="opacity-50 text-[10px]">➔</span>
            <span className="font-extrabold text-[#EDCF72] dark:text-[#6C4AB6]">
              {sizeChangeInfo.to}×{sizeChangeInfo.to} Grid
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
