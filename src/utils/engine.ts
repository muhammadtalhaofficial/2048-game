import { Direction, TileItem } from '../types';

export function slideAndMergeLine(line: number[]): {
  line: number[];
  scoreDelta: number;
  moved: boolean;
  mergedIndices: number[];
} {
  const size = line.length;
  const filtered = line.filter(v => v !== 0);
  const newLine: number[] = [];
  const mergedIndices: number[] = [];
  let scoreDelta = 0;

  let i = 0;
  while (i < filtered.length) {
    if (i + 1 < filtered.length && filtered[i] === filtered[i + 1]) {
      const mergedVal = filtered[i] * 2;
      newLine.push(mergedVal);
      scoreDelta += mergedVal;
      mergedIndices.push(newLine.length - 1);
      i += 2;
    } else {
      newLine.push(filtered[i]);
      i += 1;
    }
  }

  while (newLine.length < size) {
    newLine.push(0);
  }

  let moved = false;
  for (let j = 0; j < size; j++) {
    if (newLine[j] !== line[j]) {
      moved = true;
      break;
    }
  }

  return { line: newLine, scoreDelta, moved, mergedIndices };
}

export function executeMove(
  matrix: number[][],
  direction: Direction
): {
  matrix: number[][];
  moved: boolean;
  scoreDelta: number;
  maxMergedVal: number;
  mergedCoords: Array<{ r: number; c: number }>;
} {
  const size = matrix.length;
  let moved = false;
  let totalScoreDelta = 0;
  let maxMergedVal = 0;
  const newMatrix = Array.from({ length: size }, () => Array(size).fill(0));
  const mergedCoords: Array<{ r: number; c: number }> = [];

  if (direction === 3) {
    // Left
    for (let r = 0; r < size; r++) {
      const res = slideAndMergeLine(matrix[r]);
      newMatrix[r] = res.line;
      if (res.moved) moved = true;
      totalScoreDelta += res.scoreDelta;
      res.mergedIndices.forEach(colIdx => {
        const val = res.line[colIdx];
        maxMergedVal = Math.max(maxMergedVal, val);
        mergedCoords.push({ r, c: colIdx });
      });
    }
  } else if (direction === 1) {
    // Right
    for (let r = 0; r < size; r++) {
      const rev = [...matrix[r]].reverse();
      const res = slideAndMergeLine(rev);
      const normalLine = res.line.reverse();
      newMatrix[r] = normalLine;
      if (res.moved) moved = true;
      totalScoreDelta += res.scoreDelta;
      res.mergedIndices.forEach(idxInRev => {
        const colIdx = size - 1 - idxInRev;
        const val = newMatrix[r][colIdx];
        maxMergedVal = Math.max(maxMergedVal, val);
        mergedCoords.push({ r, c: colIdx });
      });
    }
  } else if (direction === 0) {
    // Up
    for (let c = 0; c < size; c++) {
      const col: number[] = [];
      for (let r = 0; r < size; r++) col.push(matrix[r][c]);
      const res = slideAndMergeLine(col);
      for (let r = 0; r < size; r++) newMatrix[r][c] = res.line[r];
      if (res.moved) moved = true;
      totalScoreDelta += res.scoreDelta;
      res.mergedIndices.forEach(rowIdx => {
        const val = res.line[rowIdx];
        maxMergedVal = Math.max(maxMergedVal, val);
        mergedCoords.push({ r: rowIdx, c });
      });
    }
  } else if (direction === 2) {
    // Down
    for (let c = 0; c < size; c++) {
      const col: number[] = [];
      for (let r = size - 1; r >= 0; r--) col.push(matrix[r][c]);
      const res = slideAndMergeLine(col);
      const normalCol = res.line.reverse();
      for (let r = 0; r < size; r++) newMatrix[r][c] = normalCol[r];
      if (res.moved) moved = true;
      totalScoreDelta += res.scoreDelta;
      res.mergedIndices.forEach(idxInRev => {
        const rowIdx = size - 1 - idxInRev;
        const val = newMatrix[rowIdx][c];
        maxMergedVal = Math.max(maxMergedVal, val);
        mergedCoords.push({ r: rowIdx, c });
      });
    }
  }

  return {
    matrix: newMatrix,
    moved,
    scoreDelta: totalScoreDelta,
    maxMergedVal,
    mergedCoords,
  };
}

export function getEmptyCells(matrix: number[][]): Array<{ r: number; c: number }> {
  const empty: Array<{ r: number; c: number }> = [];
  const size = matrix.length;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (matrix[r][c] === 0) {
        empty.push({ r, c });
      }
    }
  }
  return empty;
}

export function isGameOver(matrix: number[][]): boolean {
  const size = matrix.length;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const val = matrix[r][c];
      if (val === 0) return false;
      if (r + 1 < size && matrix[r + 1][c] === val) return false;
      if (c + 1 < size && matrix[r][c + 1] === val) return false;
    }
  }
  return true;
}

export function getMaxTile(matrix: number[][]): number {
  let max = 0;
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix[r].length; c++) {
      if (matrix[r][c] > max) max = matrix[r][c];
    }
  }
  return max;
}

export function getDailyDateString(offsetDays: number = 0): string {
  const d = new Date();
  if (offsetDays !== 0) {
    d.setUTCDate(d.getUTCDate() + offsetDays);
  }
  return d.toISOString().slice(0, 10);
}

export function getDailySeed(dateStr?: string): number {
  const str = dateStr || getDailyDateString();
  let h = 2166136261 >>> 0; // FNV-1a 32-bit offset basis
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h === 0 ? 1 : h;
}

export function seededRandom(seed: number): {
  next: () => number;
  currentSeed: () => number;
  setSeed: (s: number) => void;
} {
  let s = (seed >>> 0) || 1;
  return {
    next: () => {
      // Mulberry32 generator: excellent 32-bit state distribution
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    currentSeed: () => s,
    setSeed: (newSeed: number) => {
      s = (newSeed >>> 0) || 1;
    },
  };
}

export function getTileStyle(val: number, is5x5: boolean = false): {
  bg: string;
  textColor: string;
  fontSize: string;
  glow?: string;
  symbol?: string;
} {
  const fontSizes = is5x5
    ? {
        lg: 'text-lg sm:text-xl font-extrabold',
        md: 'text-sm sm:text-base font-bold',
        sm: 'text-xs sm:text-sm font-bold',
        xs: 'text-[10px] sm:text-xs font-semibold',
      }
    : {
        lg: 'text-3xl sm:text-4xl font-extrabold',
        md: 'text-2xl sm:text-3xl font-extrabold',
        sm: 'text-lg sm:text-2xl font-bold',
        xs: 'text-base sm:text-lg font-bold',
      };

  switch (val) {
    case 2:
      return {
        bg: 'bg-[#EEE4DA]',
        textColor: 'text-[#4A4038]',
        fontSize: fontSizes.lg,
        symbol: '●',
      };
    case 4:
      return {
        bg: 'bg-[#E8D8C3]',
        textColor: 'text-[#4A4038]',
        fontSize: fontSizes.lg,
        symbol: '■',
      };
    case 8:
      return {
        bg: 'bg-[#F2B179]',
        textColor: 'text-white',
        fontSize: fontSizes.lg,
        symbol: '▲',
      };
    case 16:
      return {
        bg: 'bg-[#F59563]',
        textColor: 'text-white',
        fontSize: fontSizes.lg,
        symbol: '◆',
      };
    case 32:
      return {
        bg: 'bg-[#F67C5F]',
        textColor: 'text-white',
        fontSize: fontSizes.lg,
        symbol: '⬟',
      };
    case 64:
      return {
        bg: 'bg-[#F65E3B]',
        textColor: 'text-white',
        fontSize: fontSizes.lg,
        symbol: '★',
      };
    case 128:
      return {
        bg: 'bg-[#EDCF72]',
        textColor: 'text-white',
        fontSize: fontSizes.md,
        glow: 'shadow-[0_2px_8px_rgba(237,207,114,0.4)]',
        symbol: '⬢',
      };
    case 256:
      return {
        bg: 'bg-[#EDCC61]',
        textColor: 'text-white',
        fontSize: fontSizes.md,
        glow: 'shadow-[0_2px_10px_rgba(237,204,97,0.45)]',
        symbol: '✦',
      };
    case 512:
      return {
        bg: 'bg-[#EDC850]',
        textColor: 'text-white',
        fontSize: fontSizes.md,
        glow: 'shadow-[0_3px_12px_rgba(237,200,80,0.5)]',
        symbol: '❖',
      };
    case 1024:
      return {
        bg: 'bg-[#E8B923]',
        textColor: 'text-white',
        fontSize: fontSizes.sm,
        glow: 'shadow-[0_3px_16px_rgba(232,185,35,0.55)] ring-1 ring-amber-200/40',
        symbol: '👑',
      };
    case 2048:
      return {
        bg: 'bg-[#DFAF00]',
        textColor: 'text-white',
        fontSize: fontSizes.sm,
        glow: 'shadow-[0_4px_20px_rgba(223,175,0,0.6)] ring-1 ring-amber-100/60',
        symbol: '💎',
      };
    case 4096:
      return {
        bg: 'bg-[#6C4AB6]',
        textColor: 'text-white',
        fontSize: fontSizes.sm,
        glow: 'shadow-[0_4px_20px_rgba(108,74,182,0.6)] ring-1 ring-purple-300/50',
        symbol: '⚡',
      };
    case 8192:
      return {
        bg: 'bg-[#5A38A0]',
        textColor: 'text-white',
        fontSize: fontSizes.sm,
        glow: 'shadow-[0_4px_22px_rgba(90,56,160,0.65)] ring-1 ring-purple-200/40',
        symbol: '🌌',
      };
    case 16384:
      return {
        bg: 'bg-[#4A288E]',
        textColor: 'text-white',
        fontSize: fontSizes.xs,
        glow: 'shadow-[0_4px_24px_rgba(74,40,142,0.7)] ring-1 ring-purple-200/30',
        symbol: '🪐',
      };
    case 32768:
      return {
        bg: 'bg-[#3A197C]',
        textColor: 'text-white',
        fontSize: fontSizes.xs,
        glow: 'shadow-[0_4px_26px_rgba(58,25,124,0.75)]',
        symbol: '🌟',
      };
    default:
      return {
        bg: 'bg-[#2C0C6B]',
        textColor: 'text-white',
        fontSize: fontSizes.xs,
        glow: 'shadow-[0_4px_28px_rgba(44,12,107,0.8)]',
        symbol: '✨',
      };
  }
}
