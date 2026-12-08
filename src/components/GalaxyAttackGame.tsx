import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Coins,
  Gamepad2,
  Heart,
  Lock,
  Music,
  Pause,
  Play,
  Rocket,
  RotateCcw,
  Settings,
  Shield,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {
  ARENA_HEIGHT,
  ARENA_WIDTH,
  createInitialGalaxyState,
  GALAXY_LEVELS,
  getGalaxyLevelConfig,
  proceedToNextLevel,
  resizeGalaxyArena,
  retryCurrentLevel,
  stepGalaxySimulation,
  WAVES_PER_LEVEL,
  type BulletEntity,
  type EnemyEntity,
  type GalaxyGameStatus,
  type GalaxyInput,
  type GalaxySimulationEvents,
  type GalaxySimulationState,
  type PickupEntity,
  type PlayerShip,
} from '../game/galaxyAttackEngine';
import { GALAXY_SHIPS, getShipById } from '../game/shipsCatalog';
import type { AudioSettingsPatch } from '../utils/learningLogic';
import {
  getLevelMusicTrack,
  pauseBackgroundMusic,
  playBossAlertFx,
  playBossExplosionFx,
  playClickFx,
  playCoinFx,
  playEnemyAttackFx,
  playErrorFx,
  playExplosionFx,
  playGameOverFx,
  playHitHurtFx,
  playLaserFx,
  playLevelCompleteFx,
  playLevelTransitionFx,
  playPowerUpFx,
  playSuccessFx,
  playVictoryFx,
  resumeBackgroundMusic,
  setBackgroundTrack,
  unlockAudioContext,
} from '../utils/soundFx';
import { ShipPreviewSvg } from './ShipPreviewSvg';

interface HudSnapshot {
  status: GalaxyGameStatus;
  level: number;
  wave: number;
  totalWaves: number;
  score: number;
  highScore: number;
  coinsEarned: number;
  lives: number;
  powerLevel: number;
  shieldActive: boolean;
  bossHp: number;
  bossMaxHp: number;
  bannerText: string;
  showBanner: boolean;
  isNewRecord: boolean;
  levelScore: number;
  levelCoins: number;
  levelEnemiesDefeated: number;
  readySeconds: number;
}

type MenuPanel = 'none' | 'garage' | 'guide' | 'settings';

function drawPlayerShipOnCanvas(
  ctx: CanvasRenderingContext2D,
  player: PlayerShip,
  timeSec: number
): void {
  const { x, y, recoil, invulnTimer, shieldTimer, shipId } = player;
  const spec = getShipById(shipId);

  if (invulnTimer > 0 && Math.floor(timeSec * 16) % 2 === 0) {
    ctx.globalAlpha = 0.45;
  }

  const drawY = y + recoil * 3;
  ctx.save();
  ctx.translate(x, drawY);

  // Twin Thruster Flames
  const flameLen = 11 + Math.sin(timeSec * 36) * 4;
  ctx.fillStyle = spec.accentColor;
  ctx.beginPath();
  ctx.moveTo(-8, 16);
  ctx.lineTo(-5, 16 + flameLen);
  ctx.lineTo(-2, 16);
  ctx.moveTo(2, 16);
  ctx.lineTo(5, 16 + flameLen);
  ctx.lineTo(8, 16);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(-6, 16);
  ctx.lineTo(-5, 16 + flameLen * 0.52);
  ctx.lineTo(-4, 16);
  ctx.moveTo(4, 16);
  ctx.lineTo(5, 16 + flameLen * 0.52);
  ctx.lineTo(6, 16);
  ctx.fill();

  // Outer Hull Geometry
  ctx.fillStyle = spec.secondaryColor;
  ctx.strokeStyle = spec.accentColor;
  ctx.lineWidth = 1.6;

  if (shipId === 'blue-thunder') {
    ctx.beginPath();
    ctx.moveTo(0, -23);
    ctx.lineTo(7, -8);
    ctx.lineTo(24, -2);
    ctx.lineTo(20, 16);
    ctx.lineTo(9, 12);
    ctx.lineTo(5, 18);
    ctx.lineTo(-5, 18);
    ctx.lineTo(-9, 12);
    ctx.lineTo(-20, 16);
    ctx.lineTo(-24, -2);
    ctx.lineTo(-7, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (shipId === 'neon-hunter') {
    ctx.beginPath();
    ctx.moveTo(0, -23);
    ctx.lineTo(5, -7);
    ctx.lineTo(14, -14);
    ctx.lineTo(17, 4);
    ctx.lineTo(23, 14);
    ctx.lineTo(8, 13);
    ctx.lineTo(5, 18);
    ctx.lineTo(-5, 18);
    ctx.lineTo(-8, 13);
    ctx.lineTo(-23, 14);
    ctx.lineTo(-17, 4);
    ctx.lineTo(-14, -14);
    ctx.lineTo(-5, -7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(9, -4);
    ctx.lineTo(23, 8);
    ctx.lineTo(18, 17);
    ctx.lineTo(8, 12);
    ctx.lineTo(5, 18);
    ctx.lineTo(-5, 18);
    ctx.lineTo(-8, 12);
    ctx.lineTo(-18, 17);
    ctx.lineTo(-23, 8);
    ctx.lineTo(-9, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Cockpit
  ctx.fillStyle = spec.primaryColor;
  ctx.beginPath();
  ctx.ellipse(0, -2, 5, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#E0F2FE';
  ctx.beginPath();
  ctx.ellipse(0, -4, 2.2, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  if (shieldTimer > 0) {
    ctx.strokeStyle = '#38D6FF';
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.6 + Math.sin(timeSec * 8) * 0.25;
    ctx.beginPath();
    ctx.arc(0, 0, 27, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
  ctx.globalAlpha = 1;
}

function drawEnemyOnCanvas(ctx: CanvasRenderingContext2D, enemy: EnemyEntity, timeSec: number): void {
  ctx.save();
  ctx.translate(enemy.x, enemy.y);

  const fillCol = enemy.hitFlash > 0.2 ? '#FFFFFF' : enemy.color;
  ctx.fillStyle = fillCol;
  ctx.strokeStyle = '#E0F2FE';
  ctx.lineWidth = 1.4;

  if (enemy.kind === 'boss') {
    // Boss OVERLORD XENON
    ctx.beginPath();
    ctx.moveTo(0, 38);
    ctx.lineTo(20, 14);
    ctx.lineTo(44, 6);
    ctx.lineTo(36, -24);
    ctx.lineTo(14, -36);
    ctx.lineTo(-14, -36);
    ctx.lineTo(-36, -24);
    ctx.lineTo(-44, 6);
    ctx.lineTo(-20, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#071A36';
    ctx.beginPath();
    ctx.arc(0, 2, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = Math.floor(timeSec * 6) % 2 === 0 ? '#38D6FF' : '#FACC15';
    ctx.beginPath();
    ctx.arc(0, 2, 6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const r = enemy.radius;
    ctx.beginPath();
    ctx.moveTo(0, r);
    ctx.lineTo(r * 0.9, -r * 0.2);
    ctx.lineTo(r * 0.45, -r);
    ctx.lineTo(-r * 0.45, -r);
    ctx.lineTo(-r * 0.9, -r * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#071A36';
    ctx.beginPath();
    ctx.arc(0, -1, r * 0.34, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawBulletOnCanvas(ctx: CanvasRenderingContext2D, b: BulletEntity): void {
  ctx.save();
  ctx.fillStyle = b.color;
  if (b.fromPlayer) {
    ctx.fillRect(b.x - 2, b.y - 8, 4, 14);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(b.x - 1, b.y - 6, 2, 8);
  } else {
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPickupOnCanvas(ctx: CanvasRenderingContext2D, pk: PickupEntity): void {
  ctx.save();
  ctx.translate(pk.x, pk.y);
  ctx.scale(1 + Math.sin(pk.phase) * 0.08, 1 + Math.sin(pk.phase) * 0.08);

  if (pk.kind === 'coin') {
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(0, 0, pk.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    ctx.fillStyle = pk.kind === 'shield' ? '#38D6FF' : '#34D399';
    ctx.beginPath();
    ctx.roundRect(-10, -10, 20, 20, 5);
    ctx.fill();
    ctx.fillStyle = '#071A36';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pk.kind === 'shield' ? 'S' : 'P', 0, 1);
  }
  ctx.restore();
}

function renderGalaxyScene(
  ctx: CanvasRenderingContext2D,
  sim: GalaxySimulationState,
  viewW: number,
  viewH: number,
  scale: number
): void {
  const cfg = getGalaxyLevelConfig(sim.level);
  const arenaW = Math.max(260, sim.arenaWidth || ARENA_WIDTH);
  const arenaH = Math.max(280, sim.arenaHeight || ARENA_HEIGHT);

  // Sky Gradient fills 100% of the responsive canvas stage
  const grad = ctx.createLinearGradient(0, 0, 0, viewH);
  grad.addColorStop(0, cfg.bgTop);
  grad.addColorStop(1, cfg.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, viewW, viewH);

  // Distinct Level Location Backdrop mapped proportionally to full stage
  const bgScaleX = viewW / arenaW;
  const bgScaleY = viewH / arenaH;
  ctx.save();
  if (sim.level === 1) {
    // EARTH ORBIT: glowing Earth sphere + satellites
    const earthX = arenaW * 0.705 * bgScaleX;
    const earthY = arenaH * 0.65 * bgScaleY;
    const earthR = 125 * scale;
    const earthGrad = ctx.createRadialGradient(earthX, earthY, 24 * scale, earthX, earthY, earthR);
    earthGrad.addColorStop(0, '#38D6FF');
    earthGrad.addColorStop(0.6, '#1D4ED8');
    earthGrad.addColorStop(1, 'rgba(14,57,119,0)');
    ctx.fillStyle = earthGrad;
    ctx.beginPath();
    ctx.arc(earthX, earthY, earthR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#34D399';
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.ellipse(earthX - 20 * scale, earthY - 20 * scale, 36 * scale, 18 * scale, -0.3, 0, Math.PI * 2);
    ctx.ellipse(earthX + 25 * scale, earthY + 25 * scale, 28 * scale, 16 * scale, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.8;
    ctx.fillStyle = '#93C5FD';
    const satX = arenaW * 0.18 * bgScaleX;
    const satY = arenaH * 0.35 * bgScaleY;
    ctx.fillRect(satX, satY, 18 * scale, 10 * scale);
    ctx.fillRect(satX + 22 * scale, satY - 2 * scale, 12 * scale, 14 * scale);
    ctx.fillRect(satX + 38 * scale, satY, 18 * scale, 10 * scale);
  } else if (sim.level === 2) {
    // ASTEROID BELT
    ctx.fillStyle = 'rgba(245,158,11,0.16)';
    for (let i = 0; i < 6; i++) {
      const rx = ((i * 73 + 40) % arenaW) * bgScaleX;
      const ry = (((i * 110 + sim.timeSec * 14) % (arenaH + 60)) - 30) * bgScaleY;
      ctx.beginPath();
      ctx.arc(rx, ry, (18 + (i % 3) * 10) * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sim.level === 3) {
    // NEBULA GALAXY
    const nebX = arenaW * 0.28 * bgScaleX;
    const nebY = arenaH * 0.4 * bgScaleY;
    const neb = ctx.createRadialGradient(nebX, nebY, 20 * scale, nebX, nebY, 175 * scale);
    neb.addColorStop(0, 'rgba(232,121,249,0.38)');
    neb.addColorStop(1, 'rgba(76,29,114,0)');
    ctx.fillStyle = neb;
    ctx.fillRect(0, 0, viewW, viewH);
  } else if (sim.level === 4) {
    // DARK SPACE STATION
    ctx.strokeStyle = 'rgba(244,63,94,0.22)';
    ctx.lineWidth = 2;
    for (let y = 60 * bgScaleY; y < viewH; y += 120 * bgScaleY) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(viewW, y);
      ctx.stroke();
    }
  } else if (sim.level === 5) {
    // ALIEN HOMEWORLD
    const moonX = viewW * 0.5;
    const moonY = arenaH * 0.25 * bgScaleY;
    const moon = ctx.createRadialGradient(moonX, moonY, 12 * scale, moonX, moonY, 130 * scale);
    moon.addColorStop(0, 'rgba(251,113,133,0.45)');
    moon.addColorStop(1, 'rgba(87,15,39,0)');
    ctx.fillStyle = moon;
    ctx.fillRect(0, 0, viewW, viewH);
  }
  ctx.restore();

  // Stars spread across full canvas stage
  for (const s of sim.stars) {
    ctx.fillStyle = `rgba(255,255,255,${s.alpha})`;
    ctx.fillRect(s.x * bgScaleX, s.y * bgScaleY, s.size, s.size);
  }

  // Uniformly scaled logical game arena (1:1 aspect ratio, fills full stage edge-to-edge)
  ctx.save();
  ctx.scale(scale, scale);

  for (const pk of sim.pickups) drawPickupOnCanvas(ctx, pk);
  for (const b of sim.bullets) drawBulletOnCanvas(ctx, b);
  for (const enemy of sim.enemies) drawEnemyOnCanvas(ctx, enemy, sim.timeSec);
  if (sim.status !== 'title') {
    drawPlayerShipOnCanvas(ctx, sim.player, sim.timeSec);
  }
  for (const pt of sim.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

export function GalaxyAttackGame({
  highScore,
  savedCoins,
  savedCurrentLevel,
  highestLevelUnlocked,
  ownedShipIds,
  equippedShipId,
  soundEnabled,
  appMusicEnabled,
  gameMusicEnabled,
  muteAll,
  musicVolume,
  sfxVolume,
  onUpdateAudio,
  onBuyShip,
  onEquipShip,
  onCheckpointLevel,
  onFinishRun,
  onOpenQuestModes,
}: {
  highScore: number;
  savedCoins: number;
  savedCurrentLevel: number;
  highestLevelUnlocked: number;
  ownedShipIds: string[];
  equippedShipId: string;
  soundEnabled: boolean;
  appMusicEnabled: boolean;
  gameMusicEnabled: boolean;
  muteAll: boolean;
  musicVolume: number;
  sfxVolume: number;
  onUpdateAudio: (patch: AudioSettingsPatch) => void;
  onBuyShip: (shipId: string) => { success: boolean; reason?: string };
  onEquipShip: (shipId: string) => void;
  onCheckpointLevel: (currentLevel: number, highScore: number) => void;
  onFinishRun: (result: {
    score: number;
    coinsEarned: number;
    levelReached: number;
    victory: boolean;
  }) => void;
  onOpenQuestModes: () => void;
}) {
  const autoStartOnMount =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [selectedStartLevel, setSelectedStartLevel] = useState<number>(
    Math.max(1, Math.min(GALAXY_LEVELS.length, savedCurrentLevel))
  );
  const [menuPanel, setMenuPanel] = useState<MenuPanel>('none');
  const [garageFeedback, setGarageFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewportRef = useRef({
    cw: ARENA_WIDTH,
    ch: ARENA_HEIGHT,
    dpr: 1,
    scale: 1,
    arenaW: ARENA_WIDTH,
    arenaH: ARENA_HEIGHT,
  });
  const dragAnchorRef = useRef({
    active: false,
    startRawY: 0,
    startPlayerY: ARENA_HEIGHT - 80,
  });
  const simRef = useRef<GalaxySimulationState>(
    createInitialGalaxyState(
      highScore,
      autoStartOnMount,
      equippedShipId,
      Math.max(1, Math.min(GALAXY_LEVELS.length, savedCurrentLevel))
    )
  );
  const inputRef = useRef<GalaxyInput>({
    moveLeft: false,
    moveRight: false,
    moveUp: false,
    moveDown: false,
    pointerActive: false,
    pointerX: ARENA_WIDTH / 2,
    pointerY: ARENA_HEIGHT - 80,
    pointerTargetY: undefined,
  });

  const highScoreRef = useRef(highScore);
  highScoreRef.current = highScore;
  const equippedShipRef = useRef(equippedShipId);
  equippedShipRef.current = equippedShipId;
  const soundRef = useRef(soundEnabled && !muteAll);
  soundRef.current = soundEnabled && !muteAll;
  const onFinishRunRef = useRef(onFinishRun);
  onFinishRunRef.current = onFinishRun;
  const onCheckpointRef = useRef(onCheckpointLevel);
  onCheckpointRef.current = onCheckpointLevel;

  const runReportedRef = useRef(false);
  const reportedCoinsRef = useRef(0);
  const wasPausedRef = useRef(false);

  const activeShip = getShipById(equippedShipId);
  const effectiveSfx = soundEnabled && !muteAll;

  const [hud, setHud] = useState<HudSnapshot>(() => {
    const s = simRef.current;
    const boss = s.enemies.find((e) => e.kind === 'boss');
    return {
      status: s.status,
      level: s.level,
      wave: s.wave,
      totalWaves: s.totalWaves,
      score: s.score,
      highScore: Math.max(highScore, s.highScore),
      coinsEarned: s.coinsEarned,
      lives: s.player.lives,
      powerLevel: s.player.powerLevel,
      shieldActive: s.player.shieldTimer > 0,
      bossHp: boss ? boss.hp : 0,
      bossMaxHp: boss ? boss.maxHp : 0,
      bannerText: s.levelBannerText,
      showBanner: s.levelBannerTimer > 0,
      isNewRecord: false,
      levelScore: s.levelScore,
      levelCoins: s.levelCoins,
      levelEnemiesDefeated: s.levelEnemiesDefeated,
      readySeconds: Math.max(0, Math.ceil(s.readyTimer)),
    };
  });

  const syncHudFromSim = useCallback((sim: GalaxySimulationState) => {
    setHud((prev) => {
      const boss = sim.enemies.find((e) => e.kind === 'boss');
      const nextBossHp = boss ? boss.hp : 0;
      const nextBossMax = boss ? boss.maxHp : 0;
      const showBanner = sim.levelBannerTimer > 0;
      const shieldActive = sim.player.shieldTimer > 0;
      const bestScore = Math.max(highScoreRef.current, sim.highScore);
      const isNewRecord =
        sim.score > 0 && sim.score >= bestScore && sim.score > highScoreRef.current;
      const readySeconds = Math.max(0, Math.ceil(sim.readyTimer));

      if (
        prev.status === sim.status &&
        prev.level === sim.level &&
        prev.wave === sim.wave &&
        prev.totalWaves === sim.totalWaves &&
        prev.score === sim.score &&
        prev.highScore === bestScore &&
        prev.coinsEarned === sim.coinsEarned &&
        prev.lives === sim.player.lives &&
        prev.powerLevel === sim.player.powerLevel &&
        prev.shieldActive === shieldActive &&
        prev.bossHp === nextBossHp &&
        prev.bossMaxHp === nextBossMax &&
        prev.showBanner === showBanner &&
        prev.bannerText === sim.levelBannerText &&
        prev.isNewRecord === isNewRecord &&
        prev.levelScore === sim.levelScore &&
        prev.levelCoins === sim.levelCoins &&
        prev.levelEnemiesDefeated === sim.levelEnemiesDefeated &&
        prev.readySeconds === readySeconds
      ) {
        return prev;
      }

      return {
        status: sim.status,
        level: sim.level,
        wave: sim.wave,
        totalWaves: sim.totalWaves,
        score: sim.score,
        highScore: bestScore,
        coinsEarned: sim.coinsEarned,
        lives: sim.player.lives,
        powerLevel: sim.player.powerLevel,
        shieldActive,
        bossHp: nextBossHp,
        bossMaxHp: nextBossMax,
        bannerText: sim.levelBannerText,
        showBanner,
        isNewRecord,
        levelScore: sim.levelScore,
        levelCoins: sim.levelCoins,
        levelEnemiesDefeated: sim.levelEnemiesDefeated,
        readySeconds,
      };
    });
  }, []);

  // Centralized Game BGM & Pause/Resume Music Control
  useEffect(() => {
    const canPlayGameMusic = gameMusicEnabled && !muteAll;
    if (hud.status === 'paused') {
      wasPausedRef.current = true;
      pauseBackgroundMusic();
      return;
    }

    if (hud.status === 'playing' || hud.status === 'level-ready') {
      if (wasPausedRef.current && hud.status === 'playing') {
        wasPausedRef.current = false;
        if (canPlayGameMusic) {
          resumeBackgroundMusic();
        } else {
          setBackgroundTrack('none', false, musicVolume, muteAll);
        }
      } else {
        setBackgroundTrack(getLevelMusicTrack(hud.level), canPlayGameMusic, musicVolume, muteAll);
      }
      return;
    }

    wasPausedRef.current = false;
    if (
      hud.status === 'title' ||
      hud.status === 'level-complete' ||
      hud.status === 'victory'
    ) {
      setBackgroundTrack('game-menu', canPlayGameMusic, musicVolume, muteAll);
      return;
    }

    setBackgroundTrack('none', false, musicVolume, muteAll);
  }, [hud.status, hud.level, gameMusicEnabled, muteAll, musicVolume]);

  const startNewRun = useCallback(
    (e?: React.SyntheticEvent, explicitLevel?: number) => {
      e?.currentTarget instanceof HTMLElement && e.currentTarget.blur();
      unlockAudioContext();
      const targetLevel = Math.max(
        1,
        Math.min(GALAXY_LEVELS.length, explicitLevel ?? selectedStartLevel)
      );
      playClickFx(soundRef.current);
      setMenuPanel('none');
      runReportedRef.current = false;
      reportedCoinsRef.current = 0;
      wasPausedRef.current = false;
      dragAnchorRef.current.active = false;
      inputRef.current.moveLeft = false;
      inputRef.current.moveRight = false;
      inputRef.current.moveUp = false;
      inputRef.current.moveDown = false;
      inputRef.current.pointerActive = false;
      inputRef.current.pointerTargetY = undefined;
      const vp = viewportRef.current;
      simRef.current = createInitialGalaxyState(
        Math.max(highScoreRef.current, simRef.current.highScore),
        true,
        equippedShipRef.current,
        targetLevel,
        vp.arenaW,
        vp.arenaH
      );
      onCheckpointRef.current(targetLevel, simRef.current.highScore);
      syncHudFromSim(simRef.current);
    },
    [selectedStartLevel, syncHudFromSim]
  );

  const handleRetryCurrentLevel = useCallback(
    (e?: React.SyntheticEvent) => {
      e?.currentTarget instanceof HTMLElement && e.currentTarget.blur();
      unlockAudioContext();
      const sim = simRef.current;
      playClickFx(soundRef.current);
      setMenuPanel('none');
      runReportedRef.current = false;
      wasPausedRef.current = false;
      dragAnchorRef.current.active = false;
      inputRef.current.moveLeft = false;
      inputRef.current.moveRight = false;
      inputRef.current.moveUp = false;
      inputRef.current.moveDown = false;
      inputRef.current.pointerActive = false;
      inputRef.current.pointerTargetY = undefined;
      retryCurrentLevel(sim);
      reportedCoinsRef.current = sim.coinsEarned;
      onCheckpointRef.current(sim.level, sim.highScore);
      syncHudFromSim(sim);
    },
    [syncHudFromSim]
  );

  const handleProceedNextLevel = useCallback(
    (e?: React.SyntheticEvent) => {
      e?.currentTarget instanceof HTMLElement && e.currentTarget.blur();
      unlockAudioContext();
      const sim = simRef.current;
      if (proceedToNextLevel(sim)) {
        playLevelTransitionFx(soundRef.current);
        setMenuPanel('none');
        wasPausedRef.current = false;
        setSelectedStartLevel(sim.level);
        onCheckpointRef.current(sim.level, sim.highScore);
        dragAnchorRef.current.active = false;
        inputRef.current.moveLeft = false;
        inputRef.current.moveRight = false;
        inputRef.current.moveUp = false;
        inputRef.current.moveDown = false;
        inputRef.current.pointerActive = false;
        inputRef.current.pointerTargetY = undefined;
        syncHudFromSim(sim);
      }
    },
    [syncHudFromSim]
  );

  const togglePause = useCallback(
    (e?: React.SyntheticEvent) => {
      e?.currentTarget instanceof HTMLElement && e.currentTarget.blur();
      unlockAudioContext();
      const sim = simRef.current;
      if (sim.status === 'playing') {
        playClickFx(soundRef.current);
        sim.status = 'paused';
        dragAnchorRef.current.active = false;
        inputRef.current.moveLeft = false;
        inputRef.current.moveRight = false;
        inputRef.current.moveUp = false;
        inputRef.current.moveDown = false;
        inputRef.current.pointerActive = false;
        inputRef.current.pointerTargetY = undefined;
        syncHudFromSim(sim);
      } else if (sim.status === 'paused') {
        playClickFx(soundRef.current);
        setMenuPanel('none');
        sim.status = 'playing';
        syncHudFromSim(sim);
      }
    },
    [syncHudFromSim]
  );

  const returnToTitle = useCallback(
    (e?: React.SyntheticEvent) => {
      e?.currentTarget instanceof HTMLElement && e.currentTarget.blur();
      unlockAudioContext();
      playClickFx(soundRef.current);
      setMenuPanel('none');
      wasPausedRef.current = false;
      dragAnchorRef.current.active = false;
      const nextLvl =
        simRef.current.status === 'victory' ? 1 : simRef.current.level;
      setSelectedStartLevel(nextLvl);
      const vp = viewportRef.current;
      simRef.current = createInitialGalaxyState(
        Math.max(highScoreRef.current, simRef.current.highScore),
        false,
        equippedShipRef.current,
        nextLvl,
        vp.arenaW,
        vp.arenaH
      );
      runReportedRef.current = false;
      reportedCoinsRef.current = 0;
      syncHudFromSim(simRef.current);
    },
    [syncHudFromSim]
  );

  useEffect(() => {
    const mapped = hud.status === 'victory' ? 'gameover' : hud.status;
    document.body.dataset.state = mapped;
    return () => {
      delete document.body.dataset.state;
    };
  }, [hud.status]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const sim = simRef.current;
      if (sim.status === 'title' && menuPanel === 'none' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        startNewRun();
        return;
      }
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        inputRef.current.moveLeft = true;
        inputRef.current.pointerActive = false;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        inputRef.current.moveRight = true;
        inputRef.current.pointerActive = false;
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        inputRef.current.moveUp = true;
        inputRef.current.pointerTargetY = undefined;
      }
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        inputRef.current.moveDown = true;
        inputRef.current.pointerTargetY = undefined;
      }
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        if (sim.status === 'playing' || sim.status === 'paused') {
          e.preventDefault();
          togglePause();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        inputRef.current.moveLeft = false;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        inputRef.current.moveRight = false;
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        inputRef.current.moveUp = false;
      }
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        inputRef.current.moveDown = false;
      }
    };

    const clearInputs = () => {
      dragAnchorRef.current.active = false;
      inputRef.current.moveLeft = false;
      inputRef.current.moveRight = false;
      inputRef.current.moveUp = false;
      inputRef.current.moveDown = false;
      inputRef.current.pointerActive = false;
      inputRef.current.pointerTargetY = undefined;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearInputs);
    document.addEventListener('visibilitychange', clearInputs);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearInputs);
      document.removeEventListener('visibilitychange', clearInputs);
    };
  }, [menuPanel, startNewRun, togglePause]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stageEl = stageRef.current;
    if (!canvas || !stageEl) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const syncCanvasMetrics = () => {
      const rect = stageEl.getBoundingClientRect();
      const cw = Math.max(240, Math.round(rect.width || ARENA_WIDTH));
      const ch = Math.max(240, Math.round(rect.height || ARENA_HEIGHT));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const scale = Math.max(0.55, Math.min(cw / ARENA_WIDTH, ch / 430));
      const arenaW = cw / scale;
      const arenaH = ch / scale;

      viewportRef.current = { cw, ch, dpr, scale, arenaW, arenaH };
      resizeGalaxyArena(simRef.current, arenaW, arenaH);

      const targetW = Math.round(cw * dpr);
      const targetH = Math.round(ch * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncCanvasMetrics();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        syncCanvasMetrics();
      });
      resizeObserver.observe(stageEl);
    }
    window.addEventListener('resize', syncCanvasMetrics);
    window.addEventListener('orientationchange', syncCanvasMetrics);

    let rafId = 0;
    let lastTime = performance.now();
    let hudSyncAccum = 0;
    let shotSoundAccum = 0;
    let enemyFireSoundAccum = 0;

    const loop = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      const sim = simRef.current;
      const events: GalaxySimulationEvents = {};
      stepGalaxySimulation(sim, inputRef.current, dt, events);

      const sfx = soundRef.current;
      shotSoundAccum += dt;
      enemyFireSoundAccum += dt;

      if (
        sim.status === 'playing' ||
        sim.status === 'level-ready' ||
        events.gameOver ||
        events.victory ||
        events.levelCleared
      ) {
        if (events.shotFired && shotSoundAccum >= 0.16) {
          playLaserFx(sfx);
          shotSoundAccum = 0;
        }
        if (events.enemyFired && enemyFireSoundAccum >= 0.28) {
          playEnemyAttackFx(sfx);
          enemyFireSoundAccum = 0;
        }
        if (events.bossDestroyed) {
          playBossExplosionFx(sfx);
        } else if (events.enemyDestroyed) {
          playExplosionFx(sfx, false);
        }
        if (events.coinCollected) {
          playCoinFx(sfx);
        }
        if (events.powerUpCollected) {
          playPowerUpFx(sfx);
        }
        if (events.playerHurt) {
          playHitHurtFx(sfx);
        }
        if (events.bossSpawned) {
          playBossAlertFx(sfx);
        }
        if (events.levelCleared && sim.status === 'level-complete') {
          playLevelCompleteFx(sfx);
        }
        if (events.levelReadyStarted) {
          playPowerUpFx(sfx);
        }
        if (events.victory) {
          playVictoryFx(sfx);
        }
        if (events.gameOver) {
          playGameOverFx(sfx);
        }
      }

      if (
        (sim.status === 'gameover' || sim.status === 'victory') &&
        !runReportedRef.current
      ) {
        runReportedRef.current = true;
        const deltaCoins = Math.max(0, sim.coinsEarned - reportedCoinsRef.current);
        reportedCoinsRef.current = sim.coinsEarned;
        onFinishRunRef.current({
          score: sim.score,
          coinsEarned: deltaCoins,
          levelReached: sim.level,
          victory: sim.status === 'victory',
        });
      }

      const vp = viewportRef.current;
      ctx.setTransform(vp.dpr, 0, 0, vp.dpr, 0, 0);
      renderGalaxyScene(ctx, sim, vp.cw, vp.ch, vp.scale);

      hudSyncAccum += dt;
      if (
        hudSyncAccum >= 0.08 ||
        events.enemyDestroyed ||
        events.playerHurt ||
        events.coinCollected ||
        events.powerUpCollected ||
        events.waveStarted ||
        events.levelCleared ||
        events.levelReadyStarted ||
        events.gameOver ||
        events.victory
      ) {
        hudSyncAccum = 0;
        syncHudFromSim(sim);
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', syncCanvasMetrics);
      window.removeEventListener('orientationchange', syncCanvasMetrics);
    };
  }, [syncHudFromSim]);

  const updatePointerCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const vp = viewportRef.current;
    const localX = clientX - rect.left;
    const localY = clientY - rect.top;
    const rawX = localX / Math.max(0.01, vp.scale);
    const rawY = localY / Math.max(0.01, vp.scale);
    inputRef.current.pointerX = Math.max(0, Math.min(vp.arenaW, rawX));
    inputRef.current.pointerY = Math.max(0, Math.min(vp.arenaH, rawY));
  };

  const isMenu = hud.status === 'title';

  return (
    <div className="relative w-full h-full flex-1 min-h-0 flex flex-col bg-[#040E21] text-white select-none overflow-hidden">
      {/* Compact Top In-Game HUD (Level, Wave, Lives, Score, Coins, Settings, Pause + Weapon & Location) */}
      {!isMenu && (
        <div className="relative z-20 shrink-0 bg-[#071A36] border-b border-[#38D6FF]/25 px-2.5 min-[375px]:px-3 py-1.5 space-y-1">
          <div className="flex items-center justify-between gap-1.5 min-[375px]:gap-2">
            <div className="flex items-center gap-1 min-[375px]:gap-1.5 min-w-0">
              <div className="px-1.5 min-[375px]:px-2 py-0.5 rounded-md bg-[#102B55] border border-[#38D6FF]/35 text-[9.5px] min-[375px]:text-[11px] font-extrabold text-[#38D6FF] tabular-nums whitespace-nowrap">
                LVL {hud.level}/{GALAXY_LEVELS.length}
              </div>
              <div className="px-1.5 min-[375px]:px-2 py-0.5 rounded-md bg-[#040E21] border border-[#38D6FF]/25 text-[9.5px] min-[375px]:text-[10px] font-extrabold text-[#A7DEFF] tabular-nums whitespace-nowrap">
                W {hud.wave}/{hud.totalWaves || WAVES_PER_LEVEL}
              </div>
              <div
                className="flex items-center gap-0.5 shrink-0"
                aria-label={`Nyawa tersisa ${hud.lives} dari 3`}
              >
                {[0, 1, 2].map((idx) => {
                  const full = idx < hud.lives;
                  return (
                    <Heart
                      key={idx}
                      className={`w-3.5 h-3.5 min-[375px]:w-4 min-[375px]:h-4 transition ${
                        full
                          ? 'text-rose-500 fill-rose-500 drop-shadow-[0_0_6px_rgba(244,63,94,0.6)]'
                          : 'text-white/25 fill-transparent'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2 min-[375px]:gap-2.5 text-[11px] min-[375px]:text-xs font-extrabold tabular-nums shrink-0">
              <div className="text-right leading-tight">
                <span className="block text-[8.5px] font-bold uppercase text-[#A7DEFF] leading-none">
                  Skor
                </span>
                <span className="text-white">{hud.score}</span>
              </div>
              <div className="text-right leading-tight">
                <span className="block text-[8.5px] font-bold uppercase text-amber-300 leading-none">
                  Koin
                </span>
                <span className="text-amber-300">+{hud.coinsEarned}</span>
              </div>
            </div>

            <div className="flex items-center gap-1 min-[375px]:gap-1.5 shrink-0">
              <button
                type="button"
                tabIndex={-1}
                onClick={() => {
                  unlockAudioContext();
                  if (simRef.current.status === 'playing') {
                    simRef.current.status = 'paused';
                    syncHudFromSim(simRef.current);
                  }
                  setMenuPanel('settings');
                }}
                aria-label="Pengaturan Suara Game"
                className="w-8 h-8 rounded-lg bg-[#102B55] border border-[#38D6FF]/30 flex items-center justify-center text-[#A7DEFF] active:scale-95 transition"
              >
                <Settings className="w-4 h-4" />
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={togglePause}
                aria-label="Pause Game"
                className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#1677FF] to-[#38D6FF] text-[#071A36] flex items-center justify-center shadow active:scale-95 transition"
              >
                <Pause className="w-4 h-4 fill-current" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 text-[9.5px] min-[375px]:text-[10px] font-bold leading-tight">
            <div className="flex items-center gap-2 text-[#A7DEFF] shrink-0">
              <span className="flex items-center gap-1 text-[#38D6FF]">
                <Zap className="w-3 h-3" />
                Senjata Lv.{hud.powerLevel}
              </span>
              {hud.shieldActive && (
                <span className="flex items-center gap-1 text-emerald-300">
                  <Shield className="w-3 h-3" />
                  Perisai
                </span>
              )}
            </div>
            <span className="text-[#A7DEFF]/85 truncate">
              {getGalaxyLevelConfig(hud.level).name}
            </span>
          </div>

          {hud.bossMaxHp > 0 && hud.bossHp > 0 && (
            <div className="pt-0.5">
              <div className="flex items-center justify-between text-[9.5px] font-extrabold text-rose-300 mb-0.5">
                <span>BOSS: OVERLORD XENON</span>
                <span className="tabular-nums">
                  {hud.bossHp}/{hud.bossMaxHp}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-[#040E21] border border-rose-400/40 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-[#38D6FF] transition-all duration-150"
                  style={{
                    width: `${Math.max(2, Math.round((hud.bossHp / hud.bossMaxHp) * 100))}%`,
                  }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Isolated Responsive HTML5 Canvas Stage */}
      <div
        ref={stageRef}
        className="relative flex-1 min-h-0 w-full overflow-hidden bg-[#040E21]"
      >
        <canvas
          ref={canvasRef}
          data-testid="galaxy-attack-canvas"
          className="absolute inset-0 w-full h-full block touch-none cursor-crosshair"
          onPointerDown={(e) => {
            unlockAudioContext();
            if (simRef.current.status !== 'playing') return;
            e.currentTarget.setPointerCapture?.(e.pointerId);
            inputRef.current.pointerActive = true;
            updatePointerCoords(e.clientX, e.clientY);
            dragAnchorRef.current = {
              active: true,
              startRawY: inputRef.current.pointerY,
              startPlayerY: simRef.current.player.y,
            };
          }}
          onPointerMove={(e) => {
            if (simRef.current.status !== 'playing') return;
            if (inputRef.current.pointerActive || e.pointerType === 'mouse') {
              inputRef.current.pointerActive = true;
              updatePointerCoords(e.clientX, e.clientY);
              if (dragAnchorRef.current.active) {
                inputRef.current.pointerTargetY =
                  dragAnchorRef.current.startPlayerY +
                  (inputRef.current.pointerY - dragAnchorRef.current.startRawY);
              }
            }
          }}
          onPointerUp={() => {
            dragAnchorRef.current.active = false;
            inputRef.current.pointerActive = false;
            inputRef.current.pointerTargetY = undefined;
          }}
          onPointerCancel={() => {
            dragAnchorRef.current.active = false;
            inputRef.current.pointerActive = false;
            inputRef.current.pointerTargetY = undefined;
          }}
        />

        {/* Level Banner */}
        {!isMenu && hud.showBanner && hud.status === 'playing' && (
          <div className="pointer-events-none absolute top-14 inset-x-4 flex justify-center z-10">
            <div className="px-4 py-2 rounded-2xl bg-[#071A36]/90 border border-[#38D6FF]/60 shadow-[0_0_24px_rgba(56,214,255,0.4)] text-center">
              <p className="text-xs font-extrabold tracking-wider uppercase text-[#38D6FF]">
                {hud.bannerText}
              </p>
            </div>
          </div>
        )}

        {/* READY TRANSITION STAGE */}
        {hud.status === 'level-ready' && (
          <div className="pointer-events-none absolute inset-0 z-25 flex items-center justify-center px-5">
            <div className="w-full max-w-xs rounded-3xl bg-[#071A36]/80 backdrop-blur-md border border-[#38D6FF]/60 p-5 text-center shadow-[0_0_32px_rgba(56,214,255,0.35)] space-y-2">
              <span className="inline-block text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#38D6FF]">
                LEVEL {hud.level} · {getGalaxyLevelConfig(hud.level).location}
              </span>
              <h3 className="text-xl font-extrabold tracking-tight text-white">
                {getGalaxyLevelConfig(hud.level).name}
              </h3>
              <p className="text-[11px] text-[#A7DEFF]">
                {getGalaxyLevelConfig(hud.level).subtitle}
              </p>
              <div className="pt-2">
                <span className="inline-flex items-center justify-center px-5 py-1.5 rounded-xl bg-[#38D6FF]/20 border border-[#38D6FF] text-2xl font-black tracking-[0.18em] text-[#38D6FF] animate-pulse">
                  READY!
                </span>
              </div>
            </div>
          </div>
        )}

        {/* LEVEL COMPLETE OVERLAY */}
        {hud.status === 'level-complete' && menuPanel === 'none' && (
          <div className="absolute inset-0 z-30 bg-[#040E21]/88 backdrop-blur-sm flex items-center justify-center p-3 min-[375px]:p-4 overflow-y-auto">
            <div className="w-full max-w-xs rounded-3xl bg-[#071A36] border border-[#38D6FF]/55 p-4 min-[375px]:p-5 text-center space-y-2.5 min-[375px]:space-y-3 shadow-[0_0_38px_rgba(22,119,255,0.4)] my-auto">
              <div className="space-y-1">
                <span className="inline-block px-3 py-0.5 rounded-lg bg-[#38D6FF]/15 border border-[#38D6FF]/40 text-[10px] font-extrabold uppercase tracking-widest text-[#38D6FF]">
                  LEVEL {hud.level} COMPLETED!
                </span>
                <h3 className="text-lg min-[375px]:text-xl font-extrabold text-white tracking-tight">
                  LEVEL COMPLETE
                </h3>
                <p className="text-[11px] text-[#A7DEFF]">
                  Area <strong>{getGalaxyLevelConfig(hud.level).name}</strong> berhasil diamankan!
                </p>
              </div>

              <div className="relative flex flex-col items-center py-0.5">
                <ShipPreviewSvg
                  shipId={activeShip.id}
                  className="w-16 h-16 min-[375px]:w-20 min-[375px]:h-20 animate-float-slow drop-shadow-[0_6px_16px_rgba(56,214,255,0.45)]"
                />
                <span className="text-[10px] font-bold text-[#A7DEFF]">
                  {activeShip.name} · Nyawa tersisa {hud.lives}/3
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-left">
                <div className="rounded-xl bg-[#102B55] p-2 border border-[#38D6FF]/20">
                  <span className="block text-[9px] font-bold uppercase text-[#A7DEFF]">
                    Skor Level
                  </span>
                  <span className="text-sm font-extrabold text-white tabular-nums">
                    {hud.levelScore}
                  </span>
                </div>
                <div className="rounded-xl bg-[#102B55] p-2 border border-amber-300/25">
                  <span className="block text-[9px] font-bold uppercase text-amber-300">
                    Musuh Kalah
                  </span>
                  <span className="text-sm font-extrabold text-white tabular-nums">
                    {hud.levelEnemiesDefeated} Alien
                  </span>
                </div>
                <div className="rounded-xl bg-[#102B55] p-2 border border-amber-300/25">
                  <span className="block text-[9px] font-bold uppercase text-amber-300">
                    Bonus Koin Level
                  </span>
                  <span className="text-sm font-extrabold text-amber-300 tabular-nums">
                    +{hud.levelCoins}
                  </span>
                </div>
                <div className="rounded-xl bg-[#102B55] p-2 border border-[#38D6FF]/20">
                  <span className="block text-[9px] font-bold uppercase text-[#38D6FF]">
                    Total Skor
                  </span>
                  <span className="text-sm font-extrabold text-[#38D6FF] tabular-nums">
                    {hud.score}
                  </span>
                </div>
              </div>

              <div className="space-y-2 pt-0.5">
                <button
                  type="button"
                  onClick={handleProceedNextLevel}
                  className="animate-neon-pulse w-full min-h-[46px] rounded-2xl bg-[#1677FF] hover:bg-[#2383FF] border border-[#38D6FF] text-white text-xs font-extrabold tracking-wide flex items-center justify-center gap-2 active:scale-[0.98] transition"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>LANJUTKAN KE LEVEL {hud.level + 1}</span>
                </button>
                <button
                  type="button"
                  onClick={returnToTitle}
                  className="w-full min-h-[38px] rounded-xl bg-white/10 text-[11px] font-bold text-[#A7DEFF]"
                >
                  Kembali ke Menu
                </button>
              </div>
            </div>
          </div>
        )}

        {/* GAME TITLE MENU */}
        {isMenu && menuPanel === 'none' && (
          <div className="absolute inset-0 z-20 flex flex-col justify-between p-3 min-[375px]:p-4 bg-gradient-to-b from-[#040E21]/45 via-transparent to-[#040E21]/92 overflow-y-auto">
            <div className="flex items-start justify-between gap-2 shrink-0">
              <div className="space-y-1 min-w-0">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#071A36]/85 border border-[#38D6FF]/40 text-[9.5px] min-[375px]:text-[10px] font-extrabold uppercase tracking-wider text-[#38D6FF]">
                  <Sparkles className="w-3 h-3 shrink-0" />
                  <span className="truncate">5 Level · 5 Wave · 10 Pesawat</span>
                </span>
                <div className="flex items-center gap-1.5">
                  <div className="px-2 py-0.5 rounded-lg bg-[#071A36]/85 border border-amber-300/35 flex items-center gap-1 text-[10.5px] min-[375px]:text-[11px] font-extrabold text-amber-300 tabular-nums">
                    <Coins className="w-3 h-3 min-[375px]:w-3.5 min-[375px]:h-3.5" />
                    <span>{savedCoins.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="px-2 py-0.5 rounded-lg bg-[#071A36]/85 border border-[#38D6FF]/30 flex items-center gap-1 text-[10.5px] min-[375px]:text-[11px] font-extrabold text-[#A7DEFF] tabular-nums">
                    <Trophy className="w-3 h-3 min-[375px]:w-3.5 min-[375px]:h-3.5 text-[#38D6FF]" />
                    <span>{hud.highScore}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  unlockAudioContext();
                  playClickFx(effectiveSfx);
                  setMenuPanel('settings');
                }}
                aria-label="Pengaturan Game"
                className="w-9 h-9 min-[375px]:w-10 min-[375px]:h-10 rounded-xl bg-[#071A36]/90 border border-[#38D6FF]/35 flex items-center justify-center text-[#A7DEFF] shrink-0 active:scale-95 transition"
              >
                <Settings className="w-4 h-4 min-[375px]:w-5 min-[375px]:h-5" />
              </button>
            </div>

            <div className="flex flex-col items-center text-center my-auto py-1.5 px-2 shrink-0">
              <div className="relative">
                <div className="absolute inset-0 rounded-full bg-[#38D6FF]/25 blur-2xl" />
                <ShipPreviewSvg
                  shipId={activeShip.id}
                  className="relative w-20 h-20 min-[375px]:w-24 min-[375px]:h-24 min-[431px]:w-28 min-[431px]:h-28 animate-float-slow drop-shadow-[0_10px_22px_rgba(56,214,255,0.5)]"
                />
              </div>
              <span className="mt-1 px-2.5 py-0.5 rounded-full bg-[#102B55]/90 border border-[#38D6FF]/40 text-[10px] font-extrabold text-[#38D6FF]">
                Pesawat Aktif: {activeShip.name}
              </span>
              <h2 className="mt-1.5 text-lg min-[375px]:text-xl min-[431px]:text-2xl font-extrabold tracking-tight text-white drop-shadow-[0_2px_12px_rgba(22,119,255,0.7)] leading-tight">
                MULTIMEDIA GALAXY ATTACK
              </h2>
              <p className="mt-1 text-[11px] min-[375px]:text-xs text-[#A7DEFF] max-w-[280px] leading-snug">
                Taklukkan 5 planet alien, kumpulkan koin, dan buka 10 pesawat tempur terkuat!
              </p>
            </div>

            <div className="space-y-2 shrink-0">
              {highestLevelUnlocked > 1 && (
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {GALAXY_LEVELS.map((lvl) => {
                    const unlocked = lvl.level <= Math.max(highestLevelUnlocked, selectedStartLevel);
                    const active = selectedStartLevel === lvl.level;
                    return (
                      <button
                        key={lvl.level}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => {
                          playClickFx(effectiveSfx);
                          setSelectedStartLevel(lvl.level);
                        }}
                        className={`min-w-[40px] h-7 rounded-lg text-[10px] font-extrabold border transition ${
                          active
                            ? 'bg-[#38D6FF] border-white text-[#071A36]'
                            : unlocked
                            ? 'bg-[#071A36]/90 border-[#38D6FF]/40 text-[#A7DEFF]'
                            : 'bg-[#040E21]/60 border-white/10 text-white/30 cursor-not-allowed'
                        }`}
                      >
                        L{lvl.level}
                      </button>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                data-start="true"
                onClick={(e) => startNewRun(e, selectedStartLevel)}
                className="animate-neon-pulse w-full min-h-[46px] min-[375px]:min-h-[48px] rounded-2xl bg-[#1677FF] hover:bg-[#2383FF] border border-[#38D6FF] text-white font-extrabold text-xs min-[375px]:text-sm tracking-wide flex items-center justify-center gap-2 shadow-xl active:scale-[0.98] transition"
              >
                <Play className="w-4 h-4 min-[375px]:w-5 min-[375px]:h-5 fill-current" />
                <span>
                  {selectedStartLevel > 1
                    ? `MULAI BERMAIN (LEVEL ${selectedStartLevel})`
                    : 'MULAI BERMAIN'}
                </span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playClickFx(effectiveSfx);
                    setGarageFeedback(null);
                    setMenuPanel('garage');
                  }}
                  className="min-h-[42px] rounded-2xl bg-[#071A36]/95 hover:bg-[#102B55] border border-[#38D6FF]/40 text-[#F4F9FF] text-[11px] min-[375px]:text-xs font-extrabold flex items-center justify-center gap-1.5 px-2 active:scale-95 transition"
                >
                  <Rocket className="w-4 h-4 text-[#38D6FF] shrink-0" />
                  <span className="truncate">PILIH PESAWAT</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playClickFx(effectiveSfx);
                    setMenuPanel('guide');
                  }}
                  className="min-h-[42px] rounded-2xl bg-[#071A36]/95 hover:bg-[#102B55] border border-[#38D6FF]/40 text-[#F4F9FF] text-[11px] min-[375px]:text-xs font-extrabold flex items-center justify-center gap-1.5 px-2 active:scale-95 transition"
                >
                  <BookOpen className="w-4 h-4 text-[#38D6FF] shrink-0" />
                  <span className="truncate">PANDUAN BERMAIN</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  playClickFx(effectiveSfx);
                  onOpenQuestModes();
                }}
                className="w-full min-h-[36px] rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[10.5px] min-[375px]:text-[11px] font-bold text-[#A7DEFF] flex items-center justify-center gap-1.5 px-2 transition"
              >
                <Gamepad2 className="w-3.5 h-3.5 text-[#38D6FF] shrink-0" />
                <span className="truncate">Mini-Game Edukasi Lainnya (Multimedia Quest)</span>
              </button>

              <p className="text-center text-[9.5px] min-[375px]:text-[10px] text-[#A7DEFF]/80 font-medium leading-tight">
                Sentuh/Geser Layar atau Panah ← → · 3 Nyawa/Level · 5 Wave · 5 Level
              </p>
            </div>
          </div>
        )}

        {/* SHIP GARAGE */}
        {isMenu && menuPanel === 'garage' && (
          <div className="absolute inset-0 z-30 bg-[#040E21]/95 flex flex-col">
            <div className="shrink-0 px-3 min-[375px]:px-4 py-2.5 min-[375px]:py-3 bg-[#071A36] border-b border-[#38D6FF]/30 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => setMenuPanel('none')}
                  aria-label="Kembali ke Menu Game"
                  className="w-8 h-8 min-[375px]:w-9 min-[375px]:h-9 rounded-xl bg-white/10 flex items-center justify-center text-[#A7DEFF] shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="min-w-0">
                  <p className="text-[9px] font-extrabold uppercase tracking-wider text-[#38D6FF]">
                    Ship Garage
                  </p>
                  <h3 className="text-xs min-[375px]:text-sm font-extrabold text-white truncate">Toko Pesawat (10 Model)</h3>
                </div>
              </div>
              <div className="px-2 min-[375px]:px-2.5 py-1 min-[375px]:py-1.5 rounded-xl bg-[#102B55] border border-amber-300/40 flex items-center gap-1 min-[375px]:gap-1.5 shrink-0">
                <Coins className="w-3.5 h-3.5 min-[375px]:w-4 min-[375px]:h-4 text-amber-300" />
                <span className="text-[11px] min-[375px]:text-xs font-extrabold text-amber-200 tabular-nums">
                  {savedCoins} Koin
                </span>
              </div>
            </div>

            {garageFeedback && (
              <div
                role="status"
                className={`mx-3 min-[375px]:mx-4 mt-2.5 px-3 py-2 rounded-xl text-xs font-extrabold border ${
                  garageFeedback.type === 'error'
                    ? 'bg-rose-950/90 border-rose-400/50 text-rose-200'
                    : 'bg-emerald-950/90 border-emerald-400/50 text-emerald-200'
                }`}
              >
                {garageFeedback.message}
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-3 min-[375px]:p-4 space-y-2.5 min-[375px]:space-y-3">
              {GALAXY_SHIPS.map((ship) => {
                const owned = ownedShipIds.includes(ship.id);
                const equipped = equippedShipId === ship.id;
                const canAfford = savedCoins >= ship.price;

                return (
                  <div
                    key={ship.id}
                    className={`rounded-2xl p-3 min-[375px]:p-3.5 border transition ${
                      equipped
                        ? 'bg-[#0C254D] border-[#38D6FF] shadow-[0_0_18px_rgba(56,214,255,0.22)]'
                        : 'bg-[#071A36] border-[#38D6FF]/20'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-[375px]:gap-3">
                      <div className="w-16 h-16 min-[375px]:w-20 min-[375px]:h-20 rounded-2xl bg-[#040E21] border border-[#38D6FF]/25 flex items-center justify-center shrink-0">
                        <ShipPreviewSvg shipId={ship.id} className="w-13 h-13 min-[375px]:w-16 min-[375px]:h-16" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <span className="text-[9px] font-extrabold uppercase tracking-wider text-[#38D6FF]">
                              #{ship.order} · {ship.tierLabel}
                            </span>
                            <h4 className="text-sm font-extrabold text-white truncate">
                              {ship.name}
                            </h4>
                          </div>
                          {equipped ? (
                            <span className="px-2.5 py-1 rounded-lg bg-[#38D6FF] text-[#071A36] text-[10px] font-extrabold shrink-0">
                              DIPAKAI
                            </span>
                          ) : (
                            <span className="text-xs font-extrabold text-amber-300 tabular-nums shrink-0">
                              {ship.price === 0 ? 'Gratis' : `${ship.price.toLocaleString('id-ID')} Koin`}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#A7DEFF] mt-0.5 leading-snug">
                          {ship.description}
                        </p>
                        <p className="text-[10px] font-bold text-emerald-300 mt-1">
                          Efek: {ship.specialEffect}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2 text-[10px]">
                      <div>
                        <div className="flex justify-between text-[#A7DEFF] mb-0.5">
                          <span>Kekuatan</span>
                          <span className="tabular-nums font-bold">{ship.stats.power}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#040E21] overflow-hidden">
                          <div className="h-full bg-[#38D6FF]" style={{ width: `${ship.stats.power}%` }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-[#A7DEFF] mb-0.5">
                          <span>Tembakan</span>
                          <span className="tabular-nums font-bold">{ship.stats.fireRate}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#040E21] overflow-hidden">
                          <div className="h-full bg-[#1677FF]" style={{ width: `${ship.stats.fireRate}%` }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-[#A7DEFF] mb-0.5">
                          <span>Kecepatan</span>
                          <span className="tabular-nums font-bold">{ship.stats.speed}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#040E21] overflow-hidden">
                          <div className="h-full bg-emerald-400" style={{ width: `${ship.stats.speed}%` }} />
                        </div>
                      </div>
                    </div>

                    <div className="mt-3">
                      {equipped ? (
                        <div className="w-full min-h-[38px] rounded-xl bg-[#38D6FF]/15 border border-[#38D6FF]/40 text-[#38D6FF] text-xs font-extrabold flex items-center justify-center gap-1.5">
                          <Check className="w-4 h-4" />
                          <span>DIPAKAI</span>
                        </div>
                      ) : owned ? (
                        <button
                          type="button"
                          onClick={() => {
                            playSuccessFx(effectiveSfx);
                            onEquipShip(ship.id);
                            setGarageFeedback({
                              type: 'success',
                              message: `${ship.name} siap diterbangkan!`,
                            });
                          }}
                          className="w-full min-h-[40px] rounded-xl bg-[#1677FF] hover:bg-[#2383FF] text-white text-xs font-extrabold active:scale-95 transition"
                        >
                          GUNAKAN
                        </button>
                      ) : (
                        <div className="space-y-1">
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => {
                              const res = onBuyShip(ship.id);
                              if (res.success) {
                                playVictoryFx(effectiveSfx);
                                setGarageFeedback({
                                  type: 'success',
                                  message: `Berhasil membeli & memakai ${ship.name}!`,
                                });
                              } else {
                                playErrorFx(effectiveSfx);
                                setGarageFeedback({
                                  type: 'error',
                                  message: `Koin tidak cukup untuk membeli ${ship.name}!`,
                                });
                              }
                            }}
                            className={`w-full min-h-[40px] rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                              canAfford
                                ? 'bg-amber-400 hover:bg-amber-300 text-[#071A36] active:scale-95'
                                : 'bg-white/10 text-white/45 cursor-not-allowed border border-white/10'
                            }`}
                          >
                            {!canAfford && <Lock className="w-3.5 h-3.5" />}
                            <span>BELI ({ship.price.toLocaleString('id-ID')} Koin)</span>
                          </button>
                          {!canAfford && (
                            <p className="text-[10px] font-bold text-rose-300 text-center">
                              Koin tidak cukup (kurang {(ship.price - savedCoins).toLocaleString('id-ID')} koin lagi)
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* PANDUAN BERMAIN */}
        {isMenu && menuPanel === 'guide' && (
          <div className="absolute inset-0 z-30 bg-[#040E21]/95 flex flex-col">
            <div className="shrink-0 px-3 min-[375px]:px-4 py-2.5 min-[375px]:py-3 bg-[#071A36] border-b border-[#38D6FF]/30 flex items-center justify-between gap-2">
              <h3 className="text-xs min-[375px]:text-sm font-extrabold text-white flex items-center gap-2 min-w-0 truncate">
                <Sparkles className="w-4 h-4 text-[#38D6FF] shrink-0" />
                <span className="truncate">Panduan Bermain Galaxy Attack</span>
              </h3>
              <button
                type="button"
                onClick={() => setMenuPanel('none')}
                aria-label="Tutup panduan"
                className="w-8 h-8 min-[375px]:w-9 min-[375px]:h-9 rounded-xl bg-white/10 flex items-center justify-center text-[#A7DEFF] shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 min-[375px]:p-4 space-y-2.5 min-[375px]:space-y-3 text-xs text-[#A7DEFF]">
              <div className="rounded-2xl bg-[#071A36] border border-[#38D6FF]/25 p-3.5 space-y-1">
                <p className="font-extrabold text-white">1. Kontrol Pesawat</p>
                <p>Geser jari atau pointer di arena kanvas, atau gunakan tombol panah ← → / A D di keyboard. Pesawat menembak laser secara otomatis.</p>
              </div>
              <div className="rounded-2xl bg-[#071A36] border border-[#38D6FF]/25 p-3.5 space-y-1">
                <p className="font-extrabold text-white">2. Sistem 3 Nyawa Per Level</p>
                <p>Setiap level dimulai dengan 3 nyawa penuh. Jika kalah di Level 3, tekan COBA LAGI untuk mengulang Level 3 dengan 3 nyawa penuh tanpa kembali ke Level 1.</p>
              </div>
              <div className="rounded-2xl bg-[#071A36] border border-[#38D6FF]/25 p-3.5 space-y-1">
                <p className="font-extrabold text-white">3. 5 Level & 5 Wave + Boss</p>
                <p>Setiap level memiliki 5 gelombang musuh dan latar planet unik. Di akhir Level 5 muncul Boss OVERLORD XENON!</p>
              </div>
              <button
                type="button"
                onClick={() => setMenuPanel('none')}
                className="w-full min-h-[44px] rounded-xl bg-[#1677FF] text-white font-extrabold"
              >
                Mengerti, Kembali
              </button>
            </div>
          </div>
        )}

        {/* PAUSE MODAL */}
        {hud.status === 'paused' && menuPanel === 'none' && (
          <div className="absolute inset-0 z-30 bg-[#040E21]/80 backdrop-blur-sm flex items-center justify-center p-3 min-[375px]:p-5 overflow-y-auto">
            <div className="w-full max-w-xs rounded-3xl bg-[#071A36] border border-[#38D6FF]/45 p-4 min-[375px]:p-5 text-center space-y-3 shadow-2xl my-auto">
              <h3 className="text-lg font-extrabold text-white">Permainan Dijeda</h3>
              <div className="grid grid-cols-2 gap-2 text-left text-xs">
                <div className="rounded-xl bg-[#102B55] p-2.5">
                  <span className="text-[10px] text-[#A7DEFF]">Skor</span>
                  <p className="font-extrabold text-white tabular-nums">{hud.score}</p>
                </div>
                <div className="rounded-xl bg-[#102B55] p-2.5">
                  <span className="text-[10px] text-[#A7DEFF]">Level & Wave</span>
                  <p className="font-extrabold text-[#38D6FF] tabular-nums">
                    L{hud.level} · W{hud.wave}/{WAVES_PER_LEVEL}
                  </p>
                </div>
              </div>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={togglePause}
                  className="w-full min-h-[44px] rounded-xl bg-gradient-to-r from-[#38D6FF] to-[#1677FF] text-[#071A36] text-xs font-extrabold flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Resume</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMenuPanel('settings')}
                  className="w-full min-h-[42px] rounded-xl bg-[#102B55] border border-[#38D6FF]/35 text-xs font-extrabold text-[#38D6FF] flex items-center justify-center gap-2"
                >
                  <Settings className="w-4 h-4" />
                  <span>Pengaturan Audio</span>
                </button>
                <button
                  type="button"
                  onClick={handleRetryCurrentLevel}
                  className="w-full min-h-[42px] rounded-xl bg-white/10 text-xs font-extrabold text-white flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Ulangi Level {hud.level}</span>
                </button>
                <button
                  type="button"
                  onClick={returnToTitle}
                  className="w-full min-h-[40px] rounded-xl bg-white/5 text-xs font-bold text-[#A7DEFF]"
                >
                  Kembali ke Menu
                </button>
              </div>
            </div>
          </div>
        )}

        {/* GAME OVER / VICTORY MODAL */}
        {(hud.status === 'gameover' || hud.status === 'victory') && menuPanel === 'none' && (
          <div className="absolute inset-0 z-30 bg-[#040E21]/88 backdrop-blur-sm flex items-center justify-center p-3 min-[375px]:p-5 overflow-y-auto">
            <div className="w-full max-w-xs rounded-3xl bg-[#071A36] border border-[#38D6FF]/50 p-4 min-[375px]:p-5 text-center space-y-3 shadow-2xl my-auto">
              {hud.status === 'victory' ? (
                <>
                  <Trophy className="w-11 h-11 mx-auto text-amber-300" />
                  <span className="inline-block px-3 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold uppercase tracking-widest">
                    SEMUA LEVEL DITAKLUKKAN
                  </span>
                  <h3 className="text-xl min-[375px]:text-2xl font-extrabold text-white">VICTORY!</h3>
                  <p className="text-xs text-[#A7DEFF]">
                    Boss Overlord Xenon hancur! Galaksi berhasil diselamatkan.
                  </p>
                </>
              ) : (
                <>
                  <span className="inline-block px-3 py-0.5 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-300 text-[10px] font-extrabold uppercase tracking-widest">
                    LEVEL FAILED
                  </span>
                  <h3 className="text-xl min-[375px]:text-2xl font-extrabold text-rose-400">GAME OVER</h3>
                  <p className="text-xs text-[#A7DEFF]">
                    Nyawa habis di <strong>Level {hud.level} ({getGalaxyLevelConfig(hud.level).name})</strong>.
                  </p>
                </>
              )}

              <div className="grid grid-cols-2 gap-2 text-left text-xs">
                <div className="rounded-xl bg-[#102B55] p-2.5">
                  <span className="text-[10px] text-[#A7DEFF]">Skor Level</span>
                  <p className="font-extrabold text-white tabular-nums">{hud.levelScore}</p>
                </div>
                <div className="rounded-xl bg-[#102B55] p-2.5">
                  <span className="text-[10px] text-amber-300">Koin Diraih</span>
                  <p className="font-extrabold text-amber-300 tabular-nums">+{hud.coinsEarned}</p>
                </div>
              </div>

              <div className="space-y-2">
                {hud.status === 'victory' ? (
                  <button
                    type="button"
                    onClick={(e) => startNewRun(e, 1)}
                    className="w-full min-h-[46px] rounded-xl bg-gradient-to-r from-[#38D6FF] to-[#1677FF] text-[#071A36] text-xs font-extrabold"
                  >
                    MAIN LAGI DARI LEVEL 1
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleRetryCurrentLevel}
                    className="animate-neon-pulse w-full min-h-[46px] rounded-2xl bg-[#1677FF] border border-[#38D6FF] text-white text-xs font-extrabold flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>COBA LAGI (LEVEL {hud.level})</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={returnToTitle}
                  className="w-full min-h-[40px] rounded-xl bg-white/10 text-xs font-bold text-[#A7DEFF]"
                >
                  Kembali ke Menu
                </button>
              </div>
            </div>
          </div>
        )}

        {/* AUDIO SETTINGS MODAL (INSIDE GAME ONLY) */}
        {menuPanel === 'settings' && (
          <div className="absolute inset-0 z-40 bg-[#040E21]/90 backdrop-blur-sm flex items-center justify-center p-3 min-[375px]:p-4 overflow-y-auto">
            <div className="w-full max-w-xs rounded-3xl bg-[#071A36] border border-[#38D6FF]/50 p-4 min-[375px]:p-5 space-y-3 shadow-2xl my-auto">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <Settings className="w-4 h-4 text-[#38D6FF]" />
                  <span>Pengaturan Audio</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setMenuPanel('none')}
                  aria-label="Tutup pengaturan audio"
                  className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-[#A7DEFF]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  unlockAudioContext();
                  onUpdateAudio({ muteAll: !muteAll });
                }}
                className={`w-full min-h-[42px] rounded-xl border text-xs font-extrabold flex items-center justify-center gap-2 transition ${
                  muteAll
                    ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                    : 'bg-[#102B55] border-[#38D6FF]/35 text-[#38D6FF]'
                }`}
              >
                {muteAll ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span>{muteAll ? 'MUTE ALL AKTIF (KETUK UNTUK NYALAKAN)' : 'MUTE ALL'}</span>
              </button>

              <div className="space-y-3 text-xs">
                <div className="rounded-xl bg-[#102B55] p-3 flex items-center justify-between">
                  <span className="font-bold text-white flex items-center gap-2">
                    <Music className="w-4 h-4 text-[#38D6FF]" />
                    Musik Aplikasi
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      unlockAudioContext();
                      onUpdateAudio({ appMusicEnabled: !appMusicEnabled, muteAll: false });
                    }}
                    className={`px-3 py-1 rounded-lg font-extrabold ${
                      appMusicEnabled ? 'bg-[#38D6FF] text-[#071A36]' : 'bg-white/10 text-white/60'
                    }`}
                  >
                    {appMusicEnabled ? 'ON' : 'OFF'}
                  </button>
                </div>

                <div className="rounded-xl bg-[#102B55] p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white flex items-center gap-2">
                      <Gamepad2 className="w-4 h-4 text-[#38D6FF]" />
                      Musik Game
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        unlockAudioContext();
                        onUpdateAudio({ gameMusicEnabled: !gameMusicEnabled, muteAll: false });
                      }}
                      className={`px-3 py-1 rounded-lg font-extrabold ${
                        gameMusicEnabled ? 'bg-[#38D6FF] text-[#071A36]' : 'bg-white/10 text-white/60'
                      }`}
                    >
                      {gameMusicEnabled ? 'ON' : 'OFF'}
                    </button>
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] text-[#A7DEFF] mb-1">
                      <span>Volume Musik</span>
                      <span className="tabular-nums font-bold">{musicVolume}%</span>
                    </div>
                    <input
                      type="range"
                      aria-label="Volume musik"
                      min={0}
                      max={100}
                      value={musicVolume}
                      onChange={(e) => {
                        unlockAudioContext();
                        onUpdateAudio({ musicVolume: Number(e.target.value), muteAll: false });
                      }}
                      className="w-full accent-[#38D6FF]"
                    />
                  </div>
                </div>

                <div className="rounded-xl bg-[#102B55] p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white flex items-center gap-2">
                      <Volume2 className="w-4 h-4 text-[#38D6FF]" />
                      Efek Suara
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        unlockAudioContext();
                        onUpdateAudio({ soundEnabled: !soundEnabled, muteAll: false });
                      }}
                      className={`px-3 py-1 rounded-lg font-extrabold ${
                        soundEnabled ? 'bg-[#38D6FF] text-[#071A36]' : 'bg-white/10 text-white/60'
                      }`}
                    >
                      {soundEnabled ? 'ON' : 'OFF'}
                    </button>
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] text-[#A7DEFF] mb-1">
                      <span>Volume Efek Suara</span>
                      <span className="tabular-nums font-bold">{sfxVolume}%</span>
                    </div>
                    <input
                      type="range"
                      aria-label="Volume efek suara"
                      min={0}
                      max={100}
                      value={sfxVolume}
                      onChange={(e) => {
                        unlockAudioContext();
                        onUpdateAudio({ sfxVolume: Number(e.target.value), muteAll: false });
                      }}
                      className="w-full accent-[#38D6FF]"
                    />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setMenuPanel('none')}
                className="w-full min-h-[42px] rounded-xl bg-gradient-to-r from-[#1677FF] to-[#38D6FF] text-white text-xs font-extrabold"
              >
                Simpan & Tutup
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
