import { Direction } from '../types';
import { executeMove, getEmptyCells, isGameOver } from './engine';

export interface MoveSuggestion {
  direction: Direction;
  directionName: 'UP' | 'RIGHT' | 'DOWN' | 'LEFT';
  arrow: string;
  score: number;
  reason: string;
}

/**
 * Gradient/snake weight matrices for heuristic evaluation.
 * Evaluates in all 4 rotations and reflections to support building in any corner.
 */
function generateSnakeMatrix(size: number): number[][] {
  const m = Array.from({ length: size }, () => Array(size).fill(0));
  let val = Math.pow(2, size * size);
  for (let r = 0; r < size; r++) {
    if (r % 2 === 0) {
      for (let c = 0; c < size; c++) {
        m[r][c] = val;
        val /= 2;
      }
    } else {
      for (let c = size - 1; c >= 0; c--) {
        m[r][c] = val;
        val /= 2;
      }
    }
  }
  return m;
}

/**
 * Rotate matrix 90 degrees clockwise
 */
function rotateMatrix(mat: number[][]): number[][] {
  const n = mat.length;
  const res = Array.from({ length: n }, () => Array(n).fill(0));
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      res[c][n - 1 - r] = mat[r][c];
    }
  }
  return res;
}

/**
 * Flip matrix horizontally
 */
function flipMatrix(mat: number[][]): number[][] {
  const n = mat.length;
  const res = Array.from({ length: n }, () => Array(n).fill(0));
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      res[r][n - 1 - c] = mat[r][c];
    }
  }
  return res;
}

/**
 * Generates all 8 symmetries of the snake gradient matrix
 */
function getGradientSymmetries(size: number): number[][][] {
  const base = generateSnakeMatrix(size);
  const symmetries: number[][][] = [];
  let cur = base;
  for (let i = 0; i < 4; i++) {
    symmetries.push(cur);
    symmetries.push(flipMatrix(cur));
    cur = rotateMatrix(cur);
  }
  return symmetries;
}

// Cache symmetries for standard board sizes
const CACHED_SYMMETRIES: Record<number, number[][][]> = {
  4: getGradientSymmetries(4),
  5: getGradientSymmetries(5),
};

/**
 * Heuristic evaluation function for 2048:
 * 1. Monotonicity & Snake gradient: favors high tiles ordered smoothly toward a corner.
 * 2. Empty cell count: essential for longevity and avoiding deadlock.
 * 3. Merge potential: reward adjacent identical tiles.
 * 4. Smoothness: penalize large differences between neighboring tiles.
 */
function evaluateBoard(matrix: number[][]): number {
  const size = matrix.length;
  const symmetries = CACHED_SYMMETRIES[size] || getGradientSymmetries(size);

  // 1. Snake gradient score (max over all 8 corner orientations)
  let maxGradientScore = 0;
  for (const sym of symmetries) {
    let score = 0;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        score += matrix[r][c] * sym[r][c];
      }
    }
    if (score > maxGradientScore) {
      maxGradientScore = score;
    }
  }

  // Normalize gradient score
  const gradientWeight = 1.0;
  const normalizedGradient = (maxGradientScore / Math.pow(2, size * size)) * 10;

  // 2. Empty cells bonus (exponential/log bonus)
  const emptyCells = getEmptyCells(matrix);
  const emptyBonus = emptyCells.length * 500;

  // 3. Merge potential & smoothness
  let mergeBonus = 0;
  let smoothnessPenalty = 0;

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const val = matrix[r][c];
      if (val === 0) continue;

      const logVal = Math.log2(val);

      // Horizontal neighbor
      if (c + 1 < size && matrix[r][c + 1] !== 0) {
        const nextLog = Math.log2(matrix[r][c + 1]);
        if (val === matrix[r][c + 1]) {
          mergeBonus += val * 4;
        } else {
          smoothnessPenalty += Math.abs(logVal - nextLog) * 15;
        }
      }

      // Vertical neighbor
      if (r + 1 < size && matrix[r + 1][c] !== 0) {
        const nextLog = Math.log2(matrix[r + 1][c]);
        if (val === matrix[r + 1][c]) {
          mergeBonus += val * 4;
        } else {
          smoothnessPenalty += Math.abs(logVal - nextLog) * 15;
        }
      }
    }
  }

  return normalizedGradient * gradientWeight + emptyBonus + mergeBonus - smoothnessPenalty;
}

/**
 * Minimax with Alpha-Beta Pruning:
 * - MAX node: player picks direction (Up, Right, Down, Left) to maximize evaluation.
 * - MIN node: adversary places a tile (2 or 4) in an empty cell to minimize evaluation.
 */
function minimax(
  matrix: number[][],
  depth: number,
  isMax: boolean,
  alpha: number,
  beta: number,
  startTime: number,
  timeLimitMs: number
): number {
  // Check time limit to prevent UI stutter
  if (Date.now() - startTime > timeLimitMs) {
    return evaluateBoard(matrix);
  }

  if (depth === 0 || isGameOver(matrix)) {
    return evaluateBoard(matrix);
  }

  if (isMax) {
    let maxEval = -Infinity;
    const directions: Direction[] = [0, 1, 2, 3];

    for (const dir of directions) {
      const sim = executeMove(matrix, dir);
      if (!sim.moved) continue;

      const score = minimax(sim.matrix, depth - 1, false, alpha, beta, startTime, timeLimitMs);
      maxEval = Math.max(maxEval, score);
      alpha = Math.max(alpha, score);
      if (beta <= alpha) {
        break; // Beta cut-off
      }
    }

    return maxEval === -Infinity ? evaluateBoard(matrix) : maxEval;
  } else {
    // MIN node: computer places a tile (2 with 90% weight, 4 with 10% weight, worst case)
    let minEval = Infinity;
    const empty = getEmptyCells(matrix);
    if (empty.length === 0) {
      return evaluateBoard(matrix);
    }

    // Heuristic candidate pruning: if many empty cells, evaluate only the most critical ones
    // to keep minimax tree responsive
    let candidateCells = empty;
    if (empty.length > 5) {
      // Pick corner/edge cells and central ones
      candidateCells = empty.slice(0, 5);
    }

    for (const cell of candidateCells) {
      // Test tile 2 (most common)
      matrix[cell.r][cell.c] = 2;
      const eval2 = minimax(matrix, depth - 1, true, alpha, beta, startTime, timeLimitMs);
      matrix[cell.r][cell.c] = 0;

      minEval = Math.min(minEval, eval2);
      beta = Math.min(beta, eval2);
      if (beta <= alpha) break;

      // In deeper search, also consider tile 4
      if (depth >= 2) {
        matrix[cell.r][cell.c] = 4;
        const eval4 = minimax(matrix, depth - 1, true, alpha, beta, startTime, timeLimitMs);
        matrix[cell.r][cell.c] = 0;

        minEval = Math.min(minEval, eval4);
        beta = Math.min(beta, eval4);
        if (beta <= alpha) break;
      }
    }

    return minEval;
  }
}

/**
 * Calculates the next best move using Minimax algorithm with alpha-beta pruning.
 */
export function calculateBestMove(
  matrix: number[][],
  depth: number = 3
): MoveSuggestion | null {
  const directions: Direction[] = [0, 1, 2, 3];
  let bestDirection: Direction | null = null;
  let bestScore = -Infinity;
  let bestSimInfo: { scoreDelta: number; maxMergedVal: number; emptyCount: number } | null = null;

  const startTime = Date.now();
  const timeLimitMs = 120; // 120ms max

  let alpha = -Infinity;
  const beta = Infinity;

  // Evaluate each valid move
  for (const dir of directions) {
    const sim = executeMove(matrix, dir);
    if (!sim.moved) continue;

    // Run minimax for opponent response
    const moveScore = minimax(
      sim.matrix,
      depth - 1,
      false,
      alpha,
      beta,
      startTime,
      timeLimitMs
    );

    if (moveScore > bestScore) {
      bestScore = moveScore;
      bestDirection = dir;
      bestSimInfo = {
        scoreDelta: sim.scoreDelta,
        maxMergedVal: sim.maxMergedVal,
        emptyCount: getEmptyCells(sim.matrix).length,
      };
    }

    alpha = Math.max(alpha, moveScore);
  }

  if (bestDirection === null) {
    return null;
  }

  const directionNames: Record<Direction, 'UP' | 'RIGHT' | 'DOWN' | 'LEFT'> = {
    0: 'UP',
    1: 'RIGHT',
    2: 'DOWN',
    3: 'LEFT',
  };

  const arrowSymbols: Record<Direction, string> = {
    0: '↑',
    1: '→',
    2: '↓',
    3: '←',
  };

  // Generate contextual reason for this recommendation
  let reason = 'Optimizes board layout and merges';
  if (bestSimInfo) {
    if (bestSimInfo.scoreDelta > 0 && bestSimInfo.maxMergedVal >= 64) {
      reason = `Merges into ${bestSimInfo.maxMergedVal} (+${bestSimInfo.scoreDelta} pts)`;
    } else if (bestSimInfo.scoreDelta > 0) {
      reason = `Synthesizes tiles for +${bestSimInfo.scoreDelta} pts`;
    } else if (bestSimInfo.emptyCount >= 4) {
      reason = `Maximizes open space (${bestSimInfo.emptyCount} empty cells)`;
    } else {
      reason = 'Preserves corner hierarchy & avoids deadlock';
    }
  }

  return {
    direction: bestDirection,
    directionName: directionNames[bestDirection],
    arrow: arrowSymbols[bestDirection],
    score: Math.round(bestScore),
    reason,
  };
}
