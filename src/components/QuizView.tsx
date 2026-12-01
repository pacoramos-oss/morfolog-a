import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  RotateCcw,
  Trophy,
  XCircle
} from 'lucide-react';
import type {
  CategoryData,
  CategoryId,
  CategoryProgress,
  DifficultyLevel,
  QuizQuestion
} from '../types/morphology';
import {
  calculateXpGain,
  formatHighlightedSentenceParts,
  parseClickableSentence
} from '../utils/morphologyLogic';

interface QuizViewProps {
  mode: 'category' | 'mixed';
  category: CategoryData | null;
  level: DifficultyLevel;
  questions: QuizQuestion[];
  categoryProgress: CategoryProgress | null;
  onChangeLevel: (lvl: DifficultyLevel) => void;
  onAnswerRecorded: (
    categoryId: CategoryId | undefined,
    isCorrect: boolean,
    xpGain: number
  ) => void;
  onQuizCompleted: (mode: 'category' | 'mixed', level: DifficultyLevel, accuracyPct: number) => void;
  onRestartMixed: () => void;
  onOpenLearn: (catId: CategoryId) => void;
  onBackHome: () => void;
}

const LEVEL_LABELS: Record<DifficultyLevel, string> = {
  1: 'Básico',
  2: 'Intermedio',
  3: 'Avanzado'
};

const TYPE_LABELS: Record<QuizQuestion['type'], string> = {
  choice: 'Opción múltiple',
  classify: 'Clasificación morfológica',
  sentence_click: 'Identifica la palabra en la oración'
};

export const QuizView: React.FC<QuizViewProps> = ({
  mode,
  category,
  level,
  questions,
  categoryProgress,
  onChangeLevel,
  onAnswerRecorded,
  onQuizCompleted,
  onRestartMixed,
  onOpenLearn,
  onBackHome
}) => {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [clickedWordIdx, setClickedWordIdx] = useState<number | null>(null);
  const [isCorrectAnswer, setIsCorrectAnswer] = useState<boolean | null>(null);
  const [finished, setFinished] = useState(false);

  const resetLocalQuizState = () => {
    setIndex(0);
    setScore(0);
    setXpEarned(0);
    setSelectedOption(null);
    setClickedWordIdx(null);
    setIsCorrectAnswer(null);
    setFinished(false);
  };

  const handleSwitchLevel = (lvl: DifficultyLevel) => {
    resetLocalQuizState();
    onChangeLevel(lvl);
  };

  if (finished) {
    const total = questions.length;
    const pct = total > 0 ? Math.round((score / total) * 100) : 0;
    const passed = pct >= 60;

    let heading = '¡Buen trabajo!';
    if (pct === 100) heading = 'Puntuación perfecta';
    else if (!passed) heading = 'Sigue practicando';

    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div
          data-testid="quiz-summary"
          className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 text-center space-y-6"
        >
          <div className="mx-auto w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
            <Trophy className="w-7 h-7" />
          </div>

          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500">
              {mode === 'category' && category
                ? `${category.name} · Nivel ${level} (${LEVEL_LABELS[level]})`
                : 'Reto Mixto Global'}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              {heading}
            </h1>
            <p className="text-sm text-slate-600">
              {passed
                ? 'Has superado este bloque con solvencia.'
                : 'Necesitas al menos un 60% para dar por superado el nivel.'}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
              <strong className="block font-mono text-xl font-semibold text-slate-900 tabular-nums">
                {score}/{total}
              </strong>
              <span className="text-xs text-slate-500">Aciertos</span>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
              <strong className="block font-mono text-xl font-semibold text-slate-900 tabular-nums">
                {pct}%
              </strong>
              <span className="text-xs text-slate-500">Precisión</span>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
              <strong className="block font-mono text-xl font-semibold text-indigo-700 tabular-nums">
                +{xpEarned} XP
              </strong>
              <span className="text-xs text-slate-500">Ganados</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                if (mode === 'mixed') {
                  resetLocalQuizState();
                  onRestartMixed();
                } else {
                  resetLocalQuizState();
                }
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Repetir
            </button>

            {mode === 'category' && level < 3 && (
              <button
                type="button"
                onClick={() => handleSwitchLevel((level + 1) as DifficultyLevel)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-xl transition-colors cursor-pointer"
              >
                Siguiente nivel (Nivel {level + 1})
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
            >
              Volver a categorías
            </button>
          </div>
        </div>
      </div>
    );
  }

  const question = questions[index];
  if (!question) return null;

  const hasAnswered = isCorrectAnswer !== null;
  const progressPct = Math.round((index / questions.length) * 100);
  const parsedClick =
    question.type === 'sentence_click' && question.sentence
      ? parseClickableSentence(question.sentence)
      : null;

  const submitAnswer = (correct: boolean) => {
    setIsCorrectAnswer(correct);
    const gain = calculateXpGain(mode, level, correct);
    if (correct) {
      setScore(prev => prev + 1);
      setXpEarned(prev => prev + gain);
    }
    const targetCatId = mode === 'category' ? category?.id : question.categoryId;
    onAnswerRecorded(targetCatId, correct, gain);
  };

  const handleSelectOption = (optIdx: number) => {
    if (hasAnswered) return;
    setSelectedOption(optIdx);
    submitAnswer(optIdx === question.answer);
  };

  const handleClickWord = (wordIdx: number) => {
    if (hasAnswered || !parsedClick) return;
    setClickedWordIdx(wordIdx);
    submitAnswer(wordIdx === parsedClick.targetIdx);
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      const pct = Math.round((score / questions.length) * 100);
      onQuizCompleted(mode, level, pct);
      setFinished(true);
    } else {
      setIndex(prev => prev + 1);
      setSelectedOption(null);
      setClickedWordIdx(null);
      setIsCorrectAnswer(null);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a categorías
        </button>

        {mode === 'category' && category ? (
          <button
            type="button"
            onClick={() => onOpenLearn(category.id)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-indigo-700" />
            Repasar teoría
          </button>
        ) : (
          <span className="text-xs font-medium text-slate-500">
            Reto Mixto · {question.categoryName} · Nivel {question.level}
          </span>
        )}
      </div>

      {/* Level Selector Tabs in Category Mode */}
      {mode === 'category' && categoryProgress && (
        <div
          role="tablist"
          aria-label="Niveles de dificultad"
          className="grid grid-cols-3 gap-2.5"
        >
          {([1, 2, 3] as DifficultyLevel[]).map(lvl => {
            const best = categoryProgress.levels[lvl];
            const active = level === lvl;
            return (
              <button
                key={lvl}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSwitchLevel(lvl)}
                className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-indigo-50/80 border-indigo-500 text-slate-900'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="block text-sm font-semibold">
                  Nivel {lvl} · {LEVEL_LABELS[lvl]}
                </span>
                <span className="block text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                  {best !== null ? `Mejor: ${best}%` : 'Sin completar'}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Question Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>
              {mode === 'category' && category ? category.name : 'Reto Mixto'} ·{' '}
              {TYPE_LABELS[question.type]}
            </span>
            <span className="font-mono tabular-nums">
              Pregunta {index + 1} de {questions.length}
            </span>
          </div>

          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
          {question.prompt}
        </h2>

        {/* Sentence Display */}
        {question.type === 'sentence_click' && parsedClick && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-center leading-loose text-lg">
            {parsedClick.tokens.map(token => {
              const isTarget = token.idx === parsedClick.targetIdx;
              const isSelectedWrong =
                hasAnswered && clickedWordIdx === token.idx && !isTarget;
              const showCorrect = hasAnswered && isTarget;

              let chipClass =
                'bg-white border-slate-300 text-slate-900 hover:border-indigo-500 hover:bg-indigo-50';
              if (showCorrect) {
                chipClass = 'bg-emerald-50 border-emerald-600 text-emerald-900 font-semibold';
              } else if (isSelectedWrong) {
                chipClass = 'bg-rose-50 border-rose-600 text-rose-900';
              }

              return (
                <React.Fragment key={token.idx}>
                  {token.prefix && <span>{token.prefix}</span>}
                  <button
                    type="button"
                    disabled={hasAnswered}
                    onClick={() => handleClickWord(token.idx)}
                    className={`inline-block px-2.5 py-1 mx-0.5 rounded-lg border text-base sm:text-lg transition-colors cursor-pointer disabled:cursor-default ${chipClass}`}
                  >
                    {token.word}
                  </button>
                  {token.suffix && <span>{token.suffix}</span>}{' '}
                </React.Fragment>
              );
            })}
          </div>
        )}

        {question.type !== 'sentence_click' && question.sentence && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-center text-lg text-slate-800">
            {formatHighlightedSentenceParts(question.sentence).map((seg, i) =>
              seg.highlighted ? (
                <strong
                  key={i}
                  className="font-semibold px-2 py-0.5 rounded bg-indigo-100 text-indigo-900"
                >
                  {seg.text}
                </strong>
              ) : (
                <span key={i}>{seg.text}</span>
              )
            )}
          </div>
        )}

        {/* Multiple Choice / Classify Options */}
        {question.type !== 'sentence_click' && question.options && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {question.options.map((opt, optIdx) => {
              const letters = ['A', 'B', 'C', 'D'];
              const isRightOpt = optIdx === question.answer;
              const isChosenWrong =
                hasAnswered && selectedOption === optIdx && !isRightOpt;

              let btnStyle =
                'bg-slate-50 border-slate-200 text-slate-800 hover:border-indigo-400 hover:bg-indigo-50/50';
              let badgeStyle = 'bg-white border-slate-300 text-slate-700';

              if (hasAnswered && isRightOpt) {
                btnStyle = 'bg-emerald-50 border-emerald-600 text-emerald-950';
                badgeStyle = 'bg-emerald-600 border-emerald-600 text-white';
              } else if (isChosenWrong) {
                btnStyle = 'bg-rose-50 border-rose-600 text-rose-950';
                badgeStyle = 'bg-rose-600 border-rose-600 text-white';
              }

              return (
                <button
                  key={optIdx}
                  type="button"
                  disabled={hasAnswered}
                  onClick={() => handleSelectOption(optIdx)}
                  className={`flex items-center gap-3 p-4 rounded-xl border text-left text-sm sm:text-base font-medium transition-colors cursor-pointer disabled:cursor-default ${btnStyle}`}
                >
                  <span
                    className={`w-7 h-7 rounded-lg border text-xs font-bold flex items-center justify-center shrink-0 ${badgeStyle}`}
                  >
                    {letters[optIdx]}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Immediate Pedagogical Feedback */}
        {hasAnswered && (
          <div
            role="status"
            data-testid="quiz-feedback"
            className={`rounded-xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              isCorrectAnswer
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-rose-50 border-rose-200 text-rose-950'
            }`}
          >
            <div className="flex items-start gap-3">
              {isCorrectAnswer ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <p className="font-semibold text-sm sm:text-base">
                  {isCorrectAnswer ? '¡Correcto!' : 'No exactamente'}
                </p>
                <p className="text-sm leading-relaxed opacity-90">{question.explanation}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleNext}
              className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isCorrectAnswer
                  ? 'bg-emerald-700 hover:bg-emerald-800'
                  : 'bg-slate-900 hover:bg-slate-800'
              }`}
            >
              {index + 1 >= questions.length ? 'Ver resultados' : 'Siguiente'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
