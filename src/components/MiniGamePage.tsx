import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Cpu,
  Gamepad2,
  Grid2x2,
  HelpCircle,
  Layers,
  RotateCcw,
  Sparkles,
  Star,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  ASSETS,
  CREATIVE_PUZZLES,
  GAME_LEVELS,
  GUESS_TOOL_CHALLENGES,
  MEMORY_DECKS,
} from '../data/multimediaData';
import type {
  GameRecord,
  MatchPair,
  QuestMode,
  UserProgressState,
} from '../types/app';
import type { AudioSettingsPatch } from '../utils/learningLogic';
import { computeGameMatchScore } from '../utils/learningLogic';
import {
  playClickFx,
  playErrorFx,
  playSuccessFx,
  playVictoryFx,
  setBackgroundTrack,
} from '../utils/soundFx';
import { MatchItemIcon, ResilientImage } from './BrandVisuals';
import { AnimatedCounter, CircularTimer, ConfettiBurst, ParticleField } from './FxLayer';
import { GalaxyAttackGame } from './GalaxyAttackGame';

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function MiniGamePage({
  state,
  onFinishLevel,
  onCompleteQuestMode,
  onFinishGalaxyRun,
  onCheckpointGalaxyLevel,
  onUpdateAudio,
  onBuyShip,
  onEquipShip,
  onBackToDashboard,
}: {
  state: UserProgressState;
  onFinishLevel: (record: GameRecord) => void;
  onCompleteQuestMode: (params: {
    mode: 'memory' | 'guess' | 'puzzle';
    itemId: string;
    xpReward: number;
    coinsReward: number;
  }) => void;
  onFinishGalaxyRun: (result: {
    score: number;
    coinsEarned: number;
    levelReached: number;
    victory: boolean;
  }) => void;
  onCheckpointGalaxyLevel: (currentLevel: number, highScore: number) => void;
  onUpdateAudio: (patch: AudioSettingsPatch) => void;
  onBuyShip: (shipId: string) => { success: boolean; reason?: string };
  onEquipShip: (shipId: string) => void;
  onBackToDashboard: () => void;
}) {
  const [arenaTab, setArenaTab] = useState<'galaxy' | 'quest'>('galaxy');
  const [questMode, setQuestMode] = useState<QuestMode>('hub');
  const soundEnabled = state.soundEnabled && !state.muteAll;

  useEffect(() => {
    if (arenaTab === 'quest') {
      setBackgroundTrack(
        'home',
        state.appMusicEnabled && !state.muteAll,
        state.musicVolume,
        state.muteAll
      );
    }
  }, [arenaTab, state.appMusicEnabled, state.muteAll, state.musicVolume]);

  if (arenaTab === 'galaxy') {
    return (
      <div className="flex-1 min-h-0 h-full w-full overflow-hidden flex flex-col">
        <GalaxyAttackGame
          highScore={state.galaxyHighScore}
          savedCoins={state.coins}
          savedCurrentLevel={state.galaxyCurrentLevel}
          highestLevelUnlocked={state.galaxyHighestLevel}
          ownedShipIds={state.ownedShipIds}
          equippedShipId={state.equippedShipId}
          soundEnabled={state.soundEnabled}
          appMusicEnabled={state.appMusicEnabled}
          gameMusicEnabled={state.gameMusicEnabled}
          muteAll={state.muteAll}
          musicVolume={state.musicVolume}
          sfxVolume={state.sfxVolume}
          onUpdateAudio={onUpdateAudio}
          onBuyShip={onBuyShip}
          onEquipShip={onEquipShip}
          onCheckpointLevel={onCheckpointGalaxyLevel}
          onFinishRun={onFinishGalaxyRun}
          onOpenQuestModes={() => {
            setQuestMode('hub');
            setArenaTab('quest');
          }}
        />
      </div>
    );
  }

  const totalMatchStars = Object.values(state.gameRecords).reduce(
    (acc, r) => acc + r.stars,
    0
  );

  return (
    <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden pb-4">
      {questMode === 'match' ? (
        <MultimediaMatchArena
          state={state}
          soundEnabled={soundEnabled}
          onFinishLevel={onFinishLevel}
          onBackToHub={() => setQuestMode('hub')}
        />
      ) : questMode === 'memory' ? (
        <MemoryChallengeArena
          soundEnabled={soundEnabled}
          completedDeckIds={state.memoryCompletedIds}
          onCompleteDeck={(deckId, xp, coins) =>
            onCompleteQuestMode({ mode: 'memory', itemId: deckId, xpReward: xp, coinsReward: coins })
          }
          onBackToHub={() => setQuestMode('hub')}
        />
      ) : questMode === 'guess' ? (
        <GuessTheToolArena
          soundEnabled={soundEnabled}
          completedIds={state.guessCompletedIds}
          onCompleteChallenge={(challengeId, xp, coins) =>
            onCompleteQuestMode({ mode: 'guess', itemId: challengeId, xpReward: xp, coinsReward: coins })
          }
          onBackToHub={() => setQuestMode('hub')}
        />
      ) : questMode === 'puzzle' ? (
        <CreativePuzzleArena
          soundEnabled={soundEnabled}
          completedIds={state.puzzleCompletedIds}
          onCompletePuzzle={(puzzleId, xp, coins) =>
            onCompleteQuestMode({ mode: 'puzzle', itemId: puzzleId, xpReward: xp, coinsReward: coins })
          }
          onBackToHub={() => setQuestMode('hub')}
        />
      ) : (
        <div className="space-y-4">
          <section className="relative overflow-hidden bg-gradient-to-br from-[#071A36] via-[#102B55] to-[#1677FF] text-white px-3 min-[375px]:px-4 pt-4 pb-5 rounded-b-[28px] shadow-lg">
        <ParticleField />
        <div className="relative z-10">
          <div className="relative rounded-2xl overflow-hidden border border-[#38D6FF]/40 shadow-[0_14px_32px_rgba(7,26,54,0.55)]">
            <ResilientImage
              src={ASSETS.futuristicQuestWorld}
              alt="Arena game futuristik Multimedia Quest"
              fallbackTitle="Multimedia Quest"
              className="w-full h-36 object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071A36] via-[#071A36]/35 to-transparent" />
            <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#38D6FF]">
                  <Sparkles className="w-3 h-3" />
                  4 Interactive Modes
                </span>
                <h2 className="text-lg font-extrabold tracking-tight text-white">
                  MULTIMEDIA QUEST
                </h2>
              </div>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-[#071A36]/75 border border-[#38D6FF]/25 px-3 py-2">
              <p className="text-[10px] font-bold text-[#A7DEFF] uppercase">XP Total</p>
              <p className="text-sm font-extrabold text-[#38D6FF] tabular-nums">
                <AnimatedCounter value={state.totalPoints} />
              </p>
            </div>
            <div className="rounded-xl bg-[#071A36]/75 border border-[#38D6FF]/25 px-3 py-2">
              <p className="text-[10px] font-bold text-[#A7DEFF] uppercase">Koin</p>
              <p className="text-sm font-extrabold text-amber-300 tabular-nums">
                <AnimatedCounter value={state.coins} />
              </p>
            </div>
            <div className="rounded-xl bg-[#071A36]/75 border border-[#38D6FF]/25 px-3 py-2">
              <p className="text-[10px] font-bold text-[#A7DEFF] uppercase">Bintang</p>
              <p className="text-sm font-extrabold text-white tabular-nums">
                {totalMatchStars}/9 ★
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="px-4 space-y-3">
        <button
          type="button"
          onClick={() => {
            playClickFx(soundEnabled);
            setArenaTab('galaxy');
          }}
          className="w-full min-h-[44px] rounded-2xl bg-[#071A36] text-[#38D6FF] border border-[#38D6FF]/35 text-xs font-extrabold flex items-center justify-center gap-2 shadow-sm active:scale-95 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Multimedia Galaxy Attack</span>
        </button>

        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-[#102B55]">Pilih Arena Permainan</h3>
          <span className="text-xs font-bold text-[#1677FF]">Raih XP & Koin</span>
        </div>

        <button
          type="button"
          onClick={() => {
            playClickFx(soundEnabled);
            setQuestMode('match');
          }}
          className="w-full text-left rounded-2xl bg-white border border-[#1677FF]/20 p-4 shadow-[0_8px_20px_rgba(16,43,85,0.06)] flex items-center gap-3.5 hover:border-[#1677FF] active:scale-[0.98] transition"
        >
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#071A36] to-[#1677FF] text-[#38D6FF] flex items-center justify-center shrink-0 shadow">
            <Gamepad2 className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-extrabold text-[#102B55]">1. Multimedia Match</h4>
              <span className="text-[11px] font-extrabold text-[#1677FF] tabular-nums">
                {Object.keys(state.gameRecords).length}/3 Lvl
              </span>
            </div>
            <p className="text-xs text-[#102B55]/75 mt-0.5">
              Pasangkan perangkat dan konsep multimedia dengan fungsinya.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            playClickFx(soundEnabled);
            setQuestMode('memory');
          }}
          className="w-full text-left rounded-2xl bg-white border border-[#1677FF]/20 p-4 shadow-[0_8px_20px_rgba(16,43,85,0.06)] flex items-center gap-3.5 hover:border-[#1677FF] active:scale-[0.98] transition"
        >
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#1677FF] to-[#38D6FF] text-white flex items-center justify-center shrink-0 shadow">
            <Grid2x2 className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-extrabold text-[#102B55]">2. Memory Challenge</h4>
              <span className="text-[11px] font-extrabold text-[#1677FF] tabular-nums">
                {state.memoryCompletedIds.length}/{MEMORY_DECKS.length} Deck
              </span>
            </div>
            <p className="text-xs text-[#102B55]/75 mt-0.5">
              Balik kartu dan temukan seluruh pasangan ikon multimedia secepat mungkin.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            playClickFx(soundEnabled);
            setQuestMode('guess');
          }}
          className="w-full text-left rounded-2xl bg-white border border-[#1677FF]/20 p-4 shadow-[0_8px_20px_rgba(16,43,85,0.06)] flex items-center gap-3.5 hover:border-[#1677FF] active:scale-[0.98] transition"
        >
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#102B55] to-[#1677FF] text-[#38D6FF] flex items-center justify-center shrink-0 shadow">
            <Cpu className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-extrabold text-[#102B55]">3. Guess the Tool</h4>
              <span className="text-[11px] font-extrabold text-[#1677FF] tabular-nums">
                {state.guessCompletedIds.length}/{GUESS_TOOL_CHALLENGES.length} Alat
              </span>
            </div>
            <p className="text-xs text-[#102B55]/75 mt-0.5">
              Tebak nama perangkat studio dari blueprint visual dan petunjuk bertahap.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            playClickFx(soundEnabled);
            setQuestMode('puzzle');
          }}
          className="w-full text-left rounded-2xl bg-white border border-[#1677FF]/20 p-4 shadow-[0_8px_20px_rgba(16,43,85,0.06)] flex items-center gap-3.5 hover:border-[#1677FF] active:scale-[0.98] transition"
        >
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#071A36] via-[#102B55] to-[#38D6FF] text-white flex items-center justify-center shrink-0 shadow">
            <Layers className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-extrabold text-[#102B55]">4. Creative Puzzle</h4>
              <span className="text-[11px] font-extrabold text-[#1677FF] tabular-nums">
                {state.puzzleCompletedIds.length}/{CREATIVE_PUZZLES.length} Misi
              </span>
            </div>
            <p className="text-xs text-[#102B55]/75 mt-0.5">
              Susun tahapan produksi video & animasi 3D ke dalam urutan yang tepat.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={onBackToDashboard}
          className="w-full min-h-[44px] rounded-xl bg-white border border-[#1677FF]/15 text-xs font-extrabold text-[#102B55] hover:border-[#1677FF]/40 transition"
        >
          Kembali ke Beranda
        </button>
      </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- MODE 1: MULTIMEDIA MATCH ---------------- */

function MultimediaMatchArena({
  soundEnabled,
  onFinishLevel,
  onBackToHub,
}: {
  state: UserProgressState;
  soundEnabled: boolean;
  onFinishLevel: (record: GameRecord) => void;
  onBackToHub: () => void;
}) {
  const [activeLevelNum, setActiveLevelNum] = useState(1);
  const levelConfig = GAME_LEVELS.find((l) => l.level === activeLevelNum) ?? GAME_LEVELS[0];

  const [leftItems, setLeftItems] = useState<MatchPair[]>(() => shuffleArray(levelConfig.pairs));
  const [rightItems, setRightItems] = useState<MatchPair[]>(() => shuffleArray(levelConfig.pairs));
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [dragLeftId, setDragLeftId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [errorPairId, setErrorPairId] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(levelConfig.timeLimitSeconds);
  const [roundResult, setRoundResult] = useState<{ score: number; stars: number } | null>(null);

  const resetRound = (lvlNum: number) => {
    const cfg = GAME_LEVELS.find((l) => l.level === lvlNum) ?? GAME_LEVELS[0];
    setActiveLevelNum(lvlNum);
    setLeftItems(shuffleArray(cfg.pairs));
    setRightItems(shuffleArray(cfg.pairs));
    setSelectedLeftId(null);
    setDragLeftId(null);
    setMatchedIds([]);
    setErrorPairId(null);
    setMistakes(0);
    setCombo(0);
    setMaxCombo(0);
    setTimeLeft(cfg.timeLimitSeconds);
    setRoundResult(null);
  };

  useEffect(() => {
    if (roundResult) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          const fallbackScore = computeGameMatchScore({
            matchedCount: matchedIds.length,
            mistakes,
            timeLeftSeconds: 0,
            timeLimitSeconds: levelConfig.timeLimitSeconds,
            maxCombo,
          });
          setRoundResult(fallbackScore);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [roundResult, matchedIds.length, mistakes, levelConfig.timeLimitSeconds, maxCombo]);

  const attemptMatch = (leftId: string, rightId: string) => {
    if (roundResult || matchedIds.includes(leftId) || matchedIds.includes(rightId)) return;
    if (leftId === rightId) {
      playSuccessFx(soundEnabled);
      const nextMatched = [...matchedIds, leftId];
      const nextCombo = combo + 1;
      const nextMaxCombo = Math.max(maxCombo, nextCombo);
      setMatchedIds(nextMatched);
      setCombo(nextCombo);
      setMaxCombo(nextMaxCombo);
      setSelectedLeftId(null);

      if (nextMatched.length === levelConfig.pairs.length) {
        const result = computeGameMatchScore({
          matchedCount: nextMatched.length,
          mistakes,
          timeLeftSeconds: timeLeft,
          timeLimitSeconds: levelConfig.timeLimitSeconds,
          maxCombo: nextMaxCombo,
        });
        setRoundResult(result);
        onFinishLevel({
          level: activeLevelNum,
          bestScore: result.score,
          stars: result.stars,
          bestTimeLeft: timeLeft,
        });
        playVictoryFx(soundEnabled);
      }
    } else {
      playErrorFx(soundEnabled);
      setMistakes((m) => m + 1);
      setCombo(0);
      setErrorPairId(rightId);
      setSelectedLeftId(null);
      window.setTimeout(() => setErrorPairId(null), 350);
    }
  };

  return (
    <div className="relative p-3 min-[375px]:p-4 space-y-3 overflow-hidden">
      <ConfettiBurst active={Boolean(roundResult && matchedIds.length === levelConfig.pairs.length)} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackToHub}
          className="min-h-[38px] px-3 rounded-xl bg-white border border-[#1677FF]/20 text-xs font-extrabold text-[#102B55] flex items-center gap-1.5 active:scale-95 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Arena Quest</span>
        </button>
        <div className="flex flex-wrap gap-1.5">
          {GAME_LEVELS.map((lvl) => (
            <button
              key={lvl.level}
              type="button"
              onClick={() => resetRound(lvl.level)}
              className={`min-h-[36px] px-2.5 min-[375px]:px-3 rounded-xl text-xs font-extrabold transition ${
                activeLevelNum === lvl.level
                  ? 'bg-[#071A36] text-[#38D6FF]'
                  : 'bg-white text-[#102B55] border border-[#1677FF]/15'
              }`}
            >
              L{lvl.level}
            </button>
          ))}
        </div>
      </div>

      <section className="rounded-2xl bg-gradient-to-r from-[#071A36] to-[#1677FF] text-white p-3.5 flex items-center justify-between gap-3 shadow-md">
        <div className="min-w-0">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#38D6FF]">
            Multimedia Match · {matchedIds.length}/{levelConfig.pairs.length} Pasang
          </p>
          <h3 className="text-sm font-extrabold truncate">{levelConfig.title}</h3>
          <p className="text-[11px] text-[#A7DEFF] mt-0.5 tabular-nums">
            Combo {combo}x · Salah {mistakes}
          </p>
        </div>
        <CircularTimer secondsLeft={timeLeft} totalSeconds={levelConfig.timeLimitSeconds} size={52} />
      </section>

      {roundResult ? (
        <section className="rounded-2xl bg-[#071A36] text-white p-5 text-center space-y-3 border border-[#38D6FF]/35">
          <Trophy className="w-10 h-10 mx-auto text-[#38D6FF]" />
          <h3 className="text-lg font-extrabold">
            {matchedIds.length === levelConfig.pairs.length ? 'Level Selesai!' : 'Waktu Habis'}
          </h3>
          <div className="flex justify-center gap-1.5">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`w-6 h-6 ${
                  s <= roundResult.stars ? 'text-amber-300 fill-amber-300' : 'text-white/20'
                }`}
              />
            ))}
          </div>
          <p className="text-sm font-bold text-[#A7DEFF] tabular-nums">
            Skor Arena: <strong className="text-white">{roundResult.score}</strong> · +60 XP · +35 Koin
          </p>
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => resetRound(activeLevelNum)}
              className="min-h-[44px] rounded-xl bg-gradient-to-r from-[#38D6FF] to-[#1677FF] text-[#071A36] text-xs font-extrabold flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Main Lagi</span>
            </button>
            <button
              type="button"
              onClick={onBackToHub}
              className="min-h-[44px] rounded-xl bg-white/10 text-white text-xs font-extrabold"
            >
              Pilih Mode Lain
            </button>
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-2">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1677FF]">
              Perangkat / Konsep
            </p>
            {leftItems.map((item) => {
              const matched = matchedIds.includes(item.id);
              const selected = selectedLeftId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  draggable={!matched}
                  disabled={matched}
                  onDragStart={() => setDragLeftId(item.id)}
                  onClick={() => {
                    playClickFx(soundEnabled);
                    setSelectedLeftId(selected ? null : item.id);
                  }}
                  className={`w-full min-h-[76px] rounded-2xl border-2 p-2.5 text-left flex flex-col justify-between transition ${
                    matched
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-800 opacity-75'
                      : selected
                      ? 'bg-[#071A36] border-[#38D6FF] text-white shadow-[0_0_16px_rgba(56,214,255,0.35)] scale-[1.02]'
                      : 'bg-white border-[#1677FF]/15 text-[#102B55] hover:border-[#1677FF]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <MatchItemIcon
                      iconKey={item.iconKey}
                      className={`w-4 h-4 ${selected ? 'text-[#38D6FF]' : 'text-[#1677FF]'}`}
                    />
                    {matched && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                  </div>
                  <span className="text-xs font-extrabold leading-tight mt-1.5">{item.name}</span>
                </button>
              );
            })}
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#102B55]/70">
              Fungsi Utama
            </p>
            {rightItems.map((item) => {
              const matched = matchedIds.includes(item.id);
              const isErr = errorPairId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={matched}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragLeftId) {
                      attemptMatch(dragLeftId, item.id);
                      setDragLeftId(null);
                    }
                  }}
                  onClick={() => {
                    if (selectedLeftId) {
                      attemptMatch(selectedLeftId, item.id);
                    }
                  }}
                  className={`w-full min-h-[76px] rounded-2xl border-2 p-2.5 text-left flex items-center transition ${
                    matched
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-900 opacity-75'
                      : isErr
                      ? 'bg-rose-50 border-rose-500 text-rose-900 animate-match-error'
                      : selectedLeftId
                      ? 'bg-[#EAF4FF] border-[#1677FF] text-[#102B55] hover:bg-white'
                      : 'bg-white border-[#1677FF]/15 text-[#102B55]'
                  }`}
                >
                  <span className="text-[11.5px] font-bold leading-snug">{item.functionDesc}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- MODE 2: MEMORY CHALLENGE ---------------- */

interface MemoryTile {
  uid: string;
  pairId: string;
  label: string;
  tag: string;
  iconKey: MatchPair['iconKey'];
}

function MemoryChallengeArena({
  soundEnabled,
  completedDeckIds,
  onCompleteDeck,
  onBackToHub,
}: {
  soundEnabled: boolean;
  completedDeckIds: string[];
  onCompleteDeck: (deckId: string, xp: number, coins: number) => void;
  onBackToHub: () => void;
}) {
  const [deckIdx, setDeckIdx] = useState(0);
  const deck = MEMORY_DECKS[deckIdx];

  const buildTiles = (dIdx: number): MemoryTile[] => {
    const selected = MEMORY_DECKS[dIdx];
    const doubled = selected.cards.flatMap((c) => [
      { uid: `${c.id}-a`, pairId: c.id, label: c.label, tag: c.tag, iconKey: c.iconKey },
      { uid: `${c.id}-b`, pairId: c.id, label: c.label, tag: c.tag, iconKey: c.iconKey },
    ]);
    return shuffleArray(doubled);
  };

  const [tiles, setTiles] = useState<MemoryTile[]>(() => buildTiles(0));
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [timeLeft, setTimeLeft] = useState(deck.timeLimitSeconds);
  const [won, setWon] = useState(false);
  const [lost, setLost] = useState(false);

  const resetDeck = (nextIdx: number) => {
    const target = MEMORY_DECKS[nextIdx];
    setDeckIdx(nextIdx);
    setTiles(buildTiles(nextIdx));
    setFlippedUids([]);
    setMatchedPairIds([]);
    setMoves(0);
    setTimeLeft(target.timeLimitSeconds);
    setWon(false);
    setLost(false);
  };

  useEffect(() => {
    if (won || lost) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setLost(true);
          playErrorFx(soundEnabled);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [won, lost, soundEnabled]);

  const handleFlip = (tile: MemoryTile) => {
    if (won || lost) return;
    if (flippedUids.includes(tile.uid) || matchedPairIds.includes(tile.pairId)) return;
    if (flippedUids.length >= 2) return;

    playClickFx(soundEnabled);
    const nextFlipped = [...flippedUids, tile.uid];
    setFlippedUids(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const firstTile = tiles.find((t) => t.uid === nextFlipped[0]);
      const secondTile = tile;

      if (firstTile && firstTile.pairId === secondTile.pairId) {
        playSuccessFx(soundEnabled);
        const nextMatched = [...matchedPairIds, tile.pairId];
        setMatchedPairIds(nextMatched);
        setFlippedUids([]);

        if (nextMatched.length === deck.cards.length) {
          setWon(true);
          onCompleteDeck(deck.id, deck.xpReward, deck.coinsReward);
          playVictoryFx(soundEnabled);
        }
      } else {
        window.setTimeout(() => {
          setFlippedUids([]);
        }, 620);
      }
    }
  };

  return (
    <div className="relative p-3 min-[375px]:p-4 space-y-3 overflow-hidden">
      <ConfettiBurst active={won} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackToHub}
          className="min-h-[38px] px-3 rounded-xl bg-white border border-[#1677FF]/20 text-xs font-extrabold text-[#102B55] flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Arena Quest</span>
        </button>
        <div className="flex flex-wrap gap-1.5">
          {MEMORY_DECKS.map((d, i) => (
            <button
              key={d.id}
              type="button"
              onClick={() => resetDeck(i)}
              className={`min-h-[36px] px-2.5 min-[375px]:px-3 rounded-xl text-xs font-extrabold transition ${
                deckIdx === i
                  ? 'bg-[#071A36] text-[#38D6FF]'
                  : 'bg-white text-[#102B55] border border-[#1677FF]/15'
              }`}
            >
              Deck {i + 1}
              {completedDeckIds.includes(d.id) ? ' ✓' : ''}
            </button>
          ))}
        </div>
      </div>

      <section className="rounded-2xl bg-gradient-to-r from-[#071A36] to-[#1677FF] text-white p-3.5 flex items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#38D6FF]">
            Memory Challenge · {matchedPairIds.length}/{deck.cards.length} Pasang
          </p>
          <h3 className="text-sm font-extrabold">{deck.title}</h3>
          <p className="text-[11px] text-[#A7DEFF] tabular-nums">Langkah: {moves}</p>
        </div>
        <CircularTimer secondsLeft={timeLeft} totalSeconds={deck.timeLimitSeconds} size={52} />
      </section>

      {won || lost ? (
        <section className="rounded-2xl bg-[#071A36] text-white p-5 text-center space-y-3 border border-[#38D6FF]/35">
          <Trophy className="w-10 h-10 mx-auto text-[#38D6FF]" />
          <h3 className="text-lg font-extrabold">
            {won ? 'Ingatan Tajam! Deck Tuntas!' : 'Waktu Habis!'}
          </h3>
          <p className="text-xs text-[#A7DEFF]">
            {won
              ? `Selesai dalam ${moves} langkah. Hadiah +${deck.xpReward} XP & +${deck.coinsReward} Koin!`
              : 'Coba lagi dan temukan seluruh pasangan sebelum timer habis.'}
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => resetDeck(deckIdx)}
              className="min-h-[44px] rounded-xl bg-gradient-to-r from-[#38D6FF] to-[#1677FF] text-[#071A36] text-xs font-extrabold"
            >
              Main Lagi
            </button>
            <button
              type="button"
              onClick={onBackToHub}
              className="min-h-[44px] rounded-xl bg-white/10 text-white text-xs font-extrabold"
            >
              Arena Quest
            </button>
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-3 gap-2.5">
          {tiles.map((tile) => {
            const isMatched = matchedPairIds.includes(tile.pairId);
            const isOpen = isMatched || flippedUids.includes(tile.uid);
            return (
              <button
                key={tile.uid}
                type="button"
                onClick={() => handleFlip(tile)}
                aria-label={isOpen ? tile.label : 'Kartu Memory Tertutup'}
                className={`min-h-[90px] rounded-2xl border-2 p-2 flex flex-col items-center justify-center text-center transition-all active:scale-95 ${
                  isMatched
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                    : isOpen
                    ? 'bg-white border-[#1677FF] text-[#102B55] shadow-md'
                    : 'bg-gradient-to-br from-[#071A36] to-[#102B55] border-[#38D6FF]/35 text-[#38D6FF]'
                }`}
              >
                {isOpen ? (
                  <>
                    <MatchItemIcon iconKey={tile.iconKey} className="w-6 h-6 text-[#1677FF] mb-1" />
                    <span className="text-[11px] font-extrabold leading-tight">{tile.label}</span>
                    <span className="text-[9px] font-bold text-[#1677FF] mt-0.5">{tile.tag}</span>
                  </>
                ) : (
                  <Sparkles className="w-5 h-5 opacity-75" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ---------------- MODE 3: GUESS THE TOOL ---------------- */

function GuessTheToolArena({
  soundEnabled,
  completedIds,
  onCompleteChallenge,
  onBackToHub,
}: {
  soundEnabled: boolean;
  completedIds: string[];
  onCompleteChallenge: (challengeId: string, xp: number, coins: number) => void;
  onBackToHub: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [clueCount, setClueCount] = useState(1);
  const [selectedGuess, setSelectedGuess] = useState<string | null>(null);
  const [textGuess, setTextGuess] = useState('');
  const [solved, setSolved] = useState(false);
  const [wrongMsg, setWrongMsg] = useState(false);

  const challenge = GUESS_TOOL_CHALLENGES[index];

  const handleSelectChallenge = (nextIdx: number) => {
    setIndex(nextIdx);
    setClueCount(1);
    setSelectedGuess(null);
    setTextGuess('');
    setSolved(false);
    setWrongMsg(false);
  };

  const evaluateGuess = (guessText: string) => {
    const norm = guessText.trim().toLowerCase();
    if (!norm) return;
    const isHit =
      norm === challenge.answer.toLowerCase() ||
      challenge.acceptedAliases.some((a) => a.toLowerCase() === norm);

    setSelectedGuess(guessText);
    if (isHit) {
      setSolved(true);
      setWrongMsg(false);
      playVictoryFx(soundEnabled);
      onCompleteChallenge(challenge.id, 55, 25);
    } else {
      setWrongMsg(true);
      playErrorFx(soundEnabled);
      if (clueCount < 3) {
        setClueCount((c) => Math.min(3, c + 1));
      }
    }
  };

  return (
    <div className="relative p-3 min-[375px]:p-4 space-y-3 overflow-hidden">
      <ConfettiBurst active={solved} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackToHub}
          className="min-h-[38px] px-3 rounded-xl bg-white border border-[#1677FF]/20 text-xs font-extrabold text-[#102B55] flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Arena Quest</span>
        </button>
        <div className="flex flex-wrap gap-1">
          {GUESS_TOOL_CHALLENGES.map((c, i) => (
            <button
              key={c.id}
              type="button"
              onClick={() => handleSelectChallenge(i)}
              className={`min-w-[32px] h-[34px] rounded-lg text-xs font-extrabold transition ${
                index === i
                  ? 'bg-[#071A36] text-[#38D6FF]'
                  : completedIds.includes(c.id)
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-white text-[#102B55] border border-[#1677FF]/15'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>

      <section className="rounded-3xl bg-gradient-to-br from-[#071A36] via-[#102B55] to-[#1677FF] text-white p-4 space-y-3 shadow-md">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#38D6FF]">
            Guess the Tool · {challenge.category}
          </span>
          <span className="text-[11px] font-bold text-[#A7DEFF]">+55 XP · +25 Koin</span>
        </div>

        <div className="rounded-2xl bg-[#071A36]/75 border border-[#38D6FF]/35 p-4 flex items-center gap-3.5">
          <div className="w-16 h-16 rounded-2xl bg-[#1677FF]/25 border border-[#38D6FF]/50 flex items-center justify-center shrink-0">
            <MatchItemIcon iconKey={challenge.iconKey} className="w-8 h-8 text-[#38D6FF]" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-white">
              {solved ? challenge.answer : 'Perangkat Misterius Terdeteksi'}
            </p>
            <p className="text-[11px] text-[#A7DEFF] mt-0.5">
              {solved ? 'Identifikasi Blueprint Sukses!' : `Petunjuk terbuka: ${clueCount} dari 3`}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          {challenge.clues.slice(0, clueCount).map((clue, i) => (
            <div
              key={i}
              className="rounded-xl bg-white/10 border border-white/10 px-3 py-2 text-xs text-[#F4F9FF] leading-relaxed"
            >
              <strong className="text-[#38D6FF]">Clue #{i + 1}:</strong> {clue}
            </div>
          ))}
        </div>

        {!solved && clueCount < 3 && (
          <button
            type="button"
            onClick={() => setClueCount((c) => Math.min(3, c + 1))}
            className="text-xs font-bold text-[#38D6FF] hover:underline flex items-center gap-1"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Buka Petunjuk Tambahan</span>
          </button>
        )}
      </section>

      {solved ? (
        <section className="rounded-2xl bg-emerald-50 border border-emerald-300 p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-emerald-800 font-extrabold text-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>Benar! Jawabannya adalah {challenge.answer}</span>
          </div>
          <p className="text-xs text-emerald-900 leading-relaxed">{challenge.funFact}</p>
          <button
            type="button"
            onClick={() =>
              handleSelectChallenge((index + 1) % GUESS_TOOL_CHALLENGES.length)
            }
            className="w-full min-h-[44px] rounded-xl bg-[#071A36] text-white text-xs font-extrabold"
          >
            Tantangan Alat Berikutnya
          </button>
        </section>
      ) : (
        <div className="space-y-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              evaluateGuess(textGuess);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={textGuess}
              onChange={(e) => setTextGuess(e.target.value)}
              placeholder="Ketik nama alat..."
              aria-label="Ketik tebakan nama alat"
              className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-white border border-[#1677FF]/25 text-xs font-semibold text-[#102B55] focus:outline-none focus:border-[#1677FF]"
            />
            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-xl bg-[#071A36] text-white text-xs font-extrabold"
            >
              Tebak
            </button>
          </form>

          {wrongMsg && (
            <p className="text-xs font-bold text-rose-600">
              Belum tepat ({selectedGuess}). Petunjuk baru telah dibuka—coba lagi!
            </p>
          )}

          <div className="grid grid-cols-2 gap-2">
            {challenge.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => evaluateGuess(opt)}
                className="min-h-[44px] rounded-xl bg-white border border-[#1677FF]/20 px-3 text-xs font-extrabold text-[#102B55] hover:border-[#1677FF] active:scale-95 transition"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- MODE 4: CREATIVE PUZZLE ---------------- */

function CreativePuzzleArena({
  soundEnabled,
  completedIds,
  onCompletePuzzle,
  onBackToHub,
}: {
  soundEnabled: boolean;
  completedIds: string[];
  onCompletePuzzle: (puzzleId: string, xp: number, coins: number) => void;
  onBackToHub: () => void;
}) {
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const puzzle = CREATIVE_PUZZLES[puzzleIdx];

  const makeScrambled = (idx: number) => {
    const target = CREATIVE_PUZZLES[idx].correctStages;
    const shuffled = shuffleArray(target);
    if (shuffled.every((s, i) => s.id === target[i].id) && shuffled.length > 1) {
      [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
    }
    return shuffled;
  };

  const [stages, setStages] = useState(() => makeScrambled(0));
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [checkedCorrectCount, setCheckedCorrectCount] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);

  const selectPuzzle = (nextIdx: number) => {
    setPuzzleIdx(nextIdx);
    setStages(makeScrambled(nextIdx));
    setSelectedIdx(null);
    setCheckedCorrectCount(null);
    setSolved(false);
  };

  const swapPositions = (i: number, j: number) => {
    if (solved || j < 0 || j >= stages.length) return;
    playClickFx(soundEnabled);
    const next = [...stages];
    [next[i], next[j]] = [next[j], next[i]];
    setStages(next);
    setCheckedCorrectCount(null);
    setSelectedIdx(null);
  };

  const handleCardTap = (idx: number) => {
    if (solved) return;
    if (selectedIdx === null) {
      playClickFx(soundEnabled);
      setSelectedIdx(idx);
      return;
    }
    if (selectedIdx === idx) {
      setSelectedIdx(null);
      return;
    }
    swapPositions(selectedIdx, idx);
  };

  const handleVerifyOrder = () => {
    const matches = stages.filter(
      (st, idx) => st.id === puzzle.correctStages[idx].id
    ).length;
    setCheckedCorrectCount(matches);
    if (matches === puzzle.correctStages.length) {
      setSolved(true);
      playVictoryFx(soundEnabled);
      onCompletePuzzle(puzzle.id, puzzle.xpReward, puzzle.coinsReward);
    } else {
      playErrorFx(soundEnabled);
    }
  };

  return (
    <div className="relative p-3 min-[375px]:p-4 space-y-3 overflow-hidden">
      <ConfettiBurst active={solved} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackToHub}
          className="min-h-[38px] px-3 rounded-xl bg-white border border-[#1677FF]/20 text-xs font-extrabold text-[#102B55] flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Arena Quest</span>
        </button>
        <div className="flex flex-wrap gap-1.5">
          {CREATIVE_PUZZLES.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => selectPuzzle(i)}
              className={`min-h-[36px] px-2.5 min-[375px]:px-3 rounded-xl text-xs font-extrabold transition ${
                puzzleIdx === i
                  ? 'bg-[#071A36] text-[#38D6FF]'
                  : 'bg-white text-[#102B55] border border-[#1677FF]/15'
              }`}
            >
              Misi {i + 1}
              {completedIds.includes(p.id) ? ' ✓' : ''}
            </button>
          ))}
        </div>
      </div>

      <section className="rounded-2xl bg-gradient-to-r from-[#071A36] to-[#1677FF] text-white p-4">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#38D6FF]">
            Creative Puzzle · +{puzzle.xpReward} XP · +{puzzle.coinsReward} Koin
          </span>
          <Zap className="w-4 h-4 text-[#38D6FF]" />
        </div>
        <h3 className="text-base font-extrabold mt-1">{puzzle.title}</h3>
        <p className="text-xs text-[#A7DEFF] mt-0.5 leading-relaxed">
          {puzzle.subtitle} Ketuk dua kartu untuk menukar posisi atau gunakan panah atas/bawah.
        </p>
      </section>

      <div className="space-y-2">
        {stages.map((st, idx) => {
          const isSelected = selectedIdx === idx;
          const isRightSpot =
            checkedCorrectCount !== null && st.id === puzzle.correctStages[idx].id;
          return (
            <div
              key={st.id}
              className={`rounded-2xl border-2 p-3 flex items-center gap-2.5 transition ${
                solved
                  ? 'bg-emerald-50 border-emerald-400'
                  : isSelected
                  ? 'bg-[#071A36] border-[#38D6FF] text-white'
                  : isRightSpot
                  ? 'bg-emerald-50/70 border-emerald-400 text-[#102B55]'
                  : 'bg-white border-[#1677FF]/15 text-[#102B55]'
              }`}
            >
              <button
                type="button"
                onClick={() => handleCardTap(idx)}
                className="flex-1 text-left flex items-start gap-2.5 min-w-0"
              >
                <span
                  className={`w-7 h-7 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 ${
                    isSelected
                      ? 'bg-[#38D6FF] text-[#071A36]'
                      : 'bg-[#EAF4FF] text-[#1677FF]'
                  }`}
                >
                  {idx + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold leading-tight">
                    {st.title.replace(/^\d+\.\s*/, '')}
                  </p>
                  <p
                    className={`text-[11px] mt-0.5 leading-snug ${
                      isSelected ? 'text-[#A7DEFF]' : 'text-[#102B55]/70'
                    }`}
                  >
                    {st.description}
                  </p>
                </div>
              </button>

              {!solved && (
                <div className="flex flex-col gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => swapPositions(idx, idx - 1)}
                    aria-label="Geser ke atas"
                    className="w-7 h-7 rounded-lg bg-[#EAF4FF] text-[#1677FF] disabled:opacity-30 flex items-center justify-center"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === stages.length - 1}
                    onClick={() => swapPositions(idx, idx + 1)}
                    aria-label="Geser ke bawah"
                    className="w-7 h-7 rounded-lg bg-[#EAF4FF] text-[#1677FF] disabled:opacity-30 flex items-center justify-center"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {checkedCorrectCount !== null && !solved && (
        <p className="text-xs font-bold text-rose-600 text-center">
          {checkedCorrectCount}/{puzzle.correctStages.length} urutan sudah tepat. Tukar kartu lainnya lalu periksa lagi!
        </p>
      )}

      {solved ? (
        <button
          type="button"
          onClick={() => selectPuzzle((puzzleIdx + 1) % CREATIVE_PUZZLES.length)}
          className="w-full min-h-[46px] rounded-xl bg-emerald-600 text-white text-xs font-extrabold"
        >
          Urutan Benar! Mainkan Misi Berikutnya
        </button>
      ) : (
        <button
          type="button"
          onClick={handleVerifyOrder}
          className="w-full min-h-[46px] rounded-xl bg-gradient-to-r from-[#1677FF] to-[#38D6FF] text-white text-xs font-extrabold shadow-md"
        >
          Periksa Urutan Tahapan
        </button>
      )}
    </div>
  );
}
