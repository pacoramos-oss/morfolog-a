export type CategoryId =
  | 'sustantivos'
  | 'adjetivos'
  | 'determinantes'
  | 'adverbios'
  | 'verbos'
  | 'conjunciones'
  | 'preposiciones';

export type DifficultyLevel = 1 | 2 | 3;

export type QuestionType = 'choice' | 'classify' | 'sentence_click';

export interface CategorySubtype {
  name: string;
  desc: string;
  /** Supports **word** markers for highlighted words */
  example: string;
}

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  prompt: string;
  /** For sentence_click: uses [targetWord]. For classify: uses **highlightedWord**. */
  sentence?: string;
  options?: string[];
  answer?: number;
  explanation: string;
  /** Added dynamically in mixed quiz mode */
  categoryId?: CategoryId;
  categoryName?: string;
  level?: DifficultyLevel;
}

export interface CategoryData {
  id: CategoryId;
  name: string;
  accentHex: string;
  variable: boolean;
  shortDesc: string;
  definition: string;
  morphologyTraits: string[];
  types: CategorySubtype[];
  tips: string[];
  levels: Record<DifficultyLevel, QuizQuestion[]>;
}

export interface CategoryProgress {
  levels: Record<DifficultyLevel, number | null>;
  answered: number;
  correct: number;
}

export interface UserProgressState {
  xp: number;
  streak: number;
  bestStreak: number;
  totalAnswered: number;
  totalCorrect: number;
  mixedCompleted: number;
  badges: string[];
  progress: Record<CategoryId, CategoryProgress>;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  desc: string;
  iconName: 'sprout' | 'flame' | 'award' | 'layers' | 'anchor' | 'zap';
}

export interface SentenceTokenAnnotation {
  word: string;
  punctuationAfter?: string;
  punctuationBefore?: string;
  categoryId: CategoryId | 'pronombre';
  categoryLabel: string;
  variable: boolean;
  subtype: string;
  analysis: string;
}

export interface LabSentence {
  id: string;
  title: string;
  difficulty: 'Básico' | 'Intermedio' | 'Avanzado';
  tokens: SentenceTokenAnnotation[];
}

export type DayKey = 'lun' | 'mar' | 'mie' | 'jue' | 'vie' | 'sab' | 'dom';

export type GoalFrequency = 'daily' | 'weekly';

export interface StudyPlanState {
  goalFrequency: GoalFrequency;
  dailyGoalExercises: number;
  weeklyGoalExercises: number;
  remindersEnabled: boolean;
  scheduleByDay: Record<DayKey, CategoryId[]>;
  /** Maps YYYY-MM-DD to number of completed exercises that day */
  activityLog: Record<string, number>;
}

export type SessionMode = 'explore' | 'practice' | 'mixed' | 'lab' | 'planner';

export type SessionStatus = 'active' | 'completed';

export type AccessPreference = 'undecided' | 'guest' | 'google';

export interface StudySessionRecord {
  id: string;
  uid: string;
  status: SessionStatus;
  mode: SessionMode;
  exercisesCompleted: number;
  correctAnswers: number;
  xpEarned: number;
  categoriesPracticed: CategoryId[];
  activities: string[];
  lastActivitySummary: string;
  startedAtIso: string;
  updatedAtIso: string;
}

