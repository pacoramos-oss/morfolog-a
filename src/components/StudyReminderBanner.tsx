import React from 'react';
import { BellRing, CheckCircle2, ArrowRight, X } from 'lucide-react';
import type { CategoryId } from '../types/morphology';

interface StudyReminderBannerProps {
  title: string;
  message: string;
  isGoalMet: boolean;
  primaryCategoryId?: CategoryId;
  primaryCategoryName?: string;
  onPracticeCategory: (catId: CategoryId) => void;
  onOpenPlanner: () => void;
  onDismiss: () => void;
}

export const StudyReminderBanner: React.FC<StudyReminderBannerProps> = ({
  title,
  message,
  isGoalMet,
  primaryCategoryId,
  primaryCategoryName,
  onPracticeCategory,
  onOpenPlanner,
  onDismiss
}) => {
  return (
    <aside
      role="status"
      aria-live="polite"
      data-testid="study-reminder-banner"
      className={`mb-6 rounded-2xl border p-4 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all print:hidden ${
        isGoalMet
          ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
          : 'bg-indigo-50/80 border-indigo-200 text-slate-900'
      }`}
    >
      <div className="flex items-start gap-3.5">
        <div
          className={`mt-0.5 p-2 rounded-xl shrink-0 ${
            isGoalMet ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-100 text-indigo-700'
          }`}
        >
          {isGoalMet ? <CheckCircle2 className="w-5 h-5" /> : <BellRing className="w-5 h-5" />}
        </div>
        <div>
          <p className="font-semibold text-sm sm:text-base leading-snug">{title}</p>
          <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">{message}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
        {!isGoalMet && primaryCategoryId && primaryCategoryName ? (
          <button
            type="button"
            onClick={() => onPracticeCategory(primaryCategoryId)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Practicar {primaryCategoryName}
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenPlanner}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Ver plan
          </button>
        )}
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Cerrar recordatorio de estudio"
          className="p-2 text-slate-500 hover:text-slate-800 hover:bg-white/70 rounded-lg transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};
