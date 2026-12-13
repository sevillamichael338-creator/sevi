import React, {useMemo, useState} from 'react';
import {AlertCircle, ArrowLeft, CheckCircle2, Flag} from 'lucide-react';
import type {DifficultyTier, Evaluado, LevelBreakdown, SimulacroRecord} from '../types/domain';
import {AXIS_META, DIFFICULTY_TIER_META} from '../data/normativa';
import {StimulusSupportVisual} from './StimulusSupportVisual';

interface SimulacroResultsViewProps {
  simulacro: SimulacroRecord;
  evaluado: Evaluado;
  onBack: () => void;
  backLabel: string;
  syncPending?: boolean;
  onRetrySync?: () => Promise<void>;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

const AXIS_PASTEL_CARD: Record<string, {bg: string; border: string; bar: string}> = {
  lectura_critica: {
    bg: 'bg-[#F5F2FF]',
    border: 'border-[#E2DAFC]',
    bar: 'bg-[#A78BFA]',
  },
  razonamiento_cuantitativo: {
    bg: 'bg-[#EFF7FE]',
    border: 'border-[#D5E8FA]',
    bar: 'bg-[#7CB9E8]',
  },
  competencias_ciudadanas: {
    bg: 'bg-[#EEFBF4]',
    border: 'border-[#CDEEDB]',
    bar: 'bg-[#74C69D]',
  },
  pedagogia_gestion: {
    bg: 'bg-[#FFF7EE]',
    border: 'border-[#FCE2C4]',
    bar: 'bg-[#F2B279]',
  },
};

export const SimulacroResultsView: React.FC<SimulacroResultsViewProps> = ({
  simulacro,
  evaluado,
  onBack,
  backLabel,
  syncPending = false,
  onRetrySync,
}) => {
  const [filterMode, setFilterMode] = useState<'all' | 'incorrect' | 'flagged'>('all');
  const [retryingSync, setRetryingSync] = useState(false);

  const formatDuration = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m} min ${String(s).padStart(2, '0')} s`;
  };

  const filteredItems = useMemo(() => {
    return simulacro.items
      .map((item, idx) => ({item, originalIndex: idx}))
      .filter(({item}) => {
        if (filterMode === 'incorrect') return item.selectedIndex !== item.correctIndex;
        if (filterMode === 'flagged') return item.flagged;
        return true;
      });
  }, [simulacro.items, filterMode]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6E0D8] pb-5">
        <div>
          <p className="text-xs font-mono text-slate-500">
            Informe Psicométrico · {evaluado.fullName} (ID {evaluado.id}) ·{' '}
            {new Date(simulacro.completedAt).toLocaleString('es-CO')}
          </p>
          <h1 className="mt-1 font-editorial text-2xl font-semibold text-[#232A3B] sm:text-3xl">
            Resultados: {simulacro.cargoTitle}
          </h1>
          {(simulacro.testFocusLabel || simulacro.difficultyLabel) && (
            <p className="mt-1 text-xs font-medium text-[#4D5E9E]">
              Prueba aplicada: {simulacro.testFocusLabel || 'Prueba Integral'}
              {simulacro.difficultyLabel ? ` · ${simulacro.difficultyLabel}` : ''} ·{' '}
              {simulacro.questionCount} preguntas
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg border border-[#DBD3C8] bg-[#FFFDFB] px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-[#F5F1EA] whitespace-nowrap"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{backLabel}</span>
        </button>
      </div>

      {syncPending ? (
        <div
          role="status"
          className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#F2D399] bg-[#FEF6E6] px-4 py-3 text-xs text-[#7A4E16]"
        >
          <span>
            Resultado guardado en tu dispositivo. Se enviará automáticamente al{' '}
            <strong>Panel del Tutor Miguel Sevilla</strong> al recuperar conexión estable.
          </span>
          {onRetrySync && (
            <button
              type="button"
              disabled={retryingSync}
              onClick={async () => {
                setRetryingSync(true);
                try {
                  await onRetrySync();
                } finally {
                  setRetryingSync(false);
                }
              }}
              className="rounded-md bg-[#7A4E16] px-3 py-1 font-semibold text-white hover:bg-[#613C0F] disabled:opacity-60"
            >
              {retryingSync ? 'Sincronizando...' : 'Reintentar envío ahora'}
            </button>
          )}
        </div>
      ) : (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#BCEAD5] bg-[#EEFBF4]/80 px-4 py-2.5 text-xs text-[#1D5E43]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2E8B63]" />
          <span>
            Simulacro sincronizado y disponible en el{' '}
            <strong>Panel del Tutor Miguel Sevilla</strong>.
          </span>
        </div>
      )}

      {/* Summary Score Strip */}
      <section className="mt-6 grid grid-cols-1 divide-y divide-[#E6E0D8] overflow-hidden rounded-xl border border-[#E6E0D8] bg-[#FFFDFB] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        <div className="bg-[#F6F4FF]/70 p-5">
          <p className="text-xs font-medium text-[#4D3F85]">Puntaje obtenido</p>
          <p className="mt-1 font-mono text-3xl font-semibold tabular-nums text-[#232A3B]">
            {simulacro.score.toFixed(2)}{' '}
            <span className="text-sm font-normal text-slate-500">/ 100</span>
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {simulacro.correctCount} aciertos de {simulacro.questionCount} preguntas
          </p>
        </div>

        <div className={`p-5 ${simulacro.passed ? 'bg-[#EEFBF4]/70' : 'bg-[#FDF1F3]/70'}`}>
          <p className="text-xs font-medium text-slate-600">Estado frente al umbral del cargo</p>
          <div className="mt-2">
            {simulacro.passed ? (
              <span className="inline-flex items-center gap-2 text-base font-semibold text-[#1D5E43]">
                <CheckCircle2 className="h-5 w-5 text-[#2E8B63]" />
                Supera umbral ({simulacro.thresholdScore},00)
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 text-base font-semibold text-[#8B2C3B]">
                <AlertCircle className="h-5 w-5 text-[#BA5163]" />
                Bajo umbral ({simulacro.thresholdScore},00)
              </span>
            )}
          </div>
          <p className="mt-1.5 text-xs text-slate-600">
            Referencia eliminatoria oficial: {simulacro.thresholdScore},00/100,00
          </p>
        </div>

        <div className="bg-[#EFF7FE]/70 p-5">
          <p className="text-xs font-medium text-[#27557D]">Tiempo de ejecución</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#232A3B]">
            {formatDuration(simulacro.durationSeconds)}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Ritmo: {Math.round(simulacro.durationSeconds / Math.max(1, simulacro.questionCount))} s por reactivo
          </p>
        </div>

        <div className="bg-[#FFF7EE]/70 p-5">
          <p className="text-xs font-medium text-[#7D4923]">Alcance pedagógico</p>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
            Este resultado corresponde a un simulacro formativo de alta exigencia; no equivale ni
            sustituye la calificación oficial de la CNSC.
          </p>
        </div>
      </section>

      {/* Axis Breakdown & Difficulty Level Breakdown */}
      <section className="mt-8 rounded-xl border border-[#E6E0D8] bg-[#FFFDFB] p-6">
        <h2 className="font-editorial text-lg font-semibold text-[#232A3B]">
          Desempeño por Eje de Competencia
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {simulacro.axisBreakdown.map((ax) => {
            const palette = AXIS_PASTEL_CARD[ax.axis] || {
              bg: 'bg-[#FAF7F2]',
              border: 'border-[#E6E0D8]',
              bar: 'bg-[#7E8CE0]',
            };
            return (
              <div
                key={ax.axis}
                className={`rounded-lg border p-4 ${palette.bg} ${palette.border}`}
              >
                <p className="text-xs font-semibold text-[#232A3B]">{ax.label}</p>
                <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#232A3B]">
                  {ax.percentage.toFixed(1)}%
                </p>
                <p className="mt-0.5 font-mono text-xs tabular-nums text-slate-600">
                  {ax.correct} de {ax.total} aciertos
                </p>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/80">
                  <div className={`h-full ${palette.bar}`} style={{width: `${ax.percentage}%`}} />
                </div>
              </div>
            );
          })}
        </div>

        {(() => {
          const levels: LevelBreakdown[] =
            simulacro.levelBreakdown && simulacro.levelBreakdown.length > 0
              ? simulacro.levelBreakdown
              : (['basico', 'medio', 'alto'] as DifficultyTier[])
                  .map((lvl) => {
                    const matched = simulacro.items.filter(
                      (it) => (it.difficulty || 'medio') === lvl
                    );
                    if (matched.length === 0) return null;
                    const correct = matched.filter(
                      (it) => it.selectedIndex === it.correctIndex
                    ).length;
                    return {
                      level: lvl,
                      label: DIFFICULTY_TIER_META[lvl].label,
                      total: matched.length,
                      correct,
                      percentage: Math.round((correct / matched.length) * 1000) / 10,
                    };
                  })
                  .filter((x): x is LevelBreakdown => x !== null);

          if (levels.length === 0) return null;

          return (
            <div className="mt-6 border-t border-[#E6E0D8] pt-5">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <h3 className="text-sm font-semibold text-[#232A3B]">
                  Progresión por Nivel de Exigencia (Básico → Medio → Alto)
                </h3>
                <p className="text-xs text-slate-500">
                  Referencia formativa: consolida ≥ 65% antes de avanzar al siguiente nivel
                </p>
              </div>
              <div className="mt-3 grid gap-4 sm:grid-cols-3">
                {levels.map((lv) => {
                  const meta = DIFFICULTY_TIER_META[lv.level];
                  return (
                    <div
                      key={lv.level}
                      className={`rounded-lg border p-4 ${meta.badgeBg} ${meta.badgeBorder}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-xs font-semibold ${meta.badgeText}`}>
                          {meta.label}
                        </span>
                        <span className="font-mono text-xs tabular-nums text-slate-600">
                          {lv.correct}/{lv.total}
                        </span>
                      </div>
                      <p className="mt-1.5 font-mono text-xl font-semibold tabular-nums text-[#232A3B]">
                        {lv.percentage.toFixed(1)}%
                      </p>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/80">
                        <div className={`h-full ${meta.barColor}`} style={{width: `${lv.percentage}%`}} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </section>

      {/* Item-by-Item Detailed Explanations */}
      <section className="mt-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-editorial text-xl font-semibold text-[#232A3B]">
              Revisión Explicativa Pregunta por Pregunta
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Analiza por qué es válida la respuesta correcta, por qué fallan los distractores y qué
              competencia evalúa cada reactivo.
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-[#EFEAE2] p-1">
            {(
              [
                {key: 'all', label: `Todas (${simulacro.items.length})`},
                {
                  key: 'incorrect',
                  label: `Desaciertos (${simulacro.questionCount - simulacro.correctCount})`,
                },
                {
                  key: 'flagged',
                  label: `Marcadas (${simulacro.items.filter((i) => i.flagged).length})`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilterMode(tab.key)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  filterMode === tab.key
                    ? 'bg-[#FFFDFB] text-[#232A3B] shadow-xs'
                    : 'text-slate-600 hover:text-[#232A3B]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 space-y-6">
          {filteredItems.length === 0 ? (
            <div className="rounded-xl border border-[#E6E0D8] bg-[#FFFDFB] p-8 text-center text-sm text-slate-500">
              No hay preguntas en este filtro.
            </div>
          ) : (
            filteredItems.map(({item, originalIndex}) => {
              const isCorrect = item.selectedIndex === item.correctIndex;
              return (
                <article
                  key={item.questionId}
                  className="rounded-xl border border-[#E6E0D8] bg-[#FFFDFB] p-6"
                >
                  {/* Item Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E0D8] pb-4">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                      <span className="font-mono font-semibold text-[#232A3B]">
                        Pregunta {originalIndex + 1}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{AXIS_META[item.axis].label}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.cognitiveLevel}</span>
                      {(() => {
                        const tier = item.difficulty || 'medio';
                        const meta = DIFFICULTY_TIER_META[tier];
                        return (
                          <span
                            className={`rounded border px-1.5 py-0.5 text-[11px] font-semibold ${meta.badgeBg} ${meta.badgeText} ${meta.badgeBorder}`}
                          >
                            {meta.shortLabel}
                          </span>
                        );
                      })()}
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{item.questionId}</span>
                    </div>

                    <div className="flex items-center gap-3 text-xs font-semibold">
                      {item.flagged && (
                        <span className="inline-flex items-center gap-1 text-[#8D5B1C]">
                          <Flag className="h-3.5 w-3.5" />
                          Marcada
                        </span>
                      )}
                      {isCorrect ? (
                        <span className="inline-flex items-center gap-1.5 text-[#1D5E43]">
                          <CheckCircle2 className="h-4 w-4 text-[#2E8B63]" />
                          Acierto
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-[#8B2C3B]">
                          <AlertCircle className="h-4 w-4 text-[#BA5163]" />
                          {item.selectedIndex === null ? 'Sin responder' : 'Desacierto'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Stimulus + Supporting Images/Charts/Tables */}
                  {(item.stimulus.paragraphs?.length ||
                    item.stimulus.image ||
                    item.stimulus.chart ||
                    item.stimulus.table) && (
                    <div className="mt-4 rounded-lg border border-[#ECE6DD] bg-[#FAF7F2] p-4 text-sm leading-relaxed text-slate-700">
                      {item.stimulus.title && (
                        <p className="mb-1.5 font-semibold text-[#232A3B]">
                          {item.stimulus.title}
                        </p>
                      )}
                      {item.stimulus.paragraphs && item.stimulus.paragraphs.length > 0 && (
                        <div className="space-y-2">
                          {item.stimulus.paragraphs.map((p, i) => (
                            <p key={i}>{p}</p>
                          ))}
                        </div>
                      )}
                      <StimulusSupportVisual stimulus={item.stimulus} compact />
                    </div>
                  )}

                  {/* Prompt */}
                  <h3 className="mt-4 text-sm font-semibold leading-relaxed text-[#232A3B]">
                    {item.prompt}
                  </h3>

                  {/* Options with Feedback */}
                  <div className="mt-4 space-y-2.5">
                    {item.options.map((optText, optIdx) => {
                      const isOptCorrect = optIdx === item.correctIndex;
                      const isOptSelected = optIdx === item.selectedIndex;
                      const distractorNote = item.explanation.distractorAnalysis.find(
                        (d) => d.optionIndex === optIdx
                      )?.reason;

                      return (
                        <div
                          key={optIdx}
                          className={`rounded-lg border p-3.5 text-xs leading-relaxed ${
                            isOptCorrect
                              ? 'border-[#BCEAD5] bg-[#EDF9F2] text-[#184D37]'
                              : isOptSelected
                              ? 'border-[#F2C9D0] bg-[#FDF1F3] text-[#7D2433]'
                              : 'border-[#E6E0D8] bg-[#FFFDFB] text-slate-700'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <span className="font-mono font-semibold">
                              {OPTION_LETTERS[optIdx]}.
                            </span>
                            <div className="flex-1">
                              <p className="font-medium">{optText}</p>
                              <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px]">
                                {isOptCorrect && (
                                  <span className="font-semibold text-[#1D5E43]">
                                    Respuesta válida
                                  </span>
                                )}
                                {isOptSelected && !isOptCorrect && (
                                  <span className="font-semibold text-[#8B2C3B]">
                                    Tu selección
                                  </span>
                                )}
                                {isOptSelected && isOptCorrect && (
                                  <span className="font-semibold text-[#1D5E43]">
                                    · Tu selección
                                  </span>
                                )}
                              </div>
                              {distractorNote && (
                                <p className="mt-1 text-[11px] text-slate-600">{distractorNote}</p>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Deep Pedagogical Rationale */}
                  <div className="mt-4 rounded-lg border border-[#D8E0F7] bg-[#F2F5FD] p-4 text-xs leading-relaxed text-slate-800">
                    <p className="font-semibold text-[#232A3B]">
                      Sustento psicométrico y normativo
                    </p>
                    <p className="mt-1">{item.explanation.correctRationale}</p>
                    <p className="mt-2 text-slate-600">
                      <strong className="font-semibold text-slate-800">
                        Competencia evaluada:
                      </strong>{' '}
                      {item.explanation.competencyTested} ·{' '}
                      <strong className="font-semibold text-slate-800">Referente:</strong>{' '}
                      {item.normativeRef}
                    </p>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>
    </main>
  );
};
