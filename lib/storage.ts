export type ModeId = 'easy' | 'normal' | 'hard' | 'ultimate';

export interface WrongRecord {
  questionId: string;
  unitId: number;
  modeId: ModeId;
  wrongCount: number;
  lastWrongAt: string;
  mastered: boolean;
}

export interface ModeProgress {
  clears: number;
  bestAccuracy: number;
  bestStars: number;
  bestScore: number;
}

export interface UserProgress {
  totalSun: number;
  totalAnswered: number;
  totalCorrect: number;
  bestStreak: number;
  muted: boolean;
  modes: Record<ModeId, ModeProgress>;
  unlockedBadges: string[];
  wrongRecords: WrongRecord[];
}

const STORAGE_KEY = 'pvz_math_atlas_g3b_v1';

export const DEFAULT_PROGRESS: UserProgress = {
  totalSun: 150,
  totalAnswered: 0,
  totalCorrect: 0,
  bestStreak: 0,
  muted: false,
  modes: {
    easy: { clears: 0, bestAccuracy: 0, bestStars: 0, bestScore: 0 },
    normal: { clears: 0, bestAccuracy: 0, bestStars: 0, bestScore: 0 },
    hard: { clears: 0, bestAccuracy: 0, bestStars: 0, bestScore: 0 },
    ultimate: { clears: 0, bestAccuracy: 0, bestStars: 0, bestScore: 0 },
  },
  unlockedBadges: [],
  wrongRecords: [],
};

export function loadProgress(): UserProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      modes: {
        ...DEFAULT_PROGRESS.modes,
        ...(parsed.modes || {}),
      },
      unlockedBadges: Array.isArray(parsed.unlockedBadges)
        ? parsed.unlockedBadges
        : [],
      wrongRecords: Array.isArray(parsed.wrongRecords)
        ? parsed.wrongRecords
        : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: UserProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // 忽略隐私模式下 localStorage 配额错误
  }
}

export interface BadgeDef {
  id: string;
  title: string;
  subtitle: string;
  plantImage: string;
  accent: 'sun' | 'pea' | 'ice' | 'ember';
  conditionText: string;
}

export const BADGE_DEFS: BadgeDef[] = [
  {
    id: 'badge_easy',
    title: '阳光萌芽勋章',
    subtitle: '通关简单模式',
    plantImage: '/images/plant_sunflower.jpg',
    accent: 'sun',
    conditionText: '守护向日葵花园完成简单模式',
  },
  {
    id: 'badge_normal',
    title: '豌豆神射勋章',
    subtitle: '通关一般模式',
    plantImage: '/images/plant_peashooter.jpg',
    accent: 'pea',
    conditionText: '击退草坪僵尸完成一般模式',
  },
  {
    id: 'badge_hard',
    title: '寒冰智囊勋章',
    subtitle: '通关难度模式',
    plantImage: '/images/plant_iceshooter.jpg',
    accent: 'ice',
    conditionText: '攻克难点关卡完成难度模式',
  },
  {
    id: 'badge_ultimate',
    title: '究极守卫勋章',
    subtitle: '通关究极模式',
    plantImage: '/images/plant_ultimate.jpg',
    accent: 'ember',
    conditionText: '以满腔勇气完成究极模式',
  },
  {
    id: 'badge_streak',
    title: '五连击园丁',
    subtitle: '单局达成 5 连击',
    plantImage: '/images/plant_sunflower.jpg',
    accent: 'sun',
    conditionText: '在防线战中连续答对 5 道题',
  },
  {
    id: 'badge_master',
    title: '全能图鉴学者',
    subtitle: '四大模式全部通关',
    plantImage: '/images/plant_ultimate.jpg',
    accent: 'pea',
    conditionText: '同时点亮四个难度的通关徽章',
  },
];
