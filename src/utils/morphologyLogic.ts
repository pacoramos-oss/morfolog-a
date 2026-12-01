import { BADGES, CATEGORIES } from '../data/morphologyData';
import type {
  CategoryId,
  CategoryProgress,
  DifficultyLevel,
  QuizQuestion,
  UserProgressState
} from '../types/morphology';

export const STORAGE_KEY = 'morfolab_1eso_v1';

export interface ClickableToken {
  idx: number;
  prefix: string;
  word: string;
  suffix: string;
  isTarget: boolean;
}

export interface ParsedClickableSentence {
  tokens: ClickableToken[];
  targetIdx: number;
}

export interface HighlightSegment {
  text: string;
  highlighted: boolean;
}

export interface StudentRank {
  title: string;
  minXp: number;
  nextXp: number;
}

export function getDefaultProgressState(): UserProgressState {
  const progress = {} as Record<CategoryId, CategoryProgress>;
  for (const cat of CATEGORIES) {
    progress[cat.id] = {
      levels: { 1: null, 2: null, 3: null },
      answered: 0,
      correct: 0
    };
  }
  return {
    xp: 0,
    streak: 0,
    bestStreak: 0,
    totalAnswered: 0,
    totalCorrect: 0,
    mixedCompleted: 0,
    badges: [],
    progress
  };
}

export function loadProgressState(storage?: Pick<Storage, 'getItem'> | null): UserProgressState {
  const fallback = getDefaultProgressState();
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<UserProgressState>;
    const mergedProgress = { ...fallback.progress };
    if (parsed.progress) {
      for (const cat of CATEGORIES) {
        const incoming = parsed.progress[cat.id];
        if (incoming) {
          mergedProgress[cat.id] = {
            levels: {
              1: incoming.levels?.[1] ?? null,
              2: incoming.levels?.[2] ?? null,
              3: incoming.levels?.[3] ?? null
            },
            answered: typeof incoming.answered === 'number' ? incoming.answered : 0,
            correct: typeof incoming.correct === 'number' ? incoming.correct : 0
          };
        }
      }
    }
    return {
      xp: typeof parsed.xp === 'number' ? parsed.xp : 0,
      streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
      bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
      totalAnswered: typeof parsed.totalAnswered === 'number' ? parsed.totalAnswered : 0,
      totalCorrect: typeof parsed.totalCorrect === 'number' ? parsed.totalCorrect : 0,
      mixedCompleted: typeof parsed.mixedCompleted === 'number' ? parsed.mixedCompleted : 0,
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
      progress: mergedProgress
    };
  } catch {
    return fallback;
  }
}

export function saveProgressState(
  storage: Pick<Storage, 'setItem'> | null | undefined,
  state: UserProgressState
): void {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function parseClickableSentence(raw: string): ParsedClickableSentence {
  const parts = raw.trim().split(/\s+/);
  let targetIdx = -1;
  const tokens: ClickableToken[] = parts.map((part, idx) => {
    const match = part.match(/^([¿¡"«(]*)(\[?)([^\[\].,;:!?»")]+)(\]?)([.,;:!?»")]*)$/);
    if (!match) {
      return { idx, prefix: '', word: part, suffix: '', isTarget: false };
    }
    const isTarget = match[2] === '[' && match[4] === ']';
    if (isTarget) targetIdx = idx;
    return {
      idx,
      prefix: match[1],
      word: match[3],
      suffix: match[5],
      isTarget
    };
  });
  return { tokens, targetIdx };
}

export function formatHighlightedSentenceParts(text: string): HighlightSegment[] {
  const segments: HighlightSegment[] = [];
  const regex = /\*\*(.*?)\*\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ text: text.slice(lastIndex, match.index), highlighted: false });
    }
    segments.push({ text: match[1], highlighted: true });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex), highlighted: false });
  }

  return segments;
}

export function calculateXpGain(
  mode: 'category' | 'mixed',
  level: DifficultyLevel,
  isCorrect: boolean
): number {
  if (!isCorrect) return 0;
  if (mode === 'mixed') return 20;
  return 10 + level * 5;
}

export function getStudentRank(xp: number): StudentRank {
  if (xp >= 700) return { title: 'Especialista en Morfología', minXp: 700, nextXp: 1000 };
  if (xp >= 450) return { title: 'Analista Lingüístico', minXp: 450, nextXp: 700 };
  if (xp >= 250) return { title: 'Explorador Gramatical', minXp: 250, nextXp: 450 };
  if (xp >= 100) return { title: 'Estudiante Activo', minXp: 100, nextXp: 250 };
  return { title: 'Aprendiz de Primaria', minXp: 0, nextXp: 100 };
}

export function calculateCategoryMastery(catProg: CategoryProgress): {
  completedLevels: number;
  accuracy: number | null;
  percentComplete: number;
} {
  const completedLevels = ([1, 2, 3] as DifficultyLevel[]).filter(
    lvl => (catProg.levels[lvl] ?? 0) >= 60
  ).length;
  const accuracy =
    catProg.answered > 0 ? Math.round((catProg.correct / catProg.answered) * 100) : null;
  const percentComplete = Math.round((completedLevels / 3) * 100);
  return { completedLevels, accuracy, percentComplete };
}

export function evaluateBadges(state: UserProgressState): string[] {
  const unlocked = new Set(state.badges);

  const hasAnyCompletedLevel = Object.values(state.progress).some(p =>
    ([1, 2, 3] as DifficultyLevel[]).some(lvl => (p.levels[lvl] ?? 0) >= 60)
  );
  if (hasAnyCompletedLevel) unlocked.add('first_win');

  if (state.bestStreak >= 5) unlocked.add('streak_5');

  const hasPerfectLevel = Object.values(state.progress).some(p =>
    ([1, 2, 3] as DifficultyLevel[]).some(lvl => p.levels[lvl] === 100)
  );
  if (hasPerfectLevel) unlocked.add('perfect_lvl');

  const varCats: CategoryId[] = ['sustantivos', 'adjetivos', 'determinantes', 'verbos'];
  if (
    varCats.every(id =>
      ([1, 2, 3] as DifficultyLevel[]).some(lvl => (state.progress[id]?.levels[lvl] ?? 0) >= 60)
    )
  ) {
    unlocked.add('var_master');
  }

  const invarCats: CategoryId[] = ['adverbios', 'conjunciones', 'preposiciones'];
  if (
    invarCats.every(id =>
      ([1, 2, 3] as DifficultyLevel[]).some(lvl => (state.progress[id]?.levels[lvl] ?? 0) >= 60)
    )
  ) {
    unlocked.add('invar_master');
  }

  if (state.mixedCompleted > 0) unlocked.add('mixed_champ');

  return BADGES.map(b => b.id).filter(id => unlocked.has(id));
}

export function buildMixedQuizPool(
  count = 10,
  rng: () => number = Math.random
): QuizQuestion[] {
  const pool: QuizQuestion[] = [];
  for (const cat of CATEGORIES) {
    for (const lvl of [1, 2, 3] as DifficultyLevel[]) {
      for (const q of cat.levels[lvl]) {
        pool.push({
          ...q,
          categoryId: cat.id,
          categoryName: cat.name,
          level: lvl
        });
      }
    }
  }

  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return pool.slice(0, count);
}
