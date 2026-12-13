import React, {useEffect, useMemo, useState} from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Loader2,
  Send,
} from 'lucide-react';
import {AXIS_META, DIFFICULTY_TIER_META, getCargoById} from '../data/normativa';
import type {CargoId, SimulacroAttemptItem} from '../types/domain';
import {StimulusSupportVisual} from './StimulusSupportVisual';

interface ActiveSimulacroProps {
  cargoId: CargoId;
  testFocusLabel?: string;
  difficultyLabel?: string;
  initialItems: SimulacroAttemptItem[];
  onFinish: (finalItems: SimulacroAttemptItem[], durationSeconds: number) => Promise<void> | void;
  onCancel: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const ActiveSimulacro: React.FC<ActiveSimulacroProps> = ({
  cargoId,
  testFocusLabel,
  difficultyLabel,
  initialItems,
  onFinish,
  onCancel,
}) => {
  const cargo = getCargoById(cargoId);
  const [items, setItems] = useState<SimulacroAttemptItem[]>(initialItems);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [confirmFinishOpen, setConfirmFinishOpen] = useState(false);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    // Prefetch results view chunk so finishing on the last question opens immediately
    import('./SimulacroResultsView').catch(() => {});
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, [currentIndex]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'Escape' && confirmFinishOpen && !isSubmitting) {
        setConfirmFinishOpen(false);
        return;
      }

      if (confirmFinishOpen || confirmCancelOpen || isSubmitting) return;

      const key = e.key.toUpperCase();
      if (key === '1' || key === 'A') {
        setItems((prev) =>
          prev.map((item, idx) => (idx === currentIndex ? {...item, selectedIndex: 0} : item))
        );
      } else if (key === '2' || key === 'B') {
        setItems((prev) =>
          prev.map((item, idx) => (idx === currentIndex ? {...item, selectedIndex: 1} : item))
        );
      } else if (key === '3' || key === 'C') {
        setItems((prev) =>
          prev.map((item, idx) => (idx === currentIndex ? {...item, selectedIndex: 2} : item))
        );
      } else if (key === '4' || key === 'D') {
        setItems((prev) =>
          prev.map((item, idx) => (idx === currentIndex ? {...item, selectedIndex: 3} : item))
        );
      } else if (e.key === 'ArrowRight') {
        setCurrentIndex((i) => Math.min(items.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setCurrentIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentIndex, items.length, confirmFinishOpen, confirmCancelOpen, isSubmitting]);

  const currentItem = items[currentIndex];
  const answeredCount = useMemo(
    () => items.filter((item) => item.selectedIndex !== null).length,
    [items]
  );
  const unansweredCount = items.length - answeredCount;
  const flaggedCount = useMemo(() => items.filter((item) => item.flagged).length, [items]);
  const firstUnansweredIndex = useMemo(
    () => items.findIndex((item) => item.selectedIndex === null),
    [items]
  );
  const isLastQuestion = currentIndex === items.length - 1;

  const formatDuration = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleSelectOption = (optionIndex: number) => {
    if (isSubmitting) return;
    setItems((prev) =>
      prev.map((item, idx) =>
        idx === currentIndex ? {...item, selectedIndex: optionIndex} : item
      )
    );
  };

  const handleToggleFlag = () => {
    if (isSubmitting) return;
    setItems((prev) =>
      prev.map((item, idx) =>
        idx === currentIndex ? {...item, flagged: !item.flagged} : item
      )
    );
  };

  const executeFinish = async () => {
    if (isSubmitting) return;
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      await onFinish(items, elapsedSeconds);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Ocurrió un inconveniente al finalizar. Intenta nuevamente.'
      );
      setIsSubmitting(false);
    }
  };

  const handleAttemptSubmit = () => {
    if (isSubmitting) return;
    if (unansweredCount > 0 && !confirmFinishOpen) {
      setConfirmFinishOpen(true);
      return;
    }
    void executeFinish();
  };

  if (!currentItem) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-[#E6E0D8] bg-[#FFFDFB] p-8 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-[#BA5163]" />
          <h1 className="mt-3 font-editorial text-xl font-semibold text-[#232A3B]">
            No hay reactivos cargados en esta sesión
          </h1>
          <p className="mt-2 text-xs text-slate-600">
            Regresa a tu panel para configurar e iniciar un nuevo simulacro.
          </p>
          <button
            type="button"
            onClick={onCancel}
            className="mt-5 rounded-lg bg-[#5D6FB3] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4B5C9E]"
          >
            Volver al panel
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Top Exam Control Strip */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#E6E0D8] bg-[#FFFDFB] px-5 py-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-mono text-slate-500">
            {cargo.title}
            {testFocusLabel ? ` · ${testFocusLabel}` : ''}
            {difficultyLabel ? ` · ${difficultyLabel}` : ''} · Umbral {cargo.thresholdScore},00 ·
            Reactivo {currentIndex + 1} de {items.length}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-[#232A3B]">
              {AXIS_META[currentItem.axis].label} · {currentItem.cognitiveLevel}
            </p>
            {(() => {
              const tier = currentItem.difficulty || 'medio';
              const meta = DIFFICULTY_TIER_META[tier];
              return (
                <span
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${meta.badgeBg} ${meta.badgeText} ${meta.badgeBorder}`}
                >
                  {meta.label}
                </span>
              );
            })()}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8E0F7] bg-[#F2F5FD] px-3 py-2 font-mono text-xs font-semibold tabular-nums text-[#2C3768]">
            <Clock className="h-3.5 w-3.5 text-[#5D6FB3]" />
            <span>{formatDuration(elapsedSeconds)}</span>
            <span className="text-[#99A5D1]">·</span>
            <span className="text-slate-600">
              {answeredCount}/{items.length} respondidas
            </span>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleToggleFlag}
            aria-pressed={currentItem.flagged}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap disabled:opacity-60 ${
              currentItem.flagged
                ? 'border-[#F2D399] bg-[#FEF6E6] text-[#7A4E16]'
                : 'border-[#DBD3C8] bg-[#FFFDFB] text-slate-700 hover:bg-[#FAF6EE]'
            }`}
          >
            <Flag className="h-3.5 w-3.5" />
            <span>{currentItem.flagged ? 'Marcada' : 'Marcar revisión'}</span>
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleAttemptSubmit}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#5D6FB3] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#4B5C9E] whitespace-nowrap disabled:opacity-60"
          >
            {isSubmitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            <span>{isSubmitting ? 'Finalizando...' : 'Finalizar simulacro'}</span>
          </button>
        </div>
      </div>

      {submitError && (
        <div
          role="alert"
          className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F2C9D0] bg-[#FDF0F2] px-5 py-3 text-xs text-[#8B2C3B]"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#BA5163]" />
            <span>{submitError}</span>
          </div>
          <button
            type="button"
            onClick={() => void executeFinish()}
            className="rounded-md bg-[#BA5163] px-3 py-1 font-semibold text-white hover:bg-[#9E3F50]"
          >
            Reintentar entrega
          </button>
        </div>
      )}

      {/* Main Split: Stimulus & Question */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Left: Reading / Quantitative Stimulus */}
        <article className="rounded-xl border border-[#E6E0D8] bg-[#FFFDFB] p-6 sm:p-7 lg:col-span-6">
          <div className="border-b border-[#E6E0D8] pb-3.5">
            <p className="text-xs font-mono text-slate-500">
              {currentItem.normativeRef} · ID {currentItem.questionId}
            </p>
            {currentItem.stimulus.title && (
              <h2 className="mt-1.5 font-editorial text-xl font-semibold text-[#232A3B]">
                {currentItem.stimulus.title}
              </h2>
            )}
            {currentItem.stimulus.source && (
              <p className="mt-1 text-xs italic text-slate-500">
                Fuente: {currentItem.stimulus.source}
              </p>
            )}
          </div>

          <div className="mt-5 max-w-[68ch] space-y-4 text-[15px] leading-[1.72] text-slate-800">
            {currentItem.stimulus.paragraphs?.map((paragraph, pIdx) => (
              <p key={pIdx}>{paragraph}</p>
            ))}
          </div>

          <StimulusSupportVisual stimulus={currentItem.stimulus} />
        </article>

        {/* Right: Question Stem, 4 Options & Navigation */}
        <section className="flex flex-col justify-between gap-6 lg:col-span-6">
          <div className="rounded-xl border border-[#E6E0D8] bg-[#FFFDFB] p-6 sm:p-7">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-mono font-semibold text-[#5D6FB3]">
                Pregunta {currentIndex + 1} de {items.length}
              </p>
              {isLastQuestion && (
                <span className="rounded-md border border-[#BCEAD5] bg-[#EEFBF4] px-2 py-0.5 text-[11px] font-semibold text-[#1D5E43]">
                  Última pregunta
                </span>
              )}
            </div>
            <h3 className="mt-2 text-base font-semibold leading-relaxed text-[#232A3B]">
              {currentItem.prompt}
            </h3>

            <div className="mt-5 space-y-3" role="radiogroup" aria-label="Opciones de respuesta">
              {currentItem.options.map((optionText, optIdx) => {
                const isSelected = currentItem.selectedIndex === optIdx;
                return (
                  <button
                    key={optIdx}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={isSubmitting}
                    onClick={() => handleSelectOption(optIdx)}
                    className={`flex w-full items-start gap-3.5 rounded-lg border p-4 text-left text-sm leading-relaxed transition-colors disabled:opacity-70 ${
                      isSelected
                        ? 'border-[#7E8CE0] bg-[#EEF1FC] text-[#232A3B] ring-1 ring-[#7E8CE0]'
                        : 'border-[#E6E0D8] bg-[#FFFDFB] text-slate-800 hover:border-[#CBC4B8] hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-semibold ${
                        isSelected
                          ? 'bg-[#5D6FB3] text-white'
                          : 'border border-[#DBD3C8] bg-[#F6F3EC] text-slate-700'
                      }`}
                    >
                      {OPTION_LETTERS[optIdx]}
                    </span>
                    <span className="flex-1">{optionText}</span>
                  </button>
                );
              })}
            </div>

            {/* Prev / Next or Finish on Last Question */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6E0D8] pt-5">
              <button
                type="button"
                disabled={currentIndex === 0 || isSubmitting}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DBD3C8] bg-[#FFFDFB] px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-[#F5F1EA] disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Anterior</span>
              </button>

              {isLastQuestion ? (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleAttemptSubmit}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#2E8B63] px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#23714F] disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  <span>
                    {isSubmitting
                      ? 'Calificando y guardando...'
                      : 'Finalizar y ver resultados'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setCurrentIndex((i) => Math.min(items.length - 1, i + 1))}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#5D6FB3] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4B5C9E] disabled:opacity-40"
                >
                  <span>Siguiente</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Question Matrix Navigator */}
          <div className="rounded-xl border border-[#E6E0D8] bg-[#FFFDFB] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-slate-800">Mapa de preguntas</p>
              <p className="text-[11px] text-slate-500">
                Respondidas: {answeredCount} · Marcadas: {flaggedCount} · Pendientes:{' '}
                {unansweredCount} · Atajos: A–D / ← →
              </p>
            </div>
            <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-10">
              {items.map((it, idx) => {
                const isCurrent = idx === currentIndex;
                const isAnswered = it.selectedIndex !== null;
                return (
                  <button
                    key={it.questionId}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setCurrentIndex(idx)}
                    aria-label={`Ir a pregunta ${idx + 1}`}
                    className={`relative flex h-9 items-center justify-center rounded-md border font-mono text-xs font-semibold tabular-nums transition-colors ${
                      isCurrent
                        ? 'border-[#5D6FB3] bg-[#5D6FB3] text-white'
                        : it.flagged
                        ? 'border-[#F2D399] bg-[#FEF6E6] text-[#7A4E16]'
                        : isAnswered
                        ? 'border-[#BCEAD5] bg-[#E8F8F0] text-[#1D5E43]'
                        : 'border-[#E6E0D8] bg-[#FFFDFB] text-slate-500 hover:bg-[#FAF7F2]'
                    }`}
                  >
                    {idx + 1}
                    {it.flagged && !isCurrent && (
                      <span
                        aria-hidden="true"
                        className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[#C98A2E]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[#EFEAE2] pt-3">
              {confirmCancelOpen ? (
                <div className="flex w-full items-center justify-between gap-2 text-xs">
                  <span className="text-[#8B2C3B]">
                    ¿Abandonar esta sesión sin guardar resultados?
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmCancelOpen(false)}
                      className="rounded border border-[#DBD3C8] px-2.5 py-1 text-slate-700"
                    >
                      No
                    </button>
                    <button
                      type="button"
                      onClick={onCancel}
                      className="rounded bg-[#BA5163] px-2.5 py-1 font-semibold text-white"
                    >
                      Sí, salir
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setConfirmCancelOpen(true)}
                  className="text-xs font-medium text-slate-500 hover:text-[#9D3748] hover:underline disabled:opacity-50"
                >
                  Cancelar simulacro
                </button>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Centered Confirmation Modal for Unanswered Questions */}
      {confirmFinishOpen && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-finish-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#232A3B]/40 p-4 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E6E0D8] bg-[#FFFDFB] p-6 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F2D399] bg-[#FEF6E6]">
                <AlertCircle className="h-5 w-5 text-[#B37828]" />
              </div>
              <div>
                <h2
                  id="confirm-finish-title"
                  className="font-editorial text-lg font-semibold text-[#232A3B]"
                >
                  Confirmar entrega del simulacro
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#465066]">
                  Has respondido <strong>{answeredCount}</strong> de{' '}
                  <strong>{items.length}</strong> preguntas y tienes{' '}
                  <strong>{unansweredCount}</strong> sin responder
                  {flaggedCount > 0 ? ` (${flaggedCount} marcada(s) para revisión)` : ''}. Las
                  preguntas en blanco se califican como desacierto.
                </p>
              </div>
            </div>

            {submitError && (
              <p className="mt-3 rounded-lg border border-[#F2C9D0] bg-[#FDF0F2] px-3 py-2 text-xs text-[#8B2C3B]">
                {submitError}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
              {firstUnansweredIndex !== -1 && (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => {
                    setConfirmFinishOpen(false);
                    setCurrentIndex(firstUnansweredIndex);
                  }}
                  className="rounded-lg border border-[#D8E0F7] bg-[#F2F5FD] px-3 py-2 text-xs font-semibold text-[#28336B] hover:bg-[#E7ECFB] disabled:opacity-50"
                >
                  Ir a pregunta {firstUnansweredIndex + 1}
                </button>
              )}
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setConfirmFinishOpen(false)}
                className="rounded-lg border border-[#DBD3C8] bg-[#FFFDFB] px-3.5 py-2 text-xs font-semibold text-[#465066] hover:bg-[#F5F1EA] disabled:opacity-50"
              >
                Seguir respondiendo
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void executeFinish()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#2E8B63] px-4 py-2 text-xs font-semibold text-white hover:bg-[#23714F] disabled:opacity-60"
              >
                {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{isSubmitting ? 'Entregando...' : 'Entregar definitivamente'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
