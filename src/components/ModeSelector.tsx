import React from 'react';
import { Share2 } from 'lucide-react';
import { GameMode } from '../types';

interface ModeSelectorProps {
  currentMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  onShare: () => void;
}

export const ModeSelector: React.FC<ModeSelectorProps> = ({
  currentMode,
  onSelectMode,
  onShare,
}) => {
  const modes: Array<{ id: GameMode; label: string }> = [
    { id: 'classic', label: 'Classic' },
    { id: '5x5', label: '5×5 Grid' },
    { id: 'timed', label: 'Timed' },
    { id: 'endless', label: 'Endless' },
    { id: 'daily', label: 'Daily' },
  ];

  return (
    <nav
      id="bottom-mode-nav"
      className="w-full pb-safe z-30 shrink-0 border-t border-[#E5DFD7] dark:border-[#272133] bg-[#F7F5F2] dark:bg-[#15121E] transition-colors"
    >
      <div className="max-w-md mx-auto px-3.5 py-2 flex items-center justify-between gap-2 overflow-x-auto">
        {/* Mode Tabs */}
        <div
          id="mode-selector-tabs"
          className="flex-1 bg-[#EAE4DC] dark:bg-[#1E192B] border border-[#DDD5CC] dark:border-[#362E48] p-1 rounded-xl flex items-center text-[12px] font-semibold whitespace-nowrap overflow-x-auto"
        >
          {modes.map((m) => {
            const isActive = currentMode === m.id;
            return (
              <button
                key={m.id}
                id={`tab-mode-${m.id}`}
                type="button"
                onClick={() => onSelectMode(m.id)}
                className={`min-h-[44px] flex-1 py-1.5 px-2 text-center rounded-lg transition-all cursor-pointer ${
                  isActive
                    ? 'text-white bg-[#6C4AB6] font-bold shadow-xs'
                    : 'text-[#7C7067] dark:text-[#A89DAF] hover:text-[#4A4038] dark:hover:text-[#F7F5F2]'
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        {/* Quick Share Button */}
        <button
          id="btn-quick-share"
          type="button"
          onClick={onShare}
          aria-label="Share current score and progress"
          title="Share Score"
          className="h-11 w-11 bg-white dark:bg-[#1E192B] border border-[#DDD5CC] dark:border-[#362E48] hover:bg-[#EAE4DC] dark:hover:bg-[#282136] active:scale-95 text-[#7C7067] dark:text-[#A89DAF] hover:text-[#4A4038] dark:hover:text-[#F7F5F2] rounded-xl flex items-center justify-center transition-all shrink-0 cursor-pointer shadow-xs"
        >
          <Share2 className="w-5 h-5" />
        </button>
      </div>
    </nav>
  );
};
