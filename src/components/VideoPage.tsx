import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Flame,
  Play,
  Sparkles,
  Square,
  Tv,
  UserCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { VIDEO_CATEGORIES, VIDEO_LESSONS } from '../data/multimediaData';
import type { UserProgressState, VideoCategory } from '../types/app';
import { ResilientImage } from './BrandVisuals';

type VideoFeedMode = 'Semua' | 'Populer' | 'Terbaru';

export function VideoPage({
  state,
  onMarkVideoWatched,
  onVideoPlayingChange,
  onUpdateVideoVolume,
}: {
  state: UserProgressState;
  onMarkVideoWatched: (videoId: string) => void;
  onVideoPlayingChange: (playing: boolean) => void;
  onUpdateVideoVolume: (volume: number) => void;
}) {
  const [selectedCategory, setSelectedCategory] = useState<VideoCategory>('Semua');
  const [feedMode, setFeedMode] = useState<VideoFeedMode>('Semua');
  const [activeVideoId, setActiveVideoId] = useState<string>(VIDEO_LESSONS[0].id);
  const [isPlayingEmbed, setIsPlayingEmbed] = useState<boolean>(false);
  const [videoMuted, setVideoMuted] = useState<boolean>(false);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const filteredVideos = useMemo(() => {
    return VIDEO_LESSONS.filter((v) => {
      const matchCat = selectedCategory === 'Semua' || v.category === selectedCategory;
      const matchFeed =
        feedMode === 'Semua' ||
        (feedMode === 'Populer' && v.isPopular) ||
        (feedMode === 'Terbaru' && v.isNew);
      return matchCat && matchFeed;
    });
  }, [selectedCategory, feedMode]);

  const activeVideo =
    VIDEO_LESSONS.find((v) => v.id === activeVideoId) ?? VIDEO_LESSONS[0];
  const isWatched = state.watchedVideoIds.includes(activeVideo.id);
  const watchPercent = Math.round(
    (state.watchedVideoIds.length / Math.max(1, VIDEO_LESSONS.length)) * 100
  );

  useEffect(() => {
    onVideoPlayingChange(isPlayingEmbed);
    return () => {
      onVideoPlayingChange(false);
    };
  }, [isPlayingEmbed, onVideoPlayingChange]);

  const syncYouTubeVolume = (vol: number, muted: boolean) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    try {
      win.postMessage(
        JSON.stringify({ event: 'command', func: 'setVolume', args: [muted ? 0 : vol] }),
        '*'
      );
      win.postMessage(
        JSON.stringify({ event: 'command', func: muted ? 'mute' : 'unMute', args: [] }),
        '*'
      );
    } catch {
      // Ignore postMessage issues when iframe isn't ready
    }
  };

  useEffect(() => {
    if (!isPlayingEmbed) return;
    syncYouTubeVolume(state.videoVolume, videoMuted);
  }, [isPlayingEmbed, state.videoVolume, videoMuted]);

  const handleSelectVideo = (videoId: string) => {
    setActiveVideoId(videoId);
    setIsPlayingEmbed(false);
  };

  return (
    <div className="space-y-3.5 min-[375px]:space-y-4">
      {/* Dark Streaming Player Stage */}
      <section className="bg-[#071A36] text-white pb-4 min-[375px]:pb-5 rounded-b-[26px] shadow-lg overflow-hidden">
        <div className="px-3 min-[375px]:px-4 pt-3 pb-2 flex items-center justify-between gap-2 border-b border-white/10">
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#38D6FF]">
              Studio Pembelajaran
            </p>
            <h2 className="text-sm font-extrabold tracking-tight text-white truncate">
              VIDEO PEMBELAJARAN
            </h2>
          </div>
          {isPlayingEmbed && (
            <button
              type="button"
              onClick={() => setIsPlayingEmbed(false)}
              className="min-h-[34px] px-2.5 min-[375px]:px-3 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 text-[11px] font-extrabold flex items-center gap-1.5 shrink-0 active:scale-95 transition"
            >
              <Square className="w-3 h-3 fill-current" />
              <span>Hentikan Video</span>
            </button>
          )}
        </div>

        <div className="relative w-full aspect-video bg-[#040F21]">
          {isPlayingEmbed ? (
            <iframe
              ref={iframeRef}
              key={activeVideo.youtubeId}
              src={`https://www.youtube.com/embed/${activeVideo.youtubeId}?autoplay=1&enablejsapi=1&rel=0`}
              title={activeVideo.title}
              onLoad={() => syncYouTubeVolume(state.videoVolume, videoMuted)}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <>
              <ResilientImage
                src={`https://i.ytimg.com/vi/${activeVideo.youtubeId}/hqdefault.jpg`}
                alt={activeVideo.title}
                fallbackTitle={activeVideo.title}
                className="w-full h-full object-cover opacity-85"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071A36] via-[#071A36]/30 to-transparent" />
              <button
                type="button"
                onClick={() => setIsPlayingEmbed(true)}
                aria-label={`Putar video ${activeVideo.title}`}
                className="absolute inset-0 flex items-center justify-center group"
              >
                <span className="animate-neon-pulse w-16 h-16 rounded-full bg-gradient-to-br from-[#38D6FF] to-[#1677FF] text-white flex items-center justify-center shadow-2xl group-hover:scale-105 active:scale-95 transition">
                  <Play className="w-7 h-7 fill-current ml-0.5" />
                </span>
                <span className="absolute bottom-2.5 right-3 px-2.5 py-1 rounded-lg bg-[#071A36]/90 border border-[#38D6FF]/35 text-[11px] font-bold text-[#A7DEFF] tabular-nums">
                  Putar · {activeVideo.duration}
                </span>
              </button>
            </>
          )}
        </div>

        {/* Independent Video Volume Control (Separate from Game Audio) */}
        <div className="mx-4 mt-3 rounded-xl bg-[#102B55]/85 border border-[#38D6FF]/25 px-3 py-2.5 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setVideoMuted((m) => !m)}
            aria-label={videoMuted ? 'Nyalakan suara video' : 'Bisukan suara video'}
            className="w-9 h-9 rounded-xl bg-[#071A36] border border-[#38D6FF]/35 flex items-center justify-center text-[#38D6FF] shrink-0 active:scale-95 transition"
          >
            {videoMuted || state.videoVolume === 0 ? (
              <VolumeX className="w-4 h-4 text-rose-300" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between text-[10px] font-bold text-[#A7DEFF] mb-1">
              <span>Kontrol Volume Video</span>
              <span className="tabular-nums text-[#38D6FF]">
                {videoMuted ? 'MUTE' : `${state.videoVolume}%`}
              </span>
            </div>
            <input
              type="range"
              aria-label="Volume pemutar video"
              min={0}
              max={100}
              value={videoMuted ? 0 : state.videoVolume}
              onChange={(e) => {
                const next = Number(e.target.value);
                if (videoMuted && next > 0) setVideoMuted(false);
                onUpdateVideoVolume(next);
              }}
              className="w-full accent-[#38D6FF]"
            />
          </div>
        </div>

        {/* Active Video Details & Progress */}
        <div className="px-4 pt-3 space-y-3">
          <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#38D6FF]">
            <span>{activeVideo.category}</span>
            <span className="text-[#A7DEFF] flex items-center gap-1">
              <UserCheck className="w-3.5 h-3.5" />
              {activeVideo.instructor}
            </span>
          </div>

          <h3 className="text-base font-extrabold leading-snug text-white">
            {activeVideo.title}
          </h3>
          <p className="text-xs text-[#A7DEFF]/90 leading-relaxed">
            {activeVideo.description}
          </p>

          {/* Watch Progress Bar */}
          <div className="rounded-xl bg-[#102B55]/85 border border-[#38D6FF]/20 p-3">
            <div className="flex items-center justify-between text-[11px] font-bold mb-1.5">
              <span className="text-[#A7DEFF]">Progress Menonton Video</span>
              <span className="tabular-nums text-[#38D6FF]">
                {state.watchedVideoIds.length}/{VIDEO_LESSONS.length} ({watchPercent}%)
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#071A36] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#38D6FF] to-[#1677FF] transition-all duration-500"
                style={{ width: `${watchPercent}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => onMarkVideoWatched(activeVideo.id)}
            disabled={isWatched}
            className={`w-full min-h-[44px] rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 transition ${
              isWatched
                ? 'bg-emerald-500 text-white cursor-default'
                : 'bg-gradient-to-r from-[#38D6FF] to-[#1677FF] text-[#071A36] hover:brightness-110 active:scale-[0.98]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isWatched ? 'Sudah Ditandai Ditonton' : 'Tandai Selesai (+30 XP & +15 Koin)'}</span>
          </button>
        </div>
      </section>

      {/* Filters & Video Catalog */}
      <div className="px-3 min-[375px]:px-4 space-y-3 min-[375px]:space-y-3.5">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => setFeedMode('Semua')}
            className={`min-h-[36px] px-3 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 transition ${
              feedMode === 'Semua'
                ? 'bg-[#071A36] text-white'
                : 'bg-white text-[#102B55] border border-[#1677FF]/15'
            }`}
          >
            Semua
          </button>
          <button
            type="button"
            onClick={() => setFeedMode('Populer')}
            className={`min-h-[36px] px-3 rounded-xl text-xs font-extrabold flex items-center gap-1 whitespace-nowrap shrink-0 transition ${
              feedMode === 'Populer'
                ? 'bg-[#1677FF] text-white'
                : 'bg-white text-[#102B55] border border-[#1677FF]/15'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            Video Populer
          </button>
          <button
            type="button"
            onClick={() => setFeedMode('Terbaru')}
            className={`min-h-[36px] px-3 rounded-xl text-xs font-extrabold flex items-center gap-1 whitespace-nowrap shrink-0 transition ${
              feedMode === 'Terbaru'
                ? 'bg-[#1677FF] text-white'
                : 'bg-white text-[#102B55] border border-[#1677FF]/15'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Video Terbaru
          </button>
        </div>

        {/* Topic Categories */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {VIDEO_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[36px] px-3 rounded-xl text-xs font-bold shrink-0 transition ${
                  active
                    ? 'bg-[#071A36] text-[#38D6FF] shadow-sm'
                    : 'bg-white text-[#102B55]/80 border border-[#1677FF]/15 hover:border-[#1677FF]/40'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-extrabold text-[#102B55] flex items-center gap-1.5">
              <Tv className="w-4 h-4 text-[#1677FF]" />
              Daftar Video Lainnya ({filteredVideos.length})
            </h3>
            <span className="text-[11px] font-bold text-[#1677FF]">Geser →</span>
          </div>

          {filteredVideos.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#1677FF]/15 p-5 text-center text-xs text-[#102B55]/75">
              Tidak ada video pada filter kategori ini.
            </div>
          ) : (
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
              {filteredVideos.map((vid) => {
                const isSelected = vid.id === activeVideo.id;
                const watched = state.watchedVideoIds.includes(vid.id);
                return (
                  <button
                    key={vid.id}
                    type="button"
                    onClick={() => handleSelectVideo(vid.id)}
                    className={`w-60 min-[375px]:w-64 shrink-0 text-left rounded-2xl overflow-hidden border transition active:scale-[0.98] ${
                      isSelected
                        ? 'bg-[#071A36] text-white border-[#38D6FF] shadow-[0_10px_24px_rgba(22,119,255,0.28)]'
                        : 'bg-white text-[#102B55] border-[#1677FF]/15 shadow-sm'
                    }`}
                  >
                    <div className="relative aspect-video bg-[#040F21]">
                      <ResilientImage
                        src={`https://i.ytimg.com/vi/${vid.youtubeId}/hqdefault.jpg`}
                        alt={vid.title}
                        fallbackTitle={vid.title}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-[#071A36]/90 text-white text-[10px] font-bold tabular-nums">
                        {vid.duration}
                      </span>
                      {watched && (
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-emerald-500 text-white text-[10px] font-extrabold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Ditonton
                        </span>
                      )}
                    </div>
                    <div className="p-3">
                      <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                        <span className={isSelected ? 'text-[#38D6FF]' : 'text-[#1677FF]'}>
                          {vid.category}
                        </span>
                        {vid.isPopular && (
                          <span className={isSelected ? 'text-amber-300' : 'text-amber-600'}>
                            Populer
                          </span>
                        )}
                      </div>
                      <h4 className="text-xs font-extrabold leading-snug line-clamp-2">
                        {vid.title}
                      </h4>
                      <p
                        className={`text-[10px] mt-1 line-clamp-2 ${
                          isSelected ? 'text-[#A7DEFF]/80' : 'text-[#102B55]/65'
                        }`}
                      >
                        {vid.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
