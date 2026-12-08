/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { DashboardPage } from './components/DashboardPage';
import { MateriDetailPage, MateriListPage } from './components/MateriPage';
import { MiniGamePage } from './components/MiniGamePage';
import { PetunjukPage } from './components/PetunjukPage';
import { ProfilPage } from './components/ProfilPage';
import { QuizPage } from './components/QuizPage';
import { SplashScreen } from './components/SplashScreen';
import { VideoPage } from './components/VideoPage';
import { MATERIAL_MODULES } from './data/multimediaData';
import { getProfileCharacterById } from './data/profileCharacters';
import type { GameRecord, PageId, QuizAttempt, UserProgressState } from './types/app';
import {
  applyGalaxyAttackResult,
  applyGameResult,
  applyModuleCompletion,
  applyModuleOpened,
  applyQuestModeCompletion,
  applyQuizAttempt,
  applyVideoWatched,
  buyGalaxyShip,
  createInitialProgressState,
  equipGalaxyShip,
  loadProgressState,
  saveGalaxyLevelCheckpoint,
  saveProgressState,
  updateAudioSettings,
  updateProfileCharacter,
  type AudioSettingsPatch,
} from './utils/learningLogic';
import {
  playClickFx,
  setAudioLevels,
  setBackgroundTrack,
  stopBackgroundMusic,
  unlockAudioContext,
} from './utils/soundFx';

function getPageTitle(page: PageId, moduleId: string): string {
  switch (page) {
    case 'dashboard':
      return 'MULTIMEDIA LEARN';
    case 'materi':
      return 'Materi Multimedia';
    case 'materi-detail': {
      const mod = MATERIAL_MODULES.find((m) => m.id === moduleId);
      return mod ? mod.title : 'Detail Materi';
    }
    case 'video':
      return 'Video Pembelajaran';
    case 'quiz':
      return 'Kuis Multimedia';
    case 'game':
      return 'Multimedia Galaxy Attack';
    case 'petunjuk':
      return 'Petunjuk Aplikasi';
    case 'profil':
      return 'Profil Explorer';
    default:
      return 'MULTIMEDIA LEARN';
  }
}

export default function App() {
  const [state, setState] = useState<UserProgressState>(() => loadProgressState());
  const [activePage, setActivePage] = useState<PageId>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return 'dashboard';
      }
    }
    return 'splash';
  });
  const [selectedModuleId, setSelectedModuleId] = useState<string>(
    MATERIAL_MODULES[0].id
  );
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  useEffect(() => {
    saveProgressState(state);
  }, [state]);

  // Centralized audio levels + page-level BGM track coordination
  useEffect(() => {
    setAudioLevels(state.sfxVolume, state.musicVolume, state.muteAll);

    if (activePage === 'splash') {
      setBackgroundTrack('none', false, state.musicVolume, state.muteAll);
      return;
    }

    if (activePage === 'game') {
      // GalaxyAttackGame manages menu & level-specific music while activePage === 'game'
      return;
    }

    if (activePage === 'video' && isVideoPlaying) {
      // Stop app BGM completely when a learning video is playing
      setBackgroundTrack('none', false, state.musicVolume, state.muteAll);
      return;
    }

    const track =
      activePage === 'materi' || activePage === 'materi-detail'
        ? 'materi'
        : activePage === 'quiz'
        ? 'quiz'
        : 'home';

    setBackgroundTrack(
      track,
      state.appMusicEnabled && !state.muteAll,
      state.musicVolume,
      state.muteAll
    );
  }, [
    activePage,
    isVideoPlaying,
    state.appMusicEnabled,
    state.muteAll,
    state.musicVolume,
    state.sfxVolume,
  ]);

  useEffect(() => {
    return () => stopBackgroundMusic();
  }, []);

  useEffect(() => {
    document.body.dataset.page = activePage;
  }, [activePage]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0 });
    const scrollEl = document.querySelector('[data-scroll-container="true"]') ?? document.querySelector('main');
    if (scrollEl) {
      scrollEl.scrollTo({ top: 0 });
    }
  };

  const navigateTo = (page: PageId) => {
    unlockAudioContext();
    playClickFx(state.soundEnabled && !state.muteAll);
    if (page !== 'video') {
      setIsVideoPlaying(false);
    }
    setActivePage(page);
    scrollToTop();
  };

  const handleOpenModule = (moduleId: string) => {
    unlockAudioContext();
    playClickFx(state.soundEnabled && !state.muteAll);
    setSelectedModuleId(moduleId);
    setState((prev) => applyModuleOpened(prev, moduleId));
    setActivePage('materi-detail');
    scrollToTop();
  };

  const handleCompleteModule = (moduleId: string) => {
    playClickFx(state.soundEnabled && !state.muteAll);
    setState((prev) => applyModuleCompletion(prev, moduleId));
  };

  const handleMarkVideoWatched = (videoId: string) => {
    playClickFx(state.soundEnabled && !state.muteAll);
    setState((prev) => applyVideoWatched(prev, videoId));
  };

  const handleFinishQuiz = (attempt: QuizAttempt) => {
    setState((prev) => applyQuizAttempt(prev, attempt));
  };

  const handleFinishGameLevel = (record: GameRecord) => {
    setState((prev) => applyGameResult(prev, record));
  };

  const handleCompleteQuestMode = (params: {
    mode: 'memory' | 'guess' | 'puzzle';
    itemId: string;
    xpReward: number;
    coinsReward: number;
  }) => {
    setState((prev) => applyQuestModeCompletion(prev, params));
  };

  const handleFinishGalaxyRun = (result: {
    score: number;
    coinsEarned: number;
    levelReached: number;
    victory: boolean;
  }) => {
    setState((prev) => applyGalaxyAttackResult(prev, result));
  };

  const handleCheckpointGalaxyLevel = (currentLevel: number, highScore: number) => {
    setState((prev) => saveGalaxyLevelCheckpoint(prev, currentLevel, highScore));
  };

  const handleMarkAllRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const isAudioOutputActive =
    !state.muteAll && (state.soundEnabled || state.appMusicEnabled || state.gameMusicEnabled);

  const handleToggleSound = () => {
    unlockAudioContext();
    setState((prev) => {
      const currentlyActive =
        !prev.muteAll && (prev.soundEnabled || prev.appMusicEnabled || prev.gameMusicEnabled);
      if (currentlyActive) {
        return updateAudioSettings(prev, { muteAll: true });
      }
      return updateAudioSettings(prev, {
        muteAll: false,
        soundEnabled: true,
        appMusicEnabled: true,
        gameMusicEnabled: true,
      });
    });
  };

  const handleUpdateAudio = (patch: AudioSettingsPatch) => {
    setState((prev) => updateAudioSettings(prev, patch));
  };

  const handleBuyShip = (shipId: string) => {
    const res = buyGalaxyShip(state, shipId);
    if (res.success || res.reason === 'already-owned') {
      setState(res.state);
    }
    return { success: res.success, reason: res.reason };
  };

  const handleEquipShip = (shipId: string) => {
    setState((prev) => equipGalaxyShip(prev, shipId));
  };

  const handleUpdateProfileName = (name: string, roleLabel: string) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        name,
        roleLabel,
      },
    }));
  };

  const handleUpdateProfileAvatar = (avatarId: string, avatarUrl: string) => {
    setState((prev) => updateProfileCharacter(prev, avatarId, avatarUrl));
  };

  const handleResetProgress = () => {
    const fresh = createInitialProgressState();
    setState(fresh);
  };

  const handleBack = () => {
    if (activePage === 'materi-detail') {
      navigateTo('materi');
      return;
    }
    if (activePage !== 'dashboard') {
      navigateTo('dashboard');
    }
  };

  if (activePage === 'splash') {
    return (
      <SplashScreen
        onStart={() => {
          unlockAudioContext();
          playClickFx(state.soundEnabled && !state.muteAll);
          setActivePage('dashboard');
        }}
      />
    );
  }

  const resolvedProfile = {
    ...state.profile,
    avatarUrl: getProfileCharacterById(state.profile.avatarId).imageSrc,
  };

  return (
    <AppShell
      activePage={activePage}
      pageTitle={getPageTitle(activePage, selectedModuleId)}
      canGoBack={activePage !== 'dashboard'}
      onBack={handleBack}
      onNavigate={navigateTo}
      profile={resolvedProfile}
      totalPoints={state.totalPoints}
      coins={state.coins}
      notifications={state.notifications}
      onMarkAllRead={handleMarkAllRead}
      soundEnabled={isAudioOutputActive}
      onToggleSound={handleToggleSound}
    >
      {activePage === 'dashboard' && (
        <DashboardPage
          state={state}
          onNavigate={navigateTo}
          onOpenModule={handleOpenModule}
        />
      )}
      {activePage === 'materi' && (
        <MateriListPage state={state} onSelectModule={handleOpenModule} />
      )}
      {activePage === 'materi-detail' && (
        <MateriDetailPage
          moduleId={selectedModuleId}
          state={state}
          onCompleteModule={handleCompleteModule}
          onSelectModule={handleOpenModule}
          onBackToList={() => navigateTo('materi')}
        />
      )}
      {activePage === 'video' && (
        <VideoPage
          state={state}
          onMarkVideoWatched={handleMarkVideoWatched}
          onVideoPlayingChange={setIsVideoPlaying}
          onUpdateVideoVolume={(videoVolume) => handleUpdateAudio({ videoVolume })}
        />
      )}
      {activePage === 'quiz' && (
        <QuizPage
          state={state}
          soundEnabled={state.soundEnabled && !state.muteAll}
          onFinishQuiz={handleFinishQuiz}
          onBackToDashboard={() => navigateTo('dashboard')}
        />
      )}
      {activePage === 'game' && (
        <MiniGamePage
          state={state}
          onFinishLevel={handleFinishGameLevel}
          onCompleteQuestMode={handleCompleteQuestMode}
          onFinishGalaxyRun={handleFinishGalaxyRun}
          onCheckpointGalaxyLevel={handleCheckpointGalaxyLevel}
          onUpdateAudio={handleUpdateAudio}
          onBuyShip={handleBuyShip}
          onEquipShip={handleEquipShip}
          onBackToDashboard={() => navigateTo('dashboard')}
        />
      )}
      {activePage === 'petunjuk' && (
        <PetunjukPage onBackToDashboard={() => navigateTo('dashboard')} />
      )}
      {activePage === 'profil' && (
        <ProfilPage
          state={state}
          soundEnabled={state.soundEnabled && !state.muteAll}
          onUpdateProfileName={handleUpdateProfileName}
          onUpdateProfileAvatar={handleUpdateProfileAvatar}
          onResetProgress={handleResetProgress}
        />
      )}
    </AppShell>
  );
}
