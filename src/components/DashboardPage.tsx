import React from 'react';
import {
  ArrowRight,
  BookOpen,
  ClipboardList,
  Coins,
  Flame,
  Gamepad2,
  HelpCircle,
  PlayCircle,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { MATERIAL_MODULES } from '../data/multimediaData';
import type { PageId, UserProgressState } from '../types/app';
import {
  calculateOverallProgress,
  getDailyChallengeForDate,
  getLevelFromXp,
} from '../utils/learningLogic';
import { AnimatedCounter, ParticleField } from './FxLayer';

export function DashboardPage({
  state,
  onNavigate,
  onOpenModule,
}: {
  state: UserProgressState;
  onNavigate: (page: PageId) => void;
  onOpenModule: (moduleId: string) => void;
}) {
  const overallProgress = calculateOverallProgress(state);
  const levelInfo = getLevelFromXp(state.totalPoints);
  const dailyChallenge = getDailyChallengeForDate();
  const dailyDone = state.dailyChallengeCompletedDate === state.lastActiveDate;

  const recommendedModule =
    MATERIAL_MODULES.find((m) => !state.completedModuleIds.includes(m.id)) ??
    MATERIAL_MODULES[0];

  return (
    <div className="space-y-3.5 min-[375px]:space-y-4">
      {/* Futuristic Gamified Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#071A36] via-[#102B55] to-[#1677FF] text-white px-3 min-[375px]:px-4 pt-3.5 min-[375px]:pt-4 pb-5 rounded-b-[26px] shadow-lg">
        <ParticleField />
        <div className="relative z-10 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 text-[10.5px] min-[375px]:text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#38D6FF]">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Halo, {state.profile.name}!</span>
              </span>
              <h2 className="text-base min-[375px]:text-lg font-extrabold tracking-tight mt-0.5 truncate">
                Level {levelInfo.level} · {levelInfo.title}
              </h2>
            </div>
            <div className="flex items-center gap-1 px-2 py-1 rounded-xl bg-white/10 border border-[#38D6FF]/35 text-[11px] min-[375px]:text-xs font-extrabold tabular-nums shrink-0">
              <Flame className="w-3.5 h-3.5 min-[375px]:w-4 min-[375px]:h-4 text-amber-300" />
              <span>{state.streakDays} Hari</span>
            </div>
          </div>

          {/* XP + Overall Progress Card */}
          <div className="rounded-2xl bg-[#071A36]/75 border border-[#38D6FF]/30 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-[#A7DEFF]">Progress Belajar Keseluruhan</span>
              <span className="text-[#38D6FF] font-extrabold tabular-nums">
                {overallProgress}%
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-[#040E21] overflow-hidden border border-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#38D6FF] to-[#1677FF] transition-all duration-500"
                style={{ width: `${overallProgress}%` }}
              />
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <div className="rounded-xl bg-[#102B55]/85 px-2.5 py-2 border border-white/10">
                <span className="flex items-center gap-1 text-[10px] font-bold text-[#A7DEFF]">
                  <Zap className="w-3 h-3 text-[#38D6FF]" />
                  Total XP
                </span>
                <p className="text-sm font-extrabold text-white tabular-nums mt-0.5">
                  <AnimatedCounter value={state.totalPoints} />
                </p>
              </div>
              <div className="rounded-xl bg-[#102B55]/85 px-2.5 py-2 border border-white/10">
                <span className="flex items-center gap-1 text-[10px] font-bold text-[#A7DEFF]">
                  <Coins className="w-3 h-3 text-amber-300" />
                  Koin
                </span>
                <p className="text-sm font-extrabold text-amber-300 tabular-nums mt-0.5">
                  <AnimatedCounter value={state.coins} />
                </p>
              </div>
              <div className="rounded-xl bg-[#102B55]/85 px-2.5 py-2 border border-white/10">
                <span className="flex items-center gap-1 text-[10px] font-bold text-[#A7DEFF]">
                  <Trophy className="w-3 h-3 text-emerald-300" />
                  Trofi
                </span>
                <p className="text-sm font-extrabold text-emerald-300 tabular-nums mt-0.5">
                  {state.unlockedAchievementIds.length}/6
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="px-3 min-[375px]:px-4 space-y-3.5 min-[375px]:space-y-4">
        {/* Quick Access Grid */}
        <section className="space-y-2">
          <h3 className="text-sm font-extrabold text-[#102B55]">Menu Cepat</h3>
          <div className="grid grid-cols-2 gap-2 min-[375px]:gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('materi')}
              className="rounded-2xl bg-white border border-[#1677FF]/15 p-3.5 text-left shadow-sm hover:border-[#1677FF] active:scale-[0.98] transition"
            >
              <div className="w-10 h-10 rounded-xl bg-[#EAF4FF] text-[#1677FF] flex items-center justify-center mb-2">
                <BookOpen className="w-5 h-5" />
              </div>
              <p className="text-sm font-extrabold text-[#102B55]">Materi</p>
              <p className="text-[11px] font-bold text-[#1677FF] mt-0.5">
                {state.completedModuleIds.length}/{MATERIAL_MODULES.length} Bab Tuntas
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('video')}
              className="rounded-2xl bg-white border border-[#1677FF]/15 p-3.5 text-left shadow-sm hover:border-[#1677FF] active:scale-[0.98] transition"
            >
              <div className="w-10 h-10 rounded-xl bg-[#EAF4FF] text-[#1677FF] flex items-center justify-center mb-2">
                <PlayCircle className="w-5 h-5" />
              </div>
              <p className="text-sm font-extrabold text-[#102B55]">Video</p>
              <p className="text-[11px] font-bold text-[#1677FF] mt-0.5">
                {state.watchedVideoIds.length}/5 Video Selesai
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('game')}
              className="rounded-2xl bg-gradient-to-br from-[#071A36] to-[#1677FF] text-white p-3.5 text-left shadow-md active:scale-[0.98] transition"
            >
              <div className="w-10 h-10 rounded-xl bg-[#38D6FF]/20 text-[#38D6FF] flex items-center justify-center mb-2">
                <Gamepad2 className="w-5 h-5" />
              </div>
              <p className="text-sm font-extrabold">Galaxy Attack</p>
              <p className="text-[11px] font-bold text-[#A7DEFF] mt-0.5">
                Skor Terbaik: {state.galaxyHighScore}
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="rounded-2xl bg-white border border-[#1677FF]/15 p-3.5 text-left shadow-sm hover:border-[#1677FF] active:scale-[0.98] transition"
            >
              <div className="w-10 h-10 rounded-xl bg-[#EAF4FF] text-[#1677FF] flex items-center justify-center mb-2">
                <ClipboardList className="w-5 h-5" />
              </div>
              <p className="text-sm font-extrabold text-[#102B55]">Kuis</p>
              <p className="text-[11px] font-bold text-[#1677FF] mt-0.5">
                12 Soal + Kategori
              </p>
            </button>
          </div>
        </section>

        {/* Continue Learning Card */}
        <section className="rounded-2xl bg-white border border-[#1677FF]/15 p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#1677FF]">
              Lanjutkan Belajar
            </span>
            <span className="text-[11px] font-bold text-[#102B55]/65">
              Bab {recommendedModule.chapterNumber}
            </span>
          </div>
          <div>
            <h4 className="text-sm font-extrabold text-[#102B55]">
              {recommendedModule.title}
            </h4>
            <p className="text-xs text-[#102B55]/75 mt-0.5 leading-relaxed">
              {recommendedModule.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenModule(recommendedModule.id)}
            className="w-full min-h-[42px] rounded-xl bg-[#071A36] text-white text-xs font-extrabold flex items-center justify-center gap-2 active:scale-[0.98] transition"
          >
            <span>Buka Bab {recommendedModule.chapterNumber}</span>
            <ArrowRight className="w-4 h-4 text-[#38D6FF]" />
          </button>
        </section>

        {/* Daily Challenge & Guide Link */}
        <section className="rounded-2xl bg-[#071A36] text-white p-4 space-y-2.5 border border-[#38D6FF]/30">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#38D6FF]">
              Misi Harian
            </span>
            <span
              className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                dailyDone
                  ? 'bg-emerald-500/25 text-emerald-300'
                  : 'bg-[#1677FF]/30 text-[#A7DEFF]'
              }`}
            >
              {dailyDone ? 'Selesai ✓' : `+${dailyChallenge.xpReward} XP`}
            </span>
          </div>
          <h4 className="text-sm font-extrabold">{dailyChallenge.title}</h4>
          <p className="text-xs text-[#A7DEFF]/85 leading-relaxed">
            {dailyChallenge.description}
          </p>
          {!dailyDone && (
            <button
              type="button"
              onClick={() => onNavigate(dailyChallenge.targetPage)}
              className="w-full min-h-[40px] rounded-xl bg-gradient-to-r from-[#38D6FF] to-[#1677FF] text-[#071A36] text-xs font-extrabold flex items-center justify-center gap-1.5"
            >
              <span>Kerjakan Sekarang</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </section>

        <button
          type="button"
          onClick={() => onNavigate('petunjuk')}
          className="w-full min-h-[42px] rounded-xl bg-white border border-[#1677FF]/15 text-xs font-extrabold text-[#102B55] flex items-center justify-center gap-2 hover:border-[#1677FF]/40 transition"
        >
          <HelpCircle className="w-4 h-4 text-[#1677FF]" />
          <span>Petunjuk Penggunaan Aplikasi</span>
        </button>
      </div>
    </div>
  );
}
