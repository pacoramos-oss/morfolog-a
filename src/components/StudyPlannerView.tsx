import React, { useState } from 'react';
import {
  BellRing,
  Calendar,
  Check,
  Minus,
  Plus,
  RotateCcw,
  Target,
  Trash2
} from 'lucide-react';
import { CATEGORIES } from '../data/morphologyData';
import type { CategoryId, DayKey, GoalFrequency, StudyPlanState } from '../types/morphology';
import {
  DAYS_OF_WEEK,
  createBalancedWeekSchedule,
  getDayKeyFromDate,
  getPlannerProgress,
  toggleCategoryForDay
} from '../utils/studyPlannerLogic';

interface StudyPlannerViewProps {
  plan: StudyPlanState;
  onUpdatePlan: (nextPlan: StudyPlanState) => void;
  onTriggerNotification: () => void;
  onPracticeCategory: (catId: CategoryId) => void;
}

export const StudyPlannerView: React.FC<StudyPlannerViewProps> = ({
  plan,
  onUpdatePlan,
  onTriggerNotification,
  onPracticeCategory
}) => {
  const todayKey = getDayKeyFromDate();
  const [selectedDay, setSelectedDay] = useState<DayKey>(todayKey);

  const progress = getPlannerProgress(plan);
  const selectedDayCategories = plan.scheduleByDay[selectedDay] ?? [];
  const selectedDayLabel =
    DAYS_OF_WEEK.find(d => d.key === selectedDay)?.label ?? 'Hoy';

  const currentGoalTarget =
    plan.goalFrequency === 'daily'
      ? plan.dailyGoalExercises
      : plan.weeklyGoalExercises;

  const handleSetFrequency = (freq: GoalFrequency) => {
    onUpdatePlan({ ...plan, goalFrequency: freq });
  };

  const handleAdjustGoal = (delta: number) => {
    if (plan.goalFrequency === 'daily') {
      const next = Math.max(1, Math.min(30, plan.dailyGoalExercises + delta));
      onUpdatePlan({ ...plan, dailyGoalExercises: next });
    } else {
      const next = Math.max(3, Math.min(100, plan.weeklyGoalExercises + delta * 5));
      onUpdatePlan({ ...plan, weeklyGoalExercises: next });
    }
  };

  const handleToggleCategory = (catId: CategoryId) => {
    onUpdatePlan(toggleCategoryForDay(plan, selectedDay, catId));
  };

  const handleClearDay = () => {
    onUpdatePlan({
      ...plan,
      scheduleByDay: {
        ...plan.scheduleByDay,
        [selectedDay]: []
      }
    });
  };

  const handleApplyBalanced = () => {
    onUpdatePlan({
      ...plan,
      scheduleByDay: createBalancedWeekSchedule()
    });
  };

  const handleToggleReminders = () => {
    onUpdatePlan({
      ...plan,
      remindersEnabled: !plan.remindersEnabled
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900">
            Plan de estudio
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Define tu meta diaria o semanal, organiza qué categorías quieres repasar cada día y activa recordatorios visuales.
          </p>
        </div>

        <button
          type="button"
          onClick={onTriggerNotification}
          data-testid="trigger-study-notification-btn"
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
        >
          <BellRing className="w-4 h-4" />
          Mostrar recordatorio ahora
        </button>
      </div>

      {/* Top Row: Goal Configuration & Current Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Goal Settings Card */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Meta de práctica
              </h2>
              <p className="text-sm text-slate-600">
                Elige si prefieres medir tu avance por día o por semana.
              </p>
            </div>

            <div
              role="group"
              aria-label="Frecuencia del objetivo"
              className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start sm:self-auto"
            >
              <button
                type="button"
                onClick={() => handleSetFrequency('daily')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  plan.goalFrequency === 'daily'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Objetivo diario
              </button>
              <button
                type="button"
                onClick={() => handleSetFrequency('weekly')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  plan.goalFrequency === 'weekly'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Objetivo semanal
              </button>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-sm font-semibold text-slate-900 block">
                {plan.goalFrequency === 'daily'
                  ? 'Ejercicios diarios'
                  : 'Ejercicios semanales'}
              </span>
              <span className="text-xs text-slate-500">
                Cada pregunta respondida en Práctica o Reto Mixto suma 1 ejercicio.
              </span>
            </div>

            <div className="flex items-center gap-3 self-start sm:self-auto">
              <button
                type="button"
                aria-label="Disminuir meta de ejercicios"
                onClick={() => handleAdjustGoal(-1)}
                className="w-10 h-10 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-700 cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span
                data-testid="planner-goal-target"
                className="font-mono text-xl font-bold text-slate-900 w-12 text-center tabular-nums"
              >
                {currentGoalTarget}
              </span>
              <button
                type="button"
                aria-label="Aumentar meta de ejercicios"
                onClick={() => handleAdjustGoal(1)}
                className="w-10 h-10 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-700 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Reminder Toggle */}
          <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-100">
            <div>
              <span className="text-sm font-semibold text-slate-900 block">
                Recordatorio visual en la aplicación
              </span>
              <span className="text-xs text-slate-500">
                Muestra un aviso discreto al iniciar con tus categorías programadas para hoy.
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={plan.remindersEnabled}
              onClick={handleToggleReminders}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
                plan.remindersEnabled
                  ? 'bg-indigo-700 border-indigo-700'
                  : 'bg-slate-200 border-slate-300'
              }`}
            >
              <span className="sr-only">Activar recordatorios visuales</span>
              <span
                className={`inline-block h-5 w-5 rounded-full bg-white transition-transform ${
                  plan.remindersEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </section>

        {/* Goal Progress Summary Card */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-indigo-700">
              {plan.goalFrequency === 'daily' ? 'Progreso de hoy' : 'Progreso de esta semana'}
            </p>
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-3xl font-bold text-slate-900 font-mono tabular-nums">
                {progress.completed} / {progress.target}
              </h2>
              <span className="font-mono text-sm font-semibold text-slate-600 tabular-nums">
                {progress.percent}%
              </span>
            </div>
            <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  progress.isGoalMet ? 'bg-emerald-600' : 'bg-indigo-600'
                }`}
                style={{ width: `${progress.percent}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
              <span className="block text-xs text-slate-500">Hoy</span>
              <strong className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                {progress.todayCompleted} ejerc.
              </strong>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
              <span className="block text-xs text-slate-500">Esta semana</span>
              <strong className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                {progress.weekCompleted} ejerc.
              </strong>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            {progress.isGoalMet
              ? '¡Meta alcanzada! Has completado todos los ejercicios previstos para este periodo.'
              : `Te faltan ${Math.max(0, progress.target - progress.completed)} ejercicios para completar tu objetivo.`}
          </p>
        </section>
      </div>

      {/* Weekly Category Scheduler */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Calendar className="w-5 h-5 text-indigo-700 shrink-0" />
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Horario semanal por categorías
              </h2>
              <p className="text-sm text-slate-600">
                Selecciona un día de la semana y marca en qué categorías quieres centrarte.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleApplyBalanced}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Semana equilibrada
            </button>
            <button
              type="button"
              onClick={handleClearDay}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-rose-700 bg-white border border-slate-200 hover:border-rose-200 rounded-lg transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Limpiar {selectedDayLabel}
            </button>
          </div>
        </div>

        {/* Days of Week Tabs */}
        <div
          role="tablist"
          aria-label="Días de la semana"
          className="grid grid-cols-7 gap-2"
        >
          {DAYS_OF_WEEK.map(day => {
            const count = (plan.scheduleByDay[day.key] ?? []).length;
            const active = selectedDay === day.key;
            const isToday = day.key === todayKey;

            return (
              <button
                key={day.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedDay(day.key)}
                className={`rounded-xl border p-2.5 text-center transition-colors cursor-pointer ${
                  active
                    ? 'bg-indigo-700 border-indigo-700 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                }`}
              >
                <span className="block text-xs sm:text-sm font-bold">{day.short}</span>
                <span
                  className={`block text-[11px] mt-0.5 ${
                    active ? 'text-indigo-100' : 'text-slate-500'
                  }`}
                >
                  {isToday ? 'Hoy' : `${count} cat.`}
                </span>
              </button>
            );
          })}
        </div>

        {/* Category Multi-select Grid for Selected Day */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              Categorías programadas para el {selectedDayLabel}
              {selectedDay === todayKey ? ' (hoy)' : ''}:
            </h3>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {selectedDayCategories.length}{' '}
              {selectedDayCategories.length === 1 ? 'seleccionada' : 'seleccionadas'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {CATEGORIES.map(cat => {
              const checked = selectedDayCategories.includes(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={checked}
                  data-testid={`planner-cat-${cat.id}`}
                  onClick={() => handleToggleCategory(cat.id)}
                  className={`flex items-center justify-between gap-2 p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    checked
                      ? 'bg-indigo-50 border-indigo-500 text-slate-900'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className="w-2 h-6 rounded-full shrink-0"
                      style={{ backgroundColor: cat.accentHex }}
                    />
                    <div className="truncate">
                      <span className="block text-sm font-semibold truncate">
                        {cat.name}
                      </span>
                      <span className="block text-xs text-slate-500">
                        {cat.variable ? 'Variable' : 'Invariable'}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                      checked
                        ? 'bg-indigo-700 border-indigo-700 text-white'
                        : 'bg-white border-slate-300'
                    }`}
                  >
                    {checked && <Check className="w-3.5 h-3.5" />}
                  </span>
                </button>
              );
            })}
          </div>

          {selectedDayCategories.length > 0 && (
            <div className="pt-3 flex flex-wrap items-center gap-2 border-t border-slate-100">
              <span className="text-xs text-slate-500 mr-1">Acceso directo:</span>
              {selectedDayCategories.map(catId => {
                const cat = CATEGORIES.find(c => c.id === catId);
                if (!cat) return null;
                return (
                  <button
                    key={catId}
                    type="button"
                    onClick={() => onPracticeCategory(catId)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors cursor-pointer"
                  >
                    <Target className="w-3.5 h-3.5" />
                    Practicar {cat.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
