import React, { useState } from 'react';
import { BookOpen, CheckCircle2, HelpCircle, Search, XCircle } from 'lucide-react';
import { CATEGORIES } from '../data/morphologyData';
import { LAB_SENTENCES } from '../data/sentenceLabData';
import type { CategoryId } from '../types/morphology';

interface SentenceLabViewProps {
  onOpenLearn: (catId: CategoryId) => void;
  onLabActivity?: (summary: string, categoryId?: CategoryId) => void;
}

type LabMode = 'explore' | 'quiz';

export const SentenceLabView: React.FC<SentenceLabViewProps> = ({
  onOpenLearn,
  onLabActivity
}) => {
  const [sentenceId, setSentenceId] = useState(LAB_SENTENCES[0].id);
  const [selectedWordIdx, setSelectedWordIdx] = useState<number>(0);
  const [labMode, setLabMode] = useState<LabMode>('explore');
  const [guessedCategory, setGuessedCategory] = useState<CategoryId | null>(null);

  const sentence = LAB_SENTENCES.find(s => s.id === sentenceId) ?? LAB_SENTENCES[0];
  const activeToken = sentence.tokens[selectedWordIdx] ?? sentence.tokens[0];
  const categoryObj = CATEGORIES.find(c => c.id === activeToken.categoryId);

  const handleSelectSentence = (id: string) => {
    setSentenceId(id);
    setSelectedWordIdx(0);
    setGuessedCategory(null);
    const chosen = LAB_SENTENCES.find(s => s.id === id);
    if (chosen) {
      onLabActivity?.(`Laboratorio de oraciones: «${chosen.title}»`);
    }
  };

  const handleSelectWord = (idx: number) => {
    setSelectedWordIdx(idx);
    setGuessedCategory(null);
    const tok = sentence.tokens[idx];
    if (tok && labMode === 'explore') {
      const catId = CATEGORIES.some(c => c.id === tok.categoryId)
        ? (tok.categoryId as CategoryId)
        : undefined;
      onLabActivity?.(
        `Laboratorio de oraciones: analizó «${tok.word}» (${tok.categoryLabel})`,
        catId
      );
    }
  };

  const isGuessCorrect =
    guessedCategory !== null && guessedCategory === activeToken.categoryId;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900">
            Laboratorio de oraciones
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Pulsa sobre cualquier palabra para descubrir su categoría gramatical y su análisis morfológico completo.
          </p>
        </div>

        {/* Mode Switcher */}
        <div
          role="group"
          aria-label="Modo del laboratorio"
          className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl self-start sm:self-auto"
        >
          <button
            type="button"
            onClick={() => {
              setLabMode('explore');
              setGuessedCategory(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              labMode === 'explore'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            Explorar análisis
          </button>
          <button
            type="button"
            onClick={() => {
              setLabMode('quiz');
              setGuessedCategory(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              labMode === 'quiz'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            Autoevaluación
          </button>
        </div>
      </div>

      {/* Two-Zone Sandbox Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Zone: Interactive Sentence Stage */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            {LAB_SENTENCES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => handleSelectSentence(s.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                  s.id === sentence.id
                    ? 'bg-indigo-50 border-indigo-500 text-indigo-900'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                }`}
              >
                {idx + 1}. {s.title}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-500">
              Nivel {sentence.difficulty} · Selecciona una palabra
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 leading-loose">
              <div className="flex flex-wrap items-baseline gap-y-2 gap-x-1.5 text-xl sm:text-2xl">
                {sentence.tokens.map((tok, idx) => {
                  const selected = idx === selectedWordIdx;
                  const catAccent = CATEGORIES.find(c => c.id === tok.categoryId)?.accentHex;

                  return (
                    <span key={idx} className="inline-flex items-baseline">
                      {tok.punctuationBefore && <span>{tok.punctuationBefore}</span>}
                      <button
                        type="button"
                        onClick={() => handleSelectWord(idx)}
                        style={
                          selected && labMode === 'explore' && catAccent
                            ? { borderColor: catAccent, backgroundColor: '#EEF2FF' }
                            : undefined
                        }
                        className={`px-2.5 py-1 rounded-lg border text-lg sm:text-xl font-medium transition-all cursor-pointer ${
                          selected
                            ? 'bg-indigo-50 border-indigo-600 text-indigo-950 font-semibold'
                            : 'bg-white border-slate-200 text-slate-800 hover:border-slate-400'
                        }`}
                      >
                        {tok.word}
                      </button>
                      {tok.punctuationAfter && (
                        <span className="text-slate-700 ml-0.5">{tok.punctuationAfter}</span>
                      )}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-500">
            Consejo: fíjate en cómo cambian algunas palabras según el contexto (por ejemplo, «mañana» puede ser adverbio o sustantivo).
          </p>
        </section>

        {/* Right Zone: Morphological Inspection Deck */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs font-medium text-slate-500">Palabra seleccionada</p>
              <h2 className="font-display text-2xl font-bold text-slate-900 mt-0.5">
                «{activeToken.word}»
              </h2>
            </div>
            {labMode === 'explore' && (
              <span className="text-xs font-semibold text-slate-600">
                {activeToken.variable ? 'Palabra variable' : 'Palabra invariable'}
              </span>
            )}
          </div>

          {labMode === 'explore' ? (
            <div className="space-y-4" data-testid="lab-inspection-panel">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                  <span className="block text-xs text-slate-500">Categoría</span>
                  <strong
                    className="block text-base font-bold mt-0.5"
                    style={{ color: categoryObj?.accentHex ?? '#1e293b' }}
                  >
                    {activeToken.categoryLabel}
                  </strong>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                  <span className="block text-xs text-slate-500">Subtipo</span>
                  <strong className="block text-sm font-semibold text-slate-800 mt-0.5">
                    {activeToken.subtype}
                  </strong>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1">
                <span className="block text-xs font-semibold text-slate-500">
                  Explicación morfológica
                </span>
                <p className="text-sm text-slate-700 leading-relaxed">{activeToken.analysis}</p>
              </div>

              {categoryObj && (
                <button
                  type="button"
                  onClick={() => onOpenLearn(categoryObj.id)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-colors cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  Repasar teoría de {categoryObj.name}
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm font-medium text-slate-700">
                ¿A qué categoría gramatical pertenece «{activeToken.word}» en esta oración?
              </p>

              <div className="grid grid-cols-2 gap-2">
                {CATEGORIES.map(cat => {
                  const chosen = guessedCategory === cat.id;
                  const isCorrectCat = activeToken.categoryId === cat.id;
                  let style =
                    'bg-slate-50 border-slate-200 text-slate-800 hover:border-indigo-400';
                  if (guessedCategory !== null) {
                    if (isCorrectCat) {
                      style = 'bg-emerald-50 border-emerald-600 text-emerald-950 font-semibold';
                    } else if (chosen) {
                      style = 'bg-rose-50 border-rose-600 text-rose-950';
                    }
                  }

                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setGuessedCategory(cat.id);
                        const ok = activeToken.categoryId === cat.id;
                        const catId = CATEGORIES.some(c => c.id === activeToken.categoryId)
                          ? (activeToken.categoryId as CategoryId)
                          : undefined;
                        onLabActivity?.(
                          `Autoevaluación en laboratorio: «${activeToken.word}» (${ok ? 'acierto' : 'repaso'})`,
                          catId
                        );
                      }}
                      className={`px-3 py-2 text-sm font-medium rounded-xl border text-left transition-colors cursor-pointer ${style}`}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>

              {guessedCategory !== null && (
                <div
                  role="status"
                  className={`rounded-xl border p-3.5 text-sm flex items-start gap-2.5 ${
                    isGuessCorrect
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-rose-50 border-rose-200 text-rose-950'
                  }`}
                >
                  {isGuessCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="font-semibold">
                      {isGuessCorrect
                        ? `¡Exacto! Es ${activeToken.categoryLabel.toLowerCase()}.`
                        : `Es ${activeToken.categoryLabel.toLowerCase()} (${activeToken.subtype}).`}
                    </p>
                    <p className="mt-1 opacity-90">{activeToken.analysis}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
