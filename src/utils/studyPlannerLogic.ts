import type { CategoryId, DayKey, StudyPlanState } from '../types/morphology';

export const PLANNER_STORAGE_KEY = 'morfolab_1eso_planner_v1';

export const DAYS_OF_WEEK: { key: DayKey; short: string; label: string }[] = [
  { key: 'lun', short: 'L', label: 'Lunes' },
  { key: 'mar', short: 'M', label: 'Martes' },
  { key: 'mie', short: 'X', label: 'Miércoles' },
  { key: 'jue', short: 'J', label: 'Jueves' },
  { key: 'vie', short: 'V', label: 'Viernes' },
  { key: 'sab', short: 'S', label: 'Sábado' },
  { key: 'dom', short: 'D', label: 'Domingo' }
];

export function createBalancedWeekSchedule(): Record<DayKey, CategoryId[]> {
  return {
    lun: ['sustantivos', 'determinantes'],
    mar: ['adjetivos'],
    mie: ['verbos'],
    jue: ['adverbios'],
    vie: ['conjunciones', 'preposiciones'],
    sab: ['sustantivos', 'verbos'],
    dom: []
  };
}

export function getDefaultStudyPlan(): StudyPlanState {
  return {
    goalFrequency: 'daily',
    dailyGoalExercises: 5,
    weeklyGoalExercises: 20,
    remindersEnabled: true,
    scheduleByDay: createBalancedWeekSchedule(),
    activityLog: {}
  };
}

export function loadStudyPlan(storage?: Pick<Storage, 'getItem'> | null): StudyPlanState {
  const fallback = getDefaultStudyPlan();
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(PLANNER_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StudyPlanState>;
    const mergedSchedule = { ...fallback.scheduleByDay };
    if (parsed.scheduleByDay) {
      for (const day of DAYS_OF_WEEK) {
        const list = parsed.scheduleByDay[day.key];
        if (Array.isArray(list)) {
          mergedSchedule[day.key] = list;
        }
      }
    }
    return {
      goalFrequency: parsed.goalFrequency === 'weekly' ? 'weekly' : 'daily',
      dailyGoalExercises:
        typeof parsed.dailyGoalExercises === 'number' && parsed.dailyGoalExercises >= 1
          ? Math.min(30, parsed.dailyGoalExercises)
          : fallback.dailyGoalExercises,
      weeklyGoalExercises:
        typeof parsed.weeklyGoalExercises === 'number' && parsed.weeklyGoalExercises >= 1
          ? Math.min(100, parsed.weeklyGoalExercises)
          : fallback.weeklyGoalExercises,
      remindersEnabled:
        typeof parsed.remindersEnabled === 'boolean' ? parsed.remindersEnabled : true,
      scheduleByDay: mergedSchedule,
      activityLog:
        parsed.activityLog && typeof parsed.activityLog === 'object' ? parsed.activityLog : {}
    };
  } catch {
    return fallback;
  }
}

export function saveStudyPlan(
  storage: Pick<Storage, 'setItem'> | null | undefined,
  plan: StudyPlanState
): void {
  if (!storage) return;
  try {
    storage.setItem(PLANNER_STORAGE_KEY, JSON.stringify(plan));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function getDayKeyFromDate(date: Date = new Date()): DayKey {
  // JS getDay(): 0 = Sunday, 1 = Monday ... 6 = Saturday
  const map: DayKey[] = ['dom', 'lun', 'mar', 'mie', 'jue', 'vie', 'sab'];
  return map[date.getDay()];
}

export function getIsoDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getStartOfWeekDate(date: Date): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const jsDay = copy.getDay();
  const diffToMonday = jsDay === 0 ? -6 : 1 - jsDay;
  copy.setDate(copy.getDate() + diffToMonday);
  return copy;
}

export function getWeeklyCompletedCount(
  activityLog: Record<string, number>,
  today: Date = new Date()
): number {
  const monday = getStartOfWeekDate(today);
  let total = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    const key = getIsoDateKey(d);
    total += activityLog[key] ?? 0;
  }
  return total;
}

export function recordExerciseActivity(
  plan: StudyPlanState,
  count = 1,
  today: Date = new Date()
): StudyPlanState {
  const key = getIsoDateKey(today);
  return {
    ...plan,
    activityLog: {
      ...plan.activityLog,
      [key]: (plan.activityLog[key] ?? 0) + count
    }
  };
}

export function toggleCategoryForDay(
  plan: StudyPlanState,
  dayKey: DayKey,
  categoryId: CategoryId
): StudyPlanState {
  const current = plan.scheduleByDay[dayKey] ?? [];
  const exists = current.includes(categoryId);
  const nextList = exists
    ? current.filter(id => id !== categoryId)
    : [...current, categoryId];
  return {
    ...plan,
    scheduleByDay: {
      ...plan.scheduleByDay,
      [dayKey]: nextList
    }
  };
}

export function getPlannerProgress(
  plan: StudyPlanState,
  today: Date = new Date()
): {
  completed: number;
  target: number;
  percent: number;
  isGoalMet: boolean;
  todayCompleted: number;
  weekCompleted: number;
} {
  const todayKey = getIsoDateKey(today);
  const todayCompleted = plan.activityLog[todayKey] ?? 0;
  const weekCompleted = getWeeklyCompletedCount(plan.activityLog, today);

  const completed = plan.goalFrequency === 'daily' ? todayCompleted : weekCompleted;
  const target =
    plan.goalFrequency === 'daily' ? plan.dailyGoalExercises : plan.weeklyGoalExercises;
  const percent = target > 0 ? Math.min(100, Math.round((completed / target) * 100)) : 0;

  return {
    completed,
    target,
    percent,
    isGoalMet: completed >= target,
    todayCompleted,
    weekCompleted
  };
}

export function getEncouragementNotification(
  plan: StudyPlanState,
  categoryNamesById: Record<CategoryId, string>,
  today: Date = new Date()
): {
  title: string;
  message: string;
  focusCategoryIds: CategoryId[];
  primaryCategoryId?: CategoryId;
  isGoalMet: boolean;
} {
  const dayKey = getDayKeyFromDate(today);
  const focusIds = plan.scheduleByDay[dayKey] ?? [];
  const progress = getPlannerProgress(plan, today);
  const focusNames = focusIds.map(id => categoryNamesById[id]).filter(Boolean);
  const periodLabel = plan.goalFrequency === 'daily' ? 'hoy' : 'esta semana';

  if (progress.isGoalMet) {
    return {
      title: `Objetivo cumplido (${progress.completed}/${progress.target} ejercicios)`,
      message:
        focusNames.length > 0
          ? `¡Enhorabuena! Has alcanzado tu meta de ${periodLabel} practicando ${focusNames.join(', ')}. Puedes hacer un Reto Mixto para consolidar.`
          : `¡Excelente constancia! Ya has completado tu meta de ${periodLabel}.`,
      focusCategoryIds: focusIds,
      primaryCategoryId: focusIds[0],
      isGoalMet: true
    };
  }

  const remaining = Math.max(0, progress.target - progress.completed);
  if (focusNames.length > 0) {
    return {
      title: `Recordatorio de estudio · ${focusNames.join(', ')}`,
      message: `Te faltan ${remaining} ejercicios para cumplir tu meta de ${periodLabel} (${progress.completed}/${progress.target}). ¡Una sesión de 5 minutos marca la diferencia!`,
      focusCategoryIds: focusIds,
      primaryCategoryId: focusIds[0],
      isGoalMet: false
    };
  }

  return {
    title: `Mantén tu racha de morfología`,
    message: `Llevas ${progress.completed} de ${progress.target} ejercicios ${periodLabel}. Elige una categoría o prueba el Reto Mixto para seguir avanzando.`,
    focusCategoryIds: [],
    isGoalMet: false
  };
}
