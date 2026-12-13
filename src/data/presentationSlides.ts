import {EDITORIAL_IMAGES} from './curatedEnrichment';

export interface PresentationCardItem {
  title: string;
  detail: string;
  tone: 'lavender' | 'sky' | 'mint' | 'peach';
}

export interface PresentationSlideData {
  id: number;
  tag: string;
  title: string;
  subtitle: string;
  summary: string;
  cards: PresentationCardItem[];
  highlights: string[];
  image?: {
    src: string;
    alt: string;
    caption: string;
  };
  table?: {
    caption: string;
    headers: string[];
    rows: string[][];
  };
  chartPreview?: {
    title: string;
    labels: string[];
    values: number[];
    unit?: string;
  };
}

export const PRESENTATION_SLIDES: PresentationSlideData[] = [
  {
    id: 1,
    tag: 'Portada Institucional',
    title: 'Entrenamiento Élite Carrera Docente 2026–2027',
    subtitle: 'Consultoría Pedagógica Miguel Sevilla · Preparación CNSC–MEN (Procesos 2917–3006)',
    summary:
      'Plataforma académica de alta exigencia diseñada para preparar aspirantes a Docentes de Aula, Docentes Orientadores y Directivos Docentes sin facilismos y con rigor psicométrico.',
    cards: [
      {
        title: '16 Perfiles OPEC',
        detail: 'Docentes de Aula, Orientador, Coordinador, Rector y Director Rural.',
        tone: 'lavender',
      },
      {
        title: '4 Ejes Evaluativos',
        detail: 'Lectura Crítica, Razonamiento Cuantitativo, Ciudadanas y Pedagogía/Gestión.',
        tone: 'sky',
      },
      {
        title: 'Progresión Gradual',
        detail: 'Niveles Básico, Medio, Alto y ruta Progresiva dentro de cada prueba.',
        tone: 'mint',
      },
      {
        title: 'Motor 0% Repetición',
        detail: 'Exclusión estricta de reactivos previos por identificación única.',
        tone: 'peach',
      },
    ],
    highlights: [
      'Alineada con el Decreto Ley 1278 de 2002, Resolución 003842 de 2022 y Decreto 1075 de 2015.',
      'Persistencia real de puntajes, historial longitudinal y retroalimentación normativa detallada.',
    ],
    image: {
      src: EDITORIAL_IMAGES.estudio,
      alt: 'Sala de estudio académico para preparación del concurso docente',
      caption: 'Consultoría Pedagógica Miguel Sevilla · Entrenamiento psicométrico',
    },
  },
  {
    id: 2,
    tag: 'Marco Normativo',
    title: 'Reglas del Concurso y Umbrales Eliminatorios',
    subtitle: 'Estructura oficial de los Procesos de Selección 2917 a 3006 CNSC–MEN',
    summary:
      'Toda la plataforma modela los umbrales eliminatorios reales, las ponderaciones por tipo de cargo y las reglas territoriales de OPEC/SIMO.',
    cards: [
      {
        title: 'Umbral 60,00 / 100,00',
        detail: 'Prueba eliminatoria para Docentes de Aula y Docentes Orientadores.',
        tone: 'mint',
      },
      {
        title: 'Umbral 70,00 / 100,00',
        detail: 'Prueba eliminatoria exigida para Directivos Docentes (Rector, Coord., Dir. Rural).',
        tone: 'lavender',
      },
    ],
    table: {
      caption: 'Ponderaciones Oficiales por Categoría de Cargo',
      headers: ['Componente del Concurso', 'Docentes y Orientadores', 'Directivos Docentes'],
      rows: [
        ['Aptitudes y Competencias Básicas (Eliminatoria)', '55%', '55%'],
        ['Prueba Psicotécnica', '5%', '10%'],
        ['Valoración de Antecedentes', '30%', '25%'],
        ['Entrevista', '10%', '10%'],
      ],
    },
    highlights: [
      'Inscripción única a un (1) empleo/OPEC en SIMO y reserva legal del 7% para discapacidad.',
      'Asignación urbana/rural en audiencia pública por mérito (salvo el cargo de Director Rural).',
    ],
  },
  {
    id: 3,
    tag: 'Roles y Seguridad',
    title: 'Acceso de Evaluados y Panel del Tutor Miguel Sevilla',
    subtitle: 'Gestión centralizada de cohortes y acceso directo por identificación única',
    summary:
      'Dos módulos diferenciados garantizan trazabilidad académica y control individualizado sin duplicados.',
    cards: [
      {
        title: 'Módulo del Evaluado',
        detail:
          'Ingreso limpio con número de identificación único. Visualiza historial, diagnóstico por eje y simulacros inéditos.',
        tone: 'sky',
      },
      {
        title: 'Módulo del Tutor (Clave 1128)',
        detail:
          'Registro de nuevos aspirantes sin IDs duplicados, edición de perfil, cohorte y observaciones pedagógicas.',
        tone: 'lavender',
      },
      {
        title: 'Expediente Individual',
        detail:
          'Consulta de curva de progreso, tasa de aprobación frente al umbral y auditoría anti-repetición por aspirante.',
        tone: 'mint',
      },
      {
        title: 'Control del Historial',
        detail:
          'Borrado definitivo de sesiones individuales o historial completo cuando el evaluado o tutor lo requiera.',
        tone: 'peach',
      },
    ],
    highlights: [
      'Incluye acceso rápido de prueba en el inicio para validar todas las funciones de tutoría.',
      'Persistencia en servidor local con actualización inmediata en tiempo real.',
    ],
    image: {
      src: EDITORIAL_IMAGES.rectoria,
      alt: 'Gestión directiva y seguimiento académico por cohorte',
      caption: 'Seguimiento longitudinal de aspirantes por cohorte y Entidad Territorial',
    },
  },
  {
    id: 4,
    tag: 'Personalización',
    title: 'Configuración Flexible: Cargo, Prueba y Extensión',
    subtitle: 'El aspirante adapta cada sesión a su plaza objetivo y tiempo disponible',
    summary:
      'Antes de iniciar, el evaluado define exactamente qué competencia desea entrenar y cuántas preguntas resolverá.',
    cards: [
      {
        title: '1. Cargo / Plaza OPEC',
        detail:
          '16 cargos organizados en Docente de Aula, Orientador y Directivo Docente con su umbral automático.',
        tone: 'lavender',
      },
      {
        title: '2. Elección de Prueba',
        detail:
          'Prueba Integral (los 4 ejes) o entrenamiento focalizado al 100% en uno de los cuatro ejes.',
        tone: 'sky',
      },
      {
        title: '3. Extensión Exacta',
        detail:
          'Selector de 5, 10, 15, 20, 25 o 30 preguntas según diagnóstico rápido o resistencia cognitiva.',
        tone: 'mint',
      },
      {
        title: '4. Balance por Eje',
        detail:
          'En Prueba Integral prioriza Lectura Crítica y Razonamiento Cuantitativo junto a Ciudadanas y Gestión.',
        tone: 'peach',
      },
    ],
    chartPreview: {
      title: 'Distribución de reactivos en Prueba Integral de 30 preguntas',
      labels: ['Lectura Crítica', 'Raz. Cuantitativo', 'Ciudadanas', 'Pedagogía/Gestión'],
      values: [10, 10, 5, 5],
    },
    highlights: [
      'Permite entrenamientos cortos (5–10 preguntas) diarios o simulacros largos (25–30 preguntas).',
    ],
  },
  {
    id: 5,
    tag: 'Aprendizaje Paulatino',
    title: 'Entrenamiento por Niveles: Básico, Medio y Alto',
    subtitle: 'Adquisición progresiva de habilidades con orientación automática de avance',
    summary:
      'Cada reactivo está calibrado por nivel cognitivo para evitar frustración inicial y construir dominio sólido hasta el nivel élite CNSC.',
    cards: [
      {
        title: 'Modo Progresivo',
        detail:
          'En una misma sesión ordena los reactivos paso a paso: inicia en Básico, avanza a Medio y cierra en Alto.',
        tone: 'lavender',
      },
      {
        title: 'Nivel Básico',
        detail:
          'Comprensión literal-inferencial, lectura directa de tablas/gráficas y principios normativos esenciales.',
        tone: 'mint',
      },
      {
        title: 'Nivel Medio',
        detail:
          'Inferencias implícitas, modelación de dos pasos con datos gráficos y coordinación normativa en contexto.',
        tone: 'sky',
      },
      {
        title: 'Nivel Alto (Élite CNSC)',
        detail:
          'Refutación de falacias, paradojas estadísticas, tasas encadenadas y dilemas ético-jurídicos complejos.',
        tone: 'peach',
      },
    ],
    table: {
      caption: 'Regla de Progresión Sugerida en el Portal',
      headers: ['Etapa actual', 'Meta recomendada', 'Siguiente paso sugerido'],
      rows: [
        ['Nivel Básico', '≥ 65% de acierto', 'Avanzar a Nivel Medio o Progresivo'],
        ['Nivel Medio', '≥ 75% de acierto', 'Avanzar a Nivel Alto (Exigencia CNSC)'],
        ['Nivel Alto', 'Superar 60,00 / 70,00', 'Consolidar resistencia en 25–30 preguntas'],
      ],
    },
    highlights: [
      'El portal calcula automáticamente tu dominio histórico en Básico, Medio y Alto y sugiere el siguiente nivel.',
    ],
  },
  {
    id: 6,
    tag: 'Apoyos Visuales',
    title: 'Imágenes, Tablas y Gráficas de Apoyo en Reactivos',
    subtitle: 'Comprensión de textos discontinuos y análisis de datos reales',
    summary:
      'El simulacro integra recursos visuales diseñados a medida para entrenar interpretación gráfica, tabular y situacional tal como exige la prueba escrita.',
    cards: [
      {
        title: 'Imágenes Contextuales',
        detail:
          'Escenarios rurales multigrado, bibliotecas escolares, laboratorios, mediación y gestión directiva.',
        tone: 'mint',
      },
      {
        title: 'Gráficas Estadísticas',
        detail:
          'Diagramas de barras, barras agrupadas, tendencias lineales y donas proporcionales con valores exactos.',
        tone: 'sky',
      },
      {
        title: 'Tablas de Contingencia',
        detail:
          'Tablas normativas (Ley 1620, DUA, 1278), promedios desagregados y presupuestos FSE.',
        tone: 'lavender',
      },
      {
        title: 'Presentes en Revisión',
        detail:
          'Las mismas gráficas, imágenes y tablas se conservan en la revisión posterior para estudiar cada error.',
        tone: 'peach',
      },
    ],
    highlights: [
      'Entrena lectura crítica de textos discontinuos y detección de sesgos entre texto y estadística.',
    ],
    image: {
      src: EDITORIAL_IMAGES.laboratorio,
      alt: 'Material geométrico, calculadora y gráficas de estudio en aula',
      caption: 'Apoyo visual en Razonamiento Cuantitativo y Ciencias Naturales',
    },
  },
  {
    id: 7,
    tag: 'Motor Anti-Repetición',
    title: 'Simulacro Activo, Atajos y Retroalimentación Profunda',
    subtitle: 'Experiencia de examen real sin preguntas repetidas',
    summary:
      'El motor registra cada pregunta y familia conceptual vista por el aspirante y sintetiza variantes paramétricas inéditas cuando se agota el banco base.',
    cards: [
      {
        title: 'Exclusión Estricta',
        detail:
          'Nunca repite un ID o planteamiento ya resuelto por el evaluado, incluso tras múltiples simulacros.',
        tone: 'lavender',
      },
      {
        title: 'Navegación Ágil',
        detail:
          'Cronómetro continuo, mapa interactivo de preguntas, marcación para revisión y atajos A–D / flechas.',
        tone: 'sky',
      },
      {
        title: 'Sustento Psicométrico',
        detail:
          'Cada pregunta explica por qué es válida la clave correcta y por qué falla cada uno de los tres distractores.',
        tone: 'mint',
      },
      {
        title: 'Referente Normativo',
        detail:
          'Cita la norma o competencia exacta (Decreto 1278, 1290, 1421, Ley 1620, Guía 34) en cada ítem.',
        tone: 'peach',
      },
    ],
    highlights: [
      'Filtros post-simulacro para revisar Todas, Desaciertos o Preguntas Marcadas.',
    ],
    image: {
      src: EDITORIAL_IMAGES.biblioteca,
      alt: 'Biblioteca escolar para estudio crítico y revisión argumentativa',
      caption: 'Lectura Crítica y análisis detallado de distractores',
    },
  },
  {
    id: 8,
    tag: 'Analítica y Control',
    title: 'Evolución Histórica, Ruta de Estudio y Borrado Definitivo',
    subtitle: 'Trazabilidad completa para el aspirante y el tutor',
    summary:
      'La plataforma convierte cada simulacro en un diagnóstico accionable para cerrar brechas antes del examen oficial.',
    cards: [
      {
        title: 'Curva de Progreso',
        detail:
          'Gráfica cronológica frente a la línea de umbral eliminatorio (60,00 o 70,00) de cada cargo.',
        tone: 'sky',
      },
      {
        title: 'Ruta de Estudio',
        detail:
          'Recomendaciones automáticas sobre los ejes con menor porcentaje de acierto.',
        tone: 'mint',
      },
      {
        title: 'Borrado Definitivo',
        detail:
          'Permite eliminar definitivamente una sesión o todo el historial y reiniciar el banco sin dejar residuos.',
        tone: 'peach',
      },
      {
        title: 'Exportación PowerPoint',
        detail:
          'Descarga esta presentación completa en formato .pptx para socializarla con estudiantes o cohortes.',
        tone: 'lavender',
      },
    ],
    chartPreview: {
      title: 'Ejemplo de evolución hacia superación de umbral (70,00)',
      labels: ['Sim. 1', 'Sim. 2', 'Sim. 3', 'Sim. 4', 'Sim. 5'],
      values: [52, 60, 66, 73, 81],
      unit: ' pts',
    },
    highlights: [
      'Diseñada por la Consultoría Pedagógica Miguel Sevilla para maximizar el desempeño real en concurso.',
    ],
  },
];
