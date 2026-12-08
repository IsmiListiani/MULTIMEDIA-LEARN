import { getShipById } from './shipsCatalog';

export const ARENA_WIDTH = 390;
export const ARENA_HEIGHT = 640;
export const WAVES_PER_LEVEL = 5;

export type GalaxyGameStatus =
  | 'title'
  | 'level-ready'
  | 'playing'
  | 'paused'
  | 'level-complete'
  | 'gameover'
  | 'victory';

export type EnemyKind = 'scout' | 'striker' | 'interceptor' | 'bomber' | 'boss';
export type PickupKind = 'coin' | 'power' | 'shield' | 'life';

export interface GalaxyLevelConfig {
  level: number;
  name: string;
  location: string;
  subtitle: string;
  bgTop: string;
  bgBottom: string;
  accentColor: string;
  enemySpeedMult: number;
  enemyFireRateMult: number;
  enemyHpBonus: number;
  clearBonusCoins: number;
}

export const GALAXY_LEVELS: GalaxyLevelConfig[] = [
  {
    level: 1,
    name: 'EARTH ORBIT',
    location: 'Orbit Planet Bumi',
    subtitle: 'Pertahankan orbit Bumi dari skuadron pengintai alien gelombang pertama.',
    bgTop: '#06193B',
    bgBottom: '#0E3977',
    accentColor: '#38D6FF',
    enemySpeedMult: 1,
    enemyFireRateMult: 1,
    enemyHpBonus: 0,
    clearBonusCoins: 25,
  },
  {
    level: 2,
    name: 'ASTEROID BELT',
    location: 'Sabuk Asteroid Kuno',
    subtitle: 'Asteroid melayang dan alien penyerang menyergap di antara batu antariksa.',
    bgTop: '#1B1835',
    bgBottom: '#35264E',
    accentColor: '#F59E0B',
    enemySpeedMult: 1.15,
    enemyFireRateMult: 1.18,
    enemyHpBonus: 1,
    clearBonusCoins: 35,
  },
  {
    level: 3,
    name: 'NEBULA GALAXY',
    location: 'Kabut Nebula Bintang',
    subtitle: 'Awan gas nebula magenta memantulkan laser musuh berkecepatan tinggi.',
    bgTop: '#240B3B',
    bgBottom: '#4C1D72',
    accentColor: '#E879F9',
    enemySpeedMult: 1.28,
    enemyFireRateMult: 1.32,
    enemyHpBonus: 1,
    clearBonusCoins: 50,
  },
  {
    level: 4,
    name: 'DARK SPACE STATION',
    location: 'Stasiun Luar Angkasa Gelap',
    subtitle: 'Pertahanan mekanik markas gelap dengan bomber berlapis baja.',
    bgTop: '#0F172A',
    bgBottom: '#1E293B',
    accentColor: '#F43F5E',
    enemySpeedMult: 1.4,
    enemyFireRateMult: 1.48,
    enemyHpBonus: 2,
    clearBonusCoins: 65,
  },
  {
    level: 5,
    name: 'ALIEN HOMEWORLD',
    location: 'Planet Asal Alien',
    subtitle: 'Serangan pamungkas menghadapi armada inti dan Boss OVERLORD XENON.',
    bgTop: '#290814',
    bgBottom: '#570F27',
    accentColor: '#FB7185',
    enemySpeedMult: 1.52,
    enemyFireRateMult: 1.65,
    enemyHpBonus: 3,
    clearBonusCoins: 100,
  },
];

export function getGalaxyLevelConfig(level: number): GalaxyLevelConfig {
  const idx = Math.max(0, Math.min(GALAXY_LEVELS.length - 1, Math.round(level) - 1));
  return GALAXY_LEVELS[idx];
}

export interface PlayerShip {
  shipId: string;
  x: number;
  y: number;
  radius: number;
  speed: number;
  lives: number;
  maxLives: number;
  powerLevel: number;
  fireCooldown: number;
  invulnTimer: number;
  shieldTimer: number;
  recoil: number;
}

export interface BulletEntity {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  fromPlayer: boolean;
  color: string;
}

export interface EnemyEntity {
  id: number;
  kind: EnemyKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hp: number;
  maxHp: number;
  fireTimer: number;
  scoreValue: number;
  coinValue: number;
  phase: number;
  color: string;
  hitFlash: number;
}

export interface PickupEntity {
  id: number;
  kind: PickupKind;
  x: number;
  y: number;
  vy: number;
  radius: number;
  phase: number;
}

export interface ParticleEntity {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export interface StarSpec {
  x: number;
  y: number;
  size: number;
  speed: number;
  alpha: number;
}

export interface GalaxyInput {
  moveLeft: boolean;
  moveRight: boolean;
  moveUp?: boolean;
  moveDown?: boolean;
  pointerActive: boolean;
  pointerX: number;
  pointerY: number;
  pointerTargetY?: number;
}

export interface GalaxySimulationEvents {
  shotFired?: boolean;
  enemyFired?: boolean;
  enemyDestroyed?: boolean;
  bossDestroyed?: boolean;
  coinCollected?: boolean;
  powerUpCollected?: boolean;
  playerHurt?: boolean;
  bossSpawned?: boolean;
  waveStarted?: boolean;
  levelCleared?: boolean;
  levelReadyStarted?: boolean;
  gameOver?: boolean;
  victory?: boolean;
}

export interface GalaxySimulationState {
  status: GalaxyGameStatus;
  timeSec: number;
  arenaWidth: number;
  arenaHeight: number;
  level: number;
  wave: number;
  totalWaves: number;
  score: number;
  highScore: number;
  coinsEarned: number;
  levelScore: number;
  levelCoins: number;
  levelEnemiesDefeated: number;
  readyTimer: number;
  levelBannerTimer: number;
  levelBannerText: string;
  nextEntityId: number;
  player: PlayerShip;
  bullets: BulletEntity[];
  enemies: EnemyEntity[];
  pickups: PickupEntity[];
  particles: ParticleEntity[];
  stars: StarSpec[];
}

export interface PlayerMovementBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  defaultY: number;
  bottomSafeMargin: number;
}

export function getPlayerBounds(
  arenaWidth: number,
  arenaHeight: number,
  radius = 17
): PlayerMovementBounds {
  const safeW = Math.max(240, arenaWidth);
  const safeH = Math.max(240, arenaHeight);
  // Wing span reaches +/-24 plus stroke; keep full hull inside horizontal canvas bounds
  const halfHullW = Math.max(26, radius + 9);
  const minX = halfHullW;
  const maxX = Math.max(minX, safeW - halfHullW);

  // Keep nose (y - 23) cleanly inside top of arena below HUD/banners
  const minY = Math.max(46, Math.round(safeH * 0.14));
  // Bottom safe margin: 10.5%-12.5% from bottom and >= 48 units so hull (+18) + thruster flames (+34) never clip
  const bottomSafeMargin = Math.max(48, Math.round(safeH * 0.105));
  const defaultBottomMargin = Math.max(56, Math.min(96, Math.round(safeH * 0.125)));
  const maxY = Math.max(minY, safeH - bottomSafeMargin);
  const defaultY = Math.max(minY, Math.min(maxY, safeH - defaultBottomMargin));

  return { minX, maxX, minY, maxY, defaultY, bottomSafeMargin };
}

function createStarfield(arenaWidth = ARENA_WIDTH, arenaHeight = ARENA_HEIGHT): StarSpec[] {
  const stars: StarSpec[] = [];
  for (let i = 0; i < 65; i++) {
    const seed = (i * 9301 + 49297) % 233280;
    const seed2 = (i * 4517 + 12345) % 233280;
    stars.push({
      x: (seed / 233280) * arenaWidth,
      y: (seed2 / 233280) * arenaHeight,
      size: 1 + (i % 3) * 0.75,
      speed: 24 + (i % 5) * 18,
      alpha: 0.25 + (i % 4) * 0.18,
    });
  }
  return stars;
}

export function resizeGalaxyArena(
  state: GalaxySimulationState,
  nextWidth: number,
  nextHeight: number
): void {
  const w = Math.max(260, nextWidth);
  const h = Math.max(280, nextHeight);
  if (Math.abs(state.arenaWidth - w) < 0.5 && Math.abs(state.arenaHeight - h) < 0.5) {
    return;
  }

  const sx = w / Math.max(1, state.arenaWidth);
  const sy = h / Math.max(1, state.arenaHeight);
  state.arenaWidth = w;
  state.arenaHeight = h;

  const bounds = getPlayerBounds(w, h, state.player.radius);
  if (state.status === 'title') {
    state.player.x = w / 2;
    state.player.y = bounds.defaultY;
  } else {
    state.player.x = Math.max(bounds.minX, Math.min(bounds.maxX, state.player.x * sx));
    state.player.y = Math.max(bounds.minY, Math.min(bounds.maxY, state.player.y * sy));
  }

  for (const s of state.stars) {
    s.x = (s.x * sx) % w;
    s.y = (s.y * sy) % h;
  }
  for (const enemy of state.enemies) {
    const margin = enemy.kind === 'boss' ? Math.min(56, w * 0.18) : 24;
    enemy.x = Math.max(margin, Math.min(w - margin, enemy.x * sx));
    enemy.y *= sy;
  }
  for (const b of state.bullets) {
    b.x *= sx;
    b.y *= sy;
  }
  for (const pk of state.pickups) {
    pk.x = Math.max(pk.radius, Math.min(w - pk.radius, pk.x * sx));
    pk.y *= sy;
  }
  for (const pt of state.particles) {
    pt.x *= sx;
    pt.y *= sy;
  }
}

export function spawnWaveEnemies(state: GalaxySimulationState): void {
  const lvlCfg = getGalaxyLevelConfig(state.level);
  const wave = state.wave;
  const isBossWave = state.level === 5 && wave === WAVES_PER_LEVEL;

  const arenaW = Math.max(260, state.arenaWidth || ARENA_WIDTH);

  if (isBossWave) {
    state.enemies.push({
      id: state.nextEntityId++,
      kind: 'boss',
      x: arenaW / 2,
      y: -60,
      vx: 78,
      vy: 42,
      radius: 42,
      hp: 55,
      maxHp: 55,
      fireTimer: 1.1,
      scoreValue: 800,
      coinValue: 80,
      phase: 0,
      color: '#F43F5E',
      hitFlash: 0,
    });
    return;
  }

  const count = 4 + Math.min(5, wave + Math.floor(state.level / 2));
  const spacing = (arenaW - 64) / Math.max(1, count - 1);

  for (let i = 0; i < count; i++) {
    const x = count === 1 ? arenaW / 2 : 32 + i * spacing;
    const y = -28 - (i % 2) * 32;

    let kind: EnemyKind = 'scout';
    let baseHp = 1 + lvlCfg.enemyHpBonus;
    let radius = 16;
    let vy = (52 + wave * 6) * lvlCfg.enemySpeedMult;
    let scoreValue = 25;
    let coinValue = 5;
    let color = '#38D6FF';

    if (wave >= 2 && i % 3 === 1) {
      kind = 'striker';
      baseHp = 2 + lvlCfg.enemyHpBonus;
      radius = 18;
      vy *= 0.95;
      scoreValue = 40;
      coinValue = 8;
      color = '#60A5FA';
    }
    if (wave >= 3 && i % 4 === 2) {
      kind = 'interceptor';
      baseHp = 2 + lvlCfg.enemyHpBonus;
      radius = 17;
      vy *= 1.12;
      scoreValue = 55;
      coinValue = 10;
      color = '#C084FC';
    }
    if ((wave >= 4 || state.level >= 3) && i === Math.floor(count / 2)) {
      kind = 'bomber';
      baseHp = 4 + lvlCfg.enemyHpBonus * 2;
      radius = 23;
      vy *= 0.78;
      scoreValue = 85;
      coinValue = 15;
      color = '#FB7185';
    }

    state.enemies.push({
      id: state.nextEntityId++,
      kind,
      x,
      y,
      vx: ((i % 2 === 0 ? 1 : -1) * (18 + wave * 4)),
      vy,
      radius,
      hp: baseHp,
      maxHp: baseHp,
      fireTimer: 1.0 + (i % 4) * 0.42,
      scoreValue,
      coinValue,
      phase: i * 0.8,
      color,
      hitFlash: 0,
    });
  }
}

function setupLevelIntro(
  state: GalaxySimulationState,
  levelNumber: number,
  resetLivesToFull = true
): void {
  const cfg = getGalaxyLevelConfig(levelNumber);
  state.level = cfg.level;
  state.wave = 1;
  state.totalWaves = WAVES_PER_LEVEL;
  state.levelScore = 0;
  state.levelCoins = 0;
  state.levelEnemiesDefeated = 0;
  state.bullets = [];
  state.enemies = [];
  state.pickups = [];
  state.particles = [];
  const bounds = getPlayerBounds(state.arenaWidth, state.arenaHeight, state.player.radius);
  state.player.x = state.arenaWidth / 2;
  state.player.y = bounds.defaultY;
  state.player.invulnTimer = 0.8;
  state.player.fireCooldown = 0.08;
  if (resetLivesToFull) {
    state.player.lives = state.player.maxLives;
  }
  state.status = 'playing';
  state.readyTimer = 0;
  state.levelBannerText = `LEVEL ${cfg.level} · ${cfg.name} · GELOMBANG 1/${WAVES_PER_LEVEL}`;
  state.levelBannerTimer = 2.4;
  spawnWaveEnemies(state);
}

export function createInitialGalaxyState(
  highScore = 0,
  autoStart = false,
  shipId = 'starter-fighter',
  startLevel = 1,
  arenaWidth = ARENA_WIDTH,
  arenaHeight = ARENA_HEIGHT
): GalaxySimulationState {
  const ship = getShipById(shipId);
  const clampedLevel = Math.max(1, Math.min(GALAXY_LEVELS.length, Math.round(startLevel)));
  const safeW = Math.max(260, arenaWidth);
  const safeH = Math.max(280, arenaHeight);
  const bounds = getPlayerBounds(safeW, safeH, 17);

  const state: GalaxySimulationState = {
    status: autoStart ? 'playing' : 'title',
    timeSec: 0,
    arenaWidth: safeW,
    arenaHeight: safeH,
    level: clampedLevel,
    wave: 1,
    totalWaves: WAVES_PER_LEVEL,
    score: 0,
    highScore,
    coinsEarned: 0,
    levelScore: 0,
    levelCoins: 0,
    levelEnemiesDefeated: 0,
    readyTimer: 0,
    levelBannerTimer: 0,
    levelBannerText: '',
    nextEntityId: 1,
    player: {
      shipId: ship.id,
      x: safeW / 2,
      y: bounds.defaultY,
      radius: 17,
      speed: Math.round(270 * ship.speedMult),
      lives: 3,
      maxLives: 3,
      powerLevel: 1,
      fireCooldown: 0,
      invulnTimer: 0,
      shieldTimer: 0,
      recoil: 0,
    },
    bullets: [],
    enemies: [],
    pickups: [],
    particles: [],
    stars: createStarfield(safeW, safeH),
  };

  if (autoStart) {
    setupLevelIntro(state, clampedLevel, true);
  }

  return state;
}

export function proceedToNextLevel(state: GalaxySimulationState): boolean {
  if (state.status !== 'level-complete') return false;
  if (state.level >= GALAXY_LEVELS.length) return false;

  const nextLvl = state.level + 1;
  setupLevelIntro(state, nextLvl, true);
  state.status = 'level-ready';
  state.readyTimer = 1.4;
  return true;
}

export function retryCurrentLevel(state: GalaxySimulationState): void {
  const failedLevel = Math.max(1, Math.min(GALAXY_LEVELS.length, state.level));
  state.score = Math.max(0, state.score - state.levelScore);
  state.player.powerLevel = 1;
  state.player.shieldTimer = 0;
  setupLevelIntro(state, failedLevel, true);
}

function addBurstParticles(
  state: GalaxySimulationState,
  x: number,
  y: number,
  color: string,
  count = 10
): void {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (i % 2) * 0.25;
    const spd = 45 + ((i * 37) % 110);
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd,
      life: 0.42,
      maxLife: 0.42,
      size: 2.5 + (i % 3),
      color,
    });
  }
}

function firePlayerWeapons(
  state: GalaxySimulationState,
  events: GalaxySimulationEvents
): void {
  const ship = getShipById(state.player.shipId);
  const p = state.player;
  const dmg = 1 + ship.damageBonus;
  const color = ship.accentColor;

  const spawnBullet = (offsetX: number, vx = 0, vy = -480) => {
    state.bullets.push({
      id: state.nextEntityId++,
      x: p.x + offsetX,
      y: p.y - 18,
      vx,
      vy,
      radius: 4,
      damage: dmg,
      fromPlayer: true,
      color,
    });
  };

  const totalTier = p.powerLevel + ship.bonusSpreadShots;
  if (totalTier <= 1) {
    spawnBullet(-6);
    spawnBullet(6);
  } else if (totalTier === 2) {
    spawnBullet(-10, -24);
    spawnBullet(0, 0);
    spawnBullet(10, 24);
  } else {
    spawnBullet(-12, -52);
    spawnBullet(-4, -10);
    spawnBullet(4, 10);
    spawnBullet(12, 52);
  }

  p.fireCooldown = Math.max(0.11, 0.23 / ship.fireRateMult);
  p.recoil = 1;
  events.shotFired = true;
}

function hurtPlayer(
  state: GalaxySimulationState,
  events: GalaxySimulationEvents
): void {
  const p = state.player;
  if (p.invulnTimer > 0) return;

  if (p.shieldTimer > 0) {
    p.shieldTimer = 0;
    p.invulnTimer = 1.0;
    addBurstParticles(state, p.x, p.y, '#38D6FF', 12);
    events.playerHurt = true;
    return;
  }

  p.lives = Math.max(0, p.lives - 1);
  p.invulnTimer = 1.4;
  p.powerLevel = Math.max(1, p.powerLevel - 1);
  addBurstParticles(state, p.x, p.y, '#F43F5E', 14);
  events.playerHurt = true;

  if (p.lives <= 0) {
    state.status = 'gameover';
    events.gameOver = true;
  }
}

export function stepGalaxySimulation(
  state: GalaxySimulationState,
  input: GalaxyInput,
  dtRaw: number,
  events: GalaxySimulationEvents = {}
): void {
  const dt = Math.max(0, Math.min(0.05, dtRaw));
  if (dt <= 0) return;

  const arenaW = Math.max(260, state.arenaWidth || ARENA_WIDTH);
  const arenaH = Math.max(280, state.arenaHeight || ARENA_HEIGHT);

  // Starfield always scrolls lightly when active
  if (state.status !== 'paused') {
    for (const s of state.stars) {
      s.y += s.speed * dt;
      if (s.y > arenaH) {
        s.y -= arenaH;
      }
    }
  }

  if (state.status === 'title' || state.status === 'paused' || state.status === 'level-complete' || state.status === 'gameover' || state.status === 'victory') {
    return;
  }

  state.timeSec += dt;

  // Update particles
  state.particles = state.particles.filter((pt) => {
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.life -= dt;
    return pt.life > 0;
  });

  if (state.status === 'level-ready') {
    state.readyTimer -= dt;
    if (state.readyTimer <= 0) {
      state.readyTimer = 0;
      state.status = 'playing';
      events.levelReadyStarted = true;
    }
    return;
  }

  if (state.levelBannerTimer > 0) {
    state.levelBannerTimer = Math.max(0, state.levelBannerTimer - dt);
  }

  // Player Movement (4-sided canvas boundary with safe bottom distance)
  const p = state.player;
  const bounds = getPlayerBounds(arenaW, arenaH, p.radius);
  if (input.moveLeft && !input.moveRight) {
    p.x -= p.speed * dt;
  } else if (input.moveRight && !input.moveLeft) {
    p.x += p.speed * dt;
  } else if (input.pointerActive) {
    const dx = input.pointerX - p.x;
    const maxMove = p.speed * 1.45 * dt;
    if (Math.abs(dx) <= maxMove) {
      p.x = input.pointerX;
    } else {
      p.x += Math.sign(dx) * maxMove;
    }
  }

  if (input.moveUp && !input.moveDown) {
    p.y -= p.speed * 0.85 * dt;
  } else if (input.moveDown && !input.moveUp) {
    p.y += p.speed * 0.85 * dt;
  } else if (input.pointerActive && input.pointerTargetY !== undefined) {
    const dy = input.pointerTargetY - p.y;
    const maxMoveY = p.speed * 1.35 * dt;
    if (Math.abs(dy) <= maxMoveY) {
      p.y = input.pointerTargetY;
    } else {
      p.y += Math.sign(dy) * maxMoveY;
    }
  }

  p.x = Math.max(bounds.minX, Math.min(bounds.maxX, p.x));
  p.y = Math.max(bounds.minY, Math.min(bounds.maxY, p.y));
  p.recoil = Math.max(0, p.recoil - dt * 6);
  p.invulnTimer = Math.max(0, p.invulnTimer - dt);
  p.shieldTimer = Math.max(0, p.shieldTimer - dt);

  // Auto-fire
  p.fireCooldown -= dt;
  if (p.fireCooldown <= 0) {
    firePlayerWeapons(state, events);
  }

  // Update Bullets
  state.bullets = state.bullets.filter((b) => {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    return b.y >= -24 && b.y <= arenaH + 24 && b.x >= -24 && b.x <= arenaW + 24;
  });

  // Update Enemies
  const lvlCfg = getGalaxyLevelConfig(state.level);
  const fireCutoffY = arenaH - Math.max(130, arenaH * 0.25);
  for (const enemy of state.enemies) {
    enemy.hitFlash = Math.max(0, enemy.hitFlash - dt * 5);
    enemy.phase += dt * 2.4;

    if (enemy.kind === 'boss') {
      const bossStopY = Math.min(105, arenaH * 0.22);
      const bossMargin = Math.min(56, arenaW * 0.16);
      if (enemy.y < bossStopY) {
        enemy.y += enemy.vy * dt;
      } else {
        enemy.x += enemy.vx * dt;
        if (enemy.x < bossMargin || enemy.x > arenaW - bossMargin) {
          enemy.vx = -enemy.vx;
          enemy.x = Math.max(bossMargin, Math.min(arenaW - bossMargin, enemy.x));
        }
      }
      enemy.fireTimer -= dt * lvlCfg.enemyFireRateMult;
      if (enemy.fireTimer <= 0 && enemy.y >= 50) {
        enemy.fireTimer = 1.15;
        for (const spreadVx of [-95, 0, 95]) {
          state.bullets.push({
            id: state.nextEntityId++,
            x: enemy.x,
            y: enemy.y + enemy.radius - 4,
            vx: spreadVx,
            vy: 235,
            radius: 5,
            damage: 1,
            fromPlayer: false,
            color: '#FB7185',
          });
        }
        events.enemyFired = true;
      }
    } else {
      enemy.y += enemy.vy * dt;
      enemy.x += Math.sin(enemy.phase) * enemy.vx * dt;
      enemy.x = Math.max(24, Math.min(arenaW - 24, enemy.x));

      enemy.fireTimer -= dt * lvlCfg.enemyFireRateMult;
      if (enemy.fireTimer <= 0 && enemy.y > 20 && enemy.y < fireCutoffY) {
        enemy.fireTimer = 1.9 + (enemy.id % 3) * 0.45;
        state.bullets.push({
          id: state.nextEntityId++,
          x: enemy.x,
          y: enemy.y + enemy.radius,
          vx: 0,
          vy: 210 + state.level * 18,
          radius: 4,
          damage: 1,
          fromPlayer: false,
          color: '#FCA5A5',
        });
        events.enemyFired = true;
      }
    }
  }

  // Player Bullets vs Enemies
  const survivingBullets: BulletEntity[] = [];
  for (const b of state.bullets) {
    if (!b.fromPlayer) {
      // Enemy bullet vs Player
      const distSq = (b.x - p.x) ** 2 + (b.y - p.y) ** 2;
      if (distSq <= (b.radius + p.radius - 3) ** 2) {
        hurtPlayer(state, events);
        continue;
      }
      survivingBullets.push(b);
      continue;
    }

    let hitEnemy = false;
    for (const enemy of state.enemies) {
      if (enemy.hp <= 0) continue;
      const distSq = (b.x - enemy.x) ** 2 + (b.y - enemy.y) ** 2;
      if (distSq <= (b.radius + enemy.radius) ** 2) {
        enemy.hp -= b.damage;
        enemy.hitFlash = 1;
        hitEnemy = true;
        addBurstParticles(state, b.x, b.y, b.color, 4);
        break;
      }
    }
    if (!hitEnemy) {
      survivingBullets.push(b);
    }
  }
  state.bullets = survivingBullets;

  // Resolve defeated enemies & player-enemy collision
  const nextEnemies: EnemyEntity[] = [];
  for (const enemy of state.enemies) {
    if (enemy.hp <= 0) {
      state.score += enemy.scoreValue;
      state.levelScore += enemy.scoreValue;
      state.coinsEarned += enemy.coinValue;
      state.levelCoins += enemy.coinValue;
      state.levelEnemiesDefeated += 1;
      state.highScore = Math.max(state.highScore, state.score);

      if (enemy.kind === 'boss') {
        events.bossDestroyed = true;
        addBurstParticles(state, enemy.x, enemy.y, '#F43F5E', 24);
      } else {
        events.enemyDestroyed = true;
        addBurstParticles(state, enemy.x, enemy.y, enemy.color, 10);
      }

      // Drop pickups deterministically
      if (enemy.id % 5 === 0) {
        state.pickups.push({
          id: state.nextEntityId++,
          kind: enemy.id % 10 === 0 ? 'shield' : 'power',
          x: enemy.x,
          y: enemy.y,
          vy: 95,
          radius: 12,
          phase: 0,
        });
      } else if (enemy.id % 2 === 0) {
        state.pickups.push({
          id: state.nextEntityId++,
          kind: 'coin',
          x: enemy.x,
          y: enemy.y,
          vy: 105,
          radius: 11,
          phase: 0,
        });
      }
      continue;
    }

    // Check enemy escaping bottom
    if (enemy.y > arenaH + 36) {
      continue;
    }

    // Check collision with player
    const distSq = (enemy.x - p.x) ** 2 + (enemy.y - p.y) ** 2;
    if (distSq <= (enemy.radius + p.radius - 4) ** 2) {
      hurtPlayer(state, events);
      if (enemy.kind !== 'boss') {
        enemy.hp = 0;
        addBurstParticles(state, enemy.x, enemy.y, enemy.color, 8);
        continue;
      }
    }

    nextEnemies.push(enemy);
  }
  state.enemies = nextEnemies;

  // Update Pickups & Player collection
  const nextPickups: PickupEntity[] = [];
  for (const pk of state.pickups) {
    pk.y += pk.vy * dt;
    pk.phase += dt * 4;
    if (pk.y > arenaH + 24) continue;

    const distSq = (pk.x - p.x) ** 2 + (pk.y - p.y) ** 2;
    if (distSq <= (pk.radius + p.radius + 4) ** 2) {
      if (pk.kind === 'coin') {
        state.coinsEarned += 10;
        state.levelCoins += 10;
        events.coinCollected = true;
      } else if (pk.kind === 'power') {
        p.powerLevel = Math.min(3, p.powerLevel + 1);
        events.powerUpCollected = true;
      } else if (pk.kind === 'shield') {
        p.shieldTimer = 6.5;
        events.powerUpCollected = true;
      } else if (pk.kind === 'life') {
        p.lives = Math.min(p.maxLives, p.lives + 1);
        events.powerUpCollected = true;
      }
      continue;
    }
    nextPickups.push(pk);
  }
  state.pickups = nextPickups;

  // Wave / Level progression check
  if (state.status === 'playing' && state.enemies.length === 0) {
    if (state.wave < WAVES_PER_LEVEL) {
      state.wave += 1;
      events.waveStarted = true;
      if (state.level === 5 && state.wave === WAVES_PER_LEVEL) {
        events.bossSpawned = true;
        state.levelBannerText = 'PERINGATAN: BOSS OVERLORD XENON TIBA!';
      } else {
        state.levelBannerText = `LEVEL ${state.level} · ${lvlCfg.name} · GELOMBANG ${state.wave}/${WAVES_PER_LEVEL}`;
      }
      state.levelBannerTimer = 2.0;
      spawnWaveEnemies(state);
    } else {
      // Cleared all 5 waves of current level
      state.coinsEarned += lvlCfg.clearBonusCoins;
      state.levelCoins += lvlCfg.clearBonusCoins;
      if (state.level >= GALAXY_LEVELS.length) {
        state.status = 'victory';
        events.levelCleared = true;
        events.victory = true;
      } else {
        state.status = 'level-complete';
        events.levelCleared = true;
      }
    }
  }
}
