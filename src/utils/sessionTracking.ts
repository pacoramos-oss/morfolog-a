import { CATEGORIES } from '../data/morphologyData';
import type {
  AccessPreference,
  CategoryId,
  CategoryProgress,
  DayKey,
  SessionMode,
  StudyPlanState,
  StudySessionRecord,
  UserProgressState
} from '../types/morphology';
import { evaluateBadges, getDefaultProgressState } from './morphologyLogic';
import { DAYS_OF_WEEK, getDefaultStudyPlan } from './studyPlannerLogic';

export const ACCESS_PREF_STORAGE_KEY = 'morfolab_access_pref_v1';

export const BLUEPRINT_LIMITS = {
  ID_PATTERN: /^[a-zA-Z0-9_\-]+$/,
  MAX_ID_LEN: 128,
  MAX_DISPLAY_NAME_LEN: 100,
  MAX_EMAIL_LEN: 200,
  MAX_PHOTO_URL_LEN: 500,
  MAX_BADGES_COUNT: 10,
  MAX_CATEGORIES_COUNT: 7,
  MAX_ACTIVITIES_COUNT: 30,
  MAX_ACTIVITY_ITEM_LEN: 120,
  MAX_SESSION_SUMMARY_LEN: 160,
  MAX_ACTIVITY_LOG_DAYS: 366
} as const;

const VALID_CATEGORY_IDS = new Set<CategoryId>(CATEGORIES.map(c => c.id));

function clampInt(value: unknown, min: number, max: number, fallback = min): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, Math.trunc(value)));
}

function truncateStr(value: string, maxLen: number): string {
  const trimmed = value.trim();
  return trimmed.length <= maxLen ? trimmed : trimmed.slice(0, maxLen);
}

export function loadAccessPreference(
  storage?: Pick<Storage, 'getItem'> | null
): AccessPreference {
  if (!storage) return 'undecided';
  try {
    const val = storage.getItem(ACCESS_PREF_STORAGE_KEY);
    if (val === 'guest' || val === 'google') return val;
    return 'undecided';
  } catch {
    return 'undecided';
  }
}

export function saveAccessPreference(
  storage: Pick<Storage, 'setItem'> | null | undefined,
  pref: AccessPreference
): void {
  if (!storage) return;
  try {
    storage.setItem(ACCESS_PREF_STORAGE_KEY, pref);
  } catch {
    // Ignore storage quota errors
  }
}

export function createSessionId(
  nowMs: number = Date.now(),
  rng: () => number = Math.random
): string {
  const randPart = Math.floor(rng() * 1_000_000)
    .toString(36)
    .padStart(4, '0');
  const raw = `sess_${Math.trunc(nowMs)}_${randPart}`;
  return raw.slice(0, BLUEPRINT_LIMITS.MAX_ID_LEN);
}

export function createEmptySession(
  sessionId: string,
  uid: string,
  nowIso: string = new Date().toISOString()
): StudySessionRecord {
  return {
    id: sessionId,
    uid,
    status: 'active',
    mode: 'explore',
    exercisesCompleted: 0,
    correctAnswers: 0,
    xpEarned: 0,
    categoriesPracticed: [],
    activities: [],
    lastActivitySummary: 'Inicio de sesión en MorfoLab',
    startedAtIso: nowIso,
    updatedAtIso: nowIso
  };
}

export interface SessionActivityEvent {
  mode: SessionMode;
  categoryId?: CategoryId;
  summary: string;
  /** Optional group key so repeated exercises in the same category/level update a single tidy line */
  groupPrefix?: string;
  exercisesDelta?: number;
  correctDelta?: number;
  xpDelta?: number;
}

export function recordSessionActivity(
  session: StudySessionRecord,
  event: SessionActivityEvent,
  nowIso: string = new Date().toISOString()
): StudySessionRecord {
  if (session.status === 'completed') return session;

  const exDelta = clampInt(event.exercisesDelta ?? 0, 0, 500, 0);
  const corrDelta = clampInt(event.correctDelta ?? 0, 0, exDelta, 0);
  const xpDelta = clampInt(event.xpDelta ?? 0, 0, 5000, 0);

  const nextExercises = clampInt(session.exercisesCompleted + exDelta, 0, 5000, 0);
  const nextCorrect = clampInt(session.correctAnswers + corrDelta, 0, nextExercises, 0);
  const nextXp = clampInt(session.xpEarned + xpDelta, 0, 50000, 0);

  const nextCategories = [...session.categoriesPracticed];
  if (
    event.categoryId &&
    VALID_CATEGORY_IDS.has(event.categoryId) &&
    !nextCategories.includes(event.categoryId) &&
    nextCategories.length < BLUEPRINT_LIMITS.MAX_CATEGORIES_COUNT
  ) {
    nextCategories.push(event.categoryId);
  }

  const safeSummary = truncateStr(event.summary, BLUEPRINT_LIMITS.MAX_ACTIVITY_ITEM_LEN);
  const nextActivities = [...session.activities];

  if (safeSummary) {
    const lastIdx = nextActivities.length - 1;
    if (
      event.groupPrefix &&
      lastIdx >= 0 &&
      nextActivities[lastIdx].startsWith(event.groupPrefix)
    ) {
      nextActivities[lastIdx] = safeSummary;
    } else if (lastIdx < 0 || nextActivities[lastIdx] !== safeSummary) {
      if (nextActivities.length >= BLUEPRINT_LIMITS.MAX_ACTIVITIES_COUNT) {
        nextActivities.shift();
      }
      nextActivities.push(safeSummary);
    }
  }

  return {
    ...session,
    mode: event.mode,
    exercisesCompleted: nextExercises,
    correctAnswers: nextCorrect,
    xpEarned: nextXp,
    categoriesPracticed: nextCategories,
    activities: nextActivities,
    lastActivitySummary: truncateStr(
      event.summary,
      BLUEPRINT_LIMITS.MAX_SESSION_SUMMARY_LEN
    ),
    updatedAtIso: nowIso
  };
}

export function sanitizeProgressState(input: UserProgressState): UserProgressState {
  const defaults = getDefaultProgressState();
  const progress = {} as Record<CategoryId, CategoryProgress>;

  for (const cat of CATEGORIES) {
    const src = input.progress?.[cat.id] ?? defaults.progress[cat.id];
    const answered = clampInt(src.answered, 0, 100000, 0);
    const correct = clampInt(src.correct, 0, answered, 0);
    progress[cat.id] = {
      levels: {
        1: src.levels?.[1] === null || src.levels?.[1] === undefined ? null : clampInt(src.levels[1], 0, 100, 0),
        2: src.levels?.[2] === null || src.levels?.[2] === undefined ? null : clampInt(src.levels[2], 0, 100, 0),
        3: src.levels?.[3] === null || src.levels?.[3] === undefined ? null : clampInt(src.levels[3], 0, 100, 0)
      },
      answered,
      correct
    };
  }

  const totalAnswered = clampInt(input.totalAnswered, 0, 100000, 0);
  const totalCorrect = clampInt(input.totalCorrect, 0, totalAnswered, 0);

  return {
    xp: clampInt(input.xp, 0, 1_000_000, 0),
    streak: clampInt(input.streak, 0, 100000, 0),
    bestStreak: clampInt(input.bestStreak, 0, 100000, 0),
    totalAnswered,
    totalCorrect,
    mixedCompleted: clampInt(input.mixedCompleted, 0, 100000, 0),
    badges: (Array.isArray(input.badges) ? input.badges : [])
      .filter((b): b is string => typeof b === 'string' && b.length > 0 && b.length <= 40)
      .slice(0, BLUEPRINT_LIMITS.MAX_BADGES_COUNT),
    progress
  };
}

export function sanitizeStudyPlan(input: StudyPlanState): StudyPlanState {
  const defaults = getDefaultStudyPlan();
  const scheduleByDay = {} as Record<DayKey, CategoryId[]>;

  for (const day of DAYS_OF_WEEK) {
    const rawList = input.scheduleByDay?.[day.key];
    if (Array.isArray(rawList)) {
      const deduped: CategoryId[] = [];
      for (const item of rawList) {
        if (
          VALID_CATEGORY_IDS.has(item) &&
          !deduped.includes(item) &&
          deduped.length < BLUEPRINT_LIMITS.MAX_CATEGORIES_COUNT
        ) {
          deduped.push(item);
        }
      }
      scheduleByDay[day.key] = deduped;
    } else {
      scheduleByDay[day.key] = defaults.scheduleByDay[day.key];
    }
  }

  const cleanLog: Record<string, number> = {};
  if (input.activityLog && typeof input.activityLog === 'object') {
    const entries = Object.entries(input.activityLog)
      .filter(([k, v]) => /^\d{4}-\d{2}-\d{2}$/.test(k) && typeof v === 'number' && v >= 0)
      .sort(([a], [b]) => b.localeCompare(a))
      .slice(0, BLUEPRINT_LIMITS.MAX_ACTIVITY_LOG_DAYS);
    for (const [k, v] of entries) {
      cleanLog[k] = clampInt(v, 0, 10000, 0);
    }
  }

  return {
    goalFrequency: input.goalFrequency === 'weekly' ? 'weekly' : 'daily',
    dailyGoalExercises: clampInt(input.dailyGoalExercises, 1, 30, defaults.dailyGoalExercises),
    weeklyGoalExercises: clampInt(input.weeklyGoalExercises, 1, 100, defaults.weeklyGoalExercises),
    remindersEnabled: Boolean(input.remindersEnabled),
    scheduleByDay,
    activityLog: cleanLog
  };
}

export function sanitizeStudySessionForFirestore(session: StudySessionRecord, uid: string) {
  const exercisesCompleted = clampInt(session.exercisesCompleted, 0, 5000, 0);
  const correctAnswers = clampInt(session.correctAnswers, 0, exercisesCompleted, 0);

  return {
    id: truncateStr(session.id, BLUEPRINT_LIMITS.MAX_ID_LEN),
    uid: truncateStr(uid, BLUEPRINT_LIMITS.MAX_ID_LEN),
    status: session.status === 'completed' ? ('completed' as const) : ('active' as const),
    mode: session.mode,
    exercisesCompleted,
    correctAnswers,
    xpEarned: clampInt(session.xpEarned, 0, 50000, 0),
    categoriesPracticed: session.categoriesPracticed
      .filter(c => VALID_CATEGORY_IDS.has(c))
      .slice(0, BLUEPRINT_LIMITS.MAX_CATEGORIES_COUNT),
    activities: session.activities
      .filter((a): a is string => typeof a === 'string' && a.trim().length > 0)
      .map(a => truncateStr(a, BLUEPRINT_LIMITS.MAX_ACTIVITY_ITEM_LEN))
      .slice(0, BLUEPRINT_LIMITS.MAX_ACTIVITIES_COUNT),
    lastActivitySummary: truncateStr(
      session.lastActivitySummary || 'Sesión en MorfoLab',
      BLUEPRINT_LIMITS.MAX_SESSION_SUMMARY_LEN
    )
  };
}

export function sanitizeProfileFields(input: {
  displayName?: string | null;
  email?: string | null;
  photoURL?: string | null;
}) {
  const displayName = truncateStr(
    input.displayName && input.displayName.trim().length > 0
      ? input.displayName
      : 'Estudiante',
    BLUEPRINT_LIMITS.MAX_DISPLAY_NAME_LEN
  );
  const email = truncateStr(
    input.email && input.email.trim().length >= 3 ? input.email : 'usuario@morfolab.local',
    BLUEPRINT_LIMITS.MAX_EMAIL_LEN
  );
  const photoURL = truncateStr(input.photoURL ?? '', BLUEPRINT_LIMITS.MAX_PHOTO_URL_LEN);
  return { displayName, email, photoURL };
}

/**
 * Resolves initial cloud vs local progress on sign-in without double-counting:
 * - If cloud has 0 answered and local has activity, keeps local.
 * - Otherwise prefers cloud and unlocks any badges earned.
 */
export function resolveSignedInProgress(
  local: UserProgressState,
  cloud: UserProgressState | null
): UserProgressState {
  if (!cloud) return sanitizeProgressState(local);
  const chosen =
    cloud.totalAnswered === 0 && local.totalAnswered > 0 ? local : cloud;
  const clean = sanitizeProgressState(chosen);
  return {
    ...clean,
    badges: evaluateBadges(clean)
  };
}

export function sortSessionsByRecent(
  sessions: StudySessionRecord[]
): StudySessionRecord[] {
  return [...sessions].sort((a, b) => b.startedAtIso.localeCompare(a.startedAtIso));
}
