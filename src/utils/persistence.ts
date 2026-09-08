import { GameMode, GameSnapshot, SavedGameState, Settings, GameStats } from '../types';

const STORAGE_KEY_PREFIX = '2048_';
const ACTIVE_GAME_KEY = `${STORAGE_KEY_PREFIX}active_game_save`;
const MODE_GAME_KEY = (mode: GameMode) => `${STORAGE_KEY_PREFIX}saved_game_${mode}`;
const SETTINGS_KEY = `${STORAGE_KEY_PREFIX}settings`;
const STATS_KEY = `${STORAGE_KEY_PREFIX}stats`;
const BEST_SCORE_KEY = (mode: GameMode) => `${STORAGE_KEY_PREFIX}best_${mode}`;

const CURRENT_SAVE_VERSION = 1;

/**
 * Validates a game matrix structure (ensures non-null, valid rows and cols, numbers).
 */
function isValidMatrix(matrix: unknown, expectedSize?: number): matrix is number[][] {
  if (!Array.isArray(matrix) || matrix.length === 0) return false;
  const rowCount = matrix.length;
  if (expectedSize && rowCount !== expectedSize) return false;
  for (const row of matrix) {
    if (!Array.isArray(row) || row.length !== rowCount) return false;
    for (const val of row) {
      if (typeof val !== 'number' || isNaN(val) || val < 0) return false;
    }
  }
  return true;
}

/**
 * Validates an undo snapshot array.
 */
function isValidUndoStack(stack: unknown): stack is GameSnapshot[] {
  if (!Array.isArray(stack)) return false;
  for (const item of stack) {
    if (
      !item ||
      typeof item !== 'object' ||
      !isValidMatrix((item as GameSnapshot).matrix) ||
      typeof (item as GameSnapshot).score !== 'number' ||
      typeof (item as GameSnapshot).moves !== 'number' ||
      typeof (item as GameSnapshot).elapsedSeconds !== 'number'
    ) {
      return false;
    }
  }
  return true;
}

/**
 * Sanitizes and validates a loaded SavedGameState object.
 */
export function validateSavedGameState(data: unknown): SavedGameState | null {
  if (!data || typeof data !== 'object') return null;
  const obj = data as Record<string, unknown>;

  const validModes: GameMode[] = ['classic', '5x5', 'timed', 'endless', 'daily'];
  const mode = validModes.includes(obj.mode as GameMode) ? (obj.mode as GameMode) : 'classic';
  const expectedSize = mode === '5x5' ? 5 : 4;

  if (!isValidMatrix(obj.matrix, expectedSize)) {
    return null;
  }

  const score = typeof obj.score === 'number' && !isNaN(obj.score) && obj.score >= 0 ? obj.score : 0;
  const bestScore =
    typeof obj.bestScore === 'number' && !isNaN(obj.bestScore) && obj.bestScore >= 0
      ? obj.bestScore
      : score;
  const highestTile =
    typeof obj.highestTile === 'number' && !isNaN(obj.highestTile) && obj.highestTile >= 2
      ? obj.highestTile
      : 2;
  const moves = typeof obj.moves === 'number' && !isNaN(obj.moves) && obj.moves >= 0 ? obj.moves : 0;
  const elapsedSeconds =
    typeof obj.elapsedSeconds === 'number' && !isNaN(obj.elapsedSeconds) && obj.elapsedSeconds >= 0
      ? obj.elapsedSeconds
      : 0;

  const undoStack = isValidUndoStack(obj.undoStack) ? obj.undoStack : [];

  return {
    version: typeof obj.version === 'number' ? obj.version : CURRENT_SAVE_VERSION,
    mode,
    matrix: obj.matrix as number[][],
    score,
    bestScore,
    highestTile,
    moves,
    elapsedSeconds,
    hasWon: Boolean(obj.hasWon),
    keepPlaying: Boolean(obj.keepPlaying),
    isOver: Boolean(obj.isOver),
    undoStack,
    usedUndo: Boolean(obj.usedUndo),
    usedHint: Boolean(obj.usedHint),
    suggestionsRemaining:
      typeof obj.suggestionsRemaining === 'number' && obj.suggestionsRemaining >= 0
        ? obj.suggestionsRemaining
        : 3,
    timestamp: typeof obj.timestamp === 'number' ? obj.timestamp : Date.now(),
    lastSavedFormatted:
      typeof obj.lastSavedFormatted === 'string'
        ? obj.lastSavedFormatted
        : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    rngSeed: typeof obj.rngSeed === 'number' ? obj.rngSeed : undefined,
  };
}

/**
 * Persists the current game state to local storage.
 * Saves to both the global active-game slot and the mode-specific slot.
 */
export function saveGameState(state: SavedGameState): boolean {
  try {
    const payload = JSON.stringify({
      ...state,
      version: CURRENT_SAVE_VERSION,
      timestamp: Date.now(),
      lastSavedFormatted: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    });

    localStorage.setItem(ACTIVE_GAME_KEY, payload);
    localStorage.setItem(MODE_GAME_KEY(state.mode), payload);
    return true;
  } catch (err) {
    console.warn('Failed to save game state to local storage:', err);
    return false;
  }
}

/**
 * Loads the active saved game, prioritizing the most recent active game.
 */
export function loadActiveGameState(): SavedGameState | null {
  try {
    const raw = localStorage.getItem(ACTIVE_GAME_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const validated = validateSavedGameState(parsed);
    if (!validated) {
      console.warn('Corrupted active game state detected. Discarding invalid save.');
      localStorage.removeItem(ACTIVE_GAME_KEY);
      return null;
    }
    return validated;
  } catch (err) {
    console.warn('Error reading active game state:', err);
    return null;
  }
}

/**
 * Loads the saved game for a specific mode.
 */
export function loadModeGameState(mode: GameMode): SavedGameState | null {
  try {
    const raw = localStorage.getItem(MODE_GAME_KEY(mode));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const validated = validateSavedGameState(parsed);
    if (!validated) {
      console.warn(`Corrupted save for mode ${mode}. Discarding invalid save.`);
      localStorage.removeItem(MODE_GAME_KEY(mode));
      return null;
    }
    return validated;
  } catch (err) {
    console.warn(`Error reading save for mode ${mode}:`, err);
    return null;
  }
}

/**
 * Clears the saved game for the active game or a specific mode.
 */
export function clearSavedGame(mode?: GameMode): void {
  try {
    localStorage.removeItem(ACTIVE_GAME_KEY);
    if (mode) {
      localStorage.removeItem(MODE_GAME_KEY(mode));
    }
  } catch (err) {
    console.warn('Error clearing saved game:', err);
  }
}

/**
 * Clears ALL saved games across all modes without touching settings or statistics.
 */
export function clearAllSavedGames(): void {
  try {
    localStorage.removeItem(ACTIVE_GAME_KEY);
    const modes: GameMode[] = ['classic', '5x5', 'timed', 'endless', 'daily'];
    for (const m of modes) {
      localStorage.removeItem(MODE_GAME_KEY(m));
    }
  } catch (err) {
    console.warn('Error clearing all saved games:', err);
  }
}

/**
 * Checks if there is an active saved game that has tangible progress (score > 0 or moves > 0).
 */
export function hasActiveProgress(save: SavedGameState | null): boolean {
  if (!save) return false;
  // A game has progress if score > 0, moves > 0, or not already game-over
  return save.score > 0 || save.moves > 0;
}

/**
 * Formats a saved timestamp for friendly display (e.g., "Saved Today at 3:45 PM", "Saved 2 days ago").
 */
export function formatSaveAge(timestamp: number): string {
  const diffMs = Date.now() - timestamp;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHrs = Math.floor(diffMin / 60);
  const diffDays = Math.floor(diffHrs / 24);

  if (diffSec < 30) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHrs < 24) return `${diffHrs}h ago`;
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  return new Date(timestamp).toLocaleDateString();
}
