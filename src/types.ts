export type GameMode = 'classic' | '5x5' | 'timed' | 'endless' | 'daily';

export type Direction = 0 | 1 | 2 | 3; // 0: Up, 1: Right, 2: Down, 3: Left

export interface TileItem {
  id: string;
  r: number;
  c: number;
  val: number;
  isNew?: boolean;
  isMerged?: boolean;
  isInitial?: boolean;
  cascadeIndex?: number;
}

export interface GameSnapshot {
  matrix: number[][];
  score: number;
  moves: number;
  elapsedSeconds: number;
  rngSeed?: number;
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  score: number;
  maxTile: number;
  moves: number;
  elapsedSeconds: number;
  date: string; // 'YYYY-MM-DD'
  seed: number;
  cleanRun: boolean;
  countryCode: string;
  countryName: string;
  submittedAt: string;
  rank?: number;
  isCurrentPlayer?: boolean;
}

export interface StreakLeaderboardEntry {
  id: string;
  rank?: number;
  playerName: string;
  streakDays: number;
  highestTile: number;
  totalDailyGames: number;
  countryCode: string;
  countryName: string;
  flag: string;
  lastActiveDate: string;
  isCurrentPlayer?: boolean;
}

export interface DailyChallengeState {
  dateStr: string;
  seed: number;
  hasSubmitted: boolean;
  bestScore: number;
  bestRank?: number;
  usedUndo: boolean;
  usedHint: boolean;
}

export interface GameStats {
  played: number;
  won: number;
  highestTile: number;
  totalScore: number;
  totalMoves: number;
}

export interface Achievement {
  id: string;
  title: string;
  desc: string;
  icon: string;
  color: string;
  unlocked: boolean;
  progressText?: string;
}

export type BoardTheme = 'classic' | 'solar-flare';

export interface Settings {
  soundEnabled: boolean;
  colorblindMode: boolean;
  reducedMotion: boolean;
  hapticsEnabled?: boolean;
  boardTheme?: BoardTheme;
}

export interface SavedGameState {
  version: number;
  mode: GameMode;
  matrix: number[][];
  score: number;
  bestScore: number;
  highestTile: number;
  moves: number;
  elapsedSeconds: number;
  hasWon: boolean;
  keepPlaying: boolean;
  isOver: boolean;
  undoStack: GameSnapshot[];
  usedUndo: boolean;
  usedHint: boolean;
  suggestionsRemaining: number;
  timestamp: number;
  lastSavedFormatted?: string;
  rngSeed?: number;
  moveHistory?: MoveRecord[];
}

export interface MoveRecord {
  id: string;
  moveNumber: number;
  direction: Direction;
  scoreDelta: number;
  timestamp: number;
}
