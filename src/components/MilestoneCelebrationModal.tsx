import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Flame, Sparkles, X, Check, ArrowRight, Trophy } from 'lucide-react';
import { BoardTheme } from '../types';
import { sound } from '../utils/sound';

interface MilestoneCelebrationModalProps {
  isOpen: boolean;
  streakDays: number;
  currentTheme: BoardTheme;
  onApplyTheme: (theme: BoardTheme) => void;
  onClose: () => void;
}

interface ConfettiPiece {
  id: number;
  x: number; // -100 to 100
  y: number; // 0 to -160
  rotation: number;
  scale: number;
  color: string;
  delay: number;
  shape: 'rect' | 'circle' | 'pill';
}

const CONFETTI_COLORS = ['#F59E0B', '#FBBF24', '#EF4444', '#EC4899', '#8B5CF6', '#10B981', '#F97316'];

export const MilestoneCelebrationModal: React.FC<MilestoneCelebrationModalProps> = ({
  isOpen,
  streakDays,
  currentTheme,
  onApplyTheme,
  onClose,
}) => {
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);
  const [burstKey, setBurstKey] = useState<number>(0);

  const spawnConfetti = () => {
    const pieces: ConfettiPiece[] = Array.from({ length: 48 }).map((_, idx) => ({
      id: idx,
      x: (Math.random() - 0.5) * 320,
      y: -80 - Math.random() * 240,
      rotation: Math.random() * 720 - 360,
      scale: 0.7 + Math.random() * 0.7,
      color: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
      delay: Math.random() * 0.25,
      shape: idx % 3 === 0 ? 'circle' : idx % 3 === 1 ? 'pill' : 'rect',
    }));
    setConfetti(pieces);
    setBurstKey((k) => k + 1);
  };

  useEffect(() => {
    if (isOpen) {
      sound.playFanfare();
      spawnConfetti();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isSolarFlareActive = currentTheme === 'solar-flare';

  return (
    <AnimatePresence>
      <div
        id="modal-milestone-celebration"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 modal-backdrop overflow-y-auto"
      >
        {/* Floating Confetti Particle Burst */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center">
          {confetti.map((c) => (
            <motion.div
              key={`${burstKey}-${c.id}`}
              initial={{
                x: 0,
                y: 0,
                scale: 0.2,
                rotate: 0,
                opacity: 1,
              }}
              animate={{
                x: c.x * 1.6,
                y: [0, c.y, c.y + 360],
                scale: [0.2, c.scale, c.scale * 0.8],
                rotate: c.rotation,
                opacity: [1, 1, 0],
              }}
              transition={{
                duration: 2.2,
                delay: c.delay,
                ease: [0.25, 1, 0.5, 1],
              }}
              style={{
                backgroundColor: c.color,
                width: c.shape === 'pill' ? 14 : c.shape === 'circle' ? 10 : 10,
                height: c.shape === 'pill' ? 7 : c.shape === 'circle' ? 10 : 12,
                borderRadius: c.shape === 'circle' ? '9999px' : c.shape === 'pill' ? '9999px' : '2px',
                position: 'absolute',
              }}
            />
          ))}
        </div>

        {/* Modal Window */}
        <motion.div
          initial={{ scale: 0.85, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: 'spring', damping: 24, stiffness: 300 }}
          className="relative bg-white dark:bg-[#1E192B] border border-amber-500/40 rounded-3xl w-full max-w-sm p-6 text-center shadow-[0_10px_40px_rgba(245,158,11,0.25)] flex flex-col items-center gap-4 overflow-hidden z-10"
        >
          {/* Subtle Radiant Sunburst Glow */}
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-64 h-64 bg-gradient-to-b from-amber-500/30 to-transparent rounded-full blur-3xl pointer-events-none" />

          {/* Close Button */}
          <button
            id="btn-close-celebration"
            type="button"
            onClick={onClose}
            aria-label="Close celebration modal"
            className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center rounded-xl text-[#7C7067] hover:text-[#4A4038] dark:hover:text-[#F7F5F2] hover:bg-[#F7F5F2] dark:hover:bg-[#2A2338] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Glowing Animated Flame Crest */}
          <div className="relative mt-2">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
              className="absolute -inset-2.5 rounded-full border border-dashed border-amber-500/40 pointer-events-none"
            />
            <motion.div
              initial={{ scale: 0.4 }}
              animate={{ scale: [0.4, 1.15, 1] }}
              transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
              className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 flex items-center justify-center text-white shadow-[0_0_30px_rgba(245,158,11,0.6)] border-2 border-white/60 dark:border-amber-200/40"
            >
              <Flame className="w-11 h-11 fill-white drop-shadow-md" />
            </motion.div>

            {/* Streak Counter Badge */}
            <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 bg-[#4A4038] dark:bg-[#15121E] text-amber-400 border border-amber-500/60 text-[11px] font-extrabold px-3 py-0.5 rounded-full shadow-md whitespace-nowrap">
              {streakDays} DAYS STREAK
            </div>
          </div>

          {/* Title & Celebration Text */}
          <div className="space-y-1 mt-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-[11px] font-extrabold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Milestone Unlocked</span>
            </div>

            <h2 className="text-2xl font-black text-[#4A4038] dark:text-[#F7F5F2] tracking-tight">
              Firestorm Master!
            </h2>

            <p className="text-xs text-[#7C7067] dark:text-[#A89DAF] leading-relaxed max-w-[280px] mx-auto">
              You have completed 7 consecutive days of the Daily Challenge! Your unbroken streak has forged an exclusive new board theme.
            </p>
          </div>

          {/* 7 Consecutive Days Progress Indicator */}
          <div className="w-full bg-[#F7F5F2] dark:bg-[#15121E] border border-[#DDD5CC] dark:border-[#362E48] rounded-xl p-2.5 flex items-center justify-between">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-400 to-amber-500 text-white flex items-center justify-center font-black text-xs shadow-sm border border-amber-300/40">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300">
                  D{i + 1}
                </span>
              </div>
            ))}
          </div>

          {/* Reward Feature Card: Solar Flare Board Theme */}
          <div className="w-full bg-gradient-to-b from-amber-500/10 to-amber-500/5 dark:from-amber-500/15 dark:to-transparent border border-amber-500/30 rounded-2xl p-3.5 flex flex-col items-center gap-3">
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-2 text-left">
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-600 dark:text-amber-300">
                  <Trophy className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-black text-[#4A4038] dark:text-[#F7F5F2] block">
                    Solar Flare Board
                  </span>
                  <span className="text-[10px] text-amber-700 dark:text-amber-300 font-semibold">
                    Unique Molten Gold Theme
                  </span>
                </div>
              </div>
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300">
                UNLOCKED
              </span>
            </div>

            {/* Mini Interactive Preview of the Solar Flare Board */}
            <div className="w-full py-2 px-3 rounded-xl bg-[#FAF6EE] dark:bg-[#25180D] border border-amber-500/30 flex items-center justify-center">
              <div className="tactile-board theme-solar-flare w-36 aspect-square p-1.5 rounded-xl grid grid-cols-3 gap-1 shadow-inner">
                {[2, 4, 8, 16, 32, 64, 128, 512, 2048].map((val) => (
                  <div
                    key={val}
                    className="grid-cell-bg theme-solar-flare rounded-lg flex items-center justify-center text-[10px] font-black text-amber-900 dark:text-amber-100 font-mono-num"
                  >
                    {val}
                  </div>
                ))}
              </div>
            </div>

            <p className="text-[11px] text-[#7C7067] dark:text-[#A89DAF] italic">
              Radiant warm amber surface with molten gold borders and golden cell embers.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="w-full space-y-2 pt-1">
            <button
              id="btn-apply-solar-flare"
              type="button"
              onClick={() => {
                sound.playClick();
                onApplyTheme('solar-flare');
              }}
              className="w-full py-3 px-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-black text-sm rounded-xl shadow-[0_4px_14px_rgba(245,158,11,0.4)] active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSolarFlareActive ? (
                <>
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>Solar Flare Active</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Apply Solar Flare Theme Now</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="flex items-center justify-between gap-2">
              <button
                id="btn-replay-confetti"
                type="button"
                onClick={() => {
                  sound.playFanfare();
                  spawnConfetti();
                }}
                className="py-2 px-3 text-[11px] font-bold text-amber-700 dark:text-amber-300 hover:bg-amber-500/10 rounded-xl transition-colors cursor-pointer"
              >
                🎉 Replay Confetti
              </button>

              <button
                id="btn-dismiss-celebration"
                type="button"
                onClick={onClose}
                className="py-2 px-3 text-[11px] font-semibold text-[#7C7067] dark:text-[#A89DAF] hover:text-[#4A4038] dark:hover:text-[#F7F5F2] transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
