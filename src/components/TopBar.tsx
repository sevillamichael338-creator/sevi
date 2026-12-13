import React from 'react';

export type AppRoute = 'access' | 'tutor' | 'evaluado' | 'simulacro' | 'results';

interface TopBarProps {
  currentRoute: AppRoute;
  activeRoleLabel: string | null;
  onNavigateHome: () => void;
  onOpenNormativa: () => void;
  onOpenPresentation: () => void;
  onOpenPrivacyPolicy: () => void;
  onSwitchToTutor: () => void;
  onSwitchToEvaluado: () => void;
  onLogout: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentRoute,
  activeRoleLabel,
  onNavigateHome,
  onOpenNormativa,
  onOpenPresentation,
  onOpenPrivacyPolicy,
  onSwitchToTutor,
  onSwitchToEvaluado,
  onLogout,
}) => {
  const isExamRunning = currentRoute === 'simulacro';

  return (
    <header className="sticky top-0 z-30 border-b border-[#E6E0D8] bg-[#FFFDFB]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => {
            if (!isExamRunning) onNavigateHome();
          }}
          disabled={isExamRunning}
          className="font-editorial text-left text-base font-semibold tracking-tight text-[#232A3B] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5D6FB3] disabled:cursor-default sm:text-lg"
        >
          Consultoría Miguel Sevilla
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-5 text-sm font-medium text-[#5E687E]"
        >
          <button
            type="button"
            disabled={isExamRunning}
            onClick={onNavigateHome}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#232A3B] hover:underline underline-offset-4 disabled:opacity-40 disabled:pointer-events-none ${
              currentRoute === 'access' ? 'text-[#232A3B] underline' : ''
            }`}
          >
            Inicio
          </button>
          <button
            type="button"
            disabled={isExamRunning}
            onClick={onSwitchToEvaluado}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#232A3B] hover:underline underline-offset-4 disabled:opacity-40 disabled:pointer-events-none ${
              currentRoute === 'evaluado' || currentRoute === 'results'
                ? 'text-[#232A3B] underline'
                : ''
            }`}
          >
            Evaluado
          </button>
          <button
            type="button"
            disabled={isExamRunning}
            onClick={onSwitchToTutor}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#232A3B] hover:underline underline-offset-4 disabled:opacity-40 disabled:pointer-events-none ${
              currentRoute === 'tutor' ? 'text-[#232A3B] underline' : ''
            }`}
          >
            Tutoría
          </button>
          <button
            type="button"
            onClick={onOpenPresentation}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#232A3B] hover:underline underline-offset-4"
          >
            Presentación
          </button>
          <button
            type="button"
            onClick={onOpenNormativa}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#232A3B] hover:underline underline-offset-4"
          >
            Normatividad
          </button>
          <button
            type="button"
            onClick={onOpenPrivacyPolicy}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#232A3B] hover:underline underline-offset-4"
          >
            Datos Personales
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          {activeRoleLabel && !isExamRunning ? (
            <button
              type="button"
              onClick={onLogout}
              className="rounded-lg border border-[#DBD3C8] bg-[#FFFDFB] px-4 py-2 text-xs font-semibold text-[#232A3B] transition-colors hover:bg-[#F5F1EA] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5D6FB3]"
            >
              Cerrar sesión
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenNormativa}
              className="rounded-lg bg-[#5D6FB3] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#4B5C9E] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5D6FB3]"
            >
              Guía CNSC
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
