import { LeaderboardEntry, StreakLeaderboardEntry } from '../types';
import { getDailyDateString, getDailySeed, seededRandom } from './engine';

const GLOBAL_COUNTRIES = [
  { code: 'US', name: 'United States', flag: '🇺🇸' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'KR', name: 'South Korea', flag: '🇰🇷' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦' },
  { code: 'FR', name: 'France', flag: '🇫🇷' },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺' },
  { code: 'SE', name: 'Sweden', flag: '🇸🇪' },
  { code: 'SG', name: 'Singapore', flag: '🇸🇬' },
  { code: 'NL', name: 'Netherlands', flag: '🇳🇱' },
  { code: 'CH', name: 'Switzerland', flag: '🇨🇭' },
  { code: 'ES', name: 'Spain', flag: '🇪🇸' },
  { code: 'IT', name: 'Italy', flag: '🇮🇹' },
];

const COMPETITOR_NAMES = [
  'AeroPixel',
  'Zenith2048',
  'NexusGlider',
  'GridWizard',
  'Valkyrie_99',
  'CipherShift',
  'TileArchitect',
  'QuantumKnot',
  'Solstice',
  'Kurogane',
  'StarlightCoder',
  'HyperNova',
  'MonoChrome',
  'ApexRunner',
  'PrismSlide',
  'ChronoLogic',
  'EchoPulse',
  'Solaris_X',
  'BinarySurfer',
  'AuroraSky',
  'MatrixMaster',
  'SummitSeeker',
  'Velocity_7',
  'ZenTile',
  'TitanMerge',
];

/**
 * Generates a deterministic benchmark field of worldwide competitors
 * for a specific daily seed so all players globally compete against the exact same field.
 */
export function generateDailyCompetitors(dateStr: string, seed: number): LeaderboardEntry[] {
  const rng = seededRandom(seed ^ 0x5a5a5a5a);
  const entries: LeaderboardEntry[] = [];

  // Pick 18-22 competitors deterministically
  const count = 18 + Math.floor(rng.next() * 5);
  const shuffledNames = [...COMPETITOR_NAMES].sort(() => rng.next() - 0.5);

  // Top score benchmark for the day (ranges between 16,500 and 24,000)
  let currentScore = 16500 + Math.floor(rng.next() * 7500);

  for (let i = 0; i < count; i++) {
    const name = shuffledNames[i % shuffledNames.length];
    const country = GLOBAL_COUNTRIES[Math.floor(rng.next() * GLOBAL_COUNTRIES.length)];

    // Realistic drop in score
    const drop = Math.floor(rng.next() * 900) + 400;
    currentScore = Math.max(3200, currentScore - drop);

    // Calculate max tile corresponding to score
    let maxTile = 512;
    if (currentScore >= 18000) maxTile = 2048;
    else if (currentScore >= 9500) maxTile = 1024;
    else if (currentScore >= 4500) maxTile = 512;
    else maxTile = 256;

    // Realistic moves and time
    const moves = Math.floor(currentScore / (18 + rng.next() * 6));
    const elapsedSeconds = Math.floor(moves * (0.85 + rng.next() * 0.45));
    const cleanRun = rng.next() > 0.28; // ~72% clean runs

    entries.push({
      id: `bot-${dateStr}-${i}-${name}`,
      playerName: name,
      score: currentScore,
      maxTile,
      moves,
      elapsedSeconds,
      date: dateStr,
      seed,
      cleanRun,
      countryCode: country.code,
      countryName: country.name,
      submittedAt: new Date(Date.now() - (i * 1800000 + Math.floor(rng.next() * 600000))).toISOString(),
    });
  }

  return entries;
}

/**
 * Gets or initializes player's display nickname
 */
export function getStoredPlayerName(): string {
  try {
    const saved = localStorage.getItem('2048_player_name');
    if (saved && saved.trim()) return saved.trim();
  } catch {
    // ignore
  }
  return 'Player_' + Math.floor(1000 + Math.random() * 9000);
}

export function setStoredPlayerName(name: string): void {
  try {
    localStorage.setItem('2048_player_name', name.trim());
  } catch {
    // ignore
  }
}

/**
 * Get submissions saved by the current user for a specific date
 */
function getUserDailySubmissions(dateStr: string): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(`2048_daily_user_${dateStr}`);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // ignore
  }
  return [];
}

function saveUserDailySubmissions(dateStr: string, entries: LeaderboardEntry[]): void {
  try {
    localStorage.setItem(`2048_daily_user_${dateStr}`, JSON.stringify(entries));
  } catch {
    // ignore
  }
}

/**
 * Fetches the combined, sorted Global Leaderboard for a given date
 */
export function getLeaderboardForDate(dateStr: string = getDailyDateString()): {
  entries: LeaderboardEntry[];
  userBestEntry: LeaderboardEntry | null;
  seed: number;
} {
  const seed = getDailySeed(dateStr);
  const baseCompetitors = generateDailyCompetitors(dateStr, seed);
  const userEntries = getUserDailySubmissions(dateStr);

  // Combine and sort
  const combined: LeaderboardEntry[] = [...userEntries, ...baseCompetitors];

  // Sort descending by score, tie-break by moves (fewer is better), then time (faster is better)
  combined.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.moves !== b.moves) return a.moves - b.moves;
    return a.elapsedSeconds - b.elapsedSeconds;
  });

  // Assign 1-based ranks
  let userBest: LeaderboardEntry | null = null;
  combined.forEach((entry, idx) => {
    entry.rank = idx + 1;
    if (entry.isCurrentPlayer) {
      if (!userBest || entry.score > userBest.score) {
        userBest = entry;
      }
    }
  });

  return {
    entries: combined,
    userBestEntry: userBest,
    seed,
  };
}

/**
 * Submit player's daily challenge score to the Global Leaderboard
 */
export function submitDailyChallengeScore(params: {
  playerName: string;
  score: number;
  maxTile: number;
  moves: number;
  elapsedSeconds: number;
  dateStr?: string;
  cleanRun: boolean;
}): {
  entry: LeaderboardEntry;
  rank: number;
  totalCompetitors: number;
  percentile: number;
  isNewBest: boolean;
} {
  const dateStr = params.dateStr || getDailyDateString();
  const seed = getDailySeed(dateStr);

  setStoredPlayerName(params.playerName);

  const newEntry: LeaderboardEntry = {
    id: `user-${dateStr}-${Date.now()}`,
    playerName: params.playerName.trim() || 'Anonymous Player',
    score: params.score,
    maxTile: params.maxTile,
    moves: params.moves,
    elapsedSeconds: params.elapsedSeconds,
    date: dateStr,
    seed,
    cleanRun: params.cleanRun,
    countryCode: 'GLOBAL',
    countryName: 'Worldwide',
    submittedAt: new Date().toISOString(),
    isCurrentPlayer: true,
  };

  const existing = getUserDailySubmissions(dateStr);
  const prevBestScore = existing.reduce((max, e) => Math.max(max, e.score), 0);
  const isNewBest = params.score > prevBestScore;

  // Replace or add to user submissions
  const updatedUserEntries = [...existing.filter(e => e.score > params.score), newEntry];
  saveUserDailySubmissions(dateStr, updatedUserEntries);

  // Re-calculate ranks
  const { entries } = getLeaderboardForDate(dateStr);
  const rankedEntry = entries.find(e => e.id === newEntry.id) || newEntry;
  const rank = rankedEntry.rank || 1;
  const totalCompetitors = entries.length;
  const percentile = Math.max(1, Math.round(((totalCompetitors - rank + 1) / totalCompetitors) * 100));

  return {
    entry: rankedEntry,
    rank,
    totalCompetitors,
    percentile,
    isNewBest,
  };
}

/**
 * Countdown to next 00:00 UTC Daily Challenge reset
 */
export function getTimeUntilNextDaily(): {
  hours: number;
  minutes: number;
  seconds: number;
  formatted: string;
} {
  const now = new Date();
  const nextUtc = new Date(Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
    0, 0, 0, 0
  ));
  const diffMs = Math.max(0, nextUtc.getTime() - now.getTime());

  const totalSecs = Math.floor(diffMs / 1000);
  const hours = Math.floor(totalSecs / 3600);
  const minutes = Math.floor((totalSecs % 3600) / 60);
  const seconds = totalSecs % 60;

  const formatted = `${hours}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;

  return { hours, minutes, seconds, formatted };
}

/**
 * Formats a date string 'YYYY-MM-DD' into a human friendly display
 */
export function formatDailyDate(dateStr: string): string {
  try {
    const [y, m, d] = dateStr.split('-').map(Number);
    const date = new Date(Date.UTC(y, m - 1, d));
    return date.toLocaleDateString('en-US', {
      timeZone: 'UTC',
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export interface StreakLeaderboardResponse {
  entries: StreakLeaderboardEntry[];
  userEntry: StreakLeaderboardEntry;
  userRank: number;
  totalCompetitors: number;
}

const GLOBAL_STREAK_COMPETITORS: Array<{
  name: string;
  countryCode: string;
  countryName: string;
  flag: string;
  streakDays: number;
  highestTile: number;
  totalDailyGames: number;
}> = [
  { name: 'Zenith2048', countryCode: 'JP', countryName: 'Japan', flag: '🇯🇵', streakDays: 42, highestTile: 2048, totalDailyGames: 68 },
  { name: 'AeroPixel', countryCode: 'US', countryName: 'United States', flag: '🇺🇸', streakDays: 38, highestTile: 2048, totalDailyGames: 52 },
  { name: 'CipherShift', countryCode: 'DE', countryName: 'Germany', flag: '🇩🇪', streakDays: 35, highestTile: 2048, totalDailyGames: 49 },
  { name: 'GridWizard', countryCode: 'GB', countryName: 'United Kingdom', flag: '🇬🇧', streakDays: 31, highestTile: 1024, totalDailyGames: 44 },
  { name: 'Solaris_X', countryCode: 'KR', countryName: 'South Korea', flag: '🇰🇷', streakDays: 28, highestTile: 2048, totalDailyGames: 41 },
  { name: 'NexusGlider', countryCode: 'CA', countryName: 'Canada', flag: '🇨🇦', streakDays: 24, highestTile: 1024, totalDailyGames: 37 },
  { name: 'Valkyrie_99', countryCode: 'SE', countryName: 'Sweden', flag: '🇸🇪', streakDays: 21, highestTile: 2048, totalDailyGames: 32 },
  { name: 'TitanMerge', countryCode: 'AU', countryName: 'Australia', flag: '🇦🇺', streakDays: 19, highestTile: 1024, totalDailyGames: 29 },
  { name: 'QuantumKnot', countryCode: 'FR', countryName: 'France', flag: '🇫🇷', streakDays: 16, highestTile: 1024, totalDailyGames: 25 },
  { name: 'Kurogane', countryCode: 'JP', countryName: 'Japan', flag: '🇯🇵', streakDays: 14, highestTile: 1024, totalDailyGames: 22 },
  { name: 'TileArchitect', countryCode: 'CH', countryName: 'Switzerland', flag: '🇨🇭', streakDays: 12, highestTile: 512, totalDailyGames: 19 },
  { name: 'HyperNova', countryCode: 'BR', countryName: 'Brazil', flag: '🇧🇷', streakDays: 10, highestTile: 512, totalDailyGames: 17 },
  { name: 'PrismSlide', countryCode: 'NL', countryName: 'Netherlands', flag: '🇳🇱', streakDays: 8, highestTile: 512, totalDailyGames: 14 },
  { name: 'ChronoLogic', countryCode: 'SG', countryName: 'Singapore', flag: '🇸🇬', streakDays: 7, highestTile: 1024, totalDailyGames: 12 },
  { name: 'EchoPulse', countryCode: 'ES', countryName: 'Spain', flag: '🇪🇸', streakDays: 6, highestTile: 512, totalDailyGames: 10 },
  { name: 'Solstice', countryCode: 'IT', countryName: 'Italy', flag: '🇮🇹', streakDays: 5, highestTile: 512, totalDailyGames: 9 },
  { name: 'AuroraSky', countryCode: 'US', countryName: 'United States', flag: '🇺🇸', streakDays: 4, highestTile: 512, totalDailyGames: 7 },
  { name: 'BinarySurfer', countryCode: 'CA', countryName: 'Canada', flag: '🇨🇦', streakDays: 2, highestTile: 256, totalDailyGames: 5 },
  { name: 'MatrixMaster', countryCode: 'DE', countryName: 'Germany', flag: '🇩🇪', streakDays: 1, highestTile: 256, totalDailyGames: 3 },
];

/**
 * Gets the simulated Streak Leaderboard, merging the current player's streak
 */
export function getStreakLeaderboard(userStreakDays: number = 3): StreakLeaderboardResponse {
  const playerName = getStoredPlayerName();
  const today = getDailyDateString();

  const userEntry: StreakLeaderboardEntry = {
    id: 'user-active-streak',
    playerName: playerName || 'Player',
    streakDays: userStreakDays,
    highestTile: 2048,
    totalDailyGames: Math.max(userStreakDays, 3),
    countryCode: 'GLOBAL',
    countryName: 'Worldwide',
    flag: '🌍',
    lastActiveDate: today,
    isCurrentPlayer: true,
  };

  const entries: StreakLeaderboardEntry[] = GLOBAL_STREAK_COMPETITORS.map((c, i) => ({
    id: `competitor-streak-${i}-${c.name}`,
    playerName: c.name,
    streakDays: c.streakDays,
    highestTile: c.highestTile,
    totalDailyGames: c.totalDailyGames,
    countryCode: c.countryCode,
    countryName: c.countryName,
    flag: c.flag,
    lastActiveDate: today,
    isCurrentPlayer: false,
  }));

  entries.push(userEntry);

  // Sort descending by streakDays, then by highestTile, then by totalDailyGames
  entries.sort((a, b) => {
    if (b.streakDays !== a.streakDays) return b.streakDays - a.streakDays;
    if (b.highestTile !== a.highestTile) return b.highestTile - a.highestTile;
    return b.totalDailyGames - a.totalDailyGames;
  });

  // Assign ranks
  let userRank = 1;
  entries.forEach((entry, idx) => {
    entry.rank = idx + 1;
    if (entry.isCurrentPlayer) {
      userRank = entry.rank;
    }
  });

  return {
    entries,
    userEntry,
    userRank,
    totalCompetitors: entries.length,
  };
}

/**
 * Simulated asynchronous API fetch for Streak Leaderboard
 */
export async function fetchStreakLeaderboard(userStreakDays: number = 3): Promise<StreakLeaderboardResponse> {
  // Simulate standard network roundtrip latency (120ms)
  await new Promise((resolve) => setTimeout(resolve, 120));
  return getStreakLeaderboard(userStreakDays);
}
