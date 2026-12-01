import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, FileDown, Lightbulb, Printer, Target } from 'lucide-react';
import type { CategoryData, CategoryId } from '../types/morphology';
import { formatHighlightedSentenceParts } from '../utils/morphologyLogic';

interface LearnViewProps {
  category: CategoryData;
  allCategories: CategoryData[];
  onSelectCategory: (catId: CategoryId) => void;
  onBack: () => void;
  onPractice: (catId: CategoryId) => void;
  onDownloadPdf: (cat: CategoryData) => string;
}

export const LearnView: React.FC<LearnViewProps> = ({
  category,
  allCategories,
  onSelectCategory,
  onBack,
  onPractice,
  onDownloadPdf
}) => {
  const [pdfConfirmation, setPdfConfirmation] = useState<string | null>(null);

  const handleDownloadPdf = () => {
    const filename = onDownloadPdf(category);
    setPdfConfirmation(`Ficha descargada: ${filename}`);
    window.setTimeout(() => {
      setPdfConfirmation(prev => (prev === `Ficha descargada: ${filename}` ? null : prev));
    }, 4500);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8">
      {/* Action Bar (hidden when printing) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver a categorías
          </button>

          <label htmlFor="learn-cat-select" className="sr-only">
            Cambiar categoría gramatical
          </label>
          <select
            id="learn-cat-select"
            value={category.id}
            onChange={e => {
              setPdfConfirmation(null);
              onSelectCategory(e.target.value as CategoryId);
            }}
            className="px-3.5 py-2 text-sm font-semibold text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-2 focus:outline-indigo-600 cursor-pointer"
          >
            {allCategories.map(c => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={handleDownloadPdf}
            data-testid="download-pdf-btn"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            <FileDown className="w-4 h-4 text-indigo-700" />
            Descargar PDF
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-4 h-4 text-slate-600" />
            Imprimir
          </button>
          <button
            type="button"
            onClick={() => onPractice(category.id)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            <Target className="w-4 h-4" />
            Practicar {category.name}
          </button>
        </div>
      </div>

      {pdfConfirmation && (
        <div
          role="status"
          data-testid="pdf-confirmation"
          className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-900 flex items-center gap-2.5 print:hidden"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{pdfConfirmation}</span>
        </div>
      )}

      {/* Printable Educational Study Sheet */}
      <article className="space-y-8 print:space-y-6">
        {/* Category Header & Definition */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="w-3 h-9 rounded-full shrink-0"
                style={{ backgroundColor: category.accentHex }}
              />
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Ficha de morfología · Primaria ·{' '}
                  {category.variable ? 'Palabra variable' : 'Palabra invariable'}
                </p>
                <h1 className="font-display text-3xl font-bold text-slate-900">
                  {category.name}
                </h1>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">Definición</h2>
            <p className="text-base text-slate-700 leading-relaxed max-w-3xl">
              {category.definition}
            </p>
          </div>

          <div className="pt-2">
            <h3 className="text-sm font-semibold text-slate-800 mb-2">Rasgos morfológicos clave</h3>
            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {category.morphologyTraits.map(trait => (
                <li
                  key={trait}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-700"
                >
                  {trait}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Subtypes & Examples */}
        <section className="space-y-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Tipos y ejemplos
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Observa cómo funcionan las palabras destacadas dentro de cada oración.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {category.types.map(subtype => {
              const segments = formatHighlightedSentenceParts(subtype.example);
              return (
                <div
                  key={subtype.name}
                  className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <h3
                      className="font-display text-lg font-bold"
                      style={{ color: category.accentHex }}
                    >
                      {subtype.name}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{subtype.desc}</p>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800">
                    <span className="text-xs font-semibold text-slate-500 block mb-1">
                      Ejemplo en contexto
                    </span>
                    <p className="leading-relaxed">
                      {segments.map((seg, i) =>
                        seg.highlighted ? (
                          <strong
                            key={i}
                            className="font-semibold px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-900"
                          >
                            {seg.text}
                          </strong>
                        ) : (
                          <span key={i}>{seg.text}</span>
                        )
                      )}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Tips Box */}
        <section className="rounded-2xl bg-amber-50/70 border border-amber-200 p-6 space-y-3">
          <div className="flex items-center gap-2 text-amber-900">
            <Lightbulb className="w-5 h-5 text-amber-700 shrink-0" />
            <h2 className="font-display text-lg font-bold">Trucos para no confundirse</h2>
          </div>
          <ul className="space-y-2 text-sm text-amber-950 leading-relaxed list-disc pl-5">
            {category.tips.map(tip => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </section>
      </article>
    </div>
  );
};
