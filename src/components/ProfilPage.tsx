import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Coins,
  Edit3,
  Flame,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { ACHIEVEMENTS, MATERIAL_MODULES } from '../data/multimediaData';
import {
  DEFAULT_PROFILE_CHARACTER_ID,
  PROFILE_CHARACTERS,
  getProfileCharacterById,
} from '../data/profileCharacters';
import type { UserProgressState } from '../types/app';
import { calculateOverallProgress, getLevelFromXp } from '../utils/learningLogic';
import { playClickFx, playSuccessFx } from '../utils/soundFx';
import { ResilientImage } from './BrandVisuals';

export function ProfilPage({
  state,
  soundEnabled = true,
  onUpdateProfileName,
  onUpdateProfileAvatar,
  onResetProgress,
}: {
  state: UserProgressState;
  soundEnabled?: boolean;
  onUpdateProfileName: (name: string, roleLabel: string) => void;
  onUpdateProfileAvatar: (avatarId: string, avatarUrl: string) => void;
  onResetProgress: () => void;
}) {
  const activeAvatarId = state.profile.avatarId || DEFAULT_PROFILE_CHARACTER_ID;
  const activeCharacter = getProfileCharacterById(activeAvatarId);

  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(state.profile.name);
  const [roleInput, setRoleInput] = useState(state.profile.roleLabel);
  const [confirmReset, setConfirmReset] = useState(false);

  const [draftAvatarId, setDraftAvatarId] = useState<string>(activeCharacter.id);
  const [pickerHighlighted, setPickerHighlighted] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const pickerRef = useRef<HTMLDivElement | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);
  const carouselRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setDraftAvatarId(activeCharacter.id);
  }, [activeCharacter.id]);

  const draftCharacter = getProfileCharacterById(draftAvatarId);
  const levelInfo = getLevelFromXp(state.totalPoints);
  const overallPct = calculateOverallProgress(state);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = nameInput.trim() || 'Explorer Muda';
    const cleanRole = roleInput.trim() || 'Kreator Multimedia Masa Depan';
    onUpdateProfileName(cleanName, cleanRole);
    setEditing(false);
  };

  const handleSelectCharacter = (characterId: string) => {
    playClickFx(soundEnabled);
    setDraftAvatarId(characterId);
    setPreviewOpen(true);
    setSavedNotice(false);
    window.setTimeout(() => {
      previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  };

  const handleSaveCharacter = () => {
    const chosen = getProfileCharacterById(draftAvatarId);
    playSuccessFx(soundEnabled);
    onUpdateProfileAvatar(chosen.id, chosen.imageSrc);
    setPreviewOpen(false);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2600);
  };

  const handleCancelCharacter = () => {
    playClickFx(soundEnabled);
    setDraftAvatarId(activeCharacter.id);
    setPreviewOpen(false);
  };

  const handleJumpToPicker = () => {
    playClickFx(soundEnabled);
    setPickerHighlighted(true);
    pickerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => setPickerHighlighted(false), 1200);
  };

  const scrollCarousel = (direction: -1 | 1) => {
    playClickFx(soundEnabled);
    carouselRef.current?.scrollBy({
      left: direction * 210,
      behavior: 'smooth',
    });
  };

  return (
    <div className="p-3 min-[375px]:p-4 space-y-3 min-[375px]:space-y-4">
      <section className="rounded-3xl bg-gradient-to-br from-[#071A36] via-[#102B55] to-[#1677FF] text-white p-3.5 min-[375px]:p-5 shadow-lg space-y-3 min-[375px]:space-y-4">
        <div className="flex items-center gap-3 min-[375px]:gap-3.5">
          <div className="w-14 h-14 min-[375px]:w-16 min-[375px]:h-16 rounded-2xl overflow-hidden border-2 border-[#38D6FF] shadow-[0_0_16px_rgba(56,214,255,0.45)] shrink-0 bg-[#071A36]">
            <ResilientImage
              src={activeCharacter.imageSrc}
              alt={`Karakter ${activeCharacter.name} - ${state.profile.name}`}
              fallbackTitle={state.profile.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#38D6FF]">
              Level {levelInfo.level} · {levelInfo.title}
            </span>
            <h2 className="text-lg font-extrabold truncate">{state.profile.name}</h2>
            <p className="text-xs text-[#A7DEFF] truncate">{state.profile.roleLabel}</p>
          </div>
          <button
            type="button"
            onClick={() => setEditing((prev) => !prev)}
            aria-label="Edit profil"
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-[#38D6FF] transition"
          >
            <Edit3 className="w-4 h-4" />
          </button>
        </div>

        {editing && (
          <form onSubmit={handleSave} className="rounded-2xl bg-[#071A36]/85 p-3 space-y-2 border border-[#38D6FF]/35">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Nama Pengguna"
              className="w-full min-h-[38px] px-3 rounded-xl bg-[#102B55] border border-white/15 text-xs font-bold text-white"
            />
            <input
              type="text"
              value={roleInput}
              onChange={(e) => setRoleInput(e.target.value)}
              placeholder="Peran / Jurusan"
              className="w-full min-h-[38px] px-3 rounded-xl bg-[#102B55] border border-white/15 text-xs font-bold text-white"
            />
            <div className="grid grid-cols-2 gap-2">
              <button
                type="submit"
                className="min-h-[38px] rounded-xl bg-[#38D6FF] text-[#071A36] text-xs font-extrabold flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Simpan Profil</span>
              </button>
              <button
                type="button"
                onClick={handleJumpToPicker}
                className="min-h-[38px] rounded-xl bg-[#102B55] border border-[#38D6FF]/40 text-[#A7DEFF] text-xs font-extrabold flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#38D6FF]" />
                <span>Ganti Karakter</span>
              </button>
            </div>
          </form>
        )}

        {/* PILIH KARAKTER PROFIL Section right below User Name & Profile Info */}
        <div
          ref={pickerRef}
          className={`rounded-2xl bg-[#071A36]/80 border p-3 min-[375px]:p-3.5 space-y-2.5 min-[375px]:space-y-3 transition-all ${
            pickerHighlighted
              ? 'border-[#38D6FF] shadow-[0_0_24px_rgba(56,214,255,0.45)]'
              : 'border-[#38D6FF]/25'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-xs font-extrabold tracking-wider uppercase text-white flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#38D6FF]" />
                <span>PILIH KARAKTER PROFIL</span>
              </h3>
              <p className="text-[11px] text-[#A7DEFF] mt-0.5 leading-snug">
                Pilih karakter favoritmu untuk menjadi identitas profil.
              </p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {savedNotice && (
                <span className="px-2 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-[10px] font-extrabold text-emerald-200 mr-1">
                  Tersimpan!
                </span>
              )}
              <button
                type="button"
                onClick={() => scrollCarousel(-1)}
                aria-label="Geser karakter ke kiri"
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 flex items-center justify-center text-[#A7DEFF] active:scale-95 transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel(1)}
                aria-label="Geser karakter ke kanan"
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 flex items-center justify-center text-[#A7DEFF] active:scale-95 transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            ref={carouselRef}
            className="flex items-stretch gap-2.5 overflow-x-auto pb-1.5 snap-x snap-mandatory scroll-smooth"
          >
            {PROFILE_CHARACTERS.map((char) => {
              const isSelected = draftAvatarId === char.id;
              const isEquipped = activeCharacter.id === char.id;
              return (
                <motion.button
                  key={char.id}
                  type="button"
                  whileTap={{ scale: 0.93 }}
                  onClick={() => handleSelectCharacter(char.id)}
                  aria-label={`Pilih karakter ${char.name} (${char.role})`}
                  aria-pressed={isSelected}
                  className={`group relative w-[78px] h-[78px] min-[375px]:w-[86px] min-[375px]:h-[86px] shrink-0 snap-start rounded-2xl overflow-hidden bg-[#051226] border-2 transition-all focus:outline-none ${
                    isSelected
                      ? 'border-[#38D6FF] shadow-[0_0_16px_rgba(56,214,255,0.7)] ring-1 ring-[#38D6FF]'
                      : 'border-[#1677FF]/60 shadow-[0_0_10px_rgba(22,119,255,0.28)] hover:border-[#38D6FF]/75'
                  }`}
                >
                  <img
                    src={char.imageSrc}
                    alt={`${char.name} - ${char.role}`}
                    className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#051226]/95 via-[#071A36]/75 to-transparent px-1.5 pt-2.5 pb-1 text-left">
                    <p className="text-[10px] font-extrabold text-white leading-tight truncate">
                      {char.name}
                    </p>
                    <p className="text-[8.5px] font-semibold text-[#A7DEFF] leading-tight truncate">
                      {char.role}
                    </p>
                  </div>

                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#38D6FF] text-[#071A36] flex items-center justify-center shadow-[0_0_10px_rgba(56,214,255,0.9)]"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                  )}

                  {!isSelected && isEquipped && (
                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-[#1677FF]/90 text-[8px] font-extrabold text-white uppercase">
                      Aktif
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>

          {previewOpen && (
            <div
              ref={previewRef}
              className="rounded-2xl bg-[#102B55]/90 border border-[#38D6FF]/45 p-3 space-y-2.5 shadow-[0_0_20px_rgba(22,119,255,0.3)]"
            >
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-xl overflow-hidden border-2 border-[#38D6FF] shadow-[0_0_14px_rgba(56,214,255,0.55)] shrink-0 bg-[#051226]">
                  <img
                    src={draftCharacter.imageSrc}
                    alt={`Preview ${draftCharacter.name}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#38D6FF]">
                    Preview Karakter Dipilih
                  </span>
                  <p className="text-sm font-extrabold text-white truncate">
                    {draftCharacter.name}
                  </p>
                  <p className="text-[11px] text-[#A7DEFF] truncate">{draftCharacter.role}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleSaveCharacter}
                  className="min-h-[40px] px-2 min-[375px]:px-2.5 rounded-xl bg-gradient-to-r from-[#38D6FF] to-[#1677FF] text-white text-[10px] min-[375px]:text-[11px] font-extrabold whitespace-nowrap flex items-center justify-center gap-1 shadow-[0_0_16px_rgba(56,214,255,0.45)] active:scale-[0.98] transition"
                >
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>SIMPAN KARAKTER</span>
                </button>
                <button
                  type="button"
                  onClick={handleCancelCharacter}
                  className="min-h-[40px] px-2 min-[375px]:px-2.5 rounded-xl bg-white/10 border border-white/20 text-[#A7DEFF] text-[10px] min-[375px]:text-[11px] font-extrabold whitespace-nowrap flex items-center justify-center gap-1 active:scale-[0.98] transition"
                >
                  <X className="w-3.5 h-3.5 shrink-0" />
                  <span>BATAL</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Preserved XP Total, Koin, and Streak Grid */}
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-[#071A36]/75 p-2.5 text-center">
            <Zap className="w-4 h-4 text-[#38D6FF] mx-auto mb-0.5" />
            <p className="text-sm font-extrabold tabular-nums">{state.totalPoints}</p>
            <p className="text-[10px] text-[#A7DEFF]">XP Total</p>
          </div>
          <div className="rounded-xl bg-[#071A36]/75 p-2.5 text-center">
            <Coins className="w-4 h-4 text-amber-300 mx-auto mb-0.5" />
            <p className="text-sm font-extrabold text-amber-300 tabular-nums">{state.coins}</p>
            <p className="text-[10px] text-[#A7DEFF]">Koin</p>
          </div>
          <div className="rounded-xl bg-[#071A36]/75 p-2.5 text-center">
            <Flame className="w-4 h-4 text-orange-300 mx-auto mb-0.5" />
            <p className="text-sm font-extrabold tabular-nums">{state.streakDays} Hari</p>
            <p className="text-[10px] text-[#A7DEFF]">Streak</p>
          </div>
        </div>
      </section>

      {/* Progress Summary */}
      <section className="rounded-2xl bg-white border border-[#1677FF]/15 p-3.5 min-[375px]:p-4 space-y-2.5 shadow-sm">
        <div className="flex items-center justify-between text-xs font-extrabold text-[#102B55]">
          <span>Progres Kurikulum</span>
          <span className="text-[#1677FF] tabular-nums">{overallPct}%</span>
        </div>
        <div className="h-2 rounded-full bg-[#EAF4FF] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#1677FF] to-[#38D6FF]"
            style={{ width: `${overallPct}%` }}
          />
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs pt-1">
          <div className="rounded-xl bg-[#F4F9FF] p-2.5 min-w-0">
            <p className="text-[10px] text-[#102B55]/65 font-bold">Bab Selesai</p>
            <p className="font-extrabold text-[#102B55] tabular-nums">
              {state.completedModuleIds.length}/{MATERIAL_MODULES.length} Bab
            </p>
          </div>
          <div className="rounded-xl bg-[#F4F9FF] p-2.5 min-w-0">
            <p className="text-[10px] text-[#102B55]/65 font-bold">Skor Galaxy Tertinggi</p>
            <p className="font-extrabold text-[#1677FF] tabular-nums">
              {state.galaxyHighScore} (Lvl {state.galaxyHighestLevel})
            </p>
          </div>
        </div>
      </section>

      {/* Achievements */}
      <section className="rounded-2xl bg-white border border-[#1677FF]/15 p-3.5 min-[375px]:p-4 space-y-2.5 min-[375px]:space-y-3 shadow-sm">
        <h3 className="text-sm font-extrabold text-[#102B55] flex items-center gap-1.5">
          <Trophy className="w-4 h-4 text-[#1677FF] shrink-0" />
          Trofi Pencapaian ({state.unlockedAchievementIds.length}/{ACHIEVEMENTS.length})
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = state.unlockedAchievementIds.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`rounded-xl p-2 min-[375px]:p-2.5 border text-left min-w-0 ${
                  unlocked
                    ? 'bg-[#071A36] border-[#38D6FF]/40 text-white'
                    : 'bg-[#F4F9FF] border-slate-200 text-[#102B55]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <Award className={`w-4 h-4 shrink-0 ${unlocked ? 'text-[#38D6FF]' : 'text-slate-400'}`} />
                  <span className="text-[9.5px] min-[375px]:text-[10px] font-extrabold">+{ach.pointsReward} XP</span>
                </div>
                <p className="text-[11px] min-[375px]:text-xs font-extrabold mt-1 leading-tight">{ach.title}</p>
                <p className="text-[9.5px] min-[375px]:text-[10px] mt-0.5 opacity-80 leading-snug">{ach.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Reset Progress */}
      <div className="pt-1">
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="w-full min-h-[42px] rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-extrabold flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Semua Progress</span>
          </button>
        ) : (
          <div className="rounded-2xl bg-rose-50 border border-rose-300 p-3 space-y-2 text-center">
            <p className="text-xs font-bold text-rose-900">
              Yakin ingin mengulang semua XP, koin, dan progres belajar dari awal?
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="min-h-[38px] rounded-xl bg-rose-600 text-white text-xs font-extrabold"
              >
                Ya, Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[38px] rounded-xl bg-white border border-rose-200 text-rose-700 text-xs font-extrabold"
              >
                Batal
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
