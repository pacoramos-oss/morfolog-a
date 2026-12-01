import React from 'react';
import { Cloud, CloudOff, History, LogIn, LogOut, ShieldCheck, UserRound } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { AccessPreference, StudySessionRecord } from '../types/morphology';

interface AccountAccessCardProps {
  variant: 'home' | 'progress';
  user: User | null;
  authBusy: boolean;
  authError: string | null;
  accessPreference: AccessPreference;
  activeSession: StudySessionRecord;
  onSignInGoogle: () => void;
  onContinueAsGuest: () => void;
  onSignOut: () => void;
  onOpenProgress?: () => void;
}

export const AccountAccessCard: React.FC<AccountAccessCardProps> = ({
  variant,
  user,
  authBusy,
  authError,
  accessPreference,
  activeSession,
  onSignInGoogle,
  onContinueAsGuest,
  onSignOut,
  onOpenProgress
}) => {
  if (user) {
    const displayName = user.displayName || 'Estudiante';
    const initial = displayName.charAt(0).toUpperCase();

    return (
      <section
        aria-label="Cuenta conectada"
        data-testid={`account-card-${variant}`}
        className="rounded-2xl bg-white border border-slate-200 px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={displayName}
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-800 font-display font-bold flex items-center justify-center shrink-0">
              {initial}
            </div>
          )}

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <strong className="text-sm font-semibold text-slate-900 truncate">
                {displayName}
              </strong>
              <span className="text-xs text-emerald-700 font-medium inline-flex items-center gap-1">
                <Cloud className="w-3.5 h-3.5" />
                Progreso y sesiones guardados
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5 truncate">
              En esta sesión:{' '}
              <span className="font-mono font-semibold text-slate-800 tabular-nums">
                {activeSession.exercisesCompleted}{' '}
                {activeSession.exercisesCompleted === 1 ? 'ejercicio' : 'ejercicios'} ·{' '}
                {activeSession.xpEarned} XP
              </span>
              {user.email && variant === 'progress' ? ` · ${user.email}` : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {variant === 'home' && onOpenProgress && (
            <button
              type="button"
              onClick={onOpenProgress}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
            >
              <History className="w-3.5 h-3.5" />
              Historial de sesiones
            </button>
          )}
          <button
            type="button"
            disabled={authBusy}
            onClick={onSignOut}
            data-testid="sign-out-btn"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-60 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Cerrar sesión
          </button>
        </div>
      </section>
    );
  }

  // Unauthenticated (Guest / Optional choice)
  const showExpandedChoice = variant === 'home' && accessPreference === 'undecided';

  if (showExpandedChoice) {
    return (
      <section
        aria-label="Modo de acceso opcional"
        data-testid="account-choice-banner"
        className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700">
              <ShieldCheck className="w-4 h-4" />
              Acceso opcional con cuenta o sin registro
            </div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              ¿Quieres guardar tu seguimiento por sesiones con Google?
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Si accedes con Google guardaremos tu progreso y el resumen de lo que haces en cada sesión.
              También puedes usar todas las actividades sin registrarte.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              disabled={authBusy}
              onClick={onSignInGoogle}
              data-testid="google-signin-btn"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 disabled:opacity-60 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              {authBusy ? 'Conectando...' : 'Acceder con Google'}
            </button>
            <button
              type="button"
              onClick={onContinueAsGuest}
              data-testid="guest-continue-btn"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
            >
              <UserRound className="w-4 h-4 text-slate-600" />
              Continuar sin registro
            </button>
          </div>
        </div>

        {authError && (
          <p role="status" className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2">
            {authError}
          </p>
        )}
      </section>
    );
  }

  return (
    <section
      aria-label="Modo sin registro"
      data-testid={`account-guest-bar-${variant}`}
      className="rounded-2xl bg-white border border-slate-200 px-5 py-3.5 space-y-2"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
            <CloudOff className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900">
              Modo sin registro (Invitado)
            </p>
            <p className="text-xs text-slate-600">
              {variant === 'progress'
                ? 'Tu progreso se guarda en este navegador. Inicia sesión con Google para guardar tu historial de sesiones en la nube.'
                : 'Acceso libre sin registro · Progreso guardado en este dispositivo.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={authBusy}
          onClick={onSignInGoogle}
          data-testid="google-signin-btn"
          className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 disabled:opacity-60 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
        >
          <LogIn className="w-4 h-4" />
          {authBusy ? 'Conectando...' : 'Guardar con Google'}
        </button>
      </div>

      {authError && (
        <p role="status" className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2">
          {authError}
        </p>
      )}
    </section>
  );
};
