import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  BookOpen,
  ChevronLeft,
  ClipboardList,
  Gamepad2,
  Home,
  PlayCircle,
  Sparkles,
  User,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import type { AppNotification, BottomNavTab, PageId, UserProfile } from '../types/app';
import { MultimediaLearnLogo, ResilientImage } from './BrandVisuals';

interface AppShellProps {
  activePage: PageId;
  pageTitle: string;
  canGoBack: boolean;
  onBack: () => void;
  onNavigate: (page: PageId) => void;
  profile: UserProfile;
  totalPoints: number;
  coins: number;
  notifications: AppNotification[];
  onMarkAllRead: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: BottomNavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Beranda', icon: Home },
  { id: 'materi', label: 'Materi', icon: BookOpen },
  { id: 'video', label: 'Video', icon: PlayCircle },
  { id: 'quiz', label: 'Kuis', icon: ClipboardList },
  { id: 'game', label: 'Game', icon: Gamepad2 },
  { id: 'profil', label: 'Profil', icon: User },
];

export function AppShell({
  activePage,
  pageTitle,
  canGoBack,
  onBack,
  onNavigate,
  profile,
  totalPoints,
  coins,
  notifications,
  onMarkAllRead,
  soundEnabled,
  onToggleSound,
  children,
}: AppShellProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const activeTab: BottomNavTab | null =
    activePage === 'dashboard'
      ? 'dashboard'
      : activePage === 'materi' || activePage === 'materi-detail'
      ? 'materi'
      : activePage === 'video'
      ? 'video'
      : activePage === 'game'
      ? 'game'
      : activePage === 'quiz'
      ? 'quiz'
      : activePage === 'profil'
      ? 'profil'
      : null;

  const isGamePage = activePage === 'game';

  return (
    <div className="h-[100dvh] max-h-full w-full bg-[#051226] flex items-center justify-center min-[601px]:p-3 lg:p-4 overflow-hidden">
      <div className="relative w-full h-full min-[601px]:max-w-[460px] min-[601px]:h-[min(94dvh,844px)] min-[601px]:rounded-[32px] bg-[#F4F9FF] min-[601px]:border-[3px] min-[601px]:border-[#38D6FF]/25 shadow-[0_24px_80px_rgba(7,26,54,0.72)] flex flex-col overflow-hidden">
        {/* Futuristic Midnight Navy Header */}
        <header
          className={`relative z-30 shrink-0 bg-[#071A36] text-white px-2.5 min-[375px]:px-3.5 safe-top-header border-b border-[#38D6FF]/20 flex items-center justify-between gap-1.5 min-[375px]:gap-2 ${
            isGamePage ? 'py-1.5' : 'py-2 min-[375px]:py-2.5'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            {canGoBack ? (
              <button
                type="button"
                onClick={onBack}
                aria-label="Kembali"
                className="w-8 h-8 min-[375px]:w-9 min-[375px]:h-9 rounded-xl bg-white/10 hover:bg-white/15 border border-[#A7DEFF]/20 flex items-center justify-center text-white shrink-0 active:scale-95 transition"
              >
                <ChevronLeft className="w-4 h-4 min-[375px]:w-5 min-[375px]:h-5" />
              </button>
            ) : (
              <MultimediaLearnLogo size={34} />
            )}
            <div className="min-w-0">
              {!isGamePage && (
                <p className="text-[9px] min-[375px]:text-[10px] font-bold uppercase tracking-[0.14em] text-[#38D6FF] leading-none">
                  Multimedia Play
                </p>
              )}
              <h1
                className={`text-[13px] min-[375px]:text-sm font-extrabold tracking-tight text-white truncate ${
                  isGamePage ? 'leading-tight' : 'mt-0.5'
                }`}
              >
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-1 min-[375px]:gap-1.5 shrink-0">
            {/* Compact XP Counter on larger mobile/tablet/desktop */}
            <div className="hidden min-[431px]:flex items-center gap-1 px-2 py-1 rounded-lg bg-[#102B55] border border-[#38D6FF]/25 text-[11px] font-extrabold tabular-nums text-[#38D6FF]">
              <Zap className="w-3.5 h-3.5" />
              <span>{totalPoints}</span>
            </div>

            {/* Sound & Backsound Toggle */}
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Matikan audio & backsound' : 'Nyalakan audio & backsound'}
              className="w-8 h-8 min-[375px]:w-9 min-[375px]:h-9 rounded-xl bg-white/10 hover:bg-white/15 flex items-center justify-center text-[#A7DEFF] active:scale-95 transition"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Notifications */}
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label="Notifikasi"
              className="relative w-8 h-8 min-[375px]:w-9 min-[375px]:h-9 rounded-xl bg-white/10 hover:bg-white/15 flex items-center justify-center text-[#A7DEFF] active:scale-95 transition"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#38D6FF] text-[#071A36] text-[9.5px] font-extrabold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Profile Avatar */}
            <button
              type="button"
              onClick={() => onNavigate('profil')}
              aria-label="Buka profil"
              className="w-8 h-8 min-[375px]:w-9 min-[375px]:h-9 rounded-xl overflow-hidden border border-[#38D6FF]/45 shrink-0 active:scale-95 transition"
            >
              <ResilientImage
                src={profile.avatarUrl}
                alt={profile.name}
                fallbackTitle="Profil"
                className="w-full h-full object-cover"
              />
            </button>
          </div>
        </header>

        {/* Notifications Drawer Popover */}
        {notifOpen && (
          <div className="absolute top-[52px] left-3 right-3 z-50 rounded-2xl bg-[#071A36] text-white border border-[#38D6FF]/35 shadow-2xl p-3.5">
            <div className="flex items-center justify-between pb-2.5 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#38D6FF]" />
                <span className="text-xs font-extrabold uppercase tracking-wider">
                  Notifikasi Misi
                </span>
              </div>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="text-[11px] font-bold text-[#38D6FF] hover:underline"
                  >
                    Tandai dibaca
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setNotifOpen(false)}
                  aria-label="Tutup notifikasi"
                  className="p-1 rounded-lg hover:bg-white/10 text-[#A7DEFF]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="mt-2 max-h-56 overflow-y-auto space-y-2 pr-1">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`rounded-xl p-2.5 text-xs border ${
                    n.read
                      ? 'bg-[#102B55]/50 border-white/5 text-[#A7DEFF]'
                      : 'bg-[#1677FF]/25 border-[#38D6FF]/40 text-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold">{n.title}</span>
                    <span className="text-[10px] opacity-75 shrink-0">{n.timestampLabel}</span>
                  </div>
                  <p className="mt-1 opacity-90 leading-relaxed">{n.message}</p>
                </div>
              ))}
            </div>
            <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-[#A7DEFF]">
              <span>Saldo Koin: <strong className="text-white tabular-nums">{coins}</strong></span>
              <span>Total XP: <strong className="text-[#38D6FF] tabular-nums">{totalPoints}</strong></span>
            </div>
          </div>
        )}

        {/* Flexible Content Area (locked flex-1 for Game, smooth scroll for Content pages) */}
        <main className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[#F4F9FF]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activePage}
              data-scroll-container="true"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className={
                isGamePage
                  ? 'flex-1 min-h-0 flex flex-col overflow-hidden'
                  : 'flex-1 min-h-0 overflow-y-auto overflow-x-hidden pb-4'
              }
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Compact Modern Bottom Navigation Bar (6 Menus) */}
        <nav
          aria-label="Navigasi Utama"
          className="relative z-30 shrink-0 bg-white/95 backdrop-blur-md border-t border-[#1677FF]/15 px-1 min-[375px]:px-2 pt-1 safe-bottom-nav shadow-[0_-8px_24px_rgba(7,26,54,0.08)]"
        >
          <div className="grid grid-cols-6 gap-0.5 min-[375px]:gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative min-h-[42px] min-[375px]:min-h-[44px] px-0.5 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95 ${
                    isActive
                      ? 'bg-[#071A36] text-white shadow-[0_4px_12px_rgba(7,26,54,0.28)]'
                      : 'text-[#1677FF] hover:bg-[#EAF4FF]'
                  }`}
                >
                  {isActive && (
                    <span className="absolute top-0.5 w-4 min-[375px]:w-5 h-0.5 rounded-full bg-[#38D6FF] shadow-[0_0_8px_#38D6FF]" />
                  )}
                  <Icon
                    className={`w-[16px] h-[16px] min-[375px]:w-[18px] min-[375px]:h-[18px] ${
                      isActive ? 'text-[#38D6FF]' : 'text-[#1677FF]'
                    }`}
                  />
                  <span
                    className={`text-[9.5px] min-[375px]:text-[10px] font-bold leading-none truncate max-w-full ${
                      isActive ? 'text-white' : 'text-[#102B55]'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
