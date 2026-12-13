import React, {useState} from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Lock,
  Presentation,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import type {Evaluado} from '../types/domain';

interface LandingAccessViewProps {
  evaluados: Evaluado[];
  onLoginEvaluado: (evaluado: Evaluado) => void;
  onLoginTutor: () => void;
  onOpenNormativa: () => void;
  onOpenPresentation: () => void;
  onOpenPrivacyPolicy: () => void;
  onRefreshBeforeLogin?: () => Promise<Evaluado[]>;
  defaultTab?: 'evaluado' | 'tutor';
  initialDocId?: string;
}

const TUTOR_ACCESS_CODES = ['1128', 'SEVILLA2026'];
const DEMO_SEED_IDS = new Set(['1098765432', '1045678901', '79845123']);

export const LandingAccessView: React.FC<LandingAccessViewProps> = ({
  evaluados,
  onLoginEvaluado,
  onLoginTutor,
  onOpenNormativa,
  onOpenPresentation,
  onOpenPrivacyPolicy,
  onRefreshBeforeLogin,
  defaultTab = 'evaluado',
  initialDocId = '',
}) => {
  const [activeTab, setActiveTab] = useState<'evaluado' | 'tutor'>(defaultTab);
  const [docIdInput, setDocIdInput] = useState(initialDocId);
  const [evaluadoError, setEvaluadoError] = useState<string | null>(null);
  const [checkingEvaluado, setCheckingEvaluado] = useState(false);
  const [tutorCode, setTutorCode] = useState('');
  const [tutorError, setTutorError] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const normalizeId = (val: string) => val.trim().replace(/\s+/g, '');

  const handleEvaluadoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (checkingEvaluado) return;
    const cleaned = normalizeId(docIdInput);
    if (!cleaned) {
      setEvaluadoError('Ingresa tu número de identificación para verificar tu registro.');
      return;
    }

    let found = evaluados.find((ev) => normalizeId(ev.id) === cleaned);
    if ((!found || found.status === 'inactivo') && onRefreshBeforeLogin) {
      setCheckingEvaluado(true);
      try {
        const latestList = await onRefreshBeforeLogin();
        found = latestList.find((ev) => normalizeId(ev.id) === cleaned) || found;
      } catch {
        // Fallback to cached list
      } finally {
        setCheckingEvaluado(false);
      }
    }

    if (!found) {
      setEvaluadoError(
        `El número de identificación "${cleaned}" no se encuentra registrado. Solicita al tutor Miguel Sevilla que registre tu identificación para habilitar tu acceso.`
      );
      return;
    }

    if (found.status === 'inactivo') {
      setEvaluadoError(
        `El registro asociado a la identificación ${cleaned} se encuentra inactivo. Comunícate con el tutor Miguel Sevilla.`
      );
      return;
    }

    setEvaluadoError(null);
    onLoginEvaluado(found);
  };

  const handleTutorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (TUTOR_ACCESS_CODES.includes(tutorCode.trim().toUpperCase())) {
      setTutorError(null);
      onLoginTutor();
    } else {
      setTutorError(
        'Clave de tutoría incorrecta. Puedes ingresar la clave asignada o usar el acceso rápido de prueba.'
      );
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch">
        {/* Left column: Institutional Positioning & Role Access */}
        <section className="flex flex-col justify-between lg:col-span-7">
          <div>
            <p className="text-xs font-medium text-[#5E687E]">
              Decreto Ley 1278 de 2002 · Procesos de Selección 2917 a 3006 CNSC–MEN
            </p>
            <h1 className="mt-3 font-editorial text-3xl font-semibold tracking-tight text-[#232A3B] text-balance sm:text-4xl lg:text-[2.65rem] lg:leading-[1.15]">
              Entrenamiento Élite Carrera Docente 2026–2027
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#465066]">
              Plataforma de preparación psicométrica y académica de la{' '}
              <strong className="font-semibold text-[#232A3B]">Consultoría Miguel Sevilla</strong>.
              Diseñada sin facilismos para aspirantes a Docentes de Aula, Docentes Orientadores y
              Directivos Docentes, con énfasis en{' '}
              <strong className="font-semibold text-[#232A3B]">Lectura Crítica</strong>,{' '}
              <strong className="font-semibold text-[#232A3B]">Razonamiento Cuantitativo</strong> y
              casos situacionales normativos sin repetición de reactivos.
            </p>

            {/* Access Card */}
            <div className="mt-8 rounded-xl border border-[#E6E0D8] bg-[#FFFDFB] p-6 shadow-xs sm:p-7">
              <div
                role="tablist"
                aria-label="Selector de rol de ingreso"
                className="inline-flex w-full rounded-lg bg-[#F3EFE9] p-1 sm:w-auto"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'evaluado'}
                  onClick={() => {
                    setActiveTab('evaluado');
                    setTutorError(null);
                  }}
                  className={`flex-1 rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:flex-initial ${
                    activeTab === 'evaluado'
                      ? 'bg-[#FFFDFB] text-[#232A3B] shadow-xs'
                      : 'text-[#5E687E] hover:text-[#232A3B]'
                  }`}
                >
                  Ingreso de Evaluado
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'tutor'}
                  onClick={() => {
                    setActiveTab('tutor');
                    setEvaluadoError(null);
                  }}
                  className={`flex-1 rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:flex-initial ${
                    activeTab === 'tutor'
                      ? 'bg-[#FFFDFB] text-[#232A3B] shadow-xs'
                      : 'text-[#5E687E] hover:text-[#232A3B]'
                  }`}
                >
                  Tutor Miguel Sevilla
                </button>
              </div>

              {activeTab === 'evaluado' ? (
                <form onSubmit={handleEvaluadoSubmit} className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="evaluado-id-input"
                      className="block text-sm font-semibold text-[#232A3B]"
                    >
                      Número de identificación del aspirante
                    </label>
                    <p className="mt-1 text-xs text-[#5E687E]">
                      Digita tu documento registrado previamente por el tutor Miguel Sevilla para
                      acceder a tus simulacros inéditos y seguimiento.
                    </p>
                    <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                      <input
                        id="evaluado-id-input"
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        value={docIdInput}
                        onChange={(e) => {
                          setDocIdInput(e.target.value);
                          if (evaluadoError) setEvaluadoError(null);
                        }}
                        placeholder="Ej. 1098765432"
                        className="w-full flex-1 rounded-lg border border-[#DBD3C8] bg-[#FFFDFB] px-4 py-2.5 font-mono text-sm text-[#232A3B] placeholder:text-[#8E96A8] focus:border-[#6879B8] focus:outline-none focus:ring-2 focus:ring-[#6879B8]/20"
                      />
                      <button
                        type="submit"
                        disabled={checkingEvaluado}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#5D6FB3] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4B5C9E] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5D6FB3] disabled:opacity-60"
                      >
                        <span>{checkingEvaluado ? 'Verificando...' : 'Ingresar'}</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {evaluadoError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-lg border border-[#F2C9D0] bg-[#FDF1F3] p-3.5 text-xs leading-relaxed text-[#8B2C3B]"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B44A5B]" />
                      <span>{evaluadoError}</span>
                    </div>
                  )}

                  {(() => {
                    const demoSamples = evaluados.filter((ev) => DEMO_SEED_IDS.has(ev.id.trim()));
                    if (demoSamples.length > 0) {
                      return (
                        <div className="border-t border-[#EFEAE2] pt-3.5 text-xs text-[#5E687E]">
                          <span className="font-medium text-[#465066]">IDs de prueba habilitados: </span>
                          {demoSamples.slice(0, 3).map((ev, idx) => (
                            <React.Fragment key={ev.id}>
                              {idx > 0 && <span aria-hidden="true"> · </span>}
                              <button
                                type="button"
                                onClick={() => {
                                  setDocIdInput(ev.id);
                                  setEvaluadoError(null);
                                }}
                                className="font-mono font-medium text-[#4B5C9E] underline-offset-2 hover:underline"
                              >
                                {ev.id} ({ev.fullName.split(' ')[0]})
                              </button>
                            </React.Fragment>
                          ))}
                        </div>
                      );
                    }
                    return (
                      <div className="border-t border-[#EFEAE2] pt-3.5 text-xs text-[#5E687E]">
                        Ingresa con el número de documento habilitado por el tutor Miguel Sevilla. Cada
                        simulacro realizado se sincroniza automáticamente con su panel de seguimiento.
                      </div>
                    );
                  })()}
                </form>
              ) : (
                <form onSubmit={handleTutorSubmit} className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="tutor-code-input"
                      className="block text-sm font-semibold text-[#232A3B]"
                    >
                      Clave de administración del Tutor
                    </label>
                    <p className="mt-1 text-xs text-[#5E687E]">
                      Acceso exclusivo para registro de evaluados, auditoría de historial
                      anti-repetición y analítica de cohortes.
                    </p>
                    <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                      <div className="relative flex-1">
                        <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E96A8]" />
                        <input
                          id="tutor-code-input"
                          type="password"
                          value={tutorCode}
                          onChange={(e) => {
                            setTutorCode(e.target.value);
                            if (tutorError) setTutorError(null);
                          }}
                          placeholder="Ingresa la clave de tutoría"
                          className="w-full rounded-lg border border-[#DBD3C8] bg-[#FFFDFB] py-2.5 pl-10 pr-4 font-mono text-sm text-[#232A3B] placeholder:text-[#8E96A8] focus:border-[#6879B8] focus:outline-none focus:ring-2 focus:ring-[#6879B8]/20"
                        />
                      </div>
                      <button
                        type="submit"
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#5D6FB3] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4B5C9E] whitespace-nowrap shrink-0"
                      >
                        <UserCheck className="h-4 w-4" />
                        <span>Entrar como Tutor</span>
                      </button>
                    </div>
                  </div>

                  {tutorError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-lg border border-[#F2C9D0] bg-[#FDF1F3] p-3.5 text-xs leading-relaxed text-[#8B2C3B]"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B44A5B]" />
                      <span>{tutorError}</span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EFEAE2] pt-3.5">
                    <span className="text-xs text-[#5E687E]">
                      ¿Evaluación rápida de la plataforma?
                    </span>
                    <button
                      type="button"
                      onClick={onLoginTutor}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8E0F7] bg-[#F2F5FD] px-3.5 py-2 text-xs font-semibold text-[#28336B] transition-colors hover:bg-[#E7ECFB] whitespace-nowrap shrink-0"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 text-[#5D6FB3]" />
                      <span>Acceso rápido (Modo prueba)</span>
                    </button>
                  </div>
                </form>
              )}

              {/* Visible Colombian Personal Data Protection Notice */}
              <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#D5E8FA] bg-[#EFF7FE]/85 px-3.5 py-3 text-xs leading-relaxed text-[#254261]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#4D78A8]" />
                <div>
                  <span>
                    <strong>Uso y manejo de datos personales:</strong> El tratamiento de la
                    información personal en esta plataforma está sujeto a las normas y leyes de la
                    República de Colombia (Constitución Política Art. 15,{' '}
                    <strong>Ley 1581 de 2012</strong> y <strong>Decreto 1377 de 2013</strong>).{' '}
                  </span>
                  <button
                    type="button"
                    onClick={onOpenPrivacyPolicy}
                    className="font-semibold text-[#28336B] underline underline-offset-2 hover:text-[#4D5E9E]"
                  >
                    Ver política y derechos (Habeas Data)
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-[#5E687E]">
            <button
              type="button"
              onClick={onOpenPresentation}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8E0F7] bg-[#EEF1FC] px-3.5 py-2 font-semibold text-[#28336B] transition-colors hover:bg-[#E3E9FA]"
            >
              <Presentation className="h-3.5 w-3.5 text-[#5D6FB3]" />
              <span>Ver presentación de la app (PowerPoint .pptx)</span>
            </button>
            <button
              type="button"
              onClick={onOpenNormativa}
              className="inline-flex items-center gap-1.5 font-semibold text-[#3C465C] underline-offset-4 hover:underline"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#5D6FB3]" />
              <span>Consultar Decreto 1278, Resolución 003842 y reglas OPEC</span>
            </button>
          </div>
        </section>

        {/* Right column: Editorial Study Photography */}
        <aside className="lg:col-span-5">
          <div className="relative h-72 overflow-hidden rounded-xl border border-[#E6E0D8] bg-[#3C4669] lg:h-full lg:min-h-[460px]">
            {!imgFailed ? (
              <img
                src="/src/assets/images/editorial_academic_study_1796998826365.jpg"
                alt="Sala de estudio académico e investigación jurídica para preparación del concurso docente"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#5D6FB3] to-[#3B4978] p-8 text-center text-white">
                <BookOpen className="h-10 w-10 text-[#E2E8FC]" />
                <p className="mt-3 font-editorial text-xl font-semibold">
                  Consultoría Pedagógica Miguel Sevilla
                </p>
                <p className="mt-1 text-xs text-[#E2E8FC]">
                  Preparación de alta exigencia para el Concurso de Méritos Docente
                </p>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#242B42]/92 via-[#242B42]/58 to-transparent p-6 text-white">
              <p className="text-xs font-medium text-[#DCE2F7]">
                Rigor psicométrico · Procesos 2917–3006
              </p>
              <p className="mt-1 font-editorial text-lg font-medium leading-snug">
                Reactivos argumentativos, modelación cuantitativa multi-paso y casos normativos
                reales sin repetición.
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Full-width 4-column institutional strip */}
      <section
        aria-label="Parámetros oficiales del entrenamiento"
        className="mt-10 grid grid-cols-1 divide-y divide-[#E6E0D8] overflow-hidden rounded-xl border border-[#E6E0D8] bg-[#FFFDFB] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
      >
        <div className="bg-[#F6F4FF]/70 p-5">
          <p className="text-xs font-medium text-[#4D3F85]">Cobertura de cargos OPEC</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#232A3B]">
            16 perfiles
          </p>
          <p className="mt-1 text-xs text-[#5E687E]">
            Docentes de Aula, Orientadores y Directivos Docentes
          </p>
        </div>
        <div className="bg-[#EFF7FE]/70 p-5">
          <p className="text-xs font-medium text-[#27557D]">Umbrales eliminatorios</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#232A3B]">
            60,00 / 70,00
          </p>
          <p className="mt-1 text-xs text-[#5E687E]">
            Puntaje mínimo de referencia sobre 100,00 en prueba escrita
          </p>
        </div>
        <div className="bg-[#EEFBF4]/70 p-5">
          <p className="text-xs font-medium text-[#1D5E43]">Núcleo de alta exigencia</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#232A3B]">
            4 ejes
          </p>
          <p className="mt-1 text-xs text-[#5E687E]">
            Lectura Crítica, Razonamiento Cuantitativo, Ciudadanas y Gestión
          </p>
        </div>
        <div className="bg-[#FFF7EE]/70 p-5">
          <p className="text-xs font-medium text-[#7D4923]">Motor anti-repetición</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#232A3B]">
            0% duplicados
          </p>
          <p className="mt-1 text-xs text-[#5E687E]">
            Exclusión estricta de reactivos previos por identificación única
          </p>
        </div>
      </section>
    </main>
  );
};
