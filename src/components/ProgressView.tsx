import React, { useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Anchor,
  Award,
  Clock,
  Flame,
  History,
  Layers,
  Sprout,
  Trash2,
  Zap
} from 'lucide-react';
import { BADGES, CATEGORIES } from '../data/morphologyData';
import type {
  AccessPreference,
  BadgeDefinition,
  CategoryId,
  DifficultyLevel,
  StudySessionRecord,
  UserProgressState
} from '../types/morphology';
import { calculateCategoryMastery, getStudentRank } from '../utils/morphologyLogic';
import { AccountAccessCard } from './AccountAccessCard';

interface ProgressViewProps {
  userState: UserProgressState;
  user: User | null;
  authBusy: boolean;
  authError: string | null;
  accessPreference: AccessPreference;
  activeSession: StudySessionRecord;
  sessionsHistory: StudySessionRecord[];
  onSignInGoogle: () => void;
  onContinueAsGuest: () => void;
  onSignOut: () => void;
  onResetProgress: () => void;
}

const BADGE_ICONS: Record<BadgeDefinition['iconName'], React.ReactNode> = {
  sprout: <Sprout className="w-6 h-6" />,
  flame: <Flame className="w-6 h-6" />,
  award: <Award className="w-6 h-6" />,
  layers: <Layers className="w-6 h-6" />,
  anchor: <Anchor className="w-6 h-6" />,
  zap: <Zap className="w-6 h-6" />
};

function formatSessionTimestamp(iso: string): string {
  try {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return 'Fecha reciente';
    return new Intl.DateTimeFormat('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  } catch {
    return 'Fecha reciente';
  }
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  userState,
  user,
  authBusy,
  authError,
  accessPreference,
  activeSession,
  sessionsHistory,
  onSignInGoogle,
  onContinueAsGuest,
  onSignOut,
  onResetProgress
}) => {
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const rank = getStudentRank(userState.xp);
  const overallAccuracy =
    userState.totalAnswered > 0
      ? Math.round((userState.totalCorrect / userState.totalAnswered) * 100)
      : 0;

  const categoryNameById = useMemo(() => {
    const map = {} as Record<CategoryId, string>;
    for (const c of CATEGORIES) map[c.id] = c.name;
    return map;
  }, []);

  const displayedSessions = useMemo(() => {
    if (!user) return [activeSession];
    const pastOthers = sessionsHistory.filter(s => s.id !== activeSession.id);
    return [activeSession, ...pastOthers];
  }, [user, activeSession, sessionsHistory]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900">
            Mi progreso y logros
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Revisa tu evolución en cada categoría gramatical, tus insignias y el historial de sesiones.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setConfirmResetOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-rose-700 bg-white border border-rose-200 hover:bg-rose-50 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
        >
          <Trash2 className="w-4 h-4" />
          Reiniciar progreso
        </button>
      </div>

      {/* Account & Sync Card */}
      <AccountAccessCard
        variant="progress"
        user={user}
        authBusy={authBusy}
        authError={authError}
        accessPreference={accessPreference}
        activeSession={activeSession}
        onSignInGoogle={onSignInGoogle}
        onContinueAsGuest={onContinueAsGuest}
        onSignOut={onSignOut}
      />

      {/* Top Summary Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <span className="block text-xs text-slate-500">Rango actual</span>
          <strong className="block font-display text-lg font-bold text-slate-900 mt-1">
            {rank.title}
          </strong>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <span className="block text-xs text-slate-500">Experiencia total</span>
          <strong className="block font-mono text-2xl font-bold text-indigo-700 mt-1 tabular-nums">
            {userState.xp} XP
          </strong>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <span className="block text-xs text-slate-500">Precisión global</span>
          <strong className="block font-mono text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {overallAccuracy}%
          </strong>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <span className="block text-xs text-slate-500">Mejor racha</span>
          <strong className="block font-mono text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {userState.bestStreak} {userState.bestStreak === 1 ? 'acierto' : 'aciertos'}
          </strong>
        </div>
      </section>

      {/* Main Grid: Category Breakdown + Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Rendimiento por categoría
          </h2>

          <div className="divide-y divide-slate-100">
            {CATEGORIES.map(cat => {
              const p = userState.progress[cat.id];
              const mastery = calculateCategoryMastery(p);

              return (
                <div
                  key={cat.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="w-2 h-7 rounded-full shrink-0"
                      style={{ backgroundColor: cat.accentHex }}
                    />
                    <div>
                      <strong className="block text-sm font-semibold text-slate-900">
                        {cat.name}
                      </strong>
                      <span className="text-xs text-slate-500 font-mono tabular-nums">
                        {p.answered > 0
                          ? `Precisión: ${mastery.accuracy}% (${p.correct}/${p.answered})`
                          : 'Sin ejercicios respondidos'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                    {([1, 2, 3] as DifficultyLevel[]).map(lvl => {
                      const val = p.levels[lvl];
                      const passed = val !== null && val >= 60;
                      return (
                        <span
                          key={lvl}
                          className={`px-2.5 py-1 rounded-lg border ${
                            passed
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-900 font-semibold'
                              : 'bg-slate-50 border-slate-200 text-slate-600'
                          }`}
                        >
                          N{lvl}: {val !== null ? `${val}%` : '—'}
                        </span>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-slate-900">Logros</h2>
            <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
              {userState.badges.length} / {BADGES.length}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {BADGES.map(badge => {
              const unlocked = userState.badges.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`rounded-xl border p-4 space-y-2 transition-colors ${
                    unlocked
                      ? 'bg-amber-50/70 border-amber-200 text-slate-900'
                      : 'bg-slate-50 border-slate-200 text-slate-500 opacity-75'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      unlocked
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-200/70 text-slate-500'
                    }`}
                  >
                    {BADGE_ICONS[badge.iconName]}
                  </div>
                  <div>
                    <strong className="block text-sm font-semibold">{badge.title}</strong>
                    <span className="block text-xs leading-snug mt-0.5">{badge.desc}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Session-by-Session History */}
      <section
        data-testid="sessions-history-section"
        className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <History className="w-5 h-5 text-indigo-700 shrink-0" />
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Seguimiento por sesiones
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                {user
                  ? 'Registro detallado de las actividades realizadas en cada sesión con tu cuenta de Google.'
                  : 'Resumen de tu sesión actual en modo invitado. Inicia sesión con Google para conservar el historial entre sesiones.'}
              </p>
            </div>
          </div>

          <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums shrink-0">
            {displayedSessions.length}{' '}
            {displayedSessions.length === 1 ? 'sesión registrada' : 'sesiones registradas'}
          </span>
        </div>

        <div className="space-y-4">
          {displayedSessions.map(session => {
            const isCurrent = session.id === activeSession.id;
            const sessAccuracy =
              session.exercisesCompleted > 0
                ? Math.round((session.correctAnswers / session.exercisesCompleted) * 100)
                : null;
            const catNames = session.categoriesPracticed
              .map(id => categoryNameById[id])
              .filter(Boolean);

            return (
              <article
                key={session.id}
                data-testid={isCurrent ? 'current-session-card' : `past-session-${session.id}`}
                className={`rounded-xl border p-4 sm:p-5 space-y-3 ${
                  isCurrent
                    ? 'bg-indigo-50/40 border-indigo-200'
                    : 'bg-slate-50/70 border-slate-200'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                    <span
                      className={`font-semibold ${
                        isCurrent ? 'text-indigo-700' : 'text-slate-700'
                      }`}
                    >
                      {isCurrent ? 'Sesión actual (en curso)' : 'Sesión finalizada'}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="inline-flex items-center gap-1 text-slate-600 font-mono tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {formatSessionTimestamp(session.startedAtIso)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-slate-700 tabular-nums">
                    <span>
                      <strong>{session.exercisesCompleted}</strong>{' '}
                      {session.exercisesCompleted === 1 ? 'ejercicio' : 'ejercicios'}
                    </span>
                    <span className="text-slate-300">|</span>
                    <span>
                      Acierto:{' '}
                      <strong>{sessAccuracy !== null ? `${sessAccuracy}%` : '—'}</strong>
                    </span>
                    <span className="text-slate-300">|</span>
                    <span className="font-semibold text-indigo-700">
                      +{session.xpEarned} XP
                    </span>
                  </div>
                </div>

                {catNames.length > 0 && (
                  <p className="text-xs text-slate-600">
                    <span className="font-semibold text-slate-700">Categorías trabajadas:</span>{' '}
                    {catNames.join(' · ')}
                  </p>
                )}

                {session.activities.length > 0 ? (
                  <ul className="space-y-1.5 pt-1 border-t border-slate-200/70">
                    {session.activities.map((item, idx) => (
                      <li key={idx} className="text-sm text-slate-700 flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 shrink-0"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-500 pt-1 border-t border-slate-200/70">
                    {session.lastActivitySummary ||
                      'Todavía no has completado actividades en esta sesión.'}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Accessible In-App Confirmation Modal (Replaces window.confirm) */}
      {confirmResetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h2 id="reset-dialog-title" className="font-display text-xl font-bold text-slate-900">
              ¿Reiniciar todo el progreso?
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Se borrarán tus puntos de experiencia (XP), tu racha, las puntuaciones por nivel y los logros desbloqueados. Esta acción no se puede deshacer.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmResetOpen(false);
                }}
                className="px-4 py-2 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl cursor-pointer"
              >
                Sí, reiniciar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
