import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ARENA_WIDTH,
  createInitialGalaxyState,
  GALAXY_LEVELS,
  getPlayerBounds,
  proceedToNextLevel,
  resizeGalaxyArena,
  retryCurrentLevel,
  stepGalaxySimulation,
  WAVES_PER_LEVEL,
  type GalaxyInput,
  type GalaxySimulationEvents,
} from './galaxyAttackEngine';

const IDLE_INPUT: GalaxyInput = {
  moveLeft: false,
  moveRight: false,
  pointerActive: false,
  pointerX: ARENA_WIDTH / 2,
  pointerY: 500,
};

test('every level starts with 3 full lives and 5 total waves', () => {
  const sim = createInitialGalaxyState(0, true, 'starter-fighter', 1);
  assert.equal(sim.status, 'playing');
  assert.equal(sim.level, 1);
  assert.equal(sim.wave, 1);
  assert.equal(sim.totalWaves, WAVES_PER_LEVEL);
  assert.equal(sim.player.lives, 3);
  assert.ok(sim.enemies.length > 0);
});

test('advances through waves 1..5 and triggers manual level-complete pause after wave 5', () => {
  const sim = createInitialGalaxyState(0, true, 'starter-fighter', 1);
  for (let w = 1; w <= WAVES_PER_LEVEL; w++) {
    assert.equal(sim.wave, w);
    for (const enemy of sim.enemies) {
      enemy.hp = 0;
    }
    const events: GalaxySimulationEvents = {};
    stepGalaxySimulation(sim, IDLE_INPUT, 0.016, events);
    if (w < WAVES_PER_LEVEL) {
      assert.equal(sim.status, 'playing');
      assert.equal(events.waveStarted, true);
    } else {
      assert.equal(sim.status, 'level-complete');
      assert.equal(events.levelCleared, true);
    }
  }

  // Manual proceedToNextLevel transitions to Level 2 ready state with 3 full lives
  const ok = proceedToNextLevel(sim);
  assert.equal(ok, true);
  assert.equal(sim.level, 2);
  assert.equal(sim.wave, 1);
  assert.equal(sim.status, 'level-ready');
  assert.equal(sim.player.lives, 3);
});

test('losing all 3 lives on Level 3 sets gameover and retryCurrentLevel restarts Level 3 with 3 lives', () => {
  const sim = createInitialGalaxyState(0, true, 'blue-thunder', 3);
  sim.score = 450;
  sim.levelScore = 90;
  sim.player.lives = 1;
  sim.player.invulnTimer = 0;
  sim.player.shieldTimer = 0;

  // Hit player with enemy bullet
  sim.bullets.push({
    id: 999,
    x: sim.player.x,
    y: sim.player.y,
    vx: 0,
    vy: 100,
    radius: 5,
    damage: 1,
    fromPlayer: false,
    color: '#FCA5A5',
  });

  const events: GalaxySimulationEvents = {};
  stepGalaxySimulation(sim, IDLE_INPUT, 0.016, events);
  assert.equal(sim.status, 'gameover');
  assert.equal(events.gameOver, true);
  assert.equal(sim.level, 3);

  // Retry keeps Level 3, resets wave to 1, and restores 3 lives
  retryCurrentLevel(sim);
  assert.equal(sim.status, 'playing');
  assert.equal(sim.level, 3);
  assert.equal(sim.wave, 1);
  assert.equal(sim.player.lives, 3);
  assert.equal(sim.score, 360);
});

test('Level 5 Wave 5 spawns Overlord Xenon boss and defeating it triggers victory', () => {
  const sim = createInitialGalaxyState(0, true, 'quantum-apex', GALAXY_LEVELS.length);
  for (let w = 1; w < WAVES_PER_LEVEL; w++) {
    for (const e of sim.enemies) e.hp = 0;
    stepGalaxySimulation(sim, IDLE_INPUT, 0.016);
  }
  assert.equal(sim.wave, WAVES_PER_LEVEL);
  const boss = sim.enemies.find((e) => e.kind === 'boss');
  assert.ok(boss, 'Boss should spawn on Level 5 Wave 5');

  for (const e of sim.enemies) e.hp = 0;
  const events: GalaxySimulationEvents = {};
  stepGalaxySimulation(sim, IDLE_INPUT, 0.016, events);
  assert.equal(sim.status, 'victory');
  assert.equal(events.victory, true);
  assert.equal(events.bossDestroyed, true);
});

test('ship spawns 10-15% from bottom across smartphone sizes and clamps inside all 4 canvas boundaries', () => {
  const mobileArenas = [
    { w: 390, h: 430 }, // ~360x800 in mobile browser + bars
    { w: 390, h: 500 }, // ~375x812
    { w: 390, h: 640 }, // ~390x844
    { w: 390, h: 720 }, // ~430x932
  ];

  for (const { w, h } of mobileArenas) {
    const sim = createInitialGalaxyState(0, true, 'starter-fighter', 1, w, h);
    const distFromBottomPct = ((h - sim.player.y) / h) * 100;
    assert.ok(
      distFromBottomPct >= 10 && distFromBottomPct <= 15,
      `Expected 10-15% bottom margin for ${w}x${h}, got ${distFromBottomPct.toFixed(1)}%`
    );
    // Full ship hull + flame (+34) must stay completely inside canvas
    assert.ok(sim.player.y + 34 <= h, `Ship clipped at bottom for ${w}x${h}`);

    const bounds = getPlayerBounds(w, h, sim.player.radius);
    // Test all 4 movement bounds
    for (let i = 0; i < 60; i++) {
      stepGalaxySimulation(sim, { ...IDLE_INPUT, moveLeft: true, moveUp: true }, 0.05);
    }
    assert.ok(sim.player.x >= bounds.minX && sim.player.x <= bounds.maxX);
    assert.ok(sim.player.y >= bounds.minY && sim.player.y <= bounds.maxY);

    for (let i = 0; i < 60; i++) {
      stepGalaxySimulation(sim, { ...IDLE_INPUT, moveRight: true, moveDown: true }, 0.05);
    }
    assert.ok(sim.player.x <= bounds.maxX);
    assert.ok(sim.player.y <= bounds.maxY);
    assert.ok(sim.player.y + 34 <= h, `Bottom bound still keeps ship flame unclipped for ${w}x${h}`);
  }

  // Resize recalculates coordinates cleanly
  const simResize = createInitialGalaxyState(0, true, 'starter-fighter', 1, 390, 640);
  resizeGalaxyArena(simResize, 390, 440);
  assert.equal(simResize.arenaHeight, 440);
  assert.ok(simResize.player.y + 34 <= 440);
});
