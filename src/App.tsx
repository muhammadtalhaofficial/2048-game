import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameMode, Direction, TileItem, GameSnapshot, GameStats, Achievement, Settings, MoveRecord } from './types';
import {
  executeMove,
  getEmptyCells,
  isGameOver,
  getMaxTile,
  getDailySeed,
  getDailyDateString,
  seededRandom,
} from './utils/engine';
import { calculateBestMove, MoveSuggestion } from './utils/minimax';
import { sound } from './utils/sound';
import { haptics } from './utils/haptics';
import { triggerVictoryConfetti } from './utils/confetti';
import { Header } from './components/Header';
import { ScoreBoard } from './components/ScoreBoard';
import { ActionBar } from './components/ActionBar';
import { GameBoard } from './components/GameBoard';
import { DPadControls } from './components/DPadControls';
import { ModeSelector } from './components/ModeSelector';
import {
  GameOverModal,
  VictoryModal,
  StatsModal,
  SettingsModal,
  ConfirmModal,
} from './components/Modals';
import { DailyChallengeBanner } from './components/DailyChallengeBanner';
import { LeaderboardModal } from './components/LeaderboardModal';
import { submitDailyChallengeScore, getStoredPlayerName } from './utils/leaderboard';
import { Toast } from './components/Toast';
import {
  saveGameState,
  loadActiveGameState,
  loadModeGameState,
  clearSavedGame,
  hasActiveProgress,
} from './utils/persistence';
import { SavedGameState } from './types';
import { ContinueGameBanner } from './components/ContinueGameBanner';

export default function App() {
  const [mode, setMode] = useState<GameMode>('classic');
  const size = mode === '5x5' ? 5 : 4;

  const [matrix, setMatrix] = useState<number[][]>(() =>
    Array.from({ length: 4 }, () => Array(4).fill(0))
  );
  const [tiles, setTiles] = useState<TileItem[]>([]);
  const [score, setScore] = useState<number>(0);
  const [bestScore, setBestScore] = useState<number>(0);
  const [scoreDelta, setScoreDelta] = useState<number | null>(null);
  const [moves, setMoves] = useState<number>(0);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  const [hasWon, setHasWon] = useState<boolean>(false);
  const [keepPlaying, setKeepPlaying] = useState<boolean>(false);
  const [isOver, setIsOver] = useState<boolean>(false);

  const [undoStack, setUndoStack] = useState<GameSnapshot[]>([]);
  const [usedUndo, setUsedUndo] = useState<boolean>(false);
  const [usedHint, setUsedHint] = useState<boolean>(false);
  const [suggestionsRemaining, setSuggestionsRemaining] = useState<number>(3);
  const [activeSuggestion, setActiveSuggestion] = useState<MoveSuggestion | null>(null);
  const [isSuggesting, setIsSuggesting] = useState<boolean>(false);
  const [isDark, setIsDark] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(sound.isMuted());
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Persistent save & resume banner state
  const [showContinueBanner, setShowContinueBanner] = useState<boolean>(false);
  const [savedGameNotice, setSavedGameNotice] = useState<{
    score: number;
    mode: GameMode;
    moves: number;
    highestTile: number;
    timestamp: number;
  } | null>(null);
  const gameStateRef = useRef<SavedGameState | null>(null);

  // Modals state
  const [showGameOver, setShowGameOver] = useState<boolean>(false);
  const [showWin, setShowWin] = useState<boolean>(false);
  const [showStats, setShowStats] = useState<boolean>(false);
  const [statsInitialTab, setStatsInitialTab] = useState<'overview' | 'moves' | 'streak'>('overview');
  const [showSettings, setShowSettings] = useState<boolean>(false);

  // Move History (tracks last 20 moves played)
  const [moveHistory, setMoveHistory] = useState<MoveRecord[]>(() => {
    try {
      const saved = localStorage.getItem('2048_move_history');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.slice(0, 20);
      }
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem('2048_move_history', JSON.stringify(moveHistory.slice(0, 20)));
    } catch {
      // ignore
    }
  }, [moveHistory]);
  const [showConfirmRestart, setShowConfirmRestart] = useState<boolean>(false);
  const [showLeaderboard, setShowLeaderboard] = useState<boolean>(false);
  const [leaderboardInitialTab, setLeaderboardInitialTab] = useState<'daily' | 'streak'>('daily');

  // Streak & Settings
  const [streakDays, setStreakDays] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('2048_streak');
      if (saved) {
        const parsed = parseInt(saved, 10);
        if (!isNaN(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return 3;
  });
  const [streakPulseTrigger, setStreakPulseTrigger] = useState<number>(0);

  useEffect(() => {
    try {
      localStorage.setItem('2048_streak', String(streakDays));
    } catch {
      // ignore
    }
  }, [streakDays]);
  const [settings, setSettings] = useState<Settings>(() => {
    try {
      const saved = localStorage.getItem('2048_settings');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {
      soundEnabled: !sound.isMuted(),
      colorblindMode: false,
      reducedMotion: false,
      hapticsEnabled: true,
    };
  });

  const settingsRef = useRef<Settings>(settings);
  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  // Statistics & Milestones
  const [stats, setStats] = useState<GameStats>(() => {
    try {
      const saved = localStorage.getItem('2048_stats');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {
      played: 1,
      won: 0,
      highestTile: 2,
      totalScore: 0,
      totalMoves: 0,
    };
  });

  const [achievements, setAchievements] = useState<Achievement[]>([
    {
      id: 'first-merge',
      title: 'First Synthesis',
      desc: 'Complete your initial tile merge',
      icon: 'bolt',
      color: 'amber',
      unlocked: false,
      progressText: 'Locked',
    },
    {
      id: 'tile-512',
      title: '512 Club',
      desc: 'Forge a 512 Compaction tile',
      icon: 'diamond',
      color: 'indigo',
      unlocked: false,
      progressText: 'Locked',
    },
    {
      id: 'tile-2048',
      title: '2048 Tournament Champion',
      desc: 'Synthesize the 2048 crown tile',
      icon: 'trophy',
      color: 'amber',
      unlocked: false,
      progressText: 'Locked',
    },
    {
      id: 'speed-demon',
      title: 'Speed Demon',
      desc: '100 merges in under 60 seconds',
      icon: 'flame',
      color: 'rose',
      unlocked: false,
      progressText: 'Locked',
    },
  ]);

  const tileIdCounter = useRef<number>(1);
  const inputQueueRef = useRef<Direction[]>([]);
  const isTickingRef = useRef<boolean>(false);
  const dailyRngRef = useRef(seededRandom(getDailySeed()));
  const [cascadeKey, setCascadeKey] = useState<number>(0);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((cur) => (cur === msg ? null : cur));
    }, 2000);
  }, []);

  // Sync theme
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('2048_theme');
      if (savedTheme === 'light') {
        setIsDark(false);
        document.documentElement.classList.remove('dark');
      } else {
        setIsDark(true);
        document.documentElement.classList.add('dark');
      }
    } catch {
      // ignore
    }
  }, []);

  const toggleTheme = () => {
    sound.playClick();
    setIsDark((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('2048_theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('2048_theme', 'light');
      }
      return next;
    });
  };

  const toggleSound = () => {
    const muted = sound.toggleMute();
    setIsMuted(muted);
    setSettings((s) => {
      const updated = { ...s, soundEnabled: !muted };
      try {
        localStorage.setItem('2048_settings', JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
    if (!muted) {
      sound.playClick();
    }
    showToast(muted ? 'Sound Muted' : 'Sound Enabled');
  };

  // Convert raw 2D matrix into visual TileItem list with stable IDs
  const syncTilesFromMatrix = useCallback(
    (
      mat: number[][],
      spawnedCoord?: { r: number; c: number },
      mergedCoords?: Array<{ r: number; c: number }>,
      isInitialCascade?: boolean
    ) => {
      const newTiles: TileItem[] = [];
      const s = mat.length;
      let cascadeCounter = 0;

      for (let r = 0; r < s; r++) {
        for (let c = 0; c < s; c++) {
          const val = mat[r][c];
          if (val === 0) continue;

          const isNew = spawnedCoord ? spawnedCoord.r === r && spawnedCoord.c === c : false;
          const isMerged = mergedCoords
            ? mergedCoords.some((m) => m.r === r && m.c === c)
            : false;

          newTiles.push({
            id: `tile-${r}-${c}-${val}-${isMerged ? tileIdCounter.current++ : 'fix'}`,
            r,
            c,
            val,
            isNew,
            isMerged,
            isInitial: isInitialCascade,
            cascadeIndex: isInitialCascade ? cascadeCounter++ : undefined,
          });
        }
      }
      setTiles(newTiles);
    },
    []
  );

  // Restores a saved game onto the board cleanly
  const restoreGameState = useCallback(
    (saved: SavedGameState, isInitialCascade: boolean = false) => {
      setMode(saved.mode);
      setMatrix(saved.matrix);
      setScore(saved.score);
      setBestScore(saved.bestScore);
      setMoves(saved.moves);
      setElapsedSeconds(saved.elapsedSeconds);
      setHasWon(saved.hasWon);
      setKeepPlaying(saved.keepPlaying);
      setIsOver(saved.isOver);
      setUndoStack(saved.undoStack);
      setUsedUndo(saved.usedUndo);
      setUsedHint(saved.usedHint);
      setSuggestionsRemaining(saved.suggestionsRemaining);
      setActiveSuggestion(null);
      setShowGameOver(saved.isOver);
      setShowWin(false);

      if (saved.mode === 'daily' && saved.rngSeed !== undefined && dailyRngRef.current.setSeed) {
        dailyRngRef.current.setSeed(saved.rngSeed);
      }

      syncTilesFromMatrix(saved.matrix, undefined, undefined, isInitialCascade);
      if (isInitialCascade) {
        setCascadeKey((k) => k + 1);
      }
      if (saved.moveHistory && Array.isArray(saved.moveHistory)) {
        setMoveHistory(saved.moveHistory.slice(0, 20));
      }
      gameStateRef.current = saved;

      if (hasActiveProgress(saved)) {
        setSavedGameNotice({
          score: saved.score,
          mode: saved.mode,
          moves: saved.moves,
          highestTile: saved.highestTile,
          timestamp: saved.timestamp,
        });
        setShowContinueBanner(true);
      } else {
        setShowContinueBanner(false);
      }
    },
    [syncTilesFromMatrix]
  );

  // Initialize a new board
  const initBoard = useCallback(
    (targetMode: GameMode = mode, shouldPersist: boolean = true) => {
      const boardSize = targetMode === '5x5' ? 5 : 4;
      const newMatrix = Array.from({ length: boardSize }, () => Array(boardSize).fill(0));

      // Daily PRNG reset
      if (targetMode === 'daily') {
        dailyRngRef.current = seededRandom(getDailySeed());
      }

      // Pick 2 starting cells
      const cells: Array<{ r: number; c: number }> = [];
      for (let r = 0; r < boardSize; r++) {
        for (let c = 0; c < boardSize; c++) {
          cells.push({ r, c });
        }
      }

      const getRandomFloat = () => {
        if (targetMode === 'daily') {
          return dailyRngRef.current.next();
        }
        return Math.random();
      };

      // Cell 1
      const idx1 = Math.floor(getRandomFloat() * cells.length);
      const c1 = cells.splice(idx1, 1)[0];
      const val1 = getRandomFloat() < 0.9 ? 2 : 4;
      newMatrix[c1.r][c1.c] = val1;

      // Cell 2
      const idx2 = Math.floor(getRandomFloat() * cells.length);
      const c2 = cells.splice(idx2, 1)[0];
      const val2 = getRandomFloat() < 0.9 ? 2 : 4;
      newMatrix[c2.r][c2.c] = val2;

      setMatrix(newMatrix);
      setScore(0);
      setMoves(0);
      setMoveHistory([]);
      setElapsedSeconds(targetMode === 'timed' ? 180 : 0);
      setHasWon(false);
      setKeepPlaying(false);
      setIsOver(false);
      setUndoStack([]);
      setUsedUndo(false);
      setUsedHint(false);
      setSuggestionsRemaining(3);
      setActiveSuggestion(null);
      setShowGameOver(false);
      setShowWin(false);
      setShowContinueBanner(false);
      setSavedGameNotice(null);

      // Load best score for mode
      let loadedBest = 0;
      try {
        const savedBest = localStorage.getItem(`2048_best_${targetMode}`);
        loadedBest = savedBest ? parseInt(savedBest, 10) : 0;
        setBestScore(loadedBest);
      } catch {
        setBestScore(0);
      }

      syncTilesFromMatrix(newMatrix, undefined, undefined, true);
      setCascadeKey((k) => k + 1);

      const initialSave: SavedGameState = {
        version: 1,
        mode: targetMode,
        matrix: newMatrix,
        score: 0,
        bestScore: loadedBest,
        highestTile: 2,
        moves: 0,
        elapsedSeconds: targetMode === 'timed' ? 180 : 0,
        hasWon: false,
        keepPlaying: false,
        isOver: false,
        undoStack: [],
        usedUndo: false,
        usedHint: false,
        suggestionsRemaining: 3,
        moveHistory: [],
        timestamp: Date.now(),
        rngSeed: targetMode === 'daily' ? dailyRngRef.current.currentSeed() : undefined,
      };
      gameStateRef.current = initialSave;

      if (shouldPersist) {
        saveGameState(initialSave);
      }

      // Update played stats
      setStats((prev) => {
        const next = { ...prev, played: prev.played + 1 };
        try {
          localStorage.setItem('2048_stats', JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    },
    [mode, syncTilesFromMatrix]
  );

  // Switch game mode with per-mode save preservation
  const handleSelectMode = (newMode: GameMode) => {
    if (newMode === mode) return;
    sound.playClick();

    // 1. Save outgoing game if it has progress
    if (gameStateRef.current && hasActiveProgress(gameStateRef.current)) {
      saveGameState(gameStateRef.current);
    }

    // 2. Check if target mode has a saved game with progress
    const modeSave = loadModeGameState(newMode);
    if (modeSave && hasActiveProgress(modeSave)) {
      restoreGameState(modeSave, true);
      showToast(`Resumed ${newMode.toUpperCase()} (Score: ${modeSave.score.toLocaleString()})`);
    } else {
      setMode(newMode);
      initBoard(newMode, true);
      showToast(`Switched to ${newMode.toUpperCase()}`);
    }
  };

  // Initial load: restore active saved game if available, or initialize fresh board
  useEffect(() => {
    const activeSave = loadActiveGameState();
    if (activeSave && hasActiveProgress(activeSave)) {
      restoreGameState(activeSave, true);
      showToast(`Restored saved game (Score: ${activeSave.score.toLocaleString()})`);
    } else {
      initBoard('classic', true);
    }
  }, []);

  // Android backgrounding and app lifecycle persistence
  useEffect(() => {
    const flushCurrentGame = () => {
      if (gameStateRef.current && (gameStateRef.current.score > 0 || gameStateRef.current.moves > 0)) {
        saveGameState(gameStateRef.current);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushCurrentGame();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', flushCurrentGame);
    window.addEventListener('beforeunload', flushCurrentGame);
    window.addEventListener('blur', flushCurrentGame);
    document.addEventListener('freeze', flushCurrentGame);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', flushCurrentGame);
      window.removeEventListener('beforeunload', flushCurrentGame);
      window.removeEventListener('blur', flushCurrentGame);
      document.removeEventListener('freeze', flushCurrentGame);
    };
  }, []);

  // Timer loop
  useEffect(() => {
    if (isOver) return;

    const timer = setInterval(() => {
      setElapsedSeconds((prev) => {
        if (mode === 'timed') {
          if (prev <= 1) {
            clearInterval(timer);
            setIsOver(true);
            setShowGameOver(true);
            sound.playGameOver();
            if (settingsRef.current.hapticsEnabled !== false) {
              haptics.gameOver();
            }
            return 0;
          }
          return prev - 1;
        }
        return prev + 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOver, mode]);

  // Handle move execution
  const applyMove = useCallback(
    (direction: Direction) => {
      if (isOver) return;

      setActiveSuggestion(null);
      sound.init();

      setMatrix((currentMatrix) => {
        const sim = executeMove(currentMatrix, direction);
        if (!sim.moved) {
          return currentMatrix;
        }

        // Play slide & merge sounds
        sound.playSlide();
        if (sim.scoreDelta > 0) {
          sound.playMerge(sim.maxMergedVal);
          setScoreDelta(sim.scoreDelta);
          setTimeout(() => setScoreDelta(null), 550);

          // Tactile haptic feedback for tile merges (navigator.vibrate)
          if (settingsRef.current.hapticsEnabled !== false) {
            haptics.merge(sim.maxMergedVal);
          }

          // Tactile scale feedback on streak fire icon when merging in daily challenge
          if (mode === 'daily') {
            setStreakPulseTrigger((prev) => prev + 1);
          }
        }

        // Push to Bounded Undo Ring (max 10 entries)
        setUndoStack((prev) => {
          const snapshot: GameSnapshot = {
            matrix: currentMatrix.map((row) => [...row]),
            score,
            moves,
            elapsedSeconds,
            rngSeed: mode === 'daily' ? dailyRngRef.current.currentSeed() : undefined,
          };
          const next = [...prev, snapshot];
          if (next.length > 10) next.shift();
          return next;
        });

        // Spawn random new tile in an empty cell
        const nextMatrix = sim.matrix;
        const emptyCells = getEmptyCells(nextMatrix);
        let spawnedCoord: { r: number; c: number } | undefined;

        if (emptyCells.length > 0) {
          const getRandomFloat = () => {
            if (mode === 'daily') return dailyRngRef.current.next();
            return Math.random();
          };
          const chosen = emptyCells[Math.floor(getRandomFloat() * emptyCells.length)];
          const spawnVal = getRandomFloat() < 0.9 ? 2 : 4;
          nextMatrix[chosen.r][chosen.c] = spawnVal;
          spawnedCoord = chosen;
        }

        const newScore = score + sim.scoreDelta;
        const newMoves = moves + 1;
        setScore(newScore);
        setMoves(newMoves);

        // Record in Move History (last 20 moves played)
        const newMoveRecord: MoveRecord = {
          id: `${Date.now()}-${newMoves}`,
          moveNumber: newMoves,
          direction,
          scoreDelta: sim.scoreDelta,
          timestamp: Date.now(),
        };
        const updatedMoveHistory = [newMoveRecord, ...moveHistory].slice(0, 20);
        setMoveHistory(updatedMoveHistory);

        // Timed mode bonus time (+2s per merge)
        if (mode === 'timed' && sim.scoreDelta > 0) {
          setElapsedSeconds((s) => Math.min(180, s + 2));
        }

        // Check best score
        if (newScore > bestScore) {
          setBestScore(newScore);
          try {
            localStorage.setItem(`2048_best_${mode}`, newScore.toString());
          } catch {
            // ignore
          }
        }

        // Check 2048 win condition
        const maxVal = getMaxTile(nextMatrix);
        if (!hasWon && !keepPlaying && mode !== 'endless' && maxVal >= 2048) {
          setHasWon(true);
          setShowWin(true);
          sound.playWin();
          triggerVictoryConfetti(settingsRef.current.reducedMotion);
          if (settingsRef.current.hapticsEnabled !== false) {
            haptics.win();
          }

          if (mode === 'daily') {
            submitDailyChallengeScore({
              playerName: getStoredPlayerName(),
              score: newScore,
              maxTile: maxVal,
              moves: newMoves,
              elapsedSeconds,
              cleanRun: !usedUndo && !usedHint,
            });
          }

          setStats((st) => {
            const next = { ...st, won: st.won + 1 };
            try {
              localStorage.setItem('2048_stats', JSON.stringify(next));
            } catch {}
            return next;
          });
        }

        // Check game over
        const gameOverDetected = isGameOver(nextMatrix);
        if (gameOverDetected) {
          setIsOver(true);
          setShowGameOver(true);
          sound.playGameOver();
          if (settingsRef.current.hapticsEnabled !== false) {
            haptics.gameOver();
          }

          if (mode === 'daily') {
            const result = submitDailyChallengeScore({
              playerName: getStoredPlayerName(),
              score: newScore,
              maxTile: maxVal,
              moves: newMoves,
              elapsedSeconds,
              cleanRun: !usedUndo && !usedHint,
            });
            showToast(`Daily Score: ${newScore.toLocaleString()} (Rank #${result.rank} of ${result.totalCompetitors})`);

            // Daily completion streak progression
            const todayStr = getDailyDateString();
            const lastStreakDate = localStorage.getItem('2048_last_streak_date');
            if (lastStreakDate !== todayStr) {
              try {
                localStorage.setItem('2048_last_streak_date', todayStr);
              } catch {}
              setStreakDays((prev) => prev + 1);
            }
          }
        }

        // Update statistics
        setStats((prev) => {
          const next = {
            ...prev,
            highestTile: Math.max(prev.highestTile, maxVal),
            totalScore: prev.totalScore + sim.scoreDelta,
            totalMoves: prev.totalMoves + 1,
          };
          try {
            localStorage.setItem('2048_stats', JSON.stringify(next));
          } catch {}
          return next;
        });

        // Update achievements
        setAchievements((list) =>
          list.map((ach) => {
            if (ach.id === 'first-merge' && sim.scoreDelta > 0) {
              return { ...ach, unlocked: true, progressText: 'Unlocked' };
            }
            if (ach.id === 'tile-512' && maxVal >= 512) {
              return { ...ach, unlocked: true, progressText: 'Unlocked' };
            }
            if (ach.id === 'tile-2048' && maxVal >= 2048) {
              return { ...ach, unlocked: true, progressText: 'Unlocked' };
            }
            return ach;
          })
        );

        // Sync tiles
        syncTilesFromMatrix(nextMatrix, spawnedCoord, sim.mergedCoords);

        // Auto-save game state on valid move settlement
        const currentSavedState: SavedGameState = {
          version: 1,
          mode,
          matrix: nextMatrix,
          score: newScore,
          bestScore: Math.max(bestScore, newScore),
          highestTile: Math.max(stats.highestTile, maxVal),
          moves: newMoves,
          elapsedSeconds,
          hasWon: hasWon || maxVal >= 2048,
          keepPlaying,
          isOver: gameOverDetected,
          undoStack: [...undoStack.slice(-9), {
            matrix: currentMatrix.map((row) => [...row]),
            score,
            moves,
            elapsedSeconds,
            rngSeed: mode === 'daily' ? dailyRngRef.current.currentSeed() : undefined,
          }],
          usedUndo,
          usedHint,
          suggestionsRemaining,
          moveHistory: updatedMoveHistory,
          timestamp: Date.now(),
          rngSeed: mode === 'daily' ? dailyRngRef.current.currentSeed() : undefined,
        };
        gameStateRef.current = currentSavedState;
        saveGameState(currentSavedState);
        setShowContinueBanner(false);

        return nextMatrix;
      });
    },
    [
      isOver,
      score,
      moves,
      elapsedSeconds,
      mode,
      bestScore,
      hasWon,
      keepPlaying,
      syncTilesFromMatrix,
      undoStack,
      stats.highestTile,
      usedUndo,
      usedHint,
      suggestionsRemaining,
    ]
  );

  // Input queueing to prevent race conditions during rapid swipes
  const enqueueMove = useCallback(
    (dir: Direction) => {
      if (inputQueueRef.current.length < 2) {
        inputQueueRef.current.push(dir);
      }

      if (isTickingRef.current) return;
      isTickingRef.current = true;

      const processNext = () => {
        if (inputQueueRef.current.length > 0) {
          const nextDir = inputQueueRef.current.shift()!;
          applyMove(nextDir);
          setTimeout(processNext, 90);
        } else {
          isTickingRef.current = false;
        }
      };

      processNext();
    },
    [applyMove]
  );

  // Undo last move
  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) {
      showToast('No undos remaining');
      return;
    }

    sound.playClick();
    const lastSnap = undoStack[undoStack.length - 1];
    const newUndoStack = undoStack.slice(0, -1);
    setUndoStack(newUndoStack);

    if (lastSnap.rngSeed !== undefined && dailyRngRef.current.setSeed) {
      dailyRngRef.current.setSeed(lastSnap.rngSeed);
    }
    setUsedUndo(true);

    setMatrix(lastSnap.matrix);
    setScore(lastSnap.score);
    setMoves(lastSnap.moves);
    setElapsedSeconds(lastSnap.elapsedSeconds);
    setIsOver(false);
    setShowGameOver(false);

    // Revert latest move from history
    setMoveHistory((prev) => prev.slice(1));

    syncTilesFromMatrix(lastSnap.matrix);
    setActiveSuggestion(null);
    showToast('Move restored from buffer');

    // Auto-save game state on undo
    const undoneSave: SavedGameState = {
      version: 1,
      mode,
      matrix: lastSnap.matrix,
      score: lastSnap.score,
      bestScore,
      highestTile: getMaxTile(lastSnap.matrix),
      moves: lastSnap.moves,
      elapsedSeconds: lastSnap.elapsedSeconds,
      hasWon,
      keepPlaying,
      isOver: false,
      undoStack: newUndoStack,
      usedUndo: true,
      usedHint,
      suggestionsRemaining,
      timestamp: Date.now(),
      rngSeed: lastSnap.rngSeed,
    };
    gameStateRef.current = undoneSave;
    saveGameState(undoneSave);
  }, [
    undoStack,
    syncTilesFromMatrix,
    showToast,
    mode,
    bestScore,
    hasWon,
    keepPlaying,
    usedHint,
    suggestionsRemaining,
  ]);

  // Calculate next best move using Minimax (limited to 3 uses per session)
  const handleSuggestMove = useCallback(() => {
    if (isOver) {
      showToast('Game is over');
      return;
    }
    if (suggestionsRemaining <= 0) {
      showToast('Session limit reached (3/3 used)');
      return;
    }
    if (isSuggesting) return;

    sound.playClick();
    setIsSuggesting(true);
    setUsedHint(true);

    // Yield briefly for UI responsiveness
    setTimeout(() => {
      const suggestion = calculateBestMove(matrix);
      setIsSuggesting(false);

      if (!suggestion) {
        showToast('No valid moves remaining');
        return;
      }

      setSuggestionsRemaining((prev) => Math.max(0, prev - 1));
      setActiveSuggestion(suggestion);
      showToast(`💡 Best Move: ${suggestion.directionName} (${suggestionsRemaining - 1} left)`);
    }, 40);
  }, [isOver, suggestionsRemaining, isSuggesting, matrix, showToast]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        showGameOver ||
        showWin ||
        showStats ||
        showSettings ||
        showConfirmRestart ||
        showLeaderboard
      ) {
        if (e.key === 'Escape') {
          setShowStats(false);
          setShowSettings(false);
          setShowConfirmRestart(false);
          setShowLeaderboard(false);
        }
        return;
      }

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          enqueueMove(0);
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          enqueueMove(1);
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          enqueueMove(2);
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          enqueueMove(3);
          break;
        case 'z':
        case 'Z':
        case 'u':
        case 'U':
          e.preventDefault();
          handleUndo();
          break;
        case 'h':
        case 'H':
          e.preventDefault();
          handleSuggestMove();
          break;
        case 'r':
        case 'R':
          e.preventDefault();
          setShowConfirmRestart(true);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    enqueueMove,
    handleUndo,
    handleSuggestMove,
    showGameOver,
    showWin,
    showStats,
    showSettings,
    showConfirmRestart,
    showLeaderboard,
  ]);

  // Share score
  const handleShare = (customText?: string) => {
    sound.playClick();
    const text =
      customText ||
      `I reached ${score.toLocaleString()} points in 2048 Studio (${mode} mode)! Can you beat my score?`;
    if (navigator.share) {
      navigator.share({ title: '2048 Studio Edition', text, url: window.location.href }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        showToast('Score copied to clipboard!');
      });
    } else {
      showToast('Sharing not supported on this device');
    }
  };

  const currentMaxTile = getMaxTile(matrix);
  const timeStr = `${String(Math.floor(elapsedSeconds / 60)).padStart(2, '0')}:${String(
    elapsedSeconds % 60
  ).padStart(2, '0')}`;

  const handleResetSavedGame = () => {
    sound.playClick();
    clearSavedGame(mode);
    initBoard(mode, true);
    setShowContinueBanner(false);
    setSavedGameNotice(null);
    showToast('Saved game deleted. Started fresh board.');
  };

  return (
    <div
      id="app-root"
      className="h-screen h-[100dvh] max-h-[100dvh] w-full flex flex-col justify-between bg-[#F7F5F2] dark:bg-[#15121E] text-[#4A4038] dark:text-[#F7F5F2] font-sans selection:bg-[#6C4AB6] selection:text-white overflow-hidden select-none transition-colors duration-200"
    >
      {/* 1. TOP HEADER */}
      <Header
        mode={mode}
        streakDays={streakDays}
        streakPulseTrigger={streakPulseTrigger}
        reducedMotion={settings.reducedMotion}
        isDark={isDark}
        isMuted={isMuted}
        onOpenLeaderboard={(tab = 'daily') => {
          sound.playClick();
          setLeaderboardInitialTab(tab);
          setShowLeaderboard(true);
        }}
        onOpenStats={(tab = 'overview') => {
          sound.playClick();
          setStatsInitialTab(tab);
          setShowStats(true);
        }}
        onToggleSound={toggleSound}
        onToggleTheme={toggleTheme}
        onOpenSettings={() => {
          sound.playClick();
          setShowSettings(true);
        }}
      />

      {/* 2. MAIN PLAYING STAGE */}
      <main
        id="main-stage"
        className="flex-1 flex flex-col items-center justify-evenly px-3.5 py-1 sm:py-2 max-w-md w-full mx-auto overflow-hidden touch-none gap-1"
      >
        {/* Score & Best Score Cards */}
        <ScoreBoard
          score={score}
          bestScore={bestScore}
          scoreDelta={scoreDelta}
          moves={moves}
          maxTile={currentMaxTile}
        />

        {/* Continue Game Banner (Displayed if an in-progress game is detected) */}
        {showContinueBanner && savedGameNotice && (
          <ContinueGameBanner
            score={savedGameNotice.score}
            mode={savedGameNotice.mode}
            moves={savedGameNotice.moves}
            highestTile={savedGameNotice.highestTile}
            savedTimestamp={savedGameNotice.timestamp}
            onContinue={() => {
              sound.playClick();
              setShowContinueBanner(false);
              showToast('Resuming game');
            }}
            onNewGame={() => {
              sound.playClick();
              setShowConfirmRestart(true);
            }}
            onDismiss={() => setShowContinueBanner(false)}
          />
        )}

        {/* Daily Challenge Banner (Exclusive to Daily Mode) */}
        {mode === 'daily' && (
          <DailyChallengeBanner
            score={score}
            moves={moves}
            usedUndo={usedUndo}
            usedHint={usedHint}
            onOpenLeaderboard={() => {
              sound.playClick();
              setShowLeaderboard(true);
            }}
            onRestartDaily={() => {
              sound.playClick();
              setShowConfirmRestart(true);
            }}
          />
        )}

        {/* Action Bar (Undo, Telemetry, New Game) */}
        <ActionBar
          undoCount={undoStack.length}
          suggestionsRemaining={suggestionsRemaining}
          isSuggesting={isSuggesting}
          moves={moves}
          elapsedSeconds={elapsedSeconds}
          mode={mode}
          onUndo={handleUndo}
          onSuggestMove={handleSuggestMove}
          onRestart={() => {
            sound.playClick();
            if (score > 0 || moves > 0) {
              setShowConfirmRestart(true);
            } else {
              initBoard(mode, true);
              showToast('New board generated');
            }
          }}
        />

        {/* Tactile Game Board */}
        <GameBoard
          size={size}
          tiles={tiles}
          colorblindMode={settings.colorblindMode}
          reducedMotion={settings.reducedMotion}
          boardTheme={streakDays >= 7 ? 'solar-flare' : 'classic'}
          cascadeKey={cascadeKey}
          onMove={enqueueMove}
        />

        {/* Gesture Hint Bar & Thumb D-Pad */}
        <DPadControls
          mode={mode}
          streakDays={streakDays}
          activeSuggestion={activeSuggestion}
          onMove={(dir) => {
            setActiveSuggestion(null);
            enqueueMove(dir);
          }}
          onApplySuggestion={(dir) => {
            setActiveSuggestion(null);
            enqueueMove(dir);
          }}
          onDismissSuggestion={() => setActiveSuggestion(null)}
        />
      </main>

      {/* 3. BOTTOM SEGMENTED CONTROLLER & SHARE */}
      <ModeSelector
        currentMode={mode}
        onSelectMode={handleSelectMode}
        onShare={handleShare}
      />

      {/* 4. MODALS & NOTIFICATION TOAST */}
      <GameOverModal
        isOpen={showGameOver}
        score={score}
        moves={moves}
        timeStr={timeStr}
        isDailyMode={mode === 'daily'}
        onRestart={() => {
          sound.playClick();
          setShowGameOver(false);
          clearSavedGame(mode);
          initBoard(mode, true);
        }}
        onUndo={() => {
          setShowGameOver(false);
          handleUndo();
        }}
        onShare={handleShare}
        onOpenLeaderboard={() => {
          setShowGameOver(false);
          setShowLeaderboard(true);
        }}
      />

      <VictoryModal
        isOpen={showWin}
        score={score}
        moves={moves}
        isDailyMode={mode === 'daily'}
        reducedMotion={settings.reducedMotion}
        onContinue={() => {
          sound.playClick();
          setShowWin(false);
          setKeepPlaying(true);
          showToast('Infinite session unlocked');
        }}
        onShare={handleShare}
        onOpenLeaderboard={() => {
          setShowWin(false);
          setShowLeaderboard(true);
        }}
      />

      <LeaderboardModal
        isOpen={showLeaderboard}
        currentScore={score}
        currentMaxTile={currentMaxTile}
        currentMoves={moves}
        currentElapsedSeconds={elapsedSeconds}
        isCleanRun={!usedUndo && !usedHint}
        streakDays={streakDays}
        initialTab={leaderboardInitialTab}
        onClose={() => setShowLeaderboard(false)}
        onShare={handleShare}
      />

      <StatsModal
        isOpen={showStats}
        stats={stats}
        achievements={achievements}
        streakDays={streakDays}
        moveHistory={moveHistory}
        initialTab={statsInitialTab}
        onSetStreak={(days) => {
          setStreakDays(days);
          if (settings.hapticsEnabled !== false) {
            haptics.lightTap();
          }
          showToast(days > streakDays ? `🔥 Streak set to ${days} days!` : `Streak reset to ${days} days`);
        }}
        onClose={() => setShowStats(false)}
      />

      <ConfirmModal
        isOpen={showConfirmRestart}
        score={score}
        mode={mode}
        onCancel={() => setShowConfirmRestart(false)}
        onConfirm={() => {
          sound.playClick();
          setShowConfirmRestart(false);
          setShowContinueBanner(false);
          setSavedGameNotice(null);
          clearSavedGame(mode);
          initBoard(mode, true);
          showToast('New game started');
        }}
      />

      <SettingsModal
        isOpen={showSettings}
        settings={settings}
        currentScore={score}
        currentMode={mode}
        hasSavedGame={score > 0 || moves > 0}
        onUpdateSettings={(newVals) => {
          setSettings((prev) => {
            const updated = { ...prev, ...newVals };
            if (newVals.soundEnabled !== undefined) {
              sound.setMuted(!newVals.soundEnabled);
              setIsMuted(!newVals.soundEnabled);
            }
            try {
              localStorage.setItem('2048_settings', JSON.stringify(updated));
            } catch {}
            return updated;
          });
        }}
        onResetSavedGame={handleResetSavedGame}
        onTriggerCascade={() => {
          sound.playClick();
          setShowSettings(false);
          setTiles((prev) =>
            prev.map((t, idx) => ({
              ...t,
              isInitial: true,
              cascadeIndex: idx,
            }))
          );
          setCascadeKey((k) => k + 1);
          showToast('✨ Replaying initial tiles cascade...');
        }}
        onIncrementStreak={() => {
          sound.playClick();
          setStreakDays((prev) => {
            const next = prev + 1;
            if (settings.hapticsEnabled !== false) {
              haptics.lightTap();
            }
            showToast(`🔥 Streak incremented to ${next} days!`);
            return next;
          });
        }}
        onTestVictory={() => {
          sound.playClick();
          setShowSettings(false);
          setShowWin(true);
          sound.playWin();
          triggerVictoryConfetti(settings.reducedMotion);
          if (settings.hapticsEnabled !== false) {
            haptics.win();
          }
        }}
        onClose={() => setShowSettings(false)}
      />

      <Toast message={toastMessage} />
    </div>
  );
}
