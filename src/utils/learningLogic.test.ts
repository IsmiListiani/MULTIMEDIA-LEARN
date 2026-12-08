import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyGalaxyAttackResult,
  applyGameResult,
  applyModuleCompletion,
  applyQuestModeCompletion,
  applyQuizAttempt,
  applyVideoWatched,
  calculateOverallProgress,
  computeGameMatchScore,
  computeQuizResult,
  createInitialProgressState,
  getLevelFromXp,
  touchLearningStreak,
} from './learningLogic';
import { MATERIAL_MODULES, VIDEO_LESSONS } from '../data/multimediaData';

test('initial progress starts at 0% with 7 chapters and Level 1', () => {
  const initial = createInitialProgressState('2026-12-07');
  assert.equal(MATERIAL_MODULES.length, 7);
  assert.equal(calculateOverallProgress(initial), 0);
  const lvl = getLevelFromXp(initial.totalPoints);
  assert.equal(lvl.level, 1);
  assert.equal(initial.coins, 50);
  assert.equal(initial.galaxyHighScore, 0);
});

test('completing modules updates progress, XP, coins, and unlocks first-module achievement', () => {
  let state = createInitialProgressState('2026-12-07');
  state = applyModuleCompletion(state, MATERIAL_MODULES[0].id, '2026-12-07');

  assert.equal(state.completedModuleIds.length, 1);
  assert.equal(state.moduleProgressMap[MATERIAL_MODULES[0].id], 100);
  assert.ok(state.unlockedAchievementIds.includes('first-module'));
  assert.ok(state.totalPoints >= 90);
  assert.ok(state.coins >= 70);
  assert.ok(calculateOverallProgress(state) > 0);
});

test('completing all 7 modules, videos, quiz, and match levels reaches 100% progress', () => {
  let state = createInitialProgressState('2026-12-07');
  for (const mod of MATERIAL_MODULES) {
    state = applyModuleCompletion(state, mod.id, '2026-12-07');
  }
  for (const vid of VIDEO_LESSONS) {
    state = applyVideoWatched(state, vid.id, '2026-12-07');
  }
  const quiz = computeQuizResult(10, 10, 120);
  state = applyQuizAttempt(
    state,
    {
      id: 'test-quiz',
      dateIso: '2026-12-07T00:00:00.000Z',
      ...quiz,
    },
    '2026-12-07'
  );
  for (const level of [1, 2, 3]) {
    state = applyGameResult(
      state,
      {
        level,
        bestScore: 300,
        stars: 3,
        bestTimeLeft: 30,
      },
      '2026-12-07'
    );
  }

  assert.equal(calculateOverallProgress(state), 100);
  assert.ok(state.unlockedAchievementIds.includes('all-modules'));
  assert.ok(state.unlockedAchievementIds.includes('video-explorer'));
  assert.ok(state.unlockedAchievementIds.includes('quiz-master'));
  assert.ok(state.unlockedAchievementIds.includes('match-champion'));
  assert.ok(state.unlockedAchievementIds.includes('point-collector'));
  assert.ok(getLevelFromXp(state.totalPoints).level >= 4);
});

test('learning streak increments on consecutive day and resets after gap', () => {
  const day1 = createInitialProgressState('2026-12-07');
  const day2 = touchLearningStreak(day1, '2026-12-08');
  assert.equal(day2.streakDays, 2);

  const day5 = touchLearningStreak(day2, '2026-12-11');
  assert.equal(day5.streakDays, 1);
});

test('quest mode completions award XP, coins, and track unique items', () => {
  let state = createInitialProgressState('2026-12-07');
  const startCoins = state.coins;
  state = applyQuestModeCompletion(
    state,
    {
      mode: 'memory',
      itemId: 'mem-studio',
      xpReward: 70,
      coinsReward: 35,
    },
    '2026-12-07'
  );
  assert.ok(state.memoryCompletedIds.includes('mem-studio'));
  assert.ok(state.totalPoints >= 70);
  assert.ok(state.coins >= startCoins + 35);
});

test('computeQuizResult and computeGameMatchScore compute accurately', () => {
  const result = computeQuizResult(8, 10, 95);
  assert.equal(result.score, 80);
  assert.equal(result.wrongCount, 2);
  assert.equal(result.percentage, 80);

  const fastPerfect = computeGameMatchScore({
    matchedCount: 4,
    mistakes: 0,
    timeLeftSeconds: 40,
    timeLimitSeconds: 60,
    maxCombo: 4,
  });
  assert.equal(fastPerfect.stars, 3);
  assert.ok(fastPerfect.score > 250);
});

test('applyGalaxyAttackResult saves high score, coins, XP, and level reached', () => {
  let state = createInitialProgressState('2026-12-07');
  const startCoins = state.coins;
  state = applyGalaxyAttackResult(
    state,
    {
      score: 1200,
      coinsEarned: 75,
      levelReached: 4,
      victory: false,
    },
    '2026-12-07'
  );

  assert.equal(state.galaxyHighScore, 1200);
  assert.equal(state.galaxyHighestLevel, 4);
  assert.ok(state.coins >= startCoins + 75);
  assert.ok(state.totalPoints >= 80);
});

test('ship garage blocks purchase when coins are insufficient and preserves owned ships after game over', async () => {
  const { buyGalaxyShip, equipGalaxyShip, updateAudioSettings } = await import('./learningLogic');
  let state = createInitialProgressState('2026-12-07');
  assert.equal(state.coins, 50);
  assert.deepEqual(state.ownedShipIds, ['starter-fighter']);

  // Cannot buy Blue Thunder (100 coins) when balance is 50
  const denied = buyGalaxyShip(state, 'blue-thunder');
  assert.equal(denied.success, false);
  assert.equal(denied.reason, 'insufficient-coins');
  assert.equal(denied.state.coins, 50);

  // Earn 100 coins via gameplay, then buy Blue Thunder
  state = applyGalaxyAttackResult(
    state,
    { score: 500, coinsEarned: 100, levelReached: 2, victory: false },
    '2026-12-07'
  );
  const bought = buyGalaxyShip(state, 'blue-thunder');
  assert.equal(bought.success, true);
  assert.ok(bought.state.ownedShipIds.includes('blue-thunder'));
  assert.equal(bought.state.equippedShipId, 'blue-thunder');
  assert.equal(bought.state.coins, state.coins - 100);

  // Switch back to starter and back to blue-thunder
  let updated = equipGalaxyShip(bought.state, 'starter-fighter');
  assert.equal(updated.equippedShipId, 'starter-fighter');
  updated = equipGalaxyShip(updated, 'blue-thunder');
  assert.equal(updated.equippedShipId, 'blue-thunder');

  // Subsequent game over run does NOT delete owned ships or coins
  updated = applyGalaxyAttackResult(
    updated,
    { score: 100, coinsEarned: 15, levelReached: 1, victory: false },
    '2026-12-07'
  );
  assert.ok(updated.ownedShipIds.includes('blue-thunder'));
  assert.equal(updated.equippedShipId, 'blue-thunder');

  // Audio settings clamp and update cleanly
  updated = updateAudioSettings(updated, {
    appMusicEnabled: false,
    gameMusicEnabled: true,
    muteAll: true,
    musicVolume: 120,
    sfxVolume: -10,
    videoVolume: 140,
  });
  assert.equal(updated.appMusicEnabled, false);
  assert.equal(updated.gameMusicEnabled, true);
  assert.equal(updated.muteAll, true);
  assert.equal(updated.musicVolume, 100);
  assert.equal(updated.sfxVolume, 0);
  assert.equal(updated.videoVolume, 100);
});

test('galaxyCurrentLevel persists failed level for same-level retry and resets to 1 only after victory', async () => {
  const { saveGalaxyLevelCheckpoint } = await import('./learningLogic');
  let state = createInitialProgressState('2026-12-07');
  assert.equal(state.galaxyCurrentLevel, 1);

  // Player reaches Level 4 and checkpoints
  state = saveGalaxyLevelCheckpoint(state, 4, 1500);
  assert.equal(state.galaxyCurrentLevel, 4);
  assert.equal(state.galaxyHighestLevel, 4);

  // Player loses at Level 4 -> galaxyCurrentLevel stays at 4 so they retry Level 4!
  state = applyGalaxyAttackResult(
    state,
    { score: 1700, coinsEarned: 45, levelReached: 4, victory: false },
    '2026-12-07'
  );
  assert.equal(state.galaxyCurrentLevel, 4);
  assert.equal(state.galaxyHighScore, 1700);

  // Winning Level 5 clears campaign and resets current level checkpoint to 1
  state = applyGalaxyAttackResult(
    state,
    { score: 4200, coinsEarned: 350, levelReached: 5, victory: true },
    '2026-12-07'
  );
  assert.equal(state.galaxyCurrentLevel, 1);
  assert.equal(state.galaxyHighestLevel, 5);
});

test('updateProfileCharacter persists chosen avatarId without changing name, XP, coins, streak, or game progress', async () => {
  const { updateProfileCharacter } = await import('./learningLogic');
  let state = createInitialProgressState('2026-12-07');
  assert.equal(state.profile.avatarId, 'char-04');

  state = applyGalaxyAttackResult(
    state,
    { score: 900, coinsEarned: 60, levelReached: 3, victory: false },
    '2026-12-07'
  );
  const beforeName = state.profile.name;
  const beforeXp = state.totalPoints;
  const beforeCoins = state.coins;
  const beforeStreak = state.streakDays;
  const beforeLevel = state.galaxyCurrentLevel;

  const updated = updateProfileCharacter(state, 'char-10', '/avatars/char_10_robot.jpg');
  assert.equal(updated.profile.avatarId, 'char-10');
  assert.equal(updated.profile.avatarUrl, '/avatars/char_10_robot.jpg');
  assert.equal(updated.profile.name, beforeName);
  assert.equal(updated.totalPoints, beforeXp);
  assert.equal(updated.coins, beforeCoins);
  assert.equal(updated.streakDays, beforeStreak);
  assert.equal(updated.galaxyCurrentLevel, beforeLevel);
});
