import React from 'react';

export type AppView = 'home' | 'learn' | 'practice' | 'mixed' | 'lab' | 'planner' | 'progress';

interface NavbarProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onStartMixed: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, onNavigate, onStartMixed }) => {
  const navItems: { id: AppView; label: string }[] = [
    { id: 'home', label: 'Categorías' },
    { id: 'lab', label: 'Laboratorio' },
    { id: 'planner', label: 'Plan de Estudio' },
    { id: 'progress', label: 'Mi Progreso' }
  ];

  const isCategoriesActive =
    currentView === 'home' || currentView === 'learn' || currentView === 'practice';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 print:hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-element Brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-indigo-700 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600 rounded"
        >
          MorfoLab
        </button>

        {/* Zone 2 (Desktop): Clean single-line text navigation links */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-6 py-1"
        >
          {navItems.map(item => {
            const active =
              item.id === 'home' ? isCategoriesActive : currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600 rounded ${
                  active
                    ? 'text-indigo-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-indigo-600 rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onStartMixed}
            className="px-4 py-2 text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Reto Mixto
          </button>
        </div>
      </div>

      {/* Mobile navigation strip (compact, under 15% sticky height cap) */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden border-t border-slate-100 px-4 h-10 flex items-center justify-between gap-2"
      >
        {navItems.map(item => {
          const active =
            item.id === 'home' ? isCategoriesActive : currentView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'text-indigo-700 font-semibold underline underline-offset-4 decoration-2'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
