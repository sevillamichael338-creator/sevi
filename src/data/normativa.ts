import type {
  CargoDefinition,
  CargoId,
  DifficultyMode,
  DifficultyTier,
  QuestionAxis,
  QuestionCountOption,
  TestFocusMode,
} from '../types/domain';

export const QUESTION_COUNT_OPTIONS: QuestionCountOption[] = [5, 10, 15, 20, 25, 30];

export const DIFFICULTY_TIER_META: Record<
  DifficultyTier,
  {
    label: string;
    shortLabel: string;
    description: string;
    badgeBg: string;
    badgeText: string;
    badgeBorder: string;
    barColor: string;
  }
> = {
  basico: {
    label: 'Nivel Básico',
    shortLabel: 'Básico',
    description:
      'Fundamentación gradual: comprensión literal-inferencial, lectura directa de tablas/gráficas y conceptos normativos esenciales.',
    badgeBg: 'bg-[#EAF8F1]',
    badgeText: 'text-[#1D5E43]',
    badgeBorder: 'border-[#BDE7D1]',
    barColor: 'bg-[#74C69D]',
  },
  medio: {
    label: 'Nivel Medio',
    shortLabel: 'Medio',
    description:
      'Consolidación analítica: inferencias implícitas, cálculos de dos pasos sobre datos gráficos y articulación normativa en aula o gestión.',
    badgeBg: 'bg-[#EFF7FE]',
    badgeText: 'text-[#1E4A73]',
    badgeBorder: 'border-[#C5E0FA]',
    barColor: 'bg-[#7CB9E8]',
  },
  alto: {
    label: 'Nivel Alto',
    shortLabel: 'Alto',
    description:
      'Exigencia élite CNSC: refutación de falacias, paradojas estadísticas, tasas encadenadas y dilemas ético-jurídicos complejos.',
    badgeBg: 'bg-[#F3EFFE]',
    badgeText: 'text-[#422E7A]',
    badgeBorder: 'border-[#D7C9FC]',
    barColor: 'bg-[#A78BFA]',
  },
};

export const DIFFICULTY_MODE_OPTIONS: Array<{
  id: DifficultyMode;
  label: string;
  shortLabel: string;
  description: string;
}> = [
  {
    id: 'progresivo',
    label: 'Progresivo (Básico → Medio → Alto)',
    shortLabel: 'Progresivo',
    description:
      'Avanza paso a paso en la misma prueba: inicia en nivel básico, sube a medio y culmina en exigencia alta.',
  },
  {
    id: 'basico',
    label: 'Nivel Básico',
    shortLabel: 'Básico',
    description:
      'Entrena bases conceptuales, lectura guiada de imágenes/gráficas y operaciones directas antes de subir exigencia.',
  },
  {
    id: 'medio',
    label: 'Nivel Medio',
    shortLabel: 'Medio',
    description:
      'Profundiza en análisis comparativo, interpretación combinada de tablas y gráficas y casos situacionales intermedios.',
  },
  {
    id: 'alto',
    label: 'Nivel Alto (Élite CNSC)',
    shortLabel: 'Alto',
    description:
      'Simulación de máxima complejidad cognitiva para superar con holgura los umbrales de 60,00 y 70,00.',
  },
];

export const TEST_FOCUS_OPTIONS: Array<{
  id: TestFocusMode;
  label: string;
  description: string;
}> = [
  {
    id: 'integral',
    label: 'Prueba Integral (Todos los ejes)',
    description:
      'Simulacro combinado de los cuatro ejes del concurso con énfasis en Lectura Crítica y Razonamiento Cuantitativo.',
  },
  {
    id: 'lectura_critica',
    label: 'Lectura Crítica',
    description:
      'Entrenamiento focalizado en inferencia compleja, presuposiciones, falacias e intertextualidad.',
  },
  {
    id: 'razonamiento_cuantitativo',
    label: 'Razonamiento Cuantitativo',
    description:
      'Entrenamiento focalizado en modelación multi-paso, ponderaciones CNSC, tasas y probabilidad condicional.',
  },
  {
    id: 'competencias_ciudadanas',
    label: 'Competencias Ciudadanas y Blandas',
    description:
      'Entrenamiento focalizado en Ley 1620, inclusión (Decreto 1421), debido proceso y manejo de conflictos.',
  },
  {
    id: 'pedagogia_gestion',
    label: 'Pedagogía, Normatividad y Gestión del Cargo',
    description:
      'Entrenamiento focalizado en Decreto 1278, Decreto 1290, Ley 715, Resolución 003842 y Guía 34.',
  },
];

export const AXIS_META: Record<
  QuestionAxis,
  {
    label: string;
    shortLabel: string;
    description: string;
  }
> = {
  lectura_critica: {
    label: 'Lectura Crítica',
    shortLabel: 'Lectura Crítica',
    description:
      'Comprensión inferencial compleja, análisis de presuposiciones, evaluación de validez argumentativa e intertextualidad en textos continuos y discontinuos.',
  },
  razonamiento_cuantitativo: {
    label: 'Razonamiento Cuantitativo',
    shortLabel: 'Razonamiento Cuantitativo',
    description:
      'Interpretación de datos estadísticos, tasas encadenadas, ponderaciones CNSC, suficiencia de información y modelación matemática en contextos escolares y de gestión.',
  },
  competencias_ciudadanas: {
    label: 'Competencias Ciudadanas y Blandas',
    shortLabel: 'Ciudadanas / Blandas',
    description:
      'Juicio ético-profesional, convivencia escolar (Ley 1620), resolución de conflictos institucionales, trabajo colaborativo y liderazgo pedagógico.',
  },
  pedagogia_gestion: {
    label: 'Pedagogía, Normatividad y Gestión del Cargo',
    shortLabel: 'Pedagogía / Gestión',
    description:
      'Aplicación situacional del Decreto 1278, Decreto 1075, Decreto 1290, Decreto 1421 (PIAR), Resolución 003842 de 2022 y Guía 34.',
  },
};

export const NORMATIVE_PILLARS = [
  {
    title: 'Carácter Eliminatorio de la Prueba Escrita',
    detail:
      'La Prueba de Aptitudes y Competencias Básicas exige un puntaje mínimo aprobatorio de 60,00/100,00 para Docentes de Aula y Docentes Orientadores, y de 70,00/100,00 para Directivos Docentes. Quien no supere este umbral queda excluido del proceso.',
  },
  {
    title: 'Inscripción Única en SIMO y Reserva del 7%',
    detail:
      'En los Procesos de Selección Nos. 2917 a 3006 (CNSC-MEN), cada aspirante solo puede inscribirse a un (1) empleo/OPEC. Adicionalmente, opera la reserva legal del 7% de vacantes para personas con discapacidad (Decreto 2011 de 2017).',
  },
  {
    title: 'Asignación Urbano / Rural en Audiencia Pública',
    detail:
      'Las ofertas OPEC se discriminan por Entidad Territorial Certificada (ETC) y cargo. La escogencia de establecimiento educativo urbano o rural se realiza posteriormente en audiencia pública en estricto orden de mérito, salvo el cargo específico de Director Rural.',
  },
  {
    title: 'Ponderación Oficial de Pruebas',
    detail:
      'Docentes de Aula y Orientadores: Aptitudes y Competencias Básicas (55%), Psicotécnica (5%), Valoración de Antecedentes (30%), Entrevista (10%). Directivos Docentes: Aptitudes y Competencias Básicas (55%), Psicotécnica (10%), Antecedentes (25%), Entrevista (10%).',
  },
];

const DOCENTE_WEIGHTS = {
  aptitudesBasicas: 55,
  psicotecnica: 5,
  antecedentes: 30,
  entrevista: 10,
};

const DIRECTIVO_WEIGHTS = {
  aptitudesBasicas: 55,
  psicotecnica: 10,
  antecedentes: 25,
  entrevista: 10,
};

export const CARGOS_CONCURSO: CargoDefinition[] = [
  {
    id: 'DOCENTE_PRIMARIA',
    title: 'Docente de Aula – Educación Básica Primaria',
    shortTitle: 'Básica Primaria',
    category: 'DOCENTE_AULA',
    categoryLabel: 'Docente de Aula',
    thresholdScore: 60,
    weights: DOCENTE_WEIGHTS,
    ruralAssignmentNote: 'Asignación de sede urbana o rural en audiencia pública por orden de mérito.',
    normativeFocus: 'Resolución 003842 de 2022 · Decreto 1290 · Decreto 1421 (PIAR) · Alfabetización inicial y matemática básica.',
    roleSummary: 'Integración curricular en ciclos 1° a 5°, evaluación formativa y diseño universal para el aprendizaje.',
  },
  {
    id: 'DOCENTE_PREESCOLAR',
    title: 'Docente de Aula – Preescolar',
    shortTitle: 'Preescolar',
    category: 'DOCENTE_AULA',
    categoryLabel: 'Docente de Aula',
    thresholdScore: 60,
    weights: DOCENTE_WEIGHTS,
    ruralAssignmentNote: 'Asignación de sede urbana o rural en audiencia pública por orden de mérito.',
    normativeFocus: 'Decreto 2247 de 1997 · Decreto 1075 · Actividades rectoras de la primera infancia.',
    roleSummary: 'Desarrollo integral en grado Transición mediante juego, arte, literatura y exploración del medio.',
  },
  {
    id: 'DOCENTE_MATEMATICAS',
    title: 'Docente de Aula – Matemáticas',
    shortTitle: 'Matemáticas',
    category: 'DOCENTE_AULA',
    categoryLabel: 'Docente de Aula',
    thresholdScore: 60,
    weights: DOCENTE_WEIGHTS,
    ruralAssignmentNote: 'Asignación de sede urbana o rural en audiencia pública por orden de mérito.',
    normativeFocus: 'Estándares Básicos de Competencias en Matemáticas · DBA · Modelación y resolución de problemas.',
    roleSummary: 'Pensamiento numérico, variacional, métrico, espacial y aleatorio en básica secundaria y media.',
  },
  {
    id: 'DOCENTE_LENGUA_CASTELLANA',
    title: 'Docente de Aula – Humanidades y Lengua Castellana',
    shortTitle: 'Lengua Castellana',
    category: 'DOCENTE_AULA',
    categoryLabel: 'Docente de Aula',
    thresholdScore: 60,
    weights: DOCENTE_WEIGHTS,
    ruralAssignmentNote: 'Asignación de sede urbana o rural en audiencia pública por orden de mérito.',
    normativeFocus: 'Enfoque semántico-comunicativo · Estándares de Lenguaje · Producción y comprensión textual crítica.',
    roleSummary: 'Competencia discursiva, argumentación crítica, literatura y lectura inferencial en secundaria y media.',
  },
  {
    id: 'DOCENTE_CIENCIAS_NATURALES',
    title: 'Docente de Aula – Ciencias Naturales y Educación Ambiental',
    shortTitle: 'Ciencias Naturales',
    category: 'DOCENTE_AULA',
    categoryLabel: 'Docente de Aula',
    thresholdScore: 60,
    weights: DOCENTE_WEIGHTS,
    ruralAssignmentNote: 'Asignación de sede urbana o rural en audiencia pública por orden de mérito.',
    normativeFocus: 'Indagación científica escolar · PRAE (Decreto 1743) · Física, Química y Biología integradas.',
    roleSummary: 'Explicación de fenómenos, uso comprensivo del conocimiento científico y gestión ambiental escolar.',
  },
  {
    id: 'DOCENTE_CIENCIAS_SOCIALES',
    title: 'Docente de Aula – Ciencias Sociales',
    shortTitle: 'Ciencias Sociales',
    category: 'DOCENTE_AULA',
    categoryLabel: 'Docente de Aula',
    thresholdScore: 60,
    weights: DOCENTE_WEIGHTS,
    ruralAssignmentNote: 'Asignación de sede urbana o rural en audiencia pública por orden de mérito.',
    normativeFocus: 'Cátedra de la Paz · Constitución Política · Pensamiento social, multiperspectivismo e historia.',
    roleSummary: 'Análisis histórico-geográfico, formación ciudadana constitucional y pensamiento sistémico.',
  },
  {
    id: 'DOCENTE_INGLES',
    title: 'Docente de Aula – Idioma Extranjero Inglés',
    shortTitle: 'Inglés',
    category: 'DOCENTE_AULA',
    categoryLabel: 'Docente de Aula',
    thresholdScore: 60,
    weights: DOCENTE_WEIGHTS,
    ruralAssignmentNote: 'Asignación de sede urbana o rural en audiencia pública por orden de mérito.',
    normativeFocus: 'Marco Común Europeo (MCER) · Derechos Básicos de Aprendizaje de Inglés · Competencia comunicativa.',
    roleSummary: 'Desarrollo de habilidades receptivas y productivas en lengua extranjera en contextos escolares.',
  },
  {
    id: 'DOCENTE_TECNOLOGIA',
    title: 'Docente de Aula – Tecnología e Informática',
    shortTitle: 'Tecnología e Informática',
    category: 'DOCENTE_AULA',
    categoryLabel: 'Docente de Aula',
    thresholdScore: 60,
    weights: DOCENTE_WEIGHTS,
    ruralAssignmentNote: 'Asignación de sede urbana o rural en audiencia pública por orden de mérito.',
    normativeFocus: 'Orientaciones Generales para la Educación en Tecnología (Guía 30 MEN) · Pensamiento computacional.',
    roleSummary: 'Apropiación crítica de tecnología, diseño de soluciones y ciudadanía digital responsable.',
  },
  {
    id: 'DOCENTE_FILOSOFIA',
    title: 'Docente de Aula – Filosofía',
    shortTitle: 'Filosofía',
    category: 'DOCENTE_AULA',
    categoryLabel: 'Docente de Aula',
    thresholdScore: 60,
    weights: DOCENTE_WEIGHTS,
    ruralAssignmentNote: 'Asignación de sede urbana o rural en audiencia pública por orden de mérito.',
    normativeFocus: 'Orientaciones Pedagógicas para la Filosofía en la Educación Media (Documento 14 MEN).',
    roleSummary: 'Competencia crítica, dialógica y creativa en educación media.',
  },
  {
    id: 'DOCENTE_ECONOMIA_POLITICA',
    title: 'Docente de Aula – Ciencias Económicas y Políticas',
    shortTitle: 'Ciencias Económicas y Políticas',
    category: 'DOCENTE_AULA',
    categoryLabel: 'Docente de Aula',
    thresholdScore: 60,
    weights: DOCENTE_WEIGHTS,
    ruralAssignmentNote: 'Asignación de sede urbana o rural en audiencia pública por orden de mérito.',
    normativeFocus: 'Ley 115 Art. 31 · Estado Social de Derecho, macroeconomía básica y finanzas públicas.',
    roleSummary: 'Comprensión crítica de sistemas económicos, democracia y políticas públicas en educación media.',
  },
  {
    id: 'DOCENTE_ETICA_ARTISTICA_ED_FISICA',
    title: 'Docente de Aula – Ética, Educación Física, Artística y Religiosa',
    shortTitle: 'Ética / Artística / Ed. Física',
    category: 'DOCENTE_AULA',
    categoryLabel: 'Docente de Aula',
    thresholdScore: 60,
    weights: DOCENTE_WEIGHTS,
    ruralAssignmentNote: 'Asignación de sede urbana o rural en audiencia pública por orden de mérito.',
    normativeFocus: 'Ley 115 Art. 23 · Orientaciones de Educación Artística, Física y Formación Ética.',
    roleSummary: 'Formación axiológica, corporalidad, sensibilidad estética y convivencia democrática.',
  },
  {
    id: 'DOCENTE_AREAS_TECNICAS',
    title: 'Docente de Aula – Áreas Técnicas',
    shortTitle: 'Áreas Técnicas',
    category: 'DOCENTE_AULA',
    categoryLabel: 'Docente de Aula',
    thresholdScore: 60,
    weights: DOCENTE_WEIGHTS,
    ruralAssignmentNote: 'Asignación de sede urbana o rural en audiencia pública por orden de mérito.',
    normativeFocus: 'Educación Media Técnica · Articulación SENA / PEI · Competencias laborales específicas.',
    roleSummary: 'Formación técnica pertinente al proyecto educativo institucional y desarrollo productivo regional.',
  },
  {
    id: 'DOCENTE_ORIENTADOR',
    title: 'Docente Orientador',
    shortTitle: 'Docente Orientador',
    category: 'DOCENTE_ORIENTADOR',
    categoryLabel: 'Docente Orientador',
    thresholdScore: 60,
    weights: DOCENTE_WEIGHTS,
    ruralAssignmentNote: 'Asignación de sede urbana o rural en audiencia pública por orden de mérito.',
    normativeFocus: 'Ley 1620 de 2013 · Decreto 1965 · Decreto 1421 · Resolución 003842 (Funciones de Orientación Escolar).',
    roleSummary: 'Prevención psicosocial, activación de rutas de atención integral, orientación vocacional e inclusión.',
  },
  {
    id: 'DIRECTIVO_RECTOR',
    title: 'Directivo Docente – Rector',
    shortTitle: 'Rector',
    category: 'DIRECTIVO_DOCENTE',
    categoryLabel: 'Directivo Docente',
    thresholdScore: 70,
    weights: DIRECTIVO_WEIGHTS,
    ruralAssignmentNote: 'Asignación de establecimiento educativo urbano o rural en audiencia pública por orden de mérito.',
    normativeFocus: 'Ley 715 de 2001 (Art. 10) · Decreto 4791 de 2008 (FSE) · Guía 34 · Gobierno Escolar y evaluación Decreto 1278.',
    roleSummary: 'Dirección estratégica, representación legal del FSE, liderazgo pedagógico y gestión territorial.',
  },
  {
    id: 'DIRECTIVO_COORDINADOR',
    title: 'Directivo Docente – Coordinador',
    shortTitle: 'Coordinador',
    category: 'DIRECTIVO_DOCENTE',
    categoryLabel: 'Directivo Docente',
    thresholdScore: 70,
    weights: DIRECTIVO_WEIGHTS,
    ruralAssignmentNote: 'Asignación de establecimiento educativo urbano o rural en audiencia pública por orden de mérito.',
    normativeFocus: 'Resolución 003842 de 2022 · Decreto 1850 de 2002 (jornada escolar) · Gestión académica y convivencia.',
    roleSummary: 'Articulación curricular, seguimiento al SIEE, acompañamiento docente y Comité de Convivencia.',
  },
  {
    id: 'DIRECTIVO_DIRECTOR_RURAL',
    title: 'Directivo Docente – Director Rural',
    shortTitle: 'Director Rural',
    category: 'DIRECTIVO_DOCENTE',
    categoryLabel: 'Directivo Docente',
    thresholdScore: 70,
    weights: DIRECTIVO_WEIGHTS,
    ruralAssignmentNote: 'Cargo específico con ámbito rural definido directamente desde la OPEC del concurso.',
    normativeFocus: 'Modelos Educativos Flexibles (Escuela Nueva, Postprimaria) · Ley 715 · Gestión comunitaria multigrado.',
    roleSummary: 'Dirección académica y administrativa de Centros Educativos Rurales (CER) con sedes multigrado.',
  },
];

export function getCargoById(cargoId: string): CargoDefinition {
  return CARGOS_CONCURSO.find((c) => c.id === cargoId) || CARGOS_CONCURSO[0];
}
