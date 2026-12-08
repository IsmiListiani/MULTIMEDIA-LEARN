import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Sparkles,
} from 'lucide-react';
import { MATERIAL_MODULES } from '../data/multimediaData';
import type { UserProgressState } from '../types/app';
import { ResilientImage } from './BrandVisuals';

export function MateriListPage({
  state,
  onSelectModule,
}: {
  state: UserProgressState;
  onSelectModule: (moduleId: string) => void;
}) {
  const doneCount = state.completedModuleIds.length;
  const pct = Math.round((doneCount / MATERIAL_MODULES.length) * 100);

  return (
    <div className="p-3 min-[375px]:p-4 space-y-3.5 min-[375px]:space-y-4">
      <section className="rounded-2xl bg-gradient-to-br from-[#071A36] to-[#1677FF] text-white p-3.5 min-[375px]:p-4 shadow-md space-y-2.5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#38D6FF]">
              Kurikulum Visual
            </p>
            <h2 className="text-base font-extrabold">7 Bab Materi Multimedia</h2>
          </div>
          <span className="px-2.5 py-1 rounded-xl bg-white/10 border border-[#38D6FF]/35 text-xs font-extrabold text-[#38D6FF] tabular-nums">
            {doneCount}/{MATERIAL_MODULES.length}
          </span>
        </div>
        <div className="h-2 rounded-full bg-[#040E21] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#38D6FF] transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </section>

      <div className="space-y-3">
        {MATERIAL_MODULES.map((mod) => {
          const completed = state.completedModuleIds.includes(mod.id);
          const progress = state.moduleProgressMap[mod.id] ?? 0;
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => onSelectModule(mod.id)}
              className="w-full text-left rounded-2xl bg-white border border-[#1677FF]/15 p-3.5 shadow-sm hover:border-[#1677FF] active:scale-[0.98] transition flex items-start gap-3"
            >
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#071A36] to-[#1677FF] text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                {completed ? <CheckCircle2 className="w-5 h-5 text-[#38D6FF]" /> : `0${mod.chapterNumber}`}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#1677FF]">
                    {mod.visualTag}
                  </span>
                  <span className="text-[10px] font-bold text-[#102B55]/60 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {mod.durationMinutes} mnt
                  </span>
                </div>
                <h3 className="text-sm font-extrabold text-[#102B55] mt-0.5 leading-snug">
                  {mod.title}
                </h3>
                <p className="text-xs text-[#102B55]/75 mt-0.5 line-clamp-2">
                  {mod.subtitle}
                </p>
                <div className="mt-2 flex items-center justify-between text-[11px] font-bold">
                  <span className={completed ? 'text-emerald-600' : 'text-[#1677FF]'}>
                    {completed ? 'Selesai ✓' : progress >= 50 ? 'Sedang Dipelajari (50%)' : `+${mod.xpReward} XP`}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#1677FF]" />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function MateriDetailPage({
  moduleId,
  state,
  onCompleteModule,
  onSelectModule,
  onBackToList,
}: {
  moduleId: string;
  state: UserProgressState;
  onCompleteModule: (moduleId: string) => void;
  onSelectModule: (moduleId: string) => void;
  onBackToList: () => void;
}) {
  const index = MATERIAL_MODULES.findIndex((m) => m.id === moduleId);
  const mod = MATERIAL_MODULES[index >= 0 ? index : 0];
  const nextMod = MATERIAL_MODULES[(index >= 0 ? index : 0) + 1];
  const completed = state.completedModuleIds.includes(mod.id);

  return (
    <div className="p-3 min-[375px]:p-4 space-y-3.5 min-[375px]:space-y-4">
      <button
        type="button"
        onClick={onBackToList}
        className="min-h-[38px] px-3 rounded-xl bg-white border border-[#1677FF]/20 text-xs font-extrabold text-[#102B55] inline-flex items-center gap-1.5"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Daftar Bab</span>
      </button>

      <div className="rounded-2xl overflow-hidden bg-[#071A36] text-white border border-[#38D6FF]/35 shadow-md">
        <ResilientImage
          src={mod.heroImage}
          alt={mod.title}
          fallbackTitle={mod.title}
          className="w-full h-36 object-cover"
        />
        <div className="p-4 space-y-2">
          <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-[#38D6FF]">
            <span>Bab {mod.chapterNumber} · {mod.englishTitle}</span>
            <span>{mod.durationMinutes} Menit</span>
          </div>
          <h2 className="text-base font-extrabold leading-snug">{mod.title}</h2>
          <p className="text-xs text-[#A7DEFF] leading-relaxed">{mod.summary}</p>
        </div>
      </div>

      {/* Key Points */}
      <section className="rounded-2xl bg-white border border-[#1677FF]/15 p-4 space-y-2.5 shadow-sm">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1677FF] flex items-center gap-1.5">
          <BookOpen className="w-4 h-4" />
          Poin Penting
        </h3>
        <ul className="space-y-2">
          {mod.keyPoints.map((pt, i) => (
            <li key={i} className="text-xs text-[#102B55] flex items-start gap-2 leading-relaxed">
              <span className="w-5 h-5 rounded-md bg-[#EAF4FF] text-[#1677FF] font-extrabold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                {i + 1}
              </span>
              <span>{pt}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Sections */}
      {mod.sections.map((sec, idx) => (
        <section
          key={idx}
          className="rounded-2xl bg-white border border-[#1677FF]/15 p-4 space-y-2 shadow-sm"
        >
          <h3 className="text-sm font-extrabold text-[#102B55]">{sec.heading}</h3>
          <p className="text-xs text-[#102B55]/85 leading-relaxed">{sec.body}</p>
          <div className="rounded-xl bg-[#EAF4FF] px-3 py-2 text-[11px] font-semibold text-[#102B55]">
            <strong className="text-[#1677FF]">Contoh:</strong> {sec.example}
          </div>
        </section>
      ))}

      {/* Pro Tip */}
      <section className="rounded-2xl bg-[#071A36] text-white p-4 border border-[#38D6FF]/35 flex items-start gap-2.5">
        <Sparkles className="w-5 h-5 text-[#38D6FF] shrink-0 mt-0.5" />
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#38D6FF]">
            Pro Tip Studio
          </p>
          <p className="text-xs text-[#F4F9FF] mt-0.5 leading-relaxed">{mod.proTip}</p>
        </div>
      </section>

      <div className="space-y-2.5">
        <button
          type="button"
          disabled={completed}
          onClick={() => onCompleteModule(mod.id)}
          className={`w-full min-h-[46px] rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 transition ${
            completed
              ? 'bg-emerald-500 text-white cursor-default'
              : 'bg-gradient-to-r from-[#1677FF] to-[#38D6FF] text-white shadow-md active:scale-[0.98]'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>
            {completed
              ? 'Bab Sudah Diselesaikan'
              : `Tandai Selesai (+${mod.xpReward} XP & +${mod.coinsReward} Koin)`}
          </span>
        </button>

        {nextMod && (
          <button
            type="button"
            onClick={() => onSelectModule(nextMod.id)}
            className="w-full min-h-[42px] rounded-xl bg-white border border-[#1677FF]/20 text-xs font-extrabold text-[#102B55] flex items-center justify-center gap-1.5"
          >
            <span>Lanjut ke Bab {nextMod.chapterNumber}: {nextMod.title}</span>
            <ArrowRight className="w-4 h-4 text-[#1677FF]" />
          </button>
        )}
      </div>
    </div>
  );
}
