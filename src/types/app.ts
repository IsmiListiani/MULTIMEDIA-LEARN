export type PageId =
  | 'splash'
  | 'dashboard'
  | 'materi'
  | 'materi-detail'
  | 'video'
  | 'quiz'
  | 'game'
  | 'petunjuk'
  | 'profil';

export type BottomNavTab = 'dashboard' | 'materi' | 'video' | 'game' | 'quiz' | 'profil';

export type VideoCategory =
  | 'Semua'
  | 'Pengenalan Multimedia'
  | 'Desain Grafis'
  | 'Animasi'
  | 'Audio dan Video'
  | 'Teknologi Multimedia';

export type QuizCategory =
  | 'Semua Kategori'
  | 'Pengenalan Multimedia'
  | 'Desain Grafis & Citra'
  | 'Audio dan Video'
  | 'Animasi & Teknologi';

export interface MaterialModule {
  id: string;
  chapterNumber: number;
  title: string;
  englishTitle: string;
  subtitle: string;
  durationMinutes: number;
  xpReward: number;
  coinsReward: number;
  visualTag: string;
  heroImage: string;
  summary: string;
  keyPoints: string[];
  sections: {
    heading: string;
    body: string;
    example: string;
  }[];
  proTip: string;
}

export interface VideoLesson {
  id: string;
  youtubeId: string;
  title: string;
  category: Exclude<VideoCategory, 'Semua'>;
  instructor: string;
  duration: string;
  description: string;
  isPopular?: boolean;
  isNew?: boolean;
}

export interface QuizQuestion {
  id: string;
  category: Exclude<QuizCategory, 'Semua Kategori'>;
  topicTag: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizAttempt {
  id: string;
  dateIso: string;
  score: number;
  correctCount: number;
  wrongCount: number;
  totalQuestions: number;
  percentage: number;
  durationSeconds: number;
  category?: QuizCategory;
}

export type MatchIconKey =
  | 'camera'
  | 'mic'
  | 'video'
  | 'layers'
  | 'pen'
  | 'sparkles'
  | 'cpu'
  | 'monitor'
  | 'palette'
  | 'music'
  | 'film'
  | 'box';

export interface MatchPair {
  id: string;
  name: string;
  functionDesc: string;
  iconKey: MatchIconKey;
}

export interface GameLevelConfig {
  level: number;
  title: string;
  subtitle: string;
  timeLimitSeconds: number;
  pairs: MatchPair[];
}

export interface GameRecord {
  level: number;
  bestScore: number;
  stars: number;
  bestTimeLeft: number;
}

export type QuestMode = 'hub' | 'match' | 'memory' | 'guess' | 'puzzle';

export interface MemoryDeck {
  id: string;
  title: string;
  timeLimitSeconds: number;
  xpReward: number;
  coinsReward: number;
  cards: {
    id: string;
    label: string;
    tag: string;
    iconKey: MatchIconKey;
  }[];
}

export interface GuessToolChallenge {
  id: string;
  category: string;
  iconKey: MatchIconKey;
  answer: string;
  acceptedAliases: string[];
  clues: string[];
  options: string[];
  funFact: string;
}

export interface CreativePuzzle {
  id: string;
  title: string;
  subtitle: string;
  xpReward: number;
  coinsReward: number;
  correctStages: {
    id: string;
    title: string;
    description: string;
  }[];
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  pointsReward: number;
  iconKey: 'book' | 'video' | 'trophy' | 'gamepad' | 'sparkles' | 'award';
}

export interface DailyChallenge {
  id: string;
  title: string;
  description: string;
  targetPage: 'materi' | 'quiz' | 'game';
  xpReward: number;
  coinsReward: number;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestampLabel: string;
  read: boolean;
}

export interface UserProfile {
  name: string;
  roleLabel: string;
  avatarUrl: string;
  avatarId?: string;
}

export interface LevelInfo {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
}

export interface UserProgressState {
  profile: UserProfile;
  completedModuleIds: string[];
  moduleProgressMap: Record<string, number>;
  watchedVideoIds: string[];
  quizHistory: QuizAttempt[];
  gameRecords: Record<number, GameRecord>;
  totalPoints: number;
  coins: number;
  streakDays: number;
  lastActiveDate: string;
  dailyChallengeCompletedDate: string | null;
  memoryCompletedIds: string[];
  guessCompletedIds: string[];
  puzzleCompletedIds: string[];
  galaxyHighScore: number;
  galaxyHighestLevel: number;
  galaxyCurrentLevel: number;
  ownedShipIds: string[];
  equippedShipId: string;
  unlockedAchievementIds: string[];
  notifications: AppNotification[];
  soundEnabled: boolean;
  musicEnabled: boolean;
  appMusicEnabled: boolean;
  gameMusicEnabled: boolean;
  muteAll: boolean;
  musicVolume: number;
  sfxVolume: number;
  videoVolume: number;
}
