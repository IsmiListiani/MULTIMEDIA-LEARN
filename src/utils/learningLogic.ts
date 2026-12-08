import {
  ACHIEVEMENTS,
  ASSETS,
  DAILY_CHALLENGES,
  GAME_LEVELS,
  MATERIAL_MODULES,
  VIDEO_LESSONS,
} from '../data/multimediaData';
import { getShipById } from '../game/shipsCatalog';
import type {
  DailyChallenge,
  GameRecord,
  LevelInfo,
  QuizAttempt,
  UserProgressState,
} from '../types/app';

export const STORAGE_KEY = 'multimedia_learn_progress_v1';

const LEVEL_TITLES = [
  'Novice Explorer',
  'Visual Maker',
  'Studio Creator',
  'Media Architect',
  'Cyber Producer',
  'Grand Master',
];

export const XP_PER_LEVEL = 180;

export function getTodayDateKey(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getLevelFromXp(xp: number): LevelInfo {
  const safeXp = Math.max(0, Math.floor(xp));
  const level = Math.floor(safeXp / XP_PER_LEVEL) + 1;
  const currentLevelXp = safeXp % XP_PER_LEVEL;
  const progressPercent = Math.round((currentLevelXp / XP_PER_LEVEL) * 100);
  const titleIndex = Math.min(level - 1, LEVEL_TITLES.length - 1);

  return {
    level,
    title: LEVEL_TITLES[titleIndex],
    currentLevelXp,
    nextLevelXp: XP_PER_LEVEL,
    progressPercent,
  };
}

export function getDailyChallengeForDate(dateKey: string = getTodayDateKey()): DailyChallenge {
  const sum = dateKey
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return DAILY_CHALLENGES[sum % DAILY_CHALLENGES.length];
}

export function createInitialProgressState(dateKey: string = getTodayDateKey()): UserProgressState {
  const initialModuleProgress: Record<string, number> = {};
  for (const mod of MATERIAL_MODULES) {
    initialModuleProgress[mod.id] = 0;
  }

  return {
    profile: {
      name: 'Explorer Muda',
      roleLabel: 'Kreator Multimedia Masa Depan',
      avatarUrl: ASSETS.userAvatar,
      avatarId: 'char-04',
    },
    completedModuleIds: [],
    moduleProgressMap: initialModuleProgress,
    watchedVideoIds: [],
    quizHistory: [],
    gameRecords: {},
    totalPoints: 0,
    coins: 50,
    streakDays: 1,
    lastActiveDate: dateKey,
    dailyChallengeCompletedDate: null,
    memoryCompletedIds: [],
    guessCompletedIds: [],
    puzzleCompletedIds: [],
    galaxyHighScore: 0,
    galaxyHighestLevel: 1,
    galaxyCurrentLevel: 1,
    ownedShipIds: ['starter-fighter'],
    equippedShipId: 'starter-fighter',
    unlockedAchievementIds: [],
    notifications: [
      {
        id: 'welcome-notif',
        title: 'Misi Pertama Siap Dimulai!',
        message: 'Buka Chapter 1 Introduction to Multimedia untuk meraih 40 XP & 20 Koin pertamamu.',
        timestampLabel: 'Hari ini',
        read: false,
      },
    ],
    soundEnabled: true,
    musicEnabled: true,
    appMusicEnabled: true,
    gameMusicEnabled: true,
    muteAll: false,
    musicVolume: 65,
    sfxVolume: 80,
    videoVolume: 85,
  };
}

export function touchLearningStreak(
  state: UserProgressState,
  todayKey: string = getTodayDateKey()
): UserProgressState {
  if (!state.lastActiveDate || state.lastActiveDate === todayKey) {
    return state.streakDays >= 1 ? state : { ...state, streakDays: 1, lastActiveDate: todayKey };
  }

  const prevTime = Date.parse(`${state.lastActiveDate}T00:00:00Z`);
  const todayTime = Date.parse(`${todayKey}T00:00:00Z`);
  if (Number.isNaN(prevTime) || Number.isNaN(todayTime)) {
    return { ...state, lastActiveDate: todayKey };
  }

  const diffDays = Math.round((todayTime - prevTime) / (1000 * 60 * 60 * 24));
  const nextStreak = diffDays === 1 ? state.streakDays + 1 : diffDays > 1 ? 1 : state.streakDays;

  return {
    ...state,
    streakDays: Math.max(1, nextStreak),
    lastActiveDate: todayKey,
  };
}

export function calculateOverallProgress(state: UserProgressState): number {
  const totalModules = MATERIAL_MODULES.length;
  const totalVideos = VIDEO_LESSONS.length;
  const totalLevels = GAME_LEVELS.length;

  const moduleRatio = Math.min(1, state.completedModuleIds.length / Math.max(1, totalModules));
  const videoRatio = Math.min(1, state.watchedVideoIds.length / Math.max(1, totalVideos));
  const quizBestPct =
    state.quizHistory.length > 0
      ? Math.max(...state.quizHistory.map((q) => q.percentage)) / 100
      : 0;
  const clearedLevelsCount = Object.keys(state.gameRecords).length;
  const gameRatio = Math.min(1, clearedLevelsCount / Math.max(1, totalLevels));

  const weighted =
    moduleRatio * 0.4 + videoRatio * 0.25 + quizBestPct * 0.2 + gameRatio * 0.15;
  return Math.round(weighted * 100);
}

export function computeQuizResult(
  correctCount: number,
  totalQuestions: number,
  durationSeconds: number
): Omit<QuizAttempt, 'id' | 'dateIso'> {
  const safeTotal = Math.max(1, totalQuestions);
  const clampedCorrect = Math.max(0, Math.min(correctCount, safeTotal));
  const wrongCount = safeTotal - clampedCorrect;
  const percentage = Math.round((clampedCorrect / safeTotal) * 100);
  const score = clampedCorrect * 10;

  return {
    score,
    correctCount: clampedCorrect,
    wrongCount,
    totalQuestions: safeTotal,
    percentage,
    durationSeconds: Math.max(1, Math.round(durationSeconds)),
  };
}

export function computeGameMatchScore(params: {
  matchedCount: number;
  mistakes: number;
  timeLeftSeconds: number;
  timeLimitSeconds: number;
  maxCombo: number;
}): { score: number; stars: number } {
  const { matchedCount, mistakes, timeLeftSeconds, timeLimitSeconds, maxCombo } = params;
  const basePoints = matchedCount * 50;
  const comboBonus = Math.max(0, maxCombo - 1) * 20;
  const timeBonus = Math.max(0, Math.round(timeLeftSeconds * 2));
  const penalty = mistakes * 15;
  const score = Math.max(20, basePoints + comboBonus + timeBonus - penalty);

  const timeRatio = timeLimitSeconds > 0 ? timeLeftSeconds / timeLimitSeconds : 0;
  let stars = 1;
  if (mistakes <= 3 && timeRatio >= 0.15) {
    stars = 2;
  }
  if (mistakes <= 1 && timeRatio >= 0.3) {
    stars = 3;
  }

  return { score, stars };
}

export function evaluateAchievements(state: UserProgressState): {
  newlyUnlockedIds: string[];
  allUnlockedIds: string[];
  bonusPoints: number;
} {
  const currentSet = new Set(state.unlockedAchievementIds);
  const newlyUnlockedIds: string[] = [];
  let bonusPoints = 0;

  const hasQuiz80 = state.quizHistory.some((q) => q.percentage >= 80);
  const allLevelsCleared = GAME_LEVELS.every((lvl) => Boolean(state.gameRecords[lvl.level]));

  const conditions: Record<string, boolean> = {
    'first-module': state.completedModuleIds.length >= 1,
    'all-modules': state.completedModuleIds.length >= MATERIAL_MODULES.length,
    'video-explorer': state.watchedVideoIds.length >= 3,
    'quiz-master': hasQuiz80,
    'match-champion': allLevelsCleared,
    'point-collector': state.totalPoints >= 500,
  };

  for (const achievement of ACHIEVEMENTS) {
    if (conditions[achievement.id] && !currentSet.has(achievement.id)) {
      currentSet.add(achievement.id);
      newlyUnlockedIds.push(achievement.id);
      bonusPoints += achievement.pointsReward;
    }
  }

  if (
    !currentSet.has('point-collector') &&
    state.totalPoints + bonusPoints >= 500
  ) {
    const pointAch = ACHIEVEMENTS.find((a) => a.id === 'point-collector');
    if (pointAch) {
      currentSet.add(pointAch.id);
      newlyUnlockedIds.push(pointAch.id);
      bonusPoints += pointAch.pointsReward;
    }
  }

  return {
    newlyUnlockedIds,
    allUnlockedIds: Array.from(currentSet),
    bonusPoints,
  };
}

function maybeCompleteDailyChallenge(
  state: UserProgressState,
  activityType: 'materi' | 'quiz' | 'game',
  todayKey: string = getTodayDateKey()
): UserProgressState {
  if (state.dailyChallengeCompletedDate === todayKey) return state;
  const daily = getDailyChallengeForDate(todayKey);
  if (daily.targetPage !== activityType) return state;

  return {
    ...state,
    dailyChallengeCompletedDate: todayKey,
    totalPoints: state.totalPoints + daily.xpReward,
    coins: state.coins + daily.coinsReward,
    notifications: [
      {
        id: `daily-${todayKey}`,
        title: 'Daily Challenge Selesai!',
        message: `${daily.title} (+${daily.xpReward} XP, +${daily.coinsReward} Koin)`,
        timestampLabel: 'Baru saja',
        read: false,
      },
      ...state.notifications,
    ].slice(0, 15),
  };
}

export function applyModuleCompletion(
  state: UserProgressState,
  moduleId: string,
  todayKey: string = getTodayDateKey()
): UserProgressState {
  const alreadyCompleted = state.completedModuleIds.includes(moduleId);
  const nextCompleted = alreadyCompleted
    ? state.completedModuleIds
    : [...state.completedModuleIds, moduleId];
  const nextProgressMap = {
    ...state.moduleProgressMap,
    [moduleId]: 100,
  };
  const addedPoints = alreadyCompleted ? 0 : 40;
  const addedCoins = alreadyCompleted ? 0 : 20;

  let nextState: UserProgressState = touchLearningStreak(
    {
      ...state,
      completedModuleIds: nextCompleted,
      moduleProgressMap: nextProgressMap,
      totalPoints: state.totalPoints + addedPoints,
      coins: state.coins + addedCoins,
    },
    todayKey
  );

  nextState = maybeCompleteDailyChallenge(nextState, 'materi', todayKey);
  return finalizeAchievementsAndNotifications(nextState);
}

export function applyModuleOpened(
  state: UserProgressState,
  moduleId: string
): UserProgressState {
  const current = state.moduleProgressMap[moduleId] ?? 0;
  if (current >= 50) return state;
  return {
    ...state,
    moduleProgressMap: {
      ...state.moduleProgressMap,
      [moduleId]: 50,
    },
  };
}

export function applyVideoWatched(
  state: UserProgressState,
  videoId: string,
  todayKey: string = getTodayDateKey()
): UserProgressState {
  if (state.watchedVideoIds.includes(videoId)) return state;

  const nextState = touchLearningStreak(
    {
      ...state,
      watchedVideoIds: [...state.watchedVideoIds, videoId],
      totalPoints: state.totalPoints + 30,
      coins: state.coins + 15,
    },
    todayKey
  );

  return finalizeAchievementsAndNotifications(nextState);
}

export function applyQuizAttempt(
  state: UserProgressState,
  attempt: QuizAttempt,
  todayKey: string = getTodayDateKey()
): UserProgressState {
  const pointsEarned = Math.max(15, Math.round(attempt.score * 0.8));
  const coinsEarned = Math.max(10, Math.round(attempt.correctCount * 4));

  let nextState = touchLearningStreak(
    {
      ...state,
      quizHistory: [attempt, ...state.quizHistory].slice(0, 20),
      totalPoints: state.totalPoints + pointsEarned,
      coins: state.coins + coinsEarned,
    },
    todayKey
  );

  if (attempt.percentage >= 70) {
    nextState = maybeCompleteDailyChallenge(nextState, 'quiz', todayKey);
  }

  return finalizeAchievementsAndNotifications(nextState);
}

export function applyGameResult(
  state: UserProgressState,
  record: GameRecord,
  todayKey: string = getTodayDateKey()
): UserProgressState {
  const prev = state.gameRecords[record.level];
  const bestRecord: GameRecord = prev
    ? {
        level: record.level,
        bestScore: Math.max(prev.bestScore, record.bestScore),
        stars: Math.max(prev.stars, record.stars),
        bestTimeLeft: Math.max(prev.bestTimeLeft, record.bestTimeLeft),
      }
    : record;

  const pointsEarned = prev ? 25 : 60;
  const coinsEarned = prev ? 15 : 35;

  let nextState = touchLearningStreak(
    {
      ...state,
      gameRecords: {
        ...state.gameRecords,
        [record.level]: bestRecord,
      },
      totalPoints: state.totalPoints + pointsEarned,
      coins: state.coins + coinsEarned,
    },
    todayKey
  );

  nextState = maybeCompleteDailyChallenge(nextState, 'game', todayKey);
  return finalizeAchievementsAndNotifications(nextState);
}

export function applyQuestModeCompletion(
  state: UserProgressState,
  params: {
    mode: 'memory' | 'guess' | 'puzzle';
    itemId: string;
    xpReward: number;
    coinsReward: number;
  },
  todayKey: string = getTodayDateKey()
): UserProgressState {
  const { mode, itemId, xpReward, coinsReward } = params;

  const memorySet = new Set(state.memoryCompletedIds);
  const guessSet = new Set(state.guessCompletedIds);
  const puzzleSet = new Set(state.puzzleCompletedIds);

  let alreadyDone = false;
  if (mode === 'memory') {
    alreadyDone = memorySet.has(itemId);
    memorySet.add(itemId);
  } else if (mode === 'guess') {
    alreadyDone = guessSet.has(itemId);
    guessSet.add(itemId);
  } else {
    alreadyDone = puzzleSet.has(itemId);
    puzzleSet.add(itemId);
  }

  const earnedXp = alreadyDone ? Math.round(xpReward * 0.3) : xpReward;
  const earnedCoins = alreadyDone ? Math.round(coinsReward * 0.3) : coinsReward;

  let nextState = touchLearningStreak(
    {
      ...state,
      memoryCompletedIds: Array.from(memorySet),
      guessCompletedIds: Array.from(guessSet),
      puzzleCompletedIds: Array.from(puzzleSet),
      totalPoints: state.totalPoints + earnedXp,
      coins: state.coins + earnedCoins,
    },
    todayKey
  );

  nextState = maybeCompleteDailyChallenge(nextState, 'game', todayKey);
  return finalizeAchievementsAndNotifications(nextState);
}

export function applyGalaxyAttackResult(
  state: UserProgressState,
  params: {
    score: number;
    coinsEarned: number;
    levelReached: number;
    victory: boolean;
  },
  todayKey: string = getTodayDateKey()
): UserProgressState {
  const safeScore = Math.max(0, Math.round(params.score));
  const safeCoins = Math.max(0, Math.round(params.coinsEarned));
  const clampedLevel = Math.max(1, Math.min(5, Math.round(params.levelReached)));
  const xpEarned = safeScore > 0 ? Math.min(200, Math.max(10, Math.round(safeScore / 15))) : 0;

  let nextState = touchLearningStreak(
    {
      ...state,
      galaxyHighScore: Math.max(state.galaxyHighScore, safeScore),
      galaxyHighestLevel: Math.max(state.galaxyHighestLevel, clampedLevel),
      galaxyCurrentLevel: params.victory ? 1 : clampedLevel,
      coins: state.coins + safeCoins,
      totalPoints: state.totalPoints + xpEarned,
    },
    todayKey
  );

  if (safeScore >= 150 || params.victory) {
    nextState = maybeCompleteDailyChallenge(nextState, 'game', todayKey);
  }

  return finalizeAchievementsAndNotifications(nextState);
}

export function saveGalaxyLevelCheckpoint(
  state: UserProgressState,
  currentLevel: number,
  highScore: number
): UserProgressState {
  const clamped = Math.max(1, Math.min(5, Math.round(currentLevel)));
  return {
    ...state,
    galaxyCurrentLevel: clamped,
    galaxyHighestLevel: Math.max(state.galaxyHighestLevel, clamped),
    galaxyHighScore: Math.max(state.galaxyHighScore, Math.max(0, Math.round(highScore))),
  };
}

export function buyGalaxyShip(
  state: UserProgressState,
  shipId: string
): { state: UserProgressState; success: boolean; reason?: 'already-owned' | 'insufficient-coins' } {
  const ship = getShipById(shipId);
  if (state.ownedShipIds.includes(ship.id)) {
    return {
      state: { ...state, equippedShipId: ship.id },
      success: false,
      reason: 'already-owned',
    };
  }
  if (state.coins < ship.price) {
    return {
      state,
      success: false,
      reason: 'insufficient-coins',
    };
  }
  return {
    state: {
      ...state,
      coins: state.coins - ship.price,
      ownedShipIds: [...state.ownedShipIds, ship.id],
      equippedShipId: ship.id,
    },
    success: true,
  };
}

export function equipGalaxyShip(state: UserProgressState, shipId: string): UserProgressState {
  if (!state.ownedShipIds.includes(shipId)) {
    return state;
  }
  return {
    ...state,
    equippedShipId: shipId,
  };
}

export function updateProfileCharacter(
  state: UserProgressState,
  avatarId: string,
  avatarUrl?: string
): UserProgressState {
  const trimmed = avatarId.trim();
  if (!trimmed) return state;
  return {
    ...state,
    profile: {
      ...state.profile,
      avatarId: trimmed,
      avatarUrl: avatarUrl ?? state.profile.avatarUrl,
    },
  };
}

export type AudioSettingsPatch = Partial<
  Pick<
    UserProgressState,
    | 'soundEnabled'
    | 'musicEnabled'
    | 'appMusicEnabled'
    | 'gameMusicEnabled'
    | 'muteAll'
    | 'musicVolume'
    | 'sfxVolume'
    | 'videoVolume'
  >
>;

export function updateAudioSettings(
  state: UserProgressState,
  patch: AudioSettingsPatch
): UserProgressState {
  const clampVol = (v: number | undefined, prev: number) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : prev;

  const nextAppMusic =
    typeof patch.appMusicEnabled === 'boolean'
      ? patch.appMusicEnabled
      : typeof patch.musicEnabled === 'boolean'
      ? patch.musicEnabled
      : state.appMusicEnabled;

  const nextGameMusic =
    typeof patch.gameMusicEnabled === 'boolean'
      ? patch.gameMusicEnabled
      : typeof patch.musicEnabled === 'boolean'
      ? patch.musicEnabled
      : state.gameMusicEnabled;

  return {
    ...state,
    soundEnabled: typeof patch.soundEnabled === 'boolean' ? patch.soundEnabled : state.soundEnabled,
    musicEnabled:
      typeof patch.musicEnabled === 'boolean'
        ? patch.musicEnabled
        : nextAppMusic || nextGameMusic,
    appMusicEnabled: nextAppMusic,
    gameMusicEnabled: nextGameMusic,
    muteAll: typeof patch.muteAll === 'boolean' ? patch.muteAll : state.muteAll,
    musicVolume: clampVol(patch.musicVolume, state.musicVolume),
    sfxVolume: clampVol(patch.sfxVolume, state.sfxVolume),
    videoVolume: clampVol(patch.videoVolume, state.videoVolume),
  };
}

function finalizeAchievementsAndNotifications(
  state: UserProgressState
): UserProgressState {
  const { newlyUnlockedIds, allUnlockedIds, bonusPoints } = evaluateAchievements(state);
  if (newlyUnlockedIds.length === 0) {
    return state;
  }

  const newNotifications = newlyUnlockedIds.map((id) => {
    const ach = ACHIEVEMENTS.find((a) => a.id === id);
    return {
      id: `ach-${id}-${Date.now()}`,
      title: `Trofi Terbuka: ${ach?.title ?? id}`,
      message: `${ach?.description ?? ''} (+${ach?.pointsReward ?? 0} XP)`,
      timestampLabel: 'Baru saja',
      read: false,
    };
  });

  return {
    ...state,
    unlockedAchievementIds: allUnlockedIds,
    totalPoints: state.totalPoints + bonusPoints,
    coins: state.coins + newlyUnlockedIds.length * 25,
    notifications: [...newNotifications, ...state.notifications].slice(0, 15),
  };
}

export function loadProgressState(): UserProgressState {
  const fallback = createInitialProgressState();
  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return touchLearningStreak(fallback);
    const parsed = JSON.parse(raw) as Partial<UserProgressState>;
    const merged: UserProgressState = {
      ...fallback,
      ...parsed,
      profile: {
        ...fallback.profile,
        ...(parsed.profile ?? {}),
        avatarId:
          typeof parsed.profile?.avatarId === 'string' && parsed.profile.avatarId.trim()
            ? parsed.profile.avatarId
            : fallback.profile.avatarId,
      },
      moduleProgressMap: {
        ...fallback.moduleProgressMap,
        ...(parsed.moduleProgressMap ?? {}),
      },
      completedModuleIds: Array.isArray(parsed.completedModuleIds)
        ? parsed.completedModuleIds
        : fallback.completedModuleIds,
      watchedVideoIds: Array.isArray(parsed.watchedVideoIds)
        ? parsed.watchedVideoIds
        : fallback.watchedVideoIds,
      quizHistory: Array.isArray(parsed.quizHistory)
        ? parsed.quizHistory
        : fallback.quizHistory,
      gameRecords:
        parsed.gameRecords && typeof parsed.gameRecords === 'object'
          ? parsed.gameRecords
          : fallback.gameRecords,
      memoryCompletedIds: Array.isArray(parsed.memoryCompletedIds)
        ? parsed.memoryCompletedIds
        : fallback.memoryCompletedIds,
      guessCompletedIds: Array.isArray(parsed.guessCompletedIds)
        ? parsed.guessCompletedIds
        : fallback.guessCompletedIds,
      puzzleCompletedIds: Array.isArray(parsed.puzzleCompletedIds)
        ? parsed.puzzleCompletedIds
        : fallback.puzzleCompletedIds,
      galaxyHighScore:
        typeof parsed.galaxyHighScore === 'number' && Number.isFinite(parsed.galaxyHighScore)
          ? parsed.galaxyHighScore
          : fallback.galaxyHighScore,
      galaxyHighestLevel:
        typeof parsed.galaxyHighestLevel === 'number' && Number.isFinite(parsed.galaxyHighestLevel)
          ? Math.max(1, Math.min(5, Math.round(parsed.galaxyHighestLevel)))
          : fallback.galaxyHighestLevel,
      galaxyCurrentLevel:
        typeof parsed.galaxyCurrentLevel === 'number' && Number.isFinite(parsed.galaxyCurrentLevel)
          ? Math.max(1, Math.min(5, Math.round(parsed.galaxyCurrentLevel)))
          : fallback.galaxyCurrentLevel,
      ownedShipIds:
        Array.isArray(parsed.ownedShipIds) && parsed.ownedShipIds.length > 0
          ? Array.from(new Set(['starter-fighter', ...parsed.ownedShipIds]))
          : fallback.ownedShipIds,
      equippedShipId:
        typeof parsed.equippedShipId === 'string' &&
        (Array.isArray(parsed.ownedShipIds)
          ? parsed.ownedShipIds.includes(parsed.equippedShipId)
          : parsed.equippedShipId === 'starter-fighter')
          ? parsed.equippedShipId
          : fallback.equippedShipId,
      unlockedAchievementIds: Array.isArray(parsed.unlockedAchievementIds)
        ? parsed.unlockedAchievementIds
        : fallback.unlockedAchievementIds,
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : fallback.notifications,
      totalPoints:
        typeof parsed.totalPoints === 'number' && Number.isFinite(parsed.totalPoints)
          ? parsed.totalPoints
          : fallback.totalPoints,
      coins:
        typeof parsed.coins === 'number' && Number.isFinite(parsed.coins)
          ? parsed.coins
          : fallback.coins,
      streakDays:
        typeof parsed.streakDays === 'number' && Number.isFinite(parsed.streakDays)
          ? parsed.streakDays
          : fallback.streakDays,
      lastActiveDate:
        typeof parsed.lastActiveDate === 'string'
          ? parsed.lastActiveDate
          : fallback.lastActiveDate,
      dailyChallengeCompletedDate:
        typeof parsed.dailyChallengeCompletedDate === 'string'
          ? parsed.dailyChallengeCompletedDate
          : null,
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean'
          ? parsed.soundEnabled
          : fallback.soundEnabled,
      musicEnabled:
        typeof parsed.musicEnabled === 'boolean'
          ? parsed.musicEnabled
          : fallback.musicEnabled,
      appMusicEnabled:
        typeof parsed.appMusicEnabled === 'boolean'
          ? parsed.appMusicEnabled
          : typeof parsed.musicEnabled === 'boolean'
          ? parsed.musicEnabled
          : fallback.appMusicEnabled,
      gameMusicEnabled:
        typeof parsed.gameMusicEnabled === 'boolean'
          ? parsed.gameMusicEnabled
          : typeof parsed.musicEnabled === 'boolean'
          ? parsed.musicEnabled
          : fallback.gameMusicEnabled,
      muteAll:
        typeof parsed.muteAll === 'boolean'
          ? parsed.muteAll
          : fallback.muteAll,
      musicVolume:
        typeof parsed.musicVolume === 'number' && Number.isFinite(parsed.musicVolume)
          ? Math.max(0, Math.min(100, Math.round(parsed.musicVolume)))
          : fallback.musicVolume,
      sfxVolume:
        typeof parsed.sfxVolume === 'number' && Number.isFinite(parsed.sfxVolume)
          ? Math.max(0, Math.min(100, Math.round(parsed.sfxVolume)))
          : fallback.sfxVolume,
      videoVolume:
        typeof parsed.videoVolume === 'number' && Number.isFinite(parsed.videoVolume)
          ? Math.max(0, Math.min(100, Math.round(parsed.videoVolume)))
          : fallback.videoVolume,
    };
    return touchLearningStreak(merged);
  } catch {
    return fallback;
  }
}

export function saveProgressState(state: UserProgressState): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors cleanly
  }
}
