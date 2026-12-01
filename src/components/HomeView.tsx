import React, { useState } from 'react';
import { BookOpen, Target, CalendarCheck, ArrowRight, FileDown } from 'lucide-react';
import type { CategoryData, CategoryId, StudyPlanState, UserProgressState } from '../types/morphology';
import { calculateCategoryMastery, getStudentRank } from '../utils/morphologyLogic';
import { getDayKeyFromDate, getPlannerProgress } from '../utils/studyPlannerLogic';

interface HomeViewProps {
  categories: CategoryData[];
  userState: UserProgressState;
  studyPlan: StudyPlanState;
  onLearn: (catId: CategoryId) => void;
  onPractice: (catId: CategoryId, level?: 1 | 2 | 3) => void;
  onStartMixed: () => void;
  onOpenPlanner: () => void;
  onDownloadPdf: (cat: CategoryData) => void;
}

type CategoryFilter = 'all' | 'variable' | 'invariable';

export const HomeView: React.FC<HomeViewProps> = ({
  categories,
  userState,
  studyPlan,
  onLearn,
  onPractice,
  onStartMixed,
  onOpenPlanner,
  onDownloadPdf
}) => {
  const [filter, setFilter] = useState<CategoryFilter>('all');

  const rank = getStudentRank(userState.xp);
  const rankProgressPct = Math.min(
    100,
    Math.round(((userState.xp - rank.minXp) / Math.max(1, rank.nextXp - rank.minXp)) * 100)
  );

  const totalLevels = categories.length * 3;
  const completedLevels = categories.reduce((sum, cat) => {
    return sum + calculateCategoryMastery(userState.progress[cat.id]).completedLevels;
  }, 0);

  const accuracy =
    userState.totalAnswered > 0
      ? Math.round((userState.totalCorrect / userState.totalAnswered) * 100)
      : 0;

  const plannerProgress = getPlannerProgress(studyPlan);
  const todayKey = getDayKeyFromDate();
  const todayScheduledIds = studyPlan.scheduleByDay[todayKey] ?? [];

  const filteredCategories = categories.filter(cat => {
    if (filter === 'variable') return cat.variable;
    if (filter === 'invariable') return !cat.variable;
    return true;
  });

  return (
    <div className="space-y-10">
      {/* Hero Overview Section */}
      <section className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <p className="text-sm font-semibold text-indigo-700">
              Lengua Castellana y Literatura · Primaria
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 leading-tight text-balance">
              Domina las siete categorías gramaticales paso a paso
            </h1>
            <p className="text-base text-slate-600 max-w-2xl leading-relaxed">
              Consulta explicaciones claras con ejemplos reales, analiza oraciones palabra por palabra,
              descarga fichas de repaso en PDF y practica con ejercicios de dificultad progresiva.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartMixed}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Empezar Reto Mixto
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOpenPlanner}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CalendarCheck className="w-4 h-4 text-indigo-700" />
              Configurar Plan de Estudio
            </button>
          </div>
        </div>

        {/* Right Progress Summary */}
        <div className="lg:col-span-5 rounded-xl bg-slate-50 border border-slate-200 p-5 flex flex-col justify-between space-y-5">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="font-semibold text-slate-900">{rank.title}</span>
              <span className="font-mono text-xs font-semibold text-indigo-700 tabular-nums">
                {userState.xp} / {rank.nextXp} XP
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                style={{ width: `${Math.max(4, rankProgressPct)}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-1">
            <div className="rounded-lg bg-white border border-slate-200 p-3">
              <span className="block font-mono text-xl font-semibold text-slate-900 tabular-nums">
                {completedLevels}/{totalLevels}
              </span>
              <span className="text-xs text-slate-500">Niveles</span>
            </div>
            <div className="rounded-lg bg-white border border-slate-200 p-3">
              <span className="block font-mono text-xl font-semibold text-slate-900 tabular-nums">
                {accuracy}%
              </span>
              <span className="text-xs text-slate-500">Precisión</span>
            </div>
            <div className="rounded-lg bg-white border border-slate-200 p-3">
              <span className="block font-mono text-xl font-semibold text-slate-900 tabular-nums">
                {userState.streak}
              </span>
              <span className="text-xs text-slate-500">Racha</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-600 pt-2 border-t border-slate-200">
            <span>
              Meta {studyPlan.goalFrequency === 'daily' ? 'de hoy' : 'semanal'}:{' '}
              <strong className="font-mono text-slate-900 tabular-nums">
                {plannerProgress.completed}/{plannerProgress.target}
              </strong>{' '}
              ejercicios
            </span>
            <button
              type="button"
              onClick={onOpenPlanner}
              className="font-semibold text-indigo-700 hover:underline cursor-pointer"
            >
              Ver horario
            </button>
          </div>
        </div>
      </section>

      {/* Categories Header + Filter Bar */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Categorías gramaticales
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Elige una categoría para estudiar su teoría, descargar su ficha en PDF o practicar por niveles.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filtrar categorías por flexión"
            className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl self-start sm:self-auto"
          >
            {(
              [
                { id: 'all', label: 'Todas (7)' },
                { id: 'variable', label: 'Variables (4)' },
                { id: 'invariable', label: 'Invariables (3)' }
              ] as { id: CategoryFilter; label: string }[]
            ).map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCategories.map(cat => {
            const mastery = calculateCategoryMastery(userState.progress[cat.id]);
            const isScheduledToday = todayScheduledIds.includes(cat.id);

            return (
              <article
                key={cat.id}
                data-testid={`category-card-${cat.id}`}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between transition-shadow hover:shadow-md"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span>
                      {cat.variable ? 'Palabra variable' : 'Palabra invariable'}
                      {isScheduledToday ? ' · Planificada hoy' : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDownloadPdf(cat)}
                      aria-label={`Descargar ficha PDF de ${cat.name}`}
                      title="Descargar ficha en PDF"
                      className="inline-flex items-center gap-1 text-slate-500 hover:text-indigo-700 font-medium transition-colors cursor-pointer"
                    >
                      <FileDown className="w-3.5 h-3.5" />
                      PDF
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="w-2.5 h-8 rounded-full shrink-0"
                      style={{ backgroundColor: cat.accentHex }}
                    />
                    <h3 className="font-display text-xl font-bold text-slate-900">{cat.name}</h3>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">{cat.shortDesc}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 font-medium">Niveles superados</span>
                      <span className="font-mono font-semibold text-slate-800 tabular-nums">
                        {mastery.completedLevels}/3
                        {mastery.accuracy !== null ? ` · ${mastery.accuracy}% acierto` : ''}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${mastery.percentComplete}%`,
                          backgroundColor: cat.accentHex
                        }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => onLearn(cat.id)}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4 text-slate-600" />
                      Aprender
                    </button>
                    <button
                      type="button"
                      onClick={() => onPractice(cat.id, 1)}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Target className="w-4 h-4" />
                      Practicar
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
