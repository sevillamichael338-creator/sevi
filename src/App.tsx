import {lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {AlertCircle} from 'lucide-react';
import {ActiveSimulacro} from './components/ActiveSimulacro';
import {EvaluadoPortal} from './components/EvaluadoPortal';
import {LandingAccessView} from './components/LandingAccessView';
import {TopBar, type AppRoute} from './components/TopBar';

const NormativeModal = lazy(() =>
  import('./components/NormativeModal').then((m) => ({default: m.NormativeModal}))
);
const PresentationModal = lazy(() =>
  import('./components/PresentationModal').then((m) => ({default: m.PresentationModal}))
);
const PrivacyPolicyModal = lazy(() =>
  import('./components/PrivacyPolicyModal').then((m) => ({default: m.PrivacyPolicyModal}))
);
const SimulacroResultsView = lazy(() =>
  import('./components/SimulacroResultsView').then((m) => ({default: m.SimulacroResultsView}))
);
const TutorDashboard = lazy(() =>
  import('./components/TutorDashboard').then((m) => ({default: m.TutorDashboard}))
);
import {DIFFICULTY_MODE_OPTIONS, getCargoById, TEST_FOCUS_OPTIONS} from './data/normativa';
import {generateNonRepeatingSimulacro, scoreSimulacro} from './engine/questionEngine';
import {
  deleteSimulacroById,
  fetchAppState,
  flushPendingSimulacros,
  getPendingSyncCount,
  persistSimulacro,
  resetEvaluadoAntiRepetitionHistory,
  subscribeCrossTabSync,
  subscribeServerEvents,
} from './services/storageService';
import type {
  AppDatabaseState,
  CargoId,
  DifficultyMode,
  Evaluado,
  QuestionCountOption,
  SimulacroAttemptItem,
  SimulacroRecord,
  TestFocusMode,
} from './types/domain';

const SESSION_KEY = 'consultoria_sevilla_session_v1';

interface SavedSession {
  role: 'tutor' | 'evaluado';
  evaluadoId?: string;
}

function readSavedSession(): SavedSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedSession;
    if (parsed.role === 'tutor' || parsed.role === 'evaluado') {
      return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

function writeSavedSession(session: SavedSession | null): void {
  try {
    if (!session) {
      window.localStorage.removeItem(SESSION_KEY);
    } else {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage write errors
  }
}

export default function App() {
  const [dbState, setDbState] = useState<AppDatabaseState>({evaluados: [], simulacros: []});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [route, setRoute] = useState<AppRoute>('access');
  const [accessDefaultTab, setAccessDefaultTab] = useState<'evaluado' | 'tutor'>('evaluado');
  const [activeRole, setActiveRole] = useState<'tutor' | 'evaluado' | null>(null);
  const [activeEvaluadoId, setActiveEvaluadoId] = useState<string | null>(null);
  const [normativaOpen, setNormativaOpen] = useState(false);
  const [presentationOpen, setPresentationOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  // Active exam session state
  const [runningExam, setRunningExam] = useState<{
    cargoId: CargoId;
    questionCount: QuestionCountOption;
    testFocus: TestFocusMode;
    testFocusLabel: string;
    difficultyMode: DifficultyMode;
    difficultyLabel: string;
    startedAt: string;
    evaluadoSnapshot: Evaluado;
    items: SimulacroAttemptItem[];
  } | null>(null);

  // Selected result for inspection
  const [inspectingSimulacro, setInspectingSimulacro] = useState<{
    sim: SimulacroRecord;
    evaluado: Evaluado;
    returnRoute: 'evaluado' | 'tutor';
  } | null>(null);

  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [liveConnected, setLiveConnected] = useState(false);
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(() => getPendingSyncCount());
  const [initialDocId] = useState<string>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return (params.get('doc') || params.get('evaluado') || '').trim().replace(/\s+/g, '');
    } catch {
      return '';
    }
  });
  const syncInFlightRef = useRef<Promise<AppDatabaseState> | null>(null);
  const knownVersionRef = useRef<number | undefined>(undefined);

  const refreshState = useCallback(async (opts?: {lightweight?: boolean}) => {
    if (syncInFlightRef.current) {
      return syncInFlightRef.current;
    }
    const promise = (async () => {
      const data = await fetchAppState({
        lightweight: opts?.lightweight,
        knownVersion: knownVersionRef.current,
      });
      if (typeof data.version === 'number') {
        knownVersionRef.current = data.version;
      }
      setDbState(data);
      setPendingSyncCount(getPendingSyncCount());
      setLastSyncedAt(new Date().toISOString());
      return data;
    })().finally(() => {
      syncInFlightRef.current = null;
    });
    syncInFlightRef.current = promise;
    return promise;
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const tutorParam = params.get('tutor') === '1';
        if (tutorParam) {
          setAccessDefaultTab('tutor');
        }

        const data = await fetchAppState();
        if (!mounted) return;
        if (typeof data.version === 'number') {
          knownVersionRef.current = data.version;
        }
        setDbState(data);
        setPendingSyncCount(getPendingSyncCount());
        setLastSyncedAt(new Date().toISOString());

        if (initialDocId || tutorParam) {
          // Shared link with explicit target overrides prior browser session
          setRoute('access');
          return;
        }

        const saved = readSavedSession();
        if (saved?.role === 'tutor') {
          setActiveRole('tutor');
          setRoute('tutor');
        } else if (saved?.role === 'evaluado' && saved.evaluadoId) {
          const found = data.evaluados.find(
            (ev) =>
              ev.id.trim().replace(/\s+/g, '') === saved.evaluadoId?.trim().replace(/\s+/g, '') &&
              ev.status === 'activo'
          );
          if (found) {
            setActiveRole('evaluado');
            setActiveEvaluadoId(found.id);
            setRoute('evaluado');
          } else {
            writeSavedSession(null);
          }
        }
      } catch (err) {
        if (!mounted) return;
        setLoadError(
          err instanceof Error ? err.message : 'No fue posible conectar con el servidor.'
        );
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [initialDocId]);

  // Real-time Server-Sent Events, cross-tab, focus, online, and tutor-panel synchronization
  useEffect(() => {
    if (route === 'simulacro') return;

    const triggerLightweightSync = () => {
      refreshState({lightweight: true}).catch(() => {});
    };

    const triggerFullSync = () => {
      refreshState().catch(() => {});
    };

    if (route === 'tutor') {
      triggerFullSync();
    }

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        triggerLightweightSync();
      }
    };

    const onOnline = () => {
      flushPendingSimulacros()
        .then(() => refreshState())
        .catch(() => {});
    };

    window.addEventListener('focus', triggerLightweightSync);
    window.addEventListener('online', onOnline);
    document.addEventListener('visibilitychange', onVisibility);
    const unsubscribeTabs = subscribeCrossTabSync(triggerLightweightSync);
    const unsubscribeServer = subscribeServerEvents(
      (info) => {
        if (info.version !== knownVersionRef.current) {
          triggerLightweightSync();
        }
      },
      (connected) => setLiveConnected(connected)
    );

    const pollId =
      route === 'tutor' ? window.setInterval(triggerLightweightSync, 10000) : null;

    return () => {
      window.removeEventListener('focus', triggerLightweightSync);
      window.removeEventListener('online', onOnline);
      document.removeEventListener('visibilitychange', onVisibility);
      unsubscribeTabs();
      unsubscribeServer();
      if (pollId !== null) {
        window.clearInterval(pollId);
      }
    };
  }, [route, refreshState]);

  const normalizeDocId = (id: string | null | undefined) =>
    (id || '').trim().replace(/\s+/g, '');

  const activeEvaluado = useMemo(() => {
    const target = normalizeDocId(activeEvaluadoId);
    if (!target) return null;
    return dbState.evaluados.find((e) => normalizeDocId(e.id) === target) || null;
  }, [dbState.evaluados, activeEvaluadoId]);

  const handleLoginEvaluado = (evaluado: Evaluado) => {
    setActiveRole('evaluado');
    setActiveEvaluadoId(evaluado.id);
    setRoute('evaluado');
    writeSavedSession({role: 'evaluado', evaluadoId: evaluado.id});
  };

  const handleLoginTutor = () => {
    setActiveRole('tutor');
    setActiveEvaluadoId(null);
    setRoute('tutor');
    writeSavedSession({role: 'tutor'});
    refreshState().catch(() => {});
  };

  const handleLogout = () => {
    setActiveRole(null);
    setActiveEvaluadoId(null);
    setRunningExam(null);
    setInspectingSimulacro(null);
    setRoute('access');
    writeSavedSession(null);
  };

  const handleStartSimulacro = (
    cargoId: CargoId,
    questionCount: QuestionCountOption,
    testFocus: TestFocusMode,
    difficultyMode: DifficultyMode
  ) => {
    if (!activeEvaluado) return;
    const cleanActiveId = normalizeDocId(activeEvaluado.id);
    const priorCount = dbState.simulacros.filter(
      (s) => normalizeDocId(s.evaluadoId) === cleanActiveId
    ).length;

    const focusMeta =
      TEST_FOCUS_OPTIONS.find((opt) => opt.id === testFocus) || TEST_FOCUS_OPTIONS[0];
    const diffMeta =
      DIFFICULTY_MODE_OPTIONS.find((opt) => opt.id === difficultyMode) ||
      DIFFICULTY_MODE_OPTIONS[0];

    const plan = generateNonRepeatingSimulacro(
      activeEvaluado,
      cargoId,
      questionCount,
      priorCount,
      testFocus,
      difficultyMode
    );

    setRunningExam({
      cargoId,
      questionCount,
      testFocus,
      testFocusLabel: focusMeta.label,
      difficultyMode,
      difficultyLabel: diffMeta.label,
      startedAt: new Date().toISOString(),
      evaluadoSnapshot: activeEvaluado,
      items: plan.items,
    });
    setRoute('simulacro');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleFinishSimulacro = async (
    finalItems: SimulacroAttemptItem[],
    durationSeconds: number
  ) => {
    if (!runningExam) return;
    const targetEvaluado = activeEvaluado || runningExam.evaluadoSnapshot;
    if (!targetEvaluado) return;

    const cargo = getCargoById(runningExam.cargoId);
    const {correctCount, score, axisBreakdown, levelBreakdown} = scoreSimulacro(finalItems);
    const completedAt = new Date().toISOString();

    const newRecord: SimulacroRecord = {
      id: `SIM-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      evaluadoId: targetEvaluado.id,
      cargoId: cargo.id,
      cargoTitle: cargo.title,
      cargoCategory: cargo.category,
      thresholdScore: cargo.thresholdScore,
      questionCount: runningExam.questionCount,
      testFocus: runningExam.testFocus,
      testFocusLabel: runningExam.testFocusLabel,
      difficultyMode: runningExam.difficultyMode,
      difficultyLabel: runningExam.difficultyLabel,
      startedAt: runningExam.startedAt,
      completedAt,
      durationSeconds,
      score,
      correctCount,
      passed: score >= cargo.thresholdScore,
      axisBreakdown,
      levelBreakdown,
      items: finalItems,
    };

    const saved = await persistSimulacro(newRecord, targetEvaluado);
    setPendingSyncCount(getPendingSyncCount());

    let resolvedEvaluado = saved.evaluado;
    try {
      const updatedDb = await refreshState();
      resolvedEvaluado =
        updatedDb.evaluados.find(
          (e) => normalizeDocId(e.id) === normalizeDocId(targetEvaluado.id)
        ) || saved.evaluado;
    } catch {
      // Update in-memory state directly so results open immediately without blocking
      setDbState((prev) => {
        const cleanTarget = normalizeDocId(saved.evaluado.id);
        const evExists = prev.evaluados.some((e) => normalizeDocId(e.id) === cleanTarget);
        const simExists = prev.simulacros.some((s) => s.id === saved.simulacro.id);
        return {
          ...prev,
          evaluados: evExists
            ? prev.evaluados.map((e) =>
                normalizeDocId(e.id) === cleanTarget ? saved.evaluado : e
              )
            : [saved.evaluado, ...prev.evaluados],
          simulacros: simExists
            ? prev.simulacros
            : [saved.simulacro, ...prev.simulacros],
        };
      });
    }

    setLoadError(null);
    setRunningExam(null);
    setInspectingSimulacro({
      sim: saved.simulacro,
      evaluado: resolvedEvaluado,
      returnRoute: 'evaluado',
    });
    setRoute('results');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleSwitchToTutor = () => {
    if (activeRole === 'tutor') {
      setRoute('tutor');
    } else {
      setAccessDefaultTab('tutor');
      setRoute('access');
    }
  };

  const handleSwitchToEvaluado = () => {
    if (activeRole === 'evaluado' && activeEvaluado) {
      setRoute('evaluado');
    } else {
      setAccessDefaultTab('evaluado');
      setRoute('access');
    }
  };

  const activeRoleLabel =
    activeRole === 'tutor'
      ? 'Tutor Miguel Sevilla'
      : activeRole === 'evaluado' && activeEvaluado
      ? activeEvaluado.fullName
      : null;

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F4] text-[#293040]">
      <TopBar
        currentRoute={route}
        activeRoleLabel={activeRoleLabel}
        onNavigateHome={() => {
          if (activeRole === 'tutor') setRoute('tutor');
          else if (activeRole === 'evaluado' && activeEvaluado) setRoute('evaluado');
          else setRoute('access');
        }}
        onOpenNormativa={() => setNormativaOpen(true)}
        onOpenPresentation={() => setPresentationOpen(true)}
        onOpenPrivacyPolicy={() => setPrivacyOpen(true)}
        onSwitchToTutor={handleSwitchToTutor}
        onSwitchToEvaluado={handleSwitchToEvaluado}
        onLogout={handleLogout}
      />

      {loadError && (
        <div className="mx-auto mt-4 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            role="alert"
            className="flex items-center justify-between gap-4 rounded-lg border border-[#F2C9D0] bg-[#FDF0F2] px-4 py-3 text-xs text-[#8B2C3B]"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-[#BA5163]" />
              <span>{loadError}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setLoadError(null);
                refreshState().catch(() => {});
              }}
              className="font-semibold underline"
            >
              Reintentar
            </button>
          </div>
        </div>
      )}

      <div className="flex-1">
        {loading ? (
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="space-y-4">
              <div className="h-8 w-80 animate-pulse rounded bg-[#ECE6DD]" />
              <div className="h-4 w-96 animate-pulse rounded bg-[#ECE6DD]" />
              <div className="mt-8 grid gap-6 lg:grid-cols-2">
                <div className="h-64 animate-pulse rounded-xl border border-[#E6E0D8] bg-[#FFFDFB]" />
                <div className="h-64 animate-pulse rounded-xl border border-[#E6E0D8] bg-[#FFFDFB]" />
              </div>
            </div>
          </div>
        ) : route === 'access' ? (
          <LandingAccessView
            evaluados={dbState.evaluados}
            onLoginEvaluado={handleLoginEvaluado}
            onLoginTutor={handleLoginTutor}
            onOpenNormativa={() => setNormativaOpen(true)}
            onOpenPresentation={() => setPresentationOpen(true)}
            onOpenPrivacyPolicy={() => setPrivacyOpen(true)}
            onRefreshBeforeLogin={async () => {
              const fresh = await refreshState();
              return fresh.evaluados;
            }}
            defaultTab={accessDefaultTab}
            initialDocId={initialDocId}
          />
        ) : route === 'tutor' ? (
          <Suspense
            fallback={
              <div className="mx-auto max-w-7xl px-4 py-12 text-xs text-slate-500">
                Cargando panel del tutor...
              </div>
            }
          >
            <TutorDashboard
              evaluados={dbState.evaluados}
              simulacros={dbState.simulacros}
              lastSyncedAt={lastSyncedAt}
              liveConnected={liveConnected}
              onRefreshState={async () => {
                await refreshState();
              }}
              onInspectSimulacro={(sim, evaluado) => {
                setInspectingSimulacro({sim, evaluado, returnRoute: 'tutor'});
                setRoute('results');
                window.scrollTo({top: 0, behavior: 'smooth'});
              }}
              onEnterAsEvaluado={(evaluado) => {
                handleLoginEvaluado(evaluado);
              }}
              onOpenPrivacyPolicy={() => setPrivacyOpen(true)}
            />
          </Suspense>
        ) : route === 'evaluado' && activeEvaluado ? (
          <EvaluadoPortal
            evaluado={activeEvaluado}
            simulacros={dbState.simulacros}
            onStartSimulacro={handleStartSimulacro}
            onInspectSimulacro={(sim) => {
              setInspectingSimulacro({
                sim,
                evaluado: activeEvaluado,
                returnRoute: 'evaluado',
              });
              setRoute('results');
              window.scrollTo({top: 0, behavior: 'smooth'});
            }}
            onDeleteAllHistory={async () => {
              await resetEvaluadoAntiRepetitionHistory(activeEvaluado.id);
              setInspectingSimulacro(null);
              await refreshState();
            }}
            onDeleteSimulacro={async (simId) => {
              await deleteSimulacroById(simId);
              if (inspectingSimulacro?.sim.id === simId) {
                setInspectingSimulacro(null);
              }
              await refreshState();
            }}
          />
        ) : route === 'simulacro' && runningExam ? (
          <ActiveSimulacro
            cargoId={runningExam.cargoId}
            testFocusLabel={runningExam.testFocusLabel}
            difficultyLabel={runningExam.difficultyLabel}
            initialItems={runningExam.items}
            onFinish={handleFinishSimulacro}
            onCancel={() => {
              setRunningExam(null);
              setRoute('evaluado');
            }}
          />
        ) : route === 'results' && inspectingSimulacro ? (
          <Suspense
            fallback={
              <div className="mx-auto max-w-7xl px-4 py-12 text-xs text-slate-500">
                Cargando informe psicométrico...
              </div>
            }
          >
            <SimulacroResultsView
              simulacro={inspectingSimulacro.sim}
              evaluado={inspectingSimulacro.evaluado}
              syncPending={pendingSyncCount > 0}
              onRetrySync={async () => {
                await flushPendingSimulacros();
                await refreshState();
              }}
              backLabel={
                inspectingSimulacro.returnRoute === 'tutor'
                  ? 'Volver al Panel del Tutor'
                  : 'Volver a mi Panel'
              }
              onBack={() => {
                const target = inspectingSimulacro.returnRoute;
                setInspectingSimulacro(null);
                setRoute(target);
              }}
            />
          </Suspense>
        ) : (
          <LandingAccessView
            evaluados={dbState.evaluados}
            onLoginEvaluado={handleLoginEvaluado}
            onLoginTutor={handleLoginTutor}
            onOpenNormativa={() => setNormativaOpen(true)}
            onOpenPresentation={() => setPresentationOpen(true)}
            onOpenPrivacyPolicy={() => setPrivacyOpen(true)}
            onRefreshBeforeLogin={async () => {
              const fresh = await refreshState();
              return fresh.evaluados;
            }}
            defaultTab={accessDefaultTab}
            initialDocId={initialDocId}
          />
        )}
      </div>

      <footer className="mt-12 border-t border-[#E6E0D8] bg-[#FFFDFB]">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 text-xs text-slate-500 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <p>
              Entrenamiento Élite Carrera Docente 2026–2027 · Consultoría Pedagógica Miguel Sevilla
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setPresentationOpen(true)}
                className="font-semibold text-[#4D5E9E] hover:underline"
              >
                Presentación PowerPoint (.pptx)
              </button>
              <button
                type="button"
                onClick={() => setPrivacyOpen(true)}
                className="font-semibold text-[#28336B] hover:underline"
              >
                Tratamiento de Datos (Ley 1581 de 2012 – Colombia)
              </button>
            </div>
          </div>
          <div className="flex flex-col justify-between gap-2 border-t border-[#EFEAE2] pt-3 text-[11px] text-[#5E687E] sm:flex-row sm:items-center">
            <p>
              El uso y manejo de datos personales en esta plataforma está sujeto a las normas y leyes
              de Colombia (Art. 15 C.P., Ley Estatutaria 1581 de 2012 y Decreto 1377 de 2013).
            </p>
            <p>
              Referente normativo: Decreto Ley 1278 de 2002 · Resolución 003842 de 2022 · Procesos
              CNSC 2917–3006
            </p>
          </div>
        </div>
      </footer>

      <Suspense fallback={null}>
        {normativaOpen && (
          <NormativeModal isOpen={normativaOpen} onClose={() => setNormativaOpen(false)} />
        )}
        {presentationOpen && (
          <PresentationModal
            isOpen={presentationOpen}
            onClose={() => setPresentationOpen(false)}
          />
        )}
        {privacyOpen && (
          <PrivacyPolicyModal isOpen={privacyOpen} onClose={() => setPrivacyOpen(false)} />
        )}
      </Suspense>
    </div>
  );
}
