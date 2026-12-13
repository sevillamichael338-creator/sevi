import React, {useMemo, useState} from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Download,
  Eye,
  Link2,
  Pencil,
  RefreshCw,
  RotateCcw,
  Search,
  Share2,
  Trash2,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import {AXIS_META, CARGOS_CONCURSO, getCargoById} from '../data/normativa';
import {
  buildBackupJson,
  createEvaluado,
  deleteEvaluado,
  deleteSimulacroById,
  importBackupJson,
  resetEvaluadoAntiRepetitionHistory,
  updateEvaluado,
} from '../services/storageService';
import type {CargoId, Evaluado, QuestionAxis, SimulacroRecord} from '../types/domain';
import {ProgressChart} from './ProgressChart';

const AXIS_BAR_PASTEL: Record<QuestionAxis, {bar: string; track: string}> = {
  lectura_critica: {bar: 'bg-[#A78BFA]', track: 'bg-[#F0EBFE]'},
  razonamiento_cuantitativo: {bar: 'bg-[#7CB9E8]', track: 'bg-[#E6F2FD]'},
  competencias_ciudadanas: {bar: 'bg-[#74C69D]', track: 'bg-[#E5F7ED]'},
  pedagogia_gestion: {bar: 'bg-[#F2B279]', track: 'bg-[#FDEEE0]'},
};

interface TutorDashboardProps {
  evaluados: Evaluado[];
  simulacros: SimulacroRecord[];
  lastSyncedAt?: string | null;
  liveConnected?: boolean;
  onRefreshState: () => Promise<void>;
  onInspectSimulacro: (sim: SimulacroRecord, evaluado: Evaluado) => void;
  onEnterAsEvaluado: (evaluado: Evaluado) => void;
  onOpenPrivacyPolicy?: () => void;
}

export const TutorDashboard: React.FC<TutorDashboardProps> = ({
  evaluados,
  simulacros,
  lastSyncedAt,
  liveConnected = false,
  onRefreshState,
  onInspectSimulacro,
  onEnterAsEvaluado,
  onOpenPrivacyPolicy,
}) => {
  // Registration form state
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [regId, setRegId] = useState('');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regCohort, setRegCohort] = useState('Cohorte 2026–2027');
  const [regCargoId, setRegCargoId] = useState<CargoId>('DOCENTE_PRIMARIA');
  const [regNotes, setRegNotes] = useState('');
  const [regError, setRegError] = useState<string | null>(null);
  const [regSuccess, setRegSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Directory filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'activo' | 'inactivo'>('all');

  // Detail & Edit state
  const [selectedEvaluadoId, setSelectedEvaluadoId] = useState<string | null>(null);
  const [editingEvaluado, setEditingEvaluado] = useState<Evaluado | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmResetHistoryId, setConfirmResetHistoryId] = useState<string | null>(null);
  const [confirmDeleteSimId, setConfirmDeleteSimId] = useState<string | null>(null);
  const [actionBusy, setActionBusy] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [backupNotice, setBackupNotice] = useState<{type: 'ok' | 'err'; text: string} | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [simFeedFilter, setSimFeedFilter] = useState<'all' | 'passed' | 'failed'>('all');
  const importInputRef = React.useRef<HTMLInputElement | null>(null);

  const normalizeId = (val: string) => val.trim().replace(/\s+/g, '');

  const copyShareUrl = async (docId?: string) => {
    const baseUrl = window.location.origin;
    const url = docId ? `${baseUrl}/?doc=${encodeURIComponent(normalizeId(docId))}` : baseUrl;
    const key = docId ? `doc:${normalizeId(docId)}` : 'app';
    try {
      await navigator.clipboard.writeText(url);
      setCopiedKey(key);
      setBackupNotice({
        type: 'ok',
        text: docId
          ? `Enlace directo copiado para el evaluado ID ${normalizeId(docId)}. Compártelo para que ingrese y sus simulacros aparezcan aquí automáticamente.`
          : 'Enlace compartido de la plataforma copiado al portapapeles. Todo simulacro realizado por evaluados registrados desde este enlace se reflejará en este panel.',
      });
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2500);
    } catch {
      setBackupNotice({
        type: 'ok',
        text: `Comparte este enlace directamente con tus evaluados: ${url}`,
      });
    }
  };

  // Aggregate metrics per evaluado
  const statsByEvaluado = useMemo(() => {
    const map = new Map<
      string,
      {
        sims: SimulacroRecord[];
        avgScore: number | null;
        bestScore: number | null;
        lastScore: number | null;
        passRate: number | null;
        axisAverages: Record<QuestionAxis, {correct: number; total: number; pct: number | null}>;
      }
    >();

    for (const ev of evaluados) {
      const evSims = simulacros
        .filter((s) => normalizeId(s.evaluadoId) === normalizeId(ev.id))
        .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());

      const axisTotals: Record<QuestionAxis, {correct: number; total: number}> = {
        lectura_critica: {correct: 0, total: 0},
        razonamiento_cuantitativo: {correct: 0, total: 0},
        competencias_ciudadanas: {correct: 0, total: 0},
        pedagogia_gestion: {correct: 0, total: 0},
      };

      for (const sim of evSims) {
        for (const ax of sim.axisBreakdown) {
          if (axisTotals[ax.axis]) {
            axisTotals[ax.axis].correct += ax.correct;
            axisTotals[ax.axis].total += ax.total;
          }
        }
      }

      const axisAverages: Record<QuestionAxis, {correct: number; total: number; pct: number | null}> = {
        lectura_critica: {
          ...axisTotals.lectura_critica,
          pct:
            axisTotals.lectura_critica.total > 0
              ? Math.round((axisTotals.lectura_critica.correct / axisTotals.lectura_critica.total) * 1000) / 10
              : null,
        },
        razonamiento_cuantitativo: {
          ...axisTotals.razonamiento_cuantitativo,
          pct:
            axisTotals.razonamiento_cuantitativo.total > 0
              ? Math.round(
                  (axisTotals.razonamiento_cuantitativo.correct /
                    axisTotals.razonamiento_cuantitativo.total) *
                    1000
                ) / 10
              : null,
        },
        competencias_ciudadanas: {
          ...axisTotals.competencias_ciudadanas,
          pct:
            axisTotals.competencias_ciudadanas.total > 0
              ? Math.round(
                  (axisTotals.competencias_ciudadanas.correct /
                    axisTotals.competencias_ciudadanas.total) *
                    1000
                ) / 10
              : null,
        },
        pedagogia_gestion: {
          ...axisTotals.pedagogia_gestion,
          pct:
            axisTotals.pedagogia_gestion.total > 0
              ? Math.round(
                  (axisTotals.pedagogia_gestion.correct / axisTotals.pedagogia_gestion.total) * 1000
                ) / 10
              : null,
        },
      };

      if (evSims.length === 0) {
        map.set(ev.id, {
          sims: [],
          avgScore: null,
          bestScore: null,
          lastScore: null,
          passRate: null,
          axisAverages,
        });
      } else {
        const sum = evSims.reduce((acc, s) => acc + s.score, 0);
        const passedCount = evSims.filter((s) => s.passed).length;
        map.set(ev.id, {
          sims: evSims,
          avgScore: Math.round((sum / evSims.length) * 100) / 100,
          bestScore: Math.max(...evSims.map((s) => s.score)),
          lastScore: evSims[0].score,
          passRate: Math.round((passedCount / evSims.length) * 100),
          axisAverages,
        });
      }
    }

    return map;
  }, [evaluados, simulacros]);

  // Cohort-wide metrics
  const globalMetrics = useMemo(() => {
    const activeCount = evaluados.filter((e) => e.status === 'activo').length;
    const totalSims = simulacros.length;
    const passedSims = simulacros.filter((s) => s.passed).length;
    const passRate = totalSims > 0 ? Math.round((passedSims / totalSims) * 100) : 0;

    let lcCorrect = 0;
    let lcTotal = 0;
    let rcCorrect = 0;
    let rcTotal = 0;
    for (const s of simulacros) {
      for (const ax of s.axisBreakdown) {
        if (ax.axis === 'lectura_critica') {
          lcCorrect += ax.correct;
          lcTotal += ax.total;
        } else if (ax.axis === 'razonamiento_cuantitativo') {
          rcCorrect += ax.correct;
          rcTotal += ax.total;
        }
      }
    }
    const lcPct = lcTotal > 0 ? Math.round((lcCorrect / lcTotal) * 100) : null;
    const rcPct = rcTotal > 0 ? Math.round((rcCorrect / rcTotal) * 100) : null;

    return {activeCount, totalSims, passRate, lcPct, rcPct};
  }, [evaluados, simulacros]);

  const filteredEvaluados = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return evaluados.filter((ev) => {
      if (statusFilter !== 'all' && ev.status !== statusFilter) return false;
      if (!q) return true;
      return (
        ev.id.toLowerCase().includes(q) ||
        ev.fullName.toLowerCase().includes(q) ||
        ev.cohort.toLowerCase().includes(q) ||
        getCargoById(ev.targetCargoId).title.toLowerCase().includes(q)
      );
    });
  }, [evaluados, searchQuery, statusFilter]);

  const selectedEvaluado = useMemo(
    () => evaluados.find((e) => e.id === selectedEvaluadoId) || null,
    [evaluados, selectedEvaluadoId]
  );

  const recentSimulacrosFeed = useMemo(() => {
    const evById = new Map<string, Evaluado>();
    for (const ev of evaluados) {
      evById.set(normalizeId(ev.id), ev);
    }
    const q = searchQuery.trim().toLowerCase();
    return [...simulacros]
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
      .map((sim) => ({
        sim,
        evaluado: evById.get(normalizeId(sim.evaluadoId)) || null,
      }))
      .filter(({sim, evaluado}) => {
        if (simFeedFilter === 'passed' && !sim.passed) return false;
        if (simFeedFilter === 'failed' && sim.passed) return false;
        if (!q) return true;
        return (
          sim.evaluadoId.toLowerCase().includes(q) ||
          (evaluado?.fullName.toLowerCase().includes(q) ?? false) ||
          sim.cargoTitle.toLowerCase().includes(q) ||
          (sim.testFocusLabel?.toLowerCase().includes(q) ?? false)
        );
      });
  }, [simulacros, evaluados, searchQuery, simFeedFilter]);

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);
    setRegSuccess(null);

    const cleanId = normalizeId(regId);
    const cleanName = regName.trim();

    if (cleanId.length < 4) {
      setRegError('El número de identificación debe tener al menos 4 caracteres.');
      return;
    }
    if (cleanName.length < 3) {
      setRegError('Ingresa el nombre completo del aspirante.');
      return;
    }
    if (evaluados.some((ev) => normalizeId(ev.id) === cleanId)) {
      setRegError(`Ya existe un evaluado registrado con la identificación ${cleanId}.`);
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await createEvaluado({
        id: cleanId,
        fullName: cleanName,
        email: regEmail.trim(),
        phone: regPhone.trim(),
        cohort: regCohort.trim() || 'Cohorte 2026–2027',
        targetCargoId: regCargoId,
        notes: regNotes.trim(),
      });
      await onRefreshState();
      setRegSuccess(`Evaluado ${created.fullName} (ID ${created.id}) registrado correctamente.`);
      setRegId('');
      setRegName('');
      setRegEmail('');
      setRegPhone('');
      setRegNotes('');
      setShowRegisterForm(false);
    } catch (err) {
      setRegError(err instanceof Error ? err.message : 'Error al registrar al evaluado.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEvaluado) return;
    setEditError(null);
    setActionBusy(true);
    try {
      await updateEvaluado(editingEvaluado.id, {
        fullName: editingEvaluado.fullName,
        email: editingEvaluado.email,
        phone: editingEvaluado.phone,
        cohort: editingEvaluado.cohort,
        targetCargoId: editingEvaluado.targetCargoId,
        notes: editingEvaluado.notes,
        status: editingEvaluado.status,
      });
      await onRefreshState();
      setEditingEvaluado(null);
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'No fue posible actualizar el registro.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleDeleteEvaluado = async (id: string) => {
    setActionBusy(true);
    try {
      await deleteEvaluado(id);
      if (selectedEvaluadoId === id) setSelectedEvaluadoId(null);
      setConfirmDeleteId(null);
      await onRefreshState();
    } finally {
      setActionBusy(false);
    }
  };

  const handleResetHistory = async (id: string) => {
    setActionBusy(true);
    try {
      await resetEvaluadoAntiRepetitionHistory(id);
      setConfirmResetHistoryId(null);
      setConfirmDeleteSimId(null);
      await onRefreshState();
    } finally {
      setActionBusy(false);
    }
  };

  const handleDeleteSingleSimulacro = async (simId: string) => {
    setActionBusy(true);
    try {
      await deleteSimulacroById(simId);
      setConfirmDeleteSimId(null);
      await onRefreshState();
    } finally {
      setActionBusy(false);
    }
  };

  const handleExportBackup = async () => {
    setBackupNotice(null);
    setActionBusy(true);
    try {
      const json = await buildBackupJson();
      const blob = new Blob([json], {type: 'application/json;charset=utf-8'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const dateStr = new Date().toISOString().slice(0, 10);
      a.download = `respaldo_evaluados_miguel_sevilla_${dateStr}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setBackupNotice({
        type: 'ok',
        text: `Respaldo descargado con ${evaluados.length} evaluados y ${simulacros.length} simulacros.`,
      });
    } catch (err) {
      setBackupNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'No fue posible exportar el respaldo.',
      });
    } finally {
      setActionBusy(false);
    }
  };

  const handleImportBackupFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBackupNotice(null);
    setActionBusy(true);
    try {
      const text = await file.text();
      const result = await importBackupJson(text);
      await onRefreshState();
      setBackupNotice({
        type: 'ok',
        text: `Respaldo integrado sin borrar registros previos: ${result.addedEvaluados} evaluados nuevos y ${result.addedSimulacros} simulacros agregados.`,
      });
    } catch (err) {
      setBackupNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error al importar el archivo de respaldo.',
      });
    } finally {
      setActionBusy(false);
    }
  };

  const handleManualSync = async () => {
    setIsSyncing(true);
    setBackupNotice(null);
    try {
      await onRefreshState();
    } catch (err) {
      setBackupNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'No fue posible sincronizar los cambios.',
      });
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header row */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E6E0D8] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-[#5E687E]">
            Módulo de Administración y Seguimiento · Consultoría Miguel Sevilla
          </p>
          <h1 className="mt-1 font-editorial text-2xl font-semibold text-[#232A3B] sm:text-3xl">
            Panel del Tutor Miguel Sevilla
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#5E687E]">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                liveConnected ? 'bg-[#2E8B63]' : 'bg-[#7CB9E8]'
              }`}
              aria-hidden="true"
            />
            <span>
              {liveConnected
                ? 'Sincronización en tiempo real conectada'
                : 'Sincronización automática activa'}
              {lastSyncedAt
                ? ` · Última actualización ${new Date(lastSyncedAt).toLocaleTimeString('es-CO', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })}`
                : ''}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={importInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportBackupFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => void copyShareUrl()}
            title="Copiar el enlace de acceso de esta plataforma para compartirlo con evaluados o tras Publish"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#D8E0F7] bg-[#EEF1FC] px-3 py-2 text-xs font-semibold text-[#28336B] transition-colors hover:bg-[#E2E8FA] whitespace-nowrap"
          >
            {copiedKey === 'app' ? (
              <Check className="h-3.5 w-3.5 text-[#2E8B63]" />
            ) : (
              <Share2 className="h-3.5 w-3.5" />
            )}
            <span>{copiedKey === 'app' ? 'Enlace copiado' : 'Copiar enlace'}</span>
          </button>
          <button
            type="button"
            disabled={isSyncing || actionBusy}
            onClick={handleManualSync}
            title="Traer los últimos simulacros y cambios realizados"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#BCEAD5] bg-[#EEFBF4] px-3 py-2 text-xs font-semibold text-[#1D5E43] transition-colors hover:bg-[#DFF6EA] whitespace-nowrap disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Sincronizando...' : 'Actualizar cambios'}</span>
          </button>
          <button
            type="button"
            disabled={actionBusy}
            onClick={handleExportBackup}
            title="Descargar copia de seguridad de todos los evaluados y su historial"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#D8E0F7] bg-[#F2F5FD] px-3 py-2 text-xs font-semibold text-[#28336B] transition-colors hover:bg-[#E7ECFB] whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Exportar respaldo</span>
          </button>
          <button
            type="button"
            disabled={actionBusy}
            onClick={() => importInputRef.current?.click()}
            title="Fusionar evaluados desde un respaldo JSON sin borrar registros actuales"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#DBD3C8] bg-[#FFFDFB] px-3 py-2 text-xs font-semibold text-[#465066] transition-colors hover:bg-[#F5F1EA] whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Importar respaldo</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setShowRegisterForm((prev) => !prev);
              setRegError(null);
              setRegSuccess(null);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#5D6FB3] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4B5C9E] whitespace-nowrap shrink-0"
          >
            <UserPlus className="h-4 w-4" />
            <span>{showRegisterForm ? 'Ocultar formulario' : 'Registrar evaluado'}</span>
          </button>
        </div>
      </div>

      {backupNotice && (
        <div
          role={backupNotice.type === 'err' ? 'alert' : 'status'}
          className={`mt-5 flex items-center justify-between gap-4 rounded-lg border px-4 py-3 text-xs ${
            backupNotice.type === 'ok'
              ? 'border-[#BCEAD5] bg-[#EEFBF4] text-[#1D5E43]'
              : 'border-[#F2C9D0] bg-[#FDF0F2] text-[#8B2C3B]'
          }`}
        >
          <span>{backupNotice.text}</span>
          <button
            type="button"
            onClick={() => setBackupNotice(null)}
            className="font-semibold hover:underline"
          >
            Cerrar
          </button>
        </div>
      )}

      {/* Feedback banner after registration */}
      {regSuccess && (
        <div
          role="status"
          className="mt-6 flex items-center justify-between gap-4 rounded-lg border border-[#BCEAD5] bg-[#EEFBF4] px-4 py-3 text-sm text-[#1D5E43]"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2E8B63]" />
            <span>{regSuccess}</span>
          </div>
          <button
            type="button"
            onClick={() => setRegSuccess(null)}
            className="text-xs font-semibold text-[#1D5E43] hover:underline"
          >
            Ocultar
          </button>
        </div>
      )}

      {/* 4-column KPI strip */}
      <section
        aria-label="Resumen de cohorte"
        className="mt-6 grid grid-cols-1 divide-y divide-[#E6E0D8] overflow-hidden rounded-xl border border-[#E6E0D8] bg-[#FFFDFB] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
      >
        <div className="bg-[#F6F4FF]/70 p-5">
          <p className="text-xs font-medium text-[#4D3F85]">Evaluados registrados</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#232A3B]">
            {evaluados.length}
          </p>
          <p className="mt-1 text-xs text-[#5E687E]">{globalMetrics.activeCount} activos</p>
        </div>
        <div className="bg-[#EFF7FE]/70 p-5">
          <p className="text-xs font-medium text-[#27557D]">Simulacros aplicados</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#232A3B]">
            {globalMetrics.totalSims}
          </p>
          <p className="mt-1 text-xs text-[#5E687E]">
            Tasa de superación de umbral: {globalMetrics.passRate}%
          </p>
        </div>
        <div className="bg-[#EEFBF4]/70 p-5">
          <p className="text-xs font-medium text-[#1D5E43]">Acierto en Lectura Crítica</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#232A3B]">
            {globalMetrics.lcPct !== null ? `${globalMetrics.lcPct}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-[#5E687E]">Promedio acumulado de la cohorte</p>
        </div>
        <div className="bg-[#FFF7EE]/70 p-5">
          <p className="text-xs font-medium text-[#7D4923]">Acierto en Razonamiento Cuantitativo</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#232A3B]">
            {globalMetrics.rcPct !== null ? `${globalMetrics.rcPct}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-[#5E687E]">Promedio acumulado de la cohorte</p>
        </div>
      </section>

      {/* New Evaluado Registration Panel */}
      {showRegisterForm && (
        <section
          aria-labelledby="register-evaluado-heading"
          className="mt-8 rounded-xl border border-[#E6E0D8] bg-[#FFFDFB] p-6"
        >
          <div className="flex items-center justify-between border-b border-[#E6E0D8] pb-4">
            <div>
              <h2 id="register-evaluado-heading" className="font-editorial text-lg font-semibold text-[#232A3B]">
                Registrar nuevo aspirante / evaluado
              </h2>
              <p className="mt-0.5 text-xs text-[#5E687E]">
                El número de identificación es único y habilita el ingreso inmediato del evaluado y su historial anti-repetición.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowRegisterForm(false)}
              className="rounded-lg p-1.5 text-[#5E687E] hover:bg-[#F3EFE9] hover:text-[#232A3B]"
              aria-label="Cerrar formulario de registro"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleRegisterSubmit} className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="reg-fullname" className="block text-xs font-semibold text-[#465066]">
                Nombre completo *
              </label>
              <input
                id="reg-fullname"
                type="text"
                required
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="Ej. María Fernanda Córdoba Ruiz"
                className="mt-1.5 w-full rounded-lg border border-[#DBD3C8] bg-[#FFFDFB] px-3.5 py-2 text-sm text-[#232A3B] placeholder:text-[#8E96A8] focus:border-[#6879B8] focus:outline-none focus:ring-2 focus:ring-[#6879B8]/20"
              />
            </div>

            <div>
              <label htmlFor="reg-id" className="block text-xs font-semibold text-[#465066]">
                Número de identificación (ID único) *
              </label>
              <input
                id="reg-id"
                type="text"
                required
                value={regId}
                onChange={(e) => setRegId(e.target.value)}
                placeholder="Ej. 1020304050"
                className="mt-1.5 w-full rounded-lg border border-[#DBD3C8] bg-[#FFFDFB] px-3.5 py-2 font-mono text-sm text-[#232A3B] placeholder:text-[#8E96A8] focus:border-[#6879B8] focus:outline-none focus:ring-2 focus:ring-[#6879B8]/20"
              />
            </div>

            <div>
              <label htmlFor="reg-cargo" className="block text-xs font-semibold text-[#465066]">
                Plaza / Cargo objetivo inicial
              </label>
              <select
                id="reg-cargo"
                value={regCargoId}
                onChange={(e) => setRegCargoId(e.target.value as CargoId)}
                className="mt-1.5 w-full rounded-lg border border-[#DBD3C8] bg-[#FFFDFB] px-3.5 py-2 text-sm text-[#232A3B] focus:border-[#6879B8] focus:outline-none focus:ring-2 focus:ring-[#6879B8]/20"
              >
                {CARGOS_CONCURSO.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} (Umbral {c.thresholdScore})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-xs font-semibold text-[#465066]">
                Correo electrónico (opcional)
              </label>
              <input
                id="reg-email"
                type="email"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="aspirante@correo.edu.co"
                className="mt-1.5 w-full rounded-lg border border-[#DBD3C8] bg-[#FFFDFB] px-3.5 py-2 text-sm text-[#232A3B] placeholder:text-[#8E96A8] focus:border-[#6879B8] focus:outline-none focus:ring-2 focus:ring-[#6879B8]/20"
              />
            </div>

            <div>
              <label htmlFor="reg-phone" className="block text-xs font-semibold text-[#465066]">
                Teléfono de contacto (opcional)
              </label>
              <input
                id="reg-phone"
                type="text"
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                placeholder="3001234567"
                className="mt-1.5 w-full rounded-lg border border-[#DBD3C8] bg-[#FFFDFB] px-3.5 py-2 font-mono text-sm text-[#232A3B] placeholder:text-[#8E96A8] focus:border-[#6879B8] focus:outline-none focus:ring-2 focus:ring-[#6879B8]/20"
              />
            </div>

            <div>
              <label htmlFor="reg-cohort" className="block text-xs font-semibold text-[#465066]">
                Cohorte / ETC (opcional)
              </label>
              <input
                id="reg-cohort"
                type="text"
                value={regCohort}
                onChange={(e) => setRegCohort(e.target.value)}
                placeholder="Ej. Cohorte 2026–2027 · ETC Bolívar"
                className="mt-1.5 w-full rounded-lg border border-[#DBD3C8] bg-[#FFFDFB] px-3.5 py-2 text-sm text-[#232A3B] placeholder:text-[#8E96A8] focus:border-[#6879B8] focus:outline-none focus:ring-2 focus:ring-[#6879B8]/20"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label htmlFor="reg-notes" className="block text-xs font-semibold text-[#465066]">
                Observaciones iniciales del tutor (opcional)
              </label>
              <input
                id="reg-notes"
                type="text"
                value={regNotes}
                onChange={(e) => setRegNotes(e.target.value)}
                placeholder="Prioridades diagnósticas o meta de entrenamiento..."
                className="mt-1.5 w-full rounded-lg border border-[#DBD3C8] bg-[#FFFDFB] px-3.5 py-2 text-sm text-[#232A3B] placeholder:text-[#8E96A8] focus:border-[#6879B8] focus:outline-none focus:ring-2 focus:ring-[#6879B8]/20"
              />
            </div>

            {regError && (
              <div
                role="alert"
                className="sm:col-span-2 lg:col-span-3 flex items-center gap-2 rounded-lg border border-[#F2C9D0] bg-[#FDF1F3] px-3.5 py-2.5 text-xs text-[#8B2C3B]"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-[#B44A5B]" />
                <span>{regError}</span>
              </div>
            )}

            <div className="sm:col-span-2 lg:col-span-3 rounded-lg border border-[#D5E8FA] bg-[#EFF7FE]/80 px-3.5 py-2.5 text-xs leading-relaxed text-[#254261]">
              Los datos personales ingresados en este registro están sujetos a las normas y leyes de
              Colombia sobre protección y manejo de información personal (
              <strong>Ley 1581 de 2012</strong>, <strong>Decreto 1377 de 2013</strong> y Art. 15
              C.P.).{' '}
              {onOpenPrivacyPolicy && (
                <button
                  type="button"
                  onClick={onOpenPrivacyPolicy}
                  className="font-semibold text-[#28336B] underline underline-offset-2 hover:text-[#4D5E9E]"
                >
                  Consultar política completa
                </button>
              )}
            </div>

            <div className="sm:col-span-2 lg:col-span-3 flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowRegisterForm(false)}
                className="rounded-lg border border-[#DBD3C8] bg-[#FFFDFB] px-4 py-2 text-xs font-semibold text-[#465066] hover:bg-[#F5F1EA]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-lg bg-[#5D6FB3] px-5 py-2 text-xs font-semibold text-white hover:bg-[#4B5C9E] disabled:opacity-50"
              >
                {isSubmitting ? 'Guardando...' : 'Guardar registro'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Live Feed: Recent Simulacros Submitted by Registered Evaluados */}
      <section
        aria-labelledby="simulacros-feed-heading"
        className="mt-8 rounded-xl border border-[#E6E0D8] bg-[#FFFDFB]"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-[#E6E0D8] p-5 sm:flex-row sm:items-center">
          <div>
            <h2
              id="simulacros-feed-heading"
              className="font-editorial text-lg font-semibold text-[#232A3B]"
            >
              Simulacros realizados por los evaluados ({simulacros.length})
            </h2>
            <p className="mt-0.5 text-xs text-[#5E687E]">
              Visualización centralizada y en tiempo real de todas las pruebas finalizadas desde este
              enlace o desde Publish.
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-[#F3EFE9] p-1">
            {(
              [
                {id: 'all', label: 'Todos'},
                {id: 'passed', label: 'Supera umbral'},
                {id: 'failed', label: 'Bajo umbral'},
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSimFeedFilter(opt.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  simFeedFilter === opt.id
                    ? 'bg-[#FFFDFB] text-[#232A3B] shadow-xs'
                    : 'text-[#5E687E] hover:text-[#232A3B]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {recentSimulacrosFeed.length === 0 ? (
          <div className="p-8 text-center text-xs leading-relaxed text-[#6E778B]">
            {simulacros.length === 0
              ? 'Aún no hay simulacros finalizados. Comparte el enlace con tus evaluados registrados para que presenten sus pruebas y sus resultados aparezcan aquí automáticamente.'
              : 'No hay simulacros que coincidan con el filtro aplicado.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E6E0D8] bg-[#F7F4EE] font-semibold text-[#5E687E]">
                <tr>
                  <th className="px-4 py-3">Fecha y hora</th>
                  <th className="px-4 py-3">Evaluado registrado</th>
                  <th className="px-4 py-3">Cargo y prueba aplicada</th>
                  <th className="px-4 py-3 text-right">Aciertos</th>
                  <th className="px-4 py-3 text-right">Puntaje</th>
                  <th className="px-4 py-3">Umbral</th>
                  <th className="px-4 py-3 text-right">Seguimiento</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE2]">
                {recentSimulacrosFeed.slice(0, 25).map(({sim, evaluado}) => (
                  <tr key={sim.id} className="transition-colors hover:bg-[#FAF7F2]">
                    <td className="px-4 py-3 font-mono tabular-nums text-[#465066] whitespace-nowrap">
                      {new Date(sim.completedAt).toLocaleString('es-CO', {
                        year: 'numeric',
                        month: 'short',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#232A3B]">
                        {evaluado ? evaluado.fullName : `Evaluado ID ${sim.evaluadoId}`}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-[#6E778B]">
                        ID {sim.evaluadoId}
                        {evaluado ? ` · ${evaluado.cohort}` : ''}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#232A3B]">{sim.cargoTitle}</p>
                      <p className="mt-0.5 text-[11px] text-[#6E778B]">
                        {sim.testFocusLabel || 'Prueba Integral'}
                        {sim.difficultyLabel ? ` · ${sim.difficultyLabel}` : ''} ·{' '}
                        {sim.questionCount} preg.
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-[#3C465C]">
                      {sim.correctCount}/{sim.questionCount}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-[#232A3B]">
                      {sim.score.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {sim.passed ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#E8F8F0] px-2 py-0.5 font-medium text-[#1D5E43]">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#2E8B63]" />
                          Supera ({sim.thresholdScore})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#FDF0F2] px-2 py-0.5 font-medium text-[#8B2C3B]">
                          <AlertCircle className="h-3.5 w-3.5 text-[#B44A5B]" />
                          Bajo ({sim.thresholdScore})
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-2">
                        {evaluado && sim.items.length > 0 && (
                          <button
                            type="button"
                            onClick={() => onInspectSimulacro(sim, evaluado)}
                            className="rounded-md border border-[#D8E0F7] bg-[#EEF1FC] px-2.5 py-1 font-semibold text-[#28336B] hover:bg-[#E2E8FA]"
                          >
                            Ver informe
                          </button>
                        )}
                        {evaluado && (
                          <button
                            type="button"
                            onClick={() => setSelectedEvaluadoId(evaluado.id)}
                            className="font-semibold text-[#5D6FB3] hover:underline"
                          >
                            Expediente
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
      </section>

      {/* Evaluados Directory */}
      <section className="mt-8 rounded-xl border border-[#E6E0D8] bg-[#FFFDFB]">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E6E0D8] p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-editorial text-lg font-semibold text-[#232A3B]">
              Directorio de Evaluados y Seguimiento Individual
            </h2>
            <p className="mt-0.5 text-xs text-[#5E687E]">
              Consulta el progreso histórico, desempeño por eje y auditoría anti-repetición de cada aspirante.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E96A8]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por nombre, ID o cohorte..."
                className="w-64 rounded-lg border border-[#DBD3C8] bg-[#FFFDFB] py-2 pl-9 pr-3 text-xs text-[#232A3B] placeholder:text-[#8E96A8] focus:border-[#6879B8] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-[#F3EFE9] p-1">
              {(['all', 'activo', 'inactivo'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    statusFilter === st
                      ? 'bg-[#FFFDFB] text-[#232A3B] shadow-xs'
                      : 'text-[#5E687E] hover:text-[#232A3B]'
                  }`}
                >
                  {st === 'all' ? 'Todos' : st === 'activo' ? 'Activos' : 'Inactivos'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredEvaluados.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#6E778B]">
            No se encontraron evaluados que coincidan con los criterios de búsqueda.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E6E0D8] bg-[#F7F4EE] text-xs font-semibold text-[#5E687E]">
                <tr>
                  <th className="px-4 py-3">Identificación</th>
                  <th className="px-4 py-3">Evaluado y cohorte</th>
                  <th className="px-4 py-3">Plaza objetivo</th>
                  <th className="px-4 py-3 text-right">Simulacros</th>
                  <th className="px-4 py-3 text-right">Último / Prom.</th>
                  <th className="px-4 py-3">Estado umbral</th>
                  <th className="px-4 py-3 text-right">Reactivos únicos</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE2]">
                {filteredEvaluados.map((ev) => {
                  const cargo = getCargoById(ev.targetCargoId);
                  const st = statsByEvaluado.get(ev.id);
                  const lastSim = st?.sims[0];
                  const isSelected = selectedEvaluadoId === ev.id;

                  return (
                    <tr
                      key={ev.id}
                      className={`transition-colors hover:bg-[#FAF7F2] ${
                        isSelected ? 'bg-[#F2F5FD]' : ''
                      }`}
                    >
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold tabular-nums text-[#232A3B]">
                        {ev.id}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#232A3B]">{ev.fullName}</p>
                        <p className="mt-0.5 text-xs text-[#6E778B]">
                          {ev.cohort} · {ev.status === 'activo' ? 'Activo' : 'Inactivo'}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-xs font-medium text-[#3C465C]">{cargo.shortTitle}</p>
                        <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#6E778B]">
                          Mín. {cargo.thresholdScore},00
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-[#3C465C]">
                        {st?.sims.length ?? 0}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums">
                        {st && st.lastScore !== null && st.avgScore !== null ? (
                          <div>
                            <span className="font-semibold text-[#232A3B]">
                              {st.lastScore.toFixed(1)}
                            </span>
                            <span className="text-[#8E96A8]"> / </span>
                            <span className="text-[#5E687E]">{st.avgScore.toFixed(1)}</span>
                          </div>
                        ) : (
                          <span className="text-[#8E96A8]">Sin registros</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        {lastSim ? (
                          lastSim.passed ? (
                            <span className="inline-flex items-center gap-1.5 font-medium text-[#1D5E43]">
                              <CheckCircle2 className="h-3.5 w-3.5 text-[#2E8B63]" />
                              Supera ({lastSim.thresholdScore})
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 font-medium text-[#8B2C3B]">
                              <AlertCircle className="h-3.5 w-3.5 text-[#B44A5B]" />
                              Bajo umbral ({lastSim.thresholdScore})
                            </span>
                          )
                        ) : (
                          <span className="text-[#8E96A8]">Pendiente</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-[#3C465C]">
                        {ev.seenQuestionIds.length}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedEvaluadoId(isSelected ? null : ev.id)
                            }
                            className="inline-flex items-center gap-1 rounded-md border border-[#E6E0D8] bg-[#FFFDFB] px-2.5 py-1.5 text-xs font-medium text-[#232A3B] hover:bg-[#F3EFE9] whitespace-nowrap"
                          >
                            <Eye className="h-3.5 w-3.5 text-[#5D6FB3]" />
                            <span>{isSelected ? 'Ocultar' : 'Expediente'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void copyShareUrl(ev.id)}
                            title={`Copiar enlace directo para ${ev.fullName}`}
                            className="rounded-md border border-[#E6E0D8] bg-[#FFFDFB] p-1.5 text-[#5E687E] hover:bg-[#EEF1FC] hover:text-[#28336B]"
                          >
                            {copiedKey === `doc:${normalizeId(ev.id)}` ? (
                              <Check className="h-3.5 w-3.5 text-[#2E8B63]" />
                            ) : (
                              <Link2 className="h-3.5 w-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingEvaluado({...ev});
                              setEditError(null);
                            }}
                            title="Editar evaluado"
                            className="rounded-md border border-[#E6E0D8] bg-[#FFFDFB] p-1.5 text-[#5E687E] hover:bg-[#F3EFE9] hover:text-[#232A3B]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          {confirmDeleteId === ev.id ? (
                            <button
                              type="button"
                              disabled={actionBusy}
                              onClick={() => handleDeleteEvaluado(ev.id)}
                              className="rounded-md bg-[#BA5163] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#A14051] whitespace-nowrap"
                            >
                              Confirmar
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(ev.id)}
                              title="Eliminar evaluado"
                              className="rounded-md border border-[#E6E0D8] bg-[#FFFDFB] p-1.5 text-[#5E687E] hover:border-[#F2C9D0] hover:bg-[#FDF1F3] hover:text-[#8B2C3B]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Edit Evaluado Modal */}
      {editingEvaluado && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#232A3B]/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-xl rounded-xl border border-[#E6E0D8] bg-[#FFFDFB] p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E6E0D8] pb-3">
              <div>
                <p className="font-mono text-xs text-[#6E778B]">ID {editingEvaluado.id}</p>
                <h3 className="font-editorial text-lg font-semibold text-[#232A3B]">
                  Editar datos del evaluado
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingEvaluado(null)}
                className="rounded-lg p-1.5 text-[#5E687E] hover:bg-[#F3EFE9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#465066]">Nombre completo</label>
                <input
                  type="text"
                  required
                  value={editingEvaluado.fullName}
                  onChange={(e) =>
                    setEditingEvaluado({...editingEvaluado, fullName: e.target.value})
                  }
                  className="mt-1 w-full rounded-lg border border-[#DBD3C8] bg-[#FFFDFB] px-3 py-2 text-sm text-[#232A3B] focus:border-[#6879B8] focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#465066]">Correo</label>
                  <input
                    type="email"
                    value={editingEvaluado.email}
                    onChange={(e) =>
                      setEditingEvaluado({...editingEvaluado, email: e.target.value})
                    }
                    className="mt-1 w-full rounded-lg border border-[#DBD3C8] bg-[#FFFDFB] px-3 py-2 text-sm text-[#232A3B] focus:border-[#6879B8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#465066]">Teléfono</label>
                  <input
                    type="text"
                    value={editingEvaluado.phone}
                    onChange={(e) =>
                      setEditingEvaluado({...editingEvaluado, phone: e.target.value})
                    }
                    className="mt-1 w-full rounded-lg border border-[#DBD3C8] bg-[#FFFDFB] px-3 py-2 font-mono text-sm text-[#232A3B] focus:border-[#6879B8] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#465066]">Cohorte</label>
                  <input
                    type="text"
                    value={editingEvaluado.cohort}
                    onChange={(e) =>
                      setEditingEvaluado({...editingEvaluado, cohort: e.target.value})
                    }
                    className="mt-1 w-full rounded-lg border border-[#DBD3C8] bg-[#FFFDFB] px-3 py-2 text-sm text-[#232A3B] focus:border-[#6879B8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#465066]">Estado</label>
                  <select
                    value={editingEvaluado.status}
                    onChange={(e) =>
                      setEditingEvaluado({
                        ...editingEvaluado,
                        status: e.target.value as 'activo' | 'inactivo',
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#DBD3C8] bg-[#FFFDFB] px-3 py-2 text-sm text-[#232A3B] focus:border-[#6879B8] focus:outline-none"
                  >
                    <option value="activo">Activo</option>
                    <option value="inactivo">Inactivo</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#465066]">Plaza objetivo</label>
                <select
                  value={editingEvaluado.targetCargoId}
                  onChange={(e) =>
                    setEditingEvaluado({
                      ...editingEvaluado,
                      targetCargoId: e.target.value as CargoId,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-[#DBD3C8] bg-[#FFFDFB] px-3 py-2 text-sm text-[#232A3B] focus:border-[#6879B8] focus:outline-none"
                >
                  {CARGOS_CONCURSO.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#465066]">
                  Observaciones pedagógicas
                </label>
                <textarea
                  rows={2}
                  value={editingEvaluado.notes}
                  onChange={(e) =>
                    setEditingEvaluado({...editingEvaluado, notes: e.target.value})
                  }
                  className="mt-1 w-full rounded-lg border border-[#DBD3C8] bg-[#FFFDFB] px-3 py-2 text-sm text-[#232A3B] focus:border-[#6879B8] focus:outline-none"
                />
              </div>

              {editError && (
                <p className="text-xs text-[#8B2C3B]">{editError}</p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingEvaluado(null)}
                  className="rounded-lg border border-[#DBD3C8] bg-[#FFFDFB] px-4 py-2 text-xs font-semibold text-[#465066] hover:bg-[#F5F1EA]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={actionBusy}
                  className="rounded-lg bg-[#5D6FB3] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4B5C9E]"
                >
                  {actionBusy ? 'Guardando...' : 'Guardar cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detailed Evaluado Dossier Panel */}
      {selectedEvaluado && (() => {
        const st = statsByEvaluado.get(selectedEvaluado.id);
        const targetCargo = getCargoById(selectedEvaluado.targetCargoId);

        return (
          <section
            aria-label="Expediente del evaluado"
            className="mt-8 rounded-xl border border-[#E6E0D8] bg-[#FFFDFB] p-6"
          >
            <div className="flex flex-col justify-between gap-4 border-b border-[#E6E0D8] pb-5 sm:flex-row sm:items-start">
              <div>
                <p className="text-xs font-mono text-[#6E778B]">
                  Expediente individual · ID {selectedEvaluado.id} · {selectedEvaluado.cohort}
                </p>
                <h2 className="mt-1 font-editorial text-xl font-semibold text-[#232A3B]">
                  {selectedEvaluado.fullName}
                </h2>
                <p className="mt-1 text-xs text-[#5E687E]">
                  Plaza objetivo: <strong className="text-[#232A3B]">{targetCargo.title}</strong> ·
                  Umbral de referencia: {targetCargo.thresholdScore},00/100,00
                </p>
                {selectedEvaluado.notes && (
                  <p className="mt-2 text-xs italic text-[#5E687E]">
                    Nota del tutor: {selectedEvaluado.notes}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onEnterAsEvaluado(selectedEvaluado)}
                  className="rounded-lg border border-[#D8E0F7] bg-[#F2F5FD] px-3.5 py-2 text-xs font-semibold text-[#28336B] hover:bg-[#E7ECFB] whitespace-nowrap"
                >
                  Abrir vista de este evaluado
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedEvaluadoId(null)}
                  className="rounded-lg p-2 text-[#5E687E] hover:bg-[#F3EFE9]"
                  aria-label="Cerrar expediente"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-6 grid gap-8 lg:grid-cols-12">
              {/* Left: Progress Chart */}
              <div className="lg:col-span-7">
                <h3 className="text-sm font-semibold text-[#232A3B]">
                  Evolución histórica de puntajes
                </h3>
                <p className="mt-0.5 text-xs text-[#6E778B]">
                  Comparación frente al umbral eliminatorio de referencia ({targetCargo.thresholdScore},00)
                </p>
                <div className="mt-4">
                  <ProgressChart
                    simulacros={st?.sims || []}
                    threshold={targetCargo.thresholdScore}
                  />
                </div>
              </div>

              {/* Right: Axis Breakdown */}
              <div className="lg:col-span-5">
                <h3 className="text-sm font-semibold text-[#232A3B]">
                  Diagnóstico acumulado por competencia
                </h3>
                <p className="mt-0.5 text-xs text-[#6E778B]">
                  Desempeño ponderado sobre reactivos respondidos
                </p>
                <div className="mt-4 divide-y divide-[#EFEAE2] rounded-lg border border-[#E6E0D8]">
                  {(Object.keys(AXIS_META) as QuestionAxis[]).map((axisKey) => {
                    const ax = st?.axisAverages[axisKey];
                    const palette = AXIS_BAR_PASTEL[axisKey];
                    return (
                      <div key={axisKey} className="p-3.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#3C465C]">
                            {AXIS_META[axisKey].label}
                          </span>
                          <span className="font-mono font-semibold tabular-nums text-[#232A3B]">
                            {ax?.pct !== null && ax?.pct !== undefined
                              ? `${ax.pct}% (${ax.correct}/${ax.total})`
                              : 'Sin datos'}
                          </span>
                        </div>
                        <div className={`mt-2 h-1.5 w-full overflow-hidden rounded-full ${palette.track}`}>
                          <div
                            className={`h-full transition-all ${palette.bar}`}
                            style={{width: `${ax?.pct ?? 0}%`}}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Simulations History Table */}
            <div className="mt-8">
              <h3 className="text-sm font-semibold text-[#232A3B]">
                Historial de simulacros ({st?.sims.length ?? 0})
              </h3>
              {!st || st.sims.length === 0 ? (
                <p className="mt-2 text-xs text-[#6E778B]">
                  Este evaluado aún no ha presentado simulacros en la plataforma.
                </p>
              ) : (
                <div className="mt-3 overflow-x-auto rounded-lg border border-[#E6E0D8]">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#E6E0D8] bg-[#F7F4EE] font-semibold text-[#5E687E]">
                      <tr>
                        <th className="px-4 py-2.5">Fecha</th>
                        <th className="px-4 py-2.5">Plaza y prueba</th>
                        <th className="px-4 py-2.5 text-right">Preguntas</th>
                        <th className="px-4 py-2.5 text-right">Puntaje</th>
                        <th className="px-4 py-2.5">Resultado</th>
                        <th className="px-4 py-2.5 text-right">Revisión</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFEAE2]">
                      {st.sims.map((sim) => (
                        <tr key={sim.id} className="hover:bg-[#FAF7F2]">
                          <td className="px-4 py-2.5 font-mono tabular-nums text-[#465066]">
                            {new Date(sim.completedAt).toLocaleDateString('es-CO', {
                              year: 'numeric',
                              month: 'short',
                              day: '2-digit',
                            })}
                          </td>
                          <td className="px-4 py-2.5">
                            <p className="font-medium text-[#232A3B]">{sim.cargoTitle}</p>
                            {(sim.testFocusLabel || sim.difficultyLabel) && (
                              <p className="mt-0.5 text-[11px] text-[#6E778B]">
                                {sim.testFocusLabel || 'Prueba Integral'}
                                {sim.difficultyLabel ? ` · ${sim.difficultyLabel}` : ''}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono tabular-nums text-[#3C465C]">
                            {sim.correctCount}/{sim.questionCount}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono font-semibold tabular-nums text-[#232A3B]">
                            {sim.score.toFixed(2)}
                          </td>
                          <td className="px-4 py-2.5">
                            {sim.passed ? (
                              <span className="inline-flex items-center gap-1 text-[#1D5E43]">
                                <CheckCircle2 className="h-3.5 w-3.5 text-[#2E8B63]" />
                                Supera ({sim.thresholdScore})
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[#8B2C3B]">
                                <AlertCircle className="h-3.5 w-3.5 text-[#B44A5B]" />
                                No supera ({sim.thresholdScore})
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-right">
                            <div className="inline-flex items-center justify-end gap-2">
                              {sim.items.length > 0 ? (
                                <button
                                  type="button"
                                  onClick={() => onInspectSimulacro(sim, selectedEvaluado)}
                                  className="font-semibold text-[#4B5C9E] hover:underline"
                                >
                                  Ver detalle
                                </button>
                              ) : (
                                <span className="text-[#8E96A8]">Histórico</span>
                              )}
                              {confirmDeleteSimId === sim.id ? (
                                <button
                                  type="button"
                                  disabled={actionBusy}
                                  onClick={() => handleDeleteSingleSimulacro(sim.id)}
                                  className="rounded bg-[#BA5163] px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-[#A14051]"
                                >
                                  Confirmar
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteSimId(sim.id)}
                                  className="text-[11px] font-medium text-[#6E778B] hover:text-[#8B2C3B] hover:underline"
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

            {/* Anti-repetition audit & permanent history deletion */}
            <div className="mt-8 border-t border-[#E6E0D8] pt-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-[#232A3B]">
                    Registro anti-repetición ({selectedEvaluado.seenQuestionIds.length} reactivos únicos excluidos)
                  </h3>
                  <p className="mt-0.5 text-xs text-[#6E778B]">
                    Borrar el historial elimina definitivamente todos los simulacros, puntajes y reactivos vistos de este evaluado.
                  </p>
                </div>

                {(selectedEvaluado.seenQuestionIds.length > 0 || (st?.sims.length ?? 0) > 0) && (
                  <div>
                    {confirmResetHistoryId === selectedEvaluado.id ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={actionBusy}
                          onClick={() => handleResetHistory(selectedEvaluado.id)}
                          className="rounded-lg bg-[#BA5163] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#A14051]"
                        >
                          Confirmar borrado definitivo
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmResetHistoryId(null)}
                          className="rounded-lg border border-[#DBD3C8] bg-[#FFFDFB] px-3 py-1.5 text-xs text-[#465066] hover:bg-[#F5F1EA]"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmResetHistoryId(selectedEvaluado.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#F2C9D0] bg-[#FDF1F3] px-3 py-1.5 text-xs font-medium text-[#8A2C3C] hover:bg-[#FAE3E7]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Borrar historial definitivamente</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {selectedEvaluado.seenQuestionIds.length > 0 && (
                <div className="mt-3 max-h-28 overflow-y-auto rounded-lg border border-[#E6E0D8] bg-[#FAF7F2] p-3 font-mono text-[11px] leading-relaxed text-[#5E687E]">
                  {selectedEvaluado.seenQuestionIds.join(' · ')}
                </div>
              )}
            </div>
          </section>
        );
      })()}
    </main>
  );
};
