import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccountAccessCard } from './components/AccountAccessCard';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomeView } from './components/HomeView';
import { LearnView } from './components/LearnView';
import { Navbar, type AppView } from './components/Navbar';
import { ProgressView } from './components/ProgressView';
import { QuizView } from './components/QuizView';
import { SentenceLabView } from './components/SentenceLabView';
import { StudyPlannerView } from './components/StudyPlannerView';
import { StudyReminderBanner } from './components/StudyReminderBanner';
import { CATEGORIES } from './data/morphologyData';
import { useAuthAndSync } from './hooks/useAuthAndSync';
import type {
  CategoryData,
  CategoryId,
  DifficultyLevel,
  QuizQuestion,
  StudyPlanState,
  UserProgressState
} from './types/morphology';
import {
  buildMixedQuizPool,
  evaluateBadges,
  getDefaultProgressState,
  loadProgressState,
  saveProgressState
} from './utils/morphologyLogic';
import { downloadCategoryPdf } from './utils/pdfExport';
import {
  getEncouragementNotification,
  loadStudyPlan,
  recordExerciseActivity,
  saveStudyPlan
} from './utils/studyPlannerLogic';

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [activeCatId, setActiveCatId] = useState<CategoryId>('sustantivos');
  const [practiceLevel, setPracticeLevel] = useState<DifficultyLevel>(1);
  const [mixedQuestions, setMixedQuestions] = useState<QuizQuestion[]>([]);
  const [quizSessionKey, setQuizSessionKey] = useState(0);

  const [userState, setUserState] = useState<UserProgressState>(() =>
    loadProgressState(typeof window !== 'undefined' ? window.localStorage : null)
  );
  const [studyPlan, setStudyPlan] = useState<StudyPlanState>(() =>
    loadStudyPlan(typeof window !== 'undefined' ? window.localStorage : null)
  );

  // Visual study reminder banner state
  const [reminderVisible, setReminderVisible] = useState<boolean>(
    () => studyPlan.remindersEnabled
  );

  // Tracks current quiz attempt stats for tidy session-level activity summaries
  const quizRunRef = useRef<{
    key: string;
    answered: number;
    correct: number;
    xp: number;
  }>({ key: '', answered: 0, correct: 0, xp: 0 });

  const handleHydrateFromCloud = useCallback(
    (cloudProgress: UserProgressState, cloudPlan: StudyPlanState) => {
      setUserState(cloudProgress);
      setStudyPlan(cloudPlan);
      setReminderVisible(cloudPlan.remindersEnabled);
    },
    []
  );

  const {
    user,
    authBusy,
    authError,
    accessPreference,
    activeSession,
    sessionsHistory,
    handleSignInWithGoogle,
    handleContinueAsGuest,
    handleSignOut,
    syncProgressToCloud,
    syncStudyPlanToCloud,
    logSessionEvent
  } = useAuthAndSync({
    userState,
    studyPlan,
    onHydrateFromCloud: handleHydrateFromCloud
  });

  useEffect(() => {
    saveProgressState(window.localStorage, userState);
  }, [userState]);

  useEffect(() => {
    saveStudyPlan(window.localStorage, studyPlan);
  }, [studyPlan]);

  const categoryNamesById = useMemo(() => {
    const map = {} as Record<CategoryId, string>;
    for (const c of CATEGORIES) map[c.id] = c.name;
    return map;
  }, []);

  const activeCategory =
    CATEGORIES.find(c => c.id === activeCatId) ?? CATEGORIES[0];

  const reminderInfo = useMemo(
    () => getEncouragementNotification(studyPlan, categoryNamesById),
    [studyPlan, categoryNamesById]
  );

  const navigateTo = (nextView: AppView) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLearn = (catId: CategoryId) => {
    setActiveCatId(catId);
    navigateTo('learn');
    void logSessionEvent({
      mode: 'explore',
      categoryId: catId,
      summary: `Estudió teoría: ${categoryNamesById[catId]}`
    });
  };

  const handleStartPractice = (catId: CategoryId, level: DifficultyLevel = 1) => {
    setActiveCatId(catId);
    setPracticeLevel(level);
    setQuizSessionKey(k => k + 1);
    quizRunRef.current = {
      key: `cat-${catId}-${level}-${Date.now()}`,
      answered: 0,
      correct: 0,
      xp: 0
    };
    navigateTo('practice');
  };

  const handleStartMixed = () => {
    setMixedQuestions(buildMixedQuizPool(10));
    setQuizSessionKey(k => k + 1);
    quizRunRef.current = {
      key: `mixed-${Date.now()}`,
      answered: 0,
      correct: 0,
      xp: 0
    };
    navigateTo('mixed');
  };

  const handleAnswerRecorded = (
    catId: CategoryId | undefined,
    isCorrect: boolean,
    xpGain: number
  ) => {
    let computedNextProgress: UserProgressState | null = null;
    setUserState(prev => {
      const nextStreak = isCorrect ? prev.streak + 1 : 0;
      const nextBestStreak = Math.max(prev.bestStreak, nextStreak);
      const nextProgress = { ...prev.progress };
      if (catId && nextProgress[catId]) {
        const currentCat = nextProgress[catId];
        nextProgress[catId] = {
          ...currentCat,
          answered: currentCat.answered + 1,
          correct: currentCat.correct + (isCorrect ? 1 : 0)
        };
      }

      const draft: UserProgressState = {
        ...prev,
        xp: prev.xp + xpGain,
        streak: nextStreak,
        bestStreak: nextBestStreak,
        totalAnswered: prev.totalAnswered + 1,
        totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
        progress: nextProgress
      };

      const finalized = {
        ...draft,
        badges: evaluateBadges(draft)
      };
      computedNextProgress = finalized;
      return finalized;
    });

    let computedNextPlan: StudyPlanState | null = null;
    setStudyPlan(prev => {
      const next = recordExerciseActivity(prev, 1);
      computedNextPlan = next;
      return next;
    });

    if (computedNextProgress) {
      void syncProgressToCloud(computedNextProgress);
    }
    if (computedNextPlan) {
      void syncStudyPlanToCloud(computedNextPlan);
    }

    quizRunRef.current.answered += 1;
    quizRunRef.current.correct += isCorrect ? 1 : 0;
    quizRunRef.current.xp += xpGain;

    const isMixed = view === 'mixed';
    const catName = catId ? categoryNamesById[catId] : categoryNamesById[activeCatId];
    const groupPrefix = isMixed
      ? 'Reto Mixto'
      : `Práctica: ${catName} (Nivel ${practiceLevel})`;
    const summary = `${groupPrefix} · ${quizRunRef.current.correct}/${quizRunRef.current.answered} ${
      quizRunRef.current.answered === 1 ? 'acierto' : 'aciertos'
    } (+${quizRunRef.current.xp} XP)`;

    void logSessionEvent({
      mode: isMixed ? 'mixed' : 'practice',
      categoryId: catId ?? (isMixed ? undefined : activeCatId),
      summary,
      groupPrefix,
      exercisesDelta: 1,
      correctDelta: isCorrect ? 1 : 0,
      xpDelta: xpGain
    });
  };

  const handleQuizCompleted = (
    mode: 'category' | 'mixed',
    lvl: DifficultyLevel,
    accuracyPct: number
  ) => {
    let computedNextProgress: UserProgressState | null = null;
    setUserState(prev => {
      let draft: UserProgressState;
      if (mode === 'category') {
        const curCat = prev.progress[activeCatId];
        const prevBest = curCat.levels[lvl];
        const nextBest =
          prevBest === null || accuracyPct > prevBest ? accuracyPct : prevBest;

        draft = {
          ...prev,
          progress: {
            ...prev.progress,
            [activeCatId]: {
              ...curCat,
              levels: {
                ...curCat.levels,
                [lvl]: nextBest
              }
            }
          }
        };
      } else {
        draft = {
          ...prev,
          mixedCompleted: prev.mixedCompleted + 1
        };
      }

      const finalized = {
        ...draft,
        badges: evaluateBadges(draft)
      };
      computedNextProgress = finalized;
      return finalized;
    });

    if (computedNextProgress) {
      void syncProgressToCloud(computedNextProgress);
    }
  };

  const handleResetProgress = () => {
    const reset = getDefaultProgressState();
    setUserState(reset);
    void syncProgressToCloud(reset);
    void logSessionEvent({
      mode: 'explore',
      summary: 'Reinició su progreso acumulado'
    });
  };

  const handleDownloadPdf = (cat: CategoryData): string => {
    const filename = downloadCategoryPdf(cat);
    void logSessionEvent({
      mode: 'explore',
      categoryId: cat.id,
      summary: `Descargó ficha PDF: ${cat.name}`
    });
    return filename;
  };

  const handleUpdatePlan = (nextPlan: StudyPlanState) => {
    setStudyPlan(nextPlan);
    if (!nextPlan.remindersEnabled) {
      setReminderVisible(false);
    }
    void syncStudyPlanToCloud(nextPlan);
    void logSessionEvent({
      mode: 'planner',
      summary: 'Actualizó su Plan de Estudio',
      groupPrefix: 'Actualizó su Plan de Estudio'
    });
  };

  const handleTriggerNotification = () => {
    setReminderVisible(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <Navbar
          currentView={view}
          onNavigate={navigateTo}
          onStartMixed={handleStartMixed}
        />

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
          {reminderVisible && view !== 'practice' && view !== 'mixed' && view !== 'learn' && (
            <StudyReminderBanner
              title={reminderInfo.title}
              message={reminderInfo.message}
              isGoalMet={reminderInfo.isGoalMet}
              primaryCategoryId={reminderInfo.primaryCategoryId}
              primaryCategoryName={
                reminderInfo.primaryCategoryId
                  ? categoryNamesById[reminderInfo.primaryCategoryId]
                  : undefined
              }
              onPracticeCategory={catId => handleStartPractice(catId, 1)}
              onOpenPlanner={() => navigateTo('planner')}
              onDismiss={() => setReminderVisible(false)}
            />
          )}

          {view === 'home' && (
            <>
              <AccountAccessCard
                variant="home"
                user={user}
                authBusy={authBusy}
                authError={authError}
                accessPreference={accessPreference}
                activeSession={activeSession}
                onSignInGoogle={handleSignInWithGoogle}
                onContinueAsGuest={handleContinueAsGuest}
                onSignOut={handleSignOut}
                onOpenProgress={() => navigateTo('progress')}
              />
              <HomeView
                categories={CATEGORIES}
                userState={userState}
                studyPlan={studyPlan}
                onLearn={handleOpenLearn}
                onPractice={handleStartPractice}
                onStartMixed={handleStartMixed}
                onOpenPlanner={() => navigateTo('planner')}
                onDownloadPdf={handleDownloadPdf}
              />
            </>
          )}

          {view === 'learn' && (
            <LearnView
              category={activeCategory}
              allCategories={CATEGORIES}
              onSelectCategory={catId => {
                setActiveCatId(catId);
                void logSessionEvent({
                  mode: 'explore',
                  categoryId: catId,
                  summary: `Estudió teoría: ${categoryNamesById[catId]}`
                });
              }}
              onBack={() => navigateTo('home')}
              onPractice={catId => handleStartPractice(catId, 1)}
              onDownloadPdf={handleDownloadPdf}
            />
          )}

          {view === 'practice' && (
            <QuizView
              key={`cat-${activeCategory.id}-${practiceLevel}-${quizSessionKey}`}
              mode="category"
              category={activeCategory}
              level={practiceLevel}
              questions={activeCategory.levels[practiceLevel]}
              categoryProgress={userState.progress[activeCategory.id]}
              onChangeLevel={lvl => {
                setPracticeLevel(lvl);
                quizRunRef.current = {
                  key: `cat-${activeCategory.id}-${lvl}-${Date.now()}`,
                  answered: 0,
                  correct: 0,
                  xp: 0
                };
              }}
              onAnswerRecorded={handleAnswerRecorded}
              onQuizCompleted={handleQuizCompleted}
              onRestartMixed={handleStartMixed}
              onOpenLearn={handleOpenLearn}
              onBackHome={() => navigateTo('home')}
            />
          )}

          {view === 'mixed' && (
            <QuizView
              key={`mixed-${quizSessionKey}`}
              mode="mixed"
              category={null}
              level={1}
              questions={mixedQuestions}
              categoryProgress={null}
              onChangeLevel={() => {}}
              onAnswerRecorded={handleAnswerRecorded}
              onQuizCompleted={handleQuizCompleted}
              onRestartMixed={handleStartMixed}
              onOpenLearn={handleOpenLearn}
              onBackHome={() => navigateTo('home')}
            />
          )}

          {view === 'lab' && (
            <SentenceLabView
              onOpenLearn={handleOpenLearn}
              onLabActivity={(summary, categoryId) => {
                void logSessionEvent({
                  mode: 'lab',
                  categoryId,
                  summary,
                  groupPrefix: summary.startsWith('Autoevaluación')
                    ? 'Autoevaluación en laboratorio:'
                    : 'Laboratorio de oraciones:'
                });
              }}
            />
          )}

          {view === 'planner' && (
            <StudyPlannerView
              plan={studyPlan}
              onUpdatePlan={handleUpdatePlan}
              onTriggerNotification={handleTriggerNotification}
              onPracticeCategory={catId => handleStartPractice(catId, 1)}
            />
          )}

          {view === 'progress' && (
            <ProgressView
              userState={userState}
              user={user}
              authBusy={authBusy}
              authError={authError}
              accessPreference={accessPreference}
              activeSession={activeSession}
              sessionsHistory={sessionsHistory}
              onSignInGoogle={handleSignInWithGoogle}
              onContinueAsGuest={handleContinueAsGuest}
              onSignOut={handleSignOut}
              onResetProgress={handleResetProgress}
            />
          )}
        </main>

        <footer className="border-t border-slate-200 bg-white py-6 print:hidden">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <span>MorfoLab · Recurso educativo de morfología española para Primaria</span>
            <span>Sustantivos · Adjetivos · Determinantes · Adverbios · Verbos · Conjunciones · Preposiciones</span>
          </div>
        </footer>
      </div>
    </ErrorBoundary>
  );
}
