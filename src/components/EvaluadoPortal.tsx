import React, {useMemo, useState} from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ShieldCheck,
  Target,
  Trash2,
} from 'lucide-react';
import {
  AXIS_META,
  CARGOS_CONCURSO,
  DIFFICULTY_MODE_OPTIONS,
  DIFFICULTY_TIER_META,
  getCargoById,
  QUESTION_COUNT_OPTIONS,
  TEST_FOCUS_OPTIONS,
} from '../data/normativa';
import {getBankCoverageStats} from '../engine/questionEngine';
import type {
  CargoCategory,
  CargoId,
  DifficultyMode,
  DifficultyTier,
  Evaluado,
  QuestionAxis,
  QuestionCountOption,
  SimulacroRecord,
  TestFocusMode,
} from '../types/domain';
import {ProgressChart} from './ProgressChart';

interface EvaluadoPortalProps {
  evaluado: Evaluado;
  simulacros: SimulacroRecord[];
  onStartSimulacro: (
    cargoId: CargoId,
    questionCount: QuestionCountOption,
    testFocus: TestFocusMode,
    difficultyMode: DifficultyMode
  ) => void;
  onInspectSimulacro: (sim: SimulacroRecord) => void;
  onDeleteAllHistory: () => Promise<void>;
  onDeleteSimulacro: (simId: string) => Promise<void>;
}

const CATEGORY_LABELS: Record<CargoCategory, string> = {
  DOCENTE_AULA: 'Docentes de Aula (Umbral 60,00)',
  DOCENTE_ORIENTADOR: 'Docente Orientador (Umbral 60,00)',
  DIRECTIVO_DOCENTE: 'Directivos Docentes (Umbral 70,00)',
};

const FOCUS_PASTEL_STYLES: Record<
  TestFocusMode,
  {active: string; idle: string; dot: string}
> = {
  integral: {
    active: 'border-[#7E8CE0] bg-[#EEF1FC] text-[#28336B] ring-1 ring-[#7E8CE0]',
    idle: 'border-[#E6E0D8] bg-[#FFFDFB] text-slate-800 hover:bg-[#F5F7FD]',
    dot: 'bg-[#7E8CE0]',
  },
  lectura_critica: {
    active: 'border-[#A78BFA] bg-[#F3EFFE] text-[#422E7A] ring-1 ring-[#A78BFA]',
    idle: 'border-[#E6E0D8] bg-[#FFFDFB] text-slate-800 hover:bg-[#F8F5FF]',
    dot: 'bg-[#A78BFA]',
  },
  razonamiento_cuantitativo: {
    active: 'border-[#7CB9E8] bg-[#ECF5FE] text-[#1E4A73] ring-1 ring-[#7CB9E8]',
    idle: 'border-[#E6E0D8] bg-[#FFFDFB] text-slate-800 hover:bg-[#F3F9FF]',
    dot: 'bg-[#7CB9E8]',
  },
  competencias_ciudadanas: {
    active: 'border-[#74C69D] bg-[#EAF8F1] text-[#1C543B] ring-1 ring-[#74C69D]',
    idle: 'border-[#E6E0D8] bg-[#FFFDFB] text-slate-800 hover:bg-[#F2FBF6]',
    dot: 'bg-[#74C69D]',
  },
  pedagogia_gestion: {
    active: 'border-[#F2B279] bg-[#FFF4E8] text-[#733C17] ring-1 ring-[#F2B279]',
    idle: 'border-[#E6E0D8] bg-[#FFFDFB] text-slate-800 hover:bg-[#FFF8F0]',
    dot: 'bg-[#F2B279]',
  },
};

const AXIS_BAR_PASTEL: Record<QuestionAxis, string> = {
  lectura_critica: 'bg-[#A78BFA]',
  razonamiento_cuantitativo: 'bg-[#7CB9E8]',
  competencias_ciudadanas: 'bg-[#74C69D]',
  pedagogia_gestion: 'bg-[#F2B279]',
};

const DIFFICULTY_PASTEL_STYLES: Record<
  DifficultyMode,
  {active: string; idle: string; dot: string}
> = {
  progresivo: {
    active: 'border-[#7E8CE0] bg-[#EEF1FC] text-[#28336B] ring-1 ring-[#7E8CE0]',
    idle: 'border-[#E6E0D8] bg-[#FFFDFB] text-slate-800 hover:bg-[#F5F7FD]',
    dot: 'bg-[#7E8CE0]',
  },
  basico: {
    active: 'border-[#74C69D] bg-[#EAF8F1] text-[#1C543B] ring-1 ring-[#74C69D]',
    idle: 'border-[#E6E0D8] bg-[#FFFDFB] text-slate-800 hover:bg-[#F2FBF6]',
    dot: 'bg-[#74C69D]',
  },
  medio: {
    active: 'border-[#7CB9E8] bg-[#ECF5FE] text-[#1E4A73] ring-1 ring-[#7CB9E8]',
    idle: 'border-[#E6E0D8] bg-[#FFFDFB] text-slate-800 hover:bg-[#F3F9FF]',
    dot: 'bg-[#7CB9E8]',
  },
  alto: {
    active: 'border-[#A78BFA] bg-[#F3EFFE] text-[#422E7A] ring-1 ring-[#A78BFA]',
    idle: 'border-[#E6E0D8] bg-[#FFFDFB] text-slate-800 hover:bg-[#F8F5FF]',
    dot: 'bg-[#A78BFA]',
  },
};

export const EvaluadoPortal: React.FC<EvaluadoPortalProps> = ({
  evaluado,
  simulacros,
  onStartSimulacro,
  onInspectSimulacro,
  onDeleteAllHistory,
  onDeleteSimulacro,
}) => {
  const initialCargo = getCargoById(evaluado.targetCargoId);
  const [selectedCategory, setSelectedCategory] = useState<CargoCategory>(initialCargo.category);
  const [selectedCargoId, setSelectedCargoId] = useState<CargoId>(initialCargo.id);
  const [testFocus, setTestFocus] = useState<TestFocusMode>('integral');
  const [difficultyMode, setDifficultyMode] = useState<DifficultyMode>('progresivo');
  const [questionCount, setQuestionCount] = useState<QuestionCountOption>(10);
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);
  const [confirmDeleteSimId, setConfirmDeleteSimId] = useState<string | null>(null);
  const [historyBusy, setHistoryBusy] = useState(false);

  const selectedCargo = getCargoById(selectedCargoId);
  const selectedFocusMeta =
    TEST_FOCUS_OPTIONS.find((opt) => opt.id === testFocus) || TEST_FOCUS_OPTIONS[0];
  const selectedDiffMeta =
    DIFFICULTY_MODE_OPTIONS.find((opt) => opt.id === difficultyMode) || DIFFICULTY_MODE_OPTIONS[0];
  const coverage = useMemo(() => getBankCoverageStats(evaluado), [evaluado]);

  const mySimulacros = useMemo(() => {
    const cleanTargetId = evaluado.id.trim().replace(/\s+/g, '');
    return simulacros
      .filter((s) => s.evaluadoId.trim().replace(/\s+/g, '') === cleanTargetId)
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
  }, [simulacros, evaluado.id]);

  const summary = useMemo(() => {
    if (mySimulacros.length === 0) {
      return {avg: null, best: null, passCount: 0};
    }
    const sum = mySimulacros.reduce((acc, s) => acc + s.score, 0);
    return {
      avg: Math.round((sum / mySimulacros.length) * 100) / 100,
      best: Math.max(...mySimulacros.map((s) => s.score)),
      passCount: mySimulacros.filter((s) => s.passed).length,
    };
  }, [mySimulacros]);

  const axisStats = useMemo(() => {
    const totals: Record<QuestionAxis, {correct: number; total: number}> = {
      lectura_critica: {correct: 0, total: 0},
      razonamiento_cuantitativo: {correct: 0, total: 0},
      competencias_ciudadanas: {correct: 0, total: 0},
      pedagogia_gestion: {correct: 0, total: 0},
    };
    for (const s of mySimulacros) {
      for (const ax of s.axisBreakdown) {
        if (totals[ax.axis]) {
          totals[ax.axis].correct += ax.correct;
          totals[ax.axis].total += ax.total;
        }
      }
    }
    return (Object.keys(AXIS_META) as QuestionAxis[]).map((axis) => {
      const t = totals[axis];
      const pct = t.total > 0 ? Math.round((t.correct / t.total) * 1000) / 10 : null;
      return {
        axis,
        label: AXIS_META[axis].label,
        total: t.total,
        correct: t.correct,
        pct,
      };
    });
  }, [mySimulacros]);

  const levelStats = useMemo(() => {
    const totals: Record<DifficultyTier, {correct: number; total: number}> = {
      basico: {correct: 0, total: 0},
      medio: {correct: 0, total: 0},
      alto: {correct: 0, total: 0},
    };
    for (const s of mySimulacros) {
      if (s.levelBreakdown && s.levelBreakdown.length > 0) {
        for (const lv of s.levelBreakdown) {
          if (totals[lv.level]) {
            totals[lv.level].correct += lv.correct;
            totals[lv.level].total += lv.total;
          }
        }
      } else if (s.items.length > 0) {
        for (const it of s.items) {
          const tier: DifficultyTier = it.difficulty || 'medio';
          totals[tier].total += 1;
          if (it.selectedIndex === it.correctIndex) totals[tier].correct += 1;
        }
      }
    }
    return (['basico', 'medio', 'alto'] as DifficultyTier[]).map((level) => {
      const t = totals[level];
      const pct = t.total > 0 ? Math.round((t.correct / t.total) * 1000) / 10 : null;
      return {
        level,
        label: DIFFICULTY_TIER_META[level].shortLabel,
        total: t.total,
        correct: t.correct,
        pct,
      };
    });
  }, [mySimulacros]);

  const suggestedDifficulty = useMemo<{mode: DifficultyMode; reason: string}>(() => {
    const bas = levelStats.find((l) => l.level === 'basico');
    const med = levelStats.find((l) => l.level === 'medio');
    if (!bas || bas.pct === null) {
      return {
        mode: 'basico',
        reason: 'Sugerencia gradual: inicia en Nivel Básico o Progresivo para afianzar fundamentos.',
      };
    }
    if (bas.pct < 65) {
      return {
        mode: 'basico',
        reason: `Tu dominio en Básico es ${bas.pct}%. Consolida ≥ 65% antes de pasar a Medio.`,
      };
    }
    if (!med || med.pct === null || med.pct < 75) {
      return {
        mode: 'medio',
        reason: `Básico superado (${bas.pct}%). Ahora entrena Nivel Medio o Progresivo para consolidar análisis.`,
      };
    }
    return {
      mode: 'alto',
      reason: `Nivel Medio consolidado (${med.pct}%). Estás listo para Nivel Alto (Exigencia CNSC).`,
    };
  }, [levelStats]);

  const studyRecommendations = useMemo(() => {
    const evaluatedAxes = axisStats.filter((a) => a.pct !== null);
    if (evaluatedAxes.length === 0) {
      return [
        'Inicia con un simulacro diagnóstico de 10 o 15 preguntas para establecer tu línea base en Lectura Crítica y Razonamiento Cuantitativo.',
        'Recuerda que la prueba escrita tiene carácter eliminatorio: 60,00 puntos para Docentes y Orientadores, y 70,00 puntos para Directivos Docentes.',
      ];
    }

    const sortedWeak = [...evaluatedAxes].sort((a, b) => (a.pct ?? 0) - (b.pct ?? 0));
    const recs: string[] = [];

    for (const item of sortedWeak) {
      if ((item.pct ?? 100) < 70) {
        if (item.axis === 'lectura_critica') {
          recs.push(
            `Lectura Crítica (${item.pct}%): refuerza identificación de presuposiciones implícitas, refutación de falsas dicotomías y contraste entre texto continuo y tablas.`
          );
        } else if (item.axis === 'razonamiento_cuantitativo') {
          recs.push(
            `Razonamiento Cuantitativo (${item.pct}%): entrena tasas porcentuales encadenadas (evitando sumas aditivas), probabilidad condicional P(A|B) y ponderación oficial CNSC.`
          );
        } else if (item.axis === 'competencias_ciudadanas') {
          recs.push(
            `Competencias Ciudadanas (${item.pct}%): repasa protocolos Tipo I, II y III de la Ley 1620 de 2013, Decreto 1421 (PIAR) y garantías de debido proceso.`
          );
        } else {
          recs.push(
            `Pedagogía y Gestión (${item.pct}%): profundiza en Decreto 1278 (período de prueba), Decreto 1290 (SIEE), Ley 715 (FSE) y Resolución 003842 de 2022.`
          );
        }
      }
    }

    if (recs.length === 0) {
      recs.push(
        'Tus promedios en todos los ejes superan el 70%. Incrementa la exigencia realizando sesiones de 25 o 30 preguntas para consolidar resistencia cognitiva y velocidad de análisis.'
      );
    }
    return recs;
  }, [axisStats]);

  const cargosInCategory = useMemo(
    () => CARGOS_CONCURSO.filter((c) => c.category === selectedCategory),
    [selectedCategory]
  );

  const handleCategoryChange = (category: CargoCategory) => {
    setSelectedCategory(category);
    const first = CARGOS_CONCURSO.find((c) => c.category === category);
    if (first) setSelectedCargoId(first.id);
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Greeting Header */}
      <section className="border-b border-[#E6E0D8] pb-6">
        <p className="text-xs font-mono text-slate-600">
          Identificación {evaluado.id} · {evaluado.cohort} · Entrenamiento Élite Carrera Docente
        </p>
        <h1 className="mt-1.5 font-editorial text-2xl font-semibold text-[#232A3B] sm:text-3xl">
          Bienvenido(a), {evaluado.fullName}
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-600">
          Configura tu próximo simulacro eligiendo tu plaza objetivo, la prueba específica o
          integral y la cantidad de preguntas (5 a 30). El motor excluye todos los reactivos previos.
        </p>
      </section>

      {/* 4-column Personal Metrics with soft pastel washes */}
      <section
        aria-label="Indicadores personales"
        className="mt-6 grid grid-cols-1 divide-y divide-[#E6E0D8] overflow-hidden rounded-xl border border-[#E6E0D8] bg-[#FFFDFB] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
      >
        <div className="bg-[#F6F4FF]/70 p-5">
          <p className="text-xs font-medium text-[#4D3F85]">Simulacros completados</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#232A3B]">
            {mySimulacros.length}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {summary.passCount} sobre el umbral del cargo
          </p>
        </div>
        <div className="bg-[#EFF7FE]/70 p-5">
          <p className="text-xs font-medium text-[#27557D]">Promedio histórico</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#232A3B]">
            {summary.avg !== null ? `${summary.avg.toFixed(2)}` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-600">Escala simulada de 0 a 100</p>
        </div>
        <div className="bg-[#EEFBF4]/70 p-5">
          <p className="text-xs font-medium text-[#236148]">Mejor puntaje</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#232A3B]">
            {summary.best !== null ? `${summary.best.toFixed(2)}` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-600">Marca personal registrada</p>
        </div>
        <div className="bg-[#FFF7EE]/70 p-5">
          <p className="text-xs font-medium text-[#7D4923]">Reactivos únicos resueltos</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#232A3B]">
            {coverage.totalUniqueSolved}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Historial anti-repetición activo ({coverage.curatedRemaining} base + variantes)
          </p>
        </div>
      </section>

      {/* Main Configurator + Diagnostic Grid */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left 7 cols: Simulation Configurator */}
        <section
          aria-labelledby="config-simulacro-heading"
          className="rounded-xl border border-[#E6E0D8] bg-[#FFFDFB] p-6 lg:col-span-7"
        >
          <div className="border-b border-[#E6E0D8] pb-4">
            <h2
              id="config-simulacro-heading"
              className="font-editorial text-xl font-semibold text-[#232A3B]"
            >
              Configurar Nuevo Simulacro Sin Repetición
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Selecciona tu cargo objetivo, la prueba que deseas entrenar y la cantidad de preguntas.
            </p>
          </div>

          {/* Step 1: Category tabs & cargo */}
          <div className="mt-5">
            <p className="text-xs font-semibold text-slate-800">
              1. Categoría y Cargo / Plaza del Concurso
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1 rounded-lg bg-[#F3EFE9] p-1">
              {(Object.keys(CATEGORY_LABELS) as CargoCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryChange(cat)}
                  className={`flex-1 rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-[#FFFDFB] text-[#232A3B] shadow-xs'
                      : 'text-slate-600 hover:text-[#232A3B]'
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>

            <div className="mt-3">
              <label htmlFor="cargo-select" className="sr-only">
                Seleccionar plaza específica
              </label>
              <select
                id="cargo-select"
                value={selectedCargoId}
                onChange={(e) => setSelectedCargoId(e.target.value as CargoId)}
                className="w-full rounded-lg border border-[#DBD3C8] bg-[#FFFDFB] px-4 py-2.5 text-sm font-medium text-[#232A3B] focus:border-[#6879B8] focus:outline-none focus:ring-2 focus:ring-[#6879B8]/20"
              >
                {cargosInCategory.map((cargo) => (
                  <option key={cargo.id} value={cargo.id}>
                    {cargo.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Selected Cargo Technical Reference */}
            <div className="mt-4 rounded-lg border border-[#E4DEC9] bg-[#FAF6EE]/80 p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8E1D3] pb-2.5">
                <span className="font-semibold text-[#232A3B]">{selectedCargo.title}</span>
                <span className="font-mono font-semibold tabular-nums text-[#43528F]">
                  Umbral eliminatorio: {selectedCargo.thresholdScore},00 / 100,00
                </span>
              </div>
              <p className="mt-2.5 leading-relaxed text-slate-700">{selectedCargo.roleSummary}</p>
              <p className="mt-2 text-slate-600">
                <strong className="font-semibold text-slate-800">Ponderación CNSC:</strong>{' '}
                Aptitudes Básicas {selectedCargo.weights.aptitudesBasicas}% · Psicotécnica{' '}
                {selectedCargo.weights.psicotecnica}% · Antecedentes{' '}
                {selectedCargo.weights.antecedentes}% · Entrevista{' '}
                {selectedCargo.weights.entrevista}%
              </p>
              <p className="mt-1 text-slate-600">
                <strong className="font-semibold text-slate-800">Ámbito territorial:</strong>{' '}
                {selectedCargo.ruralAssignmentNote}
              </p>
            </div>
          </div>

          {/* Step 2: Test Focus Selector */}
          <div className="mt-6">
            <p className="text-xs font-semibold text-slate-800">
              2. Elegir la prueba a entrenar
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Entrena los cuatro ejes combinados o enfoca el 100% de la sesión en una competencia específica:
            </p>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {TEST_FOCUS_OPTIONS.map((opt, idx) => {
                const isActive = testFocus === opt.id;
                const style = FOCUS_PASTEL_STYLES[opt.id];
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTestFocus(opt.id)}
                    aria-pressed={isActive}
                    className={`rounded-lg border p-3.5 text-left transition-colors ${
                      idx === 0 ? 'sm:col-span-2' : ''
                    } ${isActive ? style.active : style.idle}`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${style.dot}`}
                      />
                      <span className="text-xs font-semibold">{opt.label}</span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed opacity-85">
                      {opt.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Difficulty Level Selector */}
          <div className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-slate-800">
                3. Nivel de exigencia y aprendizaje paulatino
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-medium text-[#4D5E9E]">
                  {suggestedDifficulty.reason}
                </span>
                {difficultyMode !== suggestedDifficulty.mode && (
                  <button
                    type="button"
                    onClick={() => setDifficultyMode(suggestedDifficulty.mode)}
                    className="rounded border border-[#D8E0F7] bg-[#EEF1FC] px-2 py-0.5 text-[11px] font-semibold text-[#28336B] hover:bg-[#E2E8FA]"
                  >
                    Aplicar sugerido
                  </button>
                )}
              </div>
            </div>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {DIFFICULTY_MODE_OPTIONS.map((opt) => {
                const isActive = difficultyMode === opt.id;
                const style = DIFFICULTY_PASTEL_STYLES[opt.id];
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDifficultyMode(opt.id)}
                    aria-pressed={isActive}
                    className={`rounded-lg border p-3.5 text-left transition-colors ${
                      isActive ? style.active : style.idle
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${style.dot}`}
                      />
                      <span className="text-xs font-semibold">{opt.label}</span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed opacity-85">
                      {opt.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 4: Question Count (5, 10, 15, 20, 25, 30) */}
          <div className="mt-6">
            <p className="text-xs font-semibold text-slate-800">
              4. Cantidad de preguntas del simulacro
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Elige la extensión exacta de la sesión (5, 10, 15, 20, 25 o 30 preguntas):
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-6">
              {QUESTION_COUNT_OPTIONS.map((countOpt) => {
                const isActive = questionCount === countOpt;
                return (
                  <button
                    key={countOpt}
                    type="button"
                    onClick={() => setQuestionCount(countOpt)}
                    aria-pressed={isActive}
                    className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${
                      isActive
                        ? 'border-[#5D6FB3] bg-[#5D6FB3] text-white'
                        : 'border-[#DBD3C8] bg-[#FFFDFB] text-[#232A3B] hover:bg-[#F3F5FC]'
                    }`}
                  >
                    <span className="block font-mono text-lg font-semibold tabular-nums">
                      {countOpt}
                    </span>
                    <span
                      className={`block text-[11px] ${
                        isActive ? 'text-[#E8ECFB]' : 'text-slate-500'
                      }`}
                    >
                      preguntas
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Anti-repetition Verification Block */}
          <div className="mt-6 rounded-lg border border-[#D8E0F7] bg-[#F2F5FD] p-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#4D5E9E]" />
              <div className="text-xs leading-relaxed text-slate-700">
                <p className="font-semibold text-[#232A3B]">
                  Garantía de no repetición verificada para ID {evaluado.id}
                </p>
                <p className="mt-1">
                  Se han excluido estrictamente tus{' '}
                  <strong className="font-mono tabular-nums text-[#232A3B]">
                    {coverage.totalUniqueSolved}
                  </strong>{' '}
                  preguntas previas. Esta sesión generará{' '}
                  <strong className="font-mono tabular-nums text-[#232A3B]">
                    {questionCount}
                  </strong>{' '}
                  reactivos inéditos de <strong>{selectedFocusMeta.label}</strong> en{' '}
                  <strong>{selectedDiffMeta.label}</strong> orientados al cargo de{' '}
                  <strong>{selectedCargo.shortTitle}</strong>.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={() =>
                onStartSimulacro(selectedCargoId, questionCount, testFocus, difficultyMode)
              }
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#5D6FB3] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#4B5C9E] sm:w-auto"
            >
              <span>Iniciar simulacro de {questionCount} preguntas</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>

        {/* Right 5 cols: Competency Diagnosis & Study Recommendations */}
        <section
          aria-label="Diagnóstico por competencias"
          className="flex flex-col gap-6 lg:col-span-5"
        >
          <div className="rounded-xl border border-[#E6E0D8] bg-[#FFFDFB] p-6">
            <div className="flex items-center justify-between gap-2 border-b border-[#E6E0D8] pb-3.5">
              <div>
                <h2 className="font-editorial text-lg font-semibold text-[#232A3B]">
                  Diagnóstico por Competencia
                </h2>
                <p className="text-xs text-slate-500">
                  Acumulado sobre todos tus simulacros presentados
                </p>
              </div>
              <Target className="h-4 w-4 text-[#7C8AB8]" />
            </div>

            <div className="mt-4 space-y-4">
              {axisStats.map((ax) => (
                <div key={ax.axis}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">{ax.label}</span>
                    <span className="font-mono font-semibold tabular-nums text-[#232A3B]">
                      {ax.pct !== null ? `${ax.pct}% (${ax.correct}/${ax.total})` : 'Sin datos'}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#F1EDE6]">
                    <div
                      className={`h-full transition-all ${
                        ax.pct === null ? 'bg-[#E6E0D8]' : AXIS_BAR_PASTEL[ax.axis]
                      }`}
                      style={{width: `${ax.pct ?? 0}%`}}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Gradual Level Mastery Strip */}
            <div className="mt-6 border-t border-[#E6E0D8] pt-4">
              <h3 className="text-xs font-semibold text-[#232A3B]">
                Dominio gradual por nivel (Básico → Medio → Alto)
              </h3>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {levelStats.map((lv) => {
                  const meta = DIFFICULTY_TIER_META[lv.level];
                  return (
                    <div
                      key={lv.level}
                      className={`rounded-lg border p-2.5 ${meta.badgeBg} ${meta.badgeBorder}`}
                    >
                      <p className={`text-[11px] font-semibold ${meta.badgeText}`}>{lv.label}</p>
                      <p className="mt-1 font-mono text-base font-semibold tabular-nums text-[#232A3B]">
                        {lv.pct !== null ? `${lv.pct}%` : '—'}
                      </p>
                      <p className="font-mono text-[10px] tabular-nums text-slate-600">
                        {lv.total > 0 ? `${lv.correct}/${lv.total}` : 'Sin datos'}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 border-t border-[#E6E0D8] pt-4">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold text-[#232A3B]">
                <BookOpen className="h-3.5 w-3.5 text-[#5D6FB3]" />
                <span>Ruta de estudio recomendada</span>
              </h3>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-700">
                {studyRecommendations.map((rec, i) => (
                  <li key={i} className="rounded-lg border border-[#EAE4DB] bg-[#FAF7F2] p-3">
                    {rec}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>

      {/* Progress Chart & Simulation History */}
      <section className="mt-8 rounded-xl border border-[#E6E0D8] bg-[#FFFDFB] p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E6E0D8] pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-editorial text-xl font-semibold text-[#232A3B]">
              Evolución Histórica y Registro de Simulacros
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Seguimiento longitudinal frente al umbral de referencia ({selectedCargo.thresholdScore},00 para{' '}
              {selectedCargo.shortTitle}).
            </p>
          </div>

          {(mySimulacros.length > 0 || evaluado.seenQuestionIds.length > 0) && (
            <div className="shrink-0">
              {confirmClearHistory ? (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={historyBusy}
                    onClick={async () => {
                      setHistoryBusy(true);
                      try {
                        await onDeleteAllHistory();
                        setConfirmClearHistory(false);
                      } finally {
                        setHistoryBusy(false);
                      }
                    }}
                    className="rounded-lg bg-[#BA5163] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#A14051] disabled:opacity-50"
                  >
                    {historyBusy ? 'Borrando...' : 'Confirmar borrado definitivo'}
                  </button>
                  <button
                    type="button"
                    disabled={historyBusy}
                    onClick={() => setConfirmClearHistory(false)}
                    className="rounded-lg border border-[#DBD3C8] bg-[#FFFDFB] px-3 py-2 text-xs font-medium text-slate-700 hover:bg-[#F5F1EA]"
                  >
                    Cancelar
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClearHistory(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#F2C9D0] bg-[#FDF1F3] px-3.5 py-2 text-xs font-semibold text-[#8A2C3C] hover:bg-[#FBE3E7]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Borrar historial definitivamente</span>
                </button>
              )}
            </div>
          )}
        </div>

        <div className="mt-6">
          <ProgressChart simulacros={mySimulacros} threshold={selectedCargo.thresholdScore} />
        </div>

        <div className="mt-8">
          <h3 className="text-sm font-semibold text-[#232A3B]">
            Sesiones realizadas ({mySimulacros.length})
          </h3>

          {mySimulacros.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500">
              Aún no has completado ningún simulacro. Configura tu primera sesión arriba.
            </p>
          ) : (
            <div className="mt-3 overflow-x-auto rounded-lg border border-[#E6E0D8]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E6E0D8] bg-[#F7F4EE] font-semibold text-slate-700">
                  <tr>
                    <th className="px-4 py-3">Fecha</th>
                    <th className="px-4 py-3">Plaza y prueba evaluada</th>
                    <th className="px-4 py-3 text-right">Aciertos</th>
                    <th className="px-4 py-3 text-right">Puntaje</th>
                    <th className="px-4 py-3">Referencia umbral</th>
                    <th className="px-4 py-3 text-right">Retroalimentación</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDE7DE]">
                  {mySimulacros.map((sim) => (
                    <tr key={sim.id} className="hover:bg-[#FAF7F2]">
                      <td className="px-4 py-3 font-mono tabular-nums text-slate-700">
                        {new Date(sim.completedAt).toLocaleDateString('es-CO', {
                          year: 'numeric',
                          month: 'short',
                          day: '2-digit',
                        })}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#232A3B]">{sim.cargoTitle}</p>
                        {(sim.testFocusLabel || sim.difficultyLabel) && (
                          <p className="mt-0.5 text-[11px] text-slate-500">
                            {sim.testFocusLabel || 'Prueba Integral'}
                            {sim.difficultyLabel ? ` · ${sim.difficultyLabel}` : ''}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">
                        {sim.correctCount}/{sim.questionCount}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-[#232A3B]">
                        {sim.score.toFixed(2)}
                      </td>
                      <td className="px-4 py-3">
                        {sim.passed ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#E8F8F0] px-2 py-0.5 font-medium text-[#1D5E43]">
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#2E8B63]" />
                            Supera ({sim.thresholdScore},00)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#FDF0F2] px-2 py-0.5 font-medium text-[#8B2C3B]">
                            <AlertCircle className="h-3.5 w-3.5 text-[#BA5163]" />
                            Bajo umbral ({sim.thresholdScore},00)
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center justify-end gap-3">
                          {sim.items.length > 0 ? (
                            <button
                              type="button"
                              onClick={() => onInspectSimulacro(sim)}
                              className="font-semibold text-[#4D5E9E] hover:underline"
                            >
                              Revisar respuestas
                            </button>
                          ) : (
                            <span className="text-slate-400">Resumen histórico</span>
                          )}
                          {confirmDeleteSimId === sim.id ? (
                            <button
                              type="button"
                              disabled={historyBusy}
                              onClick={async () => {
                                setHistoryBusy(true);
                                try {
                                  await onDeleteSimulacro(sim.id);
                                  setConfirmDeleteSimId(null);
                                } finally {
                                  setHistoryBusy(false);
                                }
                              }}
                              className="rounded bg-[#BA5163] px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-[#A14051]"
                            >
                              Confirmar
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteSimId(sim.id)}
                              className="text-[11px] font-medium text-slate-500 hover:text-[#9D3748] hover:underline"
                            >
                              Eliminar
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </main>
  );
};
