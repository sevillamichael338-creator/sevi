import type {
  DifficultyTier,
  QuestionChart,
  QuestionImage,
  QuestionItem,
  QuestionTable,
} from '../types/domain';

export const EDITORIAL_IMAGES = {
  rural: '/src/assets/images/escuela_rural_multigrado_1797001529475.jpg',
  biblioteca: '/src/assets/images/biblioteca_lectura_critica_1797001529609.jpg',
  laboratorio: '/src/assets/images/laboratorio_ciencias_aula_1797001529554.jpg',
  convivencia: '/src/assets/images/convivencia_escolar_dialogo_1797001530426.jpg',
  rectoria: '/src/assets/images/gestion_directiva_rectoria_1797001530263.jpg',
  estudio: '/src/assets/images/editorial_academic_study_1796998826365.jpg',
} as const;

interface CuratedEnrichmentMeta {
  difficulty: DifficultyTier;
  image?: QuestionImage;
  chart?: QuestionChart;
  table?: QuestionTable;
}

const CURATED_META_BY_ID: Record<string, CuratedEnrichmentMeta> = {
  // Lectura Crítica (Base + Expandido)
  'LC-EST-01': {
    difficulty: 'alto',
    image: {
      src: EDITORIAL_IMAGES.biblioteca,
      alt: 'Mesa de análisis académico con textos de evaluación educativa y rúbricas curriculares',
      caption: 'Ilustración de apoyo · Debate sobre escalafones escolares y evaluación censal',
      fallbackLabel: 'Seminario de Lectura Crítica y Evaluación',
    },
  },
  'LC-EST-02': {
    difficulty: 'alto',
  },
  'LC-EST-03': {
    difficulty: 'medio',
    image: {
      src: EDITORIAL_IMAGES.estudio,
      alt: 'Escritorio de estudio docente con cuadernos y análisis argumentativo',
      caption: 'Ilustración de apoyo · Mediación pedagógica y uso didáctico de plataformas',
      fallbackLabel: 'Análisis Curricular y Mediación',
    },
  },
  'LC-EST-04': {
    difficulty: 'alto',
    chart: {
      type: 'grouped_bar',
      title: 'Estudiantes en nivel crítico-inferencial (%) por zona y dotación',
      subtitle: 'Comparativo 2024 vs. 2026 con y sin biblioteca de aula',
      unit: '%',
      labels: ['Urbana A (Bib.)', 'Urbana A (Sin)', 'Rural B (Bib.)', 'Rural B (Sin)'],
      series: [
        {name: '2024 (Línea base)', color: '#B4C6EE', values: [42, 41, 18, 19]},
        {name: '2026 (Seguimiento)', color: '#7CB9E8', values: [58, 44, 31, 20]},
      ],
    },
  },
  'LC-EST-05': {
    difficulty: 'medio',
  },
  'LC-EST-06': {
    difficulty: 'alto',
    chart: {
      type: 'donut',
      title: 'Distribución de 22 vacantes OPEC del caso',
      subtitle: 'Asignación en audiencia pública por orden de mérito',
      labels: ['Sedes urbanas', 'Sedes rurales'],
      series: [{name: 'Vacantes', values: [15, 7]}],
    },
  },
  'LC-EST-07': {
    difficulty: 'medio',
  },
  'LC-EST-08': {
    difficulty: 'medio',
  },
  'LC-EXP-01': {
    difficulty: 'medio',
  },
  'LC-EXP-02': {
    difficulty: 'alto',
  },
  'LC-EXP-03': {
    difficulty: 'basico',
    image: {
      src: EDITORIAL_IMAGES.biblioteca,
      alt: 'Biblioteca escolar para trabajo de comprensión lectora',
      caption: 'Ilustración de apoyo · Comprensión inferencial y postura equilibrada',
      fallbackLabel: 'Lectura Crítica Escolar',
    },
  },
  'LC-EXP-04': {
    difficulty: 'medio',
  },
  'LC-EXP-05': {
    difficulty: 'alto',
  },
  'LC-EXP-06': {
    difficulty: 'basico',
  },
  'LC-EXP-07': {
    difficulty: 'alto',
    chart: {
      type: 'grouped_bar',
      title: 'Indicadores comparados por Entidad Territorial Certificada (%)',
      subtitle: 'Maestrías, laboratorios dotados, rotación docente y puntaje medio',
      labels: ['ETC 1', 'ETC 2', 'ETC 3'],
      series: [
        {name: 'Maestrías (%)', color: '#A78BFA', values: [46, 25, 24]},
        {name: 'Laboratorios (%)', color: '#74C69D', values: [82, 79, 28]},
        {name: 'Puntaje Ciencias', color: '#7CB9E8', values: [64.5, 63.8, 49.2]},
      ],
    },
  },
  'LC-EXP-08': {
    difficulty: 'alto',
  },
  'LC-EXP-09': {
    difficulty: 'medio',
  },
  'LC-EXP-10': {
    difficulty: 'medio',
  },
  'LC-EXP-11': {
    difficulty: 'basico',
    chart: {
      type: 'bar',
      title: 'Inasistencias injustificadas sobre 300 estudiantes',
      subtitle: 'Comparación de tasa porcentual antes y después del cambio de horario',
      unit: '%',
      labels: ['Antes (3 alumnos)', 'Después (6 alumnos)'],
      series: [{name: 'Tasa trimestral', color: '#F2B279', values: [1, 2]}],
    },
  },
  'LC-EXP-12': {
    difficulty: 'basico',
  },

  // Razonamiento Cuantitativo (Base + Expandido)
  'RC-EST-01': {
    difficulty: 'alto',
    chart: {
      type: 'grouped_bar',
      title: 'Puntajes parciales sin ponderar por prueba (escala 0–100)',
      subtitle: 'Comparación Aspirante M (sin entrevista) vs. Aspirante N',
      labels: ['Aptitudes (55%)', 'Psicotécnica (5%)', 'Antecedentes (30%)', 'Entrevista (10%)'],
      series: [
        {name: 'Aspirante M', color: '#7CB9E8', values: [76, 80, 60, 0]},
        {name: 'Aspirante N', color: '#A78BFA', values: [68, 90, 80, 75]},
      ],
    },
  },
  'RC-EST-02': {
    difficulty: 'alto',
    chart: {
      type: 'line',
      title: 'Trayectoria de matrícula de la cohorte (6° a 9°)',
      subtitle: 'Variación sucesiva con cambios de base anual',
      labels: ['Inicio 6°', 'Tras 7° (-15%)', 'Tras 8° (-20%)', 'Ingreso 9° (+25%)'],
      series: [{name: 'Estudiantes', color: '#5D6FB3', values: [800, 680, 544, 680]}],
    },
  },
  'RC-EST-03': {
    difficulty: 'medio',
    image: {
      src: EDITORIAL_IMAGES.rectoria,
      alt: 'Planeación presupuestal y distribución territorial de recursos FSE',
      caption: 'Ilustración de apoyo · Asignación presupuestal entre sede urbana y sedes rurales',
      fallbackLabel: 'Gestión de Recursos FSE',
    },
    chart: {
      type: 'bar',
      title: 'Matrícula base por sede educativa',
      subtitle: 'Sede Central (factor 1,0) vs. Sedes Rurales (factor 1,5)',
      labels: ['Sede Central', 'Rural Norte', 'Rural Sur'],
      series: [{name: 'Estudiantes', color: '#74C69D', values: [600, 200, 300]}],
    },
  },
  'RC-EST-04': {
    difficulty: 'alto',
    chart: {
      type: 'grouped_bar',
      title: 'Resultados diagnósticos por perfil (240 aspirantes)',
      subtitle: 'Supera umbral oficial vs. No supera umbral',
      labels: ['Docentes de Aula (umbral 60)', 'Directivos Docentes (umbral 70)'],
      series: [
        {name: 'Supera umbral', color: '#74C69D', values: [104, 36]},
        {name: 'No supera umbral', color: '#F2B279', values: [56, 44]},
      ],
    },
  },
  'RC-EST-05': {
    difficulty: 'alto',
    table: {
      caption: 'Resumen de datos disponibles para asignación académica',
      headers: ['Elemento', 'Información disponible'],
      rows: [
        ['Jornada estudiantil', '30 horas semanales · Asignación docente: 22 h/semana'],
        ['Dato I (Grupos)', '4 grupos por grado (6°–11°): 5 h en 6°–8° y 4 h en 9°–11°'],
        ['Dato II (Planta actual)', '3 docentes de planta; 1 con descarga de 6 h semanales'],
      ],
    },
  },
  'RC-EST-06': {
    difficulty: 'alto',
    chart: {
      type: 'grouped_bar',
      title: 'Promedios desagregados por jornada académica',
      subtitle: 'Efecto de composición poblacional (Paradoja de Simpson)',
      labels: ['Jornada Mañana', 'Jornada Tarde'],
      series: [
        {name: 'Colegio Alfa (200 M / 50 T)', color: '#7CB9E8', values: [72, 60]},
        {name: 'Colegio Beta (50 M / 200 T)', color: '#A78BFA', values: [74, 62]},
      ],
    },
  },
  'RC-EXP-01': {
    difficulty: 'medio',
    chart: {
      type: 'donut',
      title: 'Distribución del tiempo total de la prueba (240 min)',
      subtitle: 'Bloque inicial (90 min), bloque restante útil y revisión (15 min)',
      unit: 'min',
      labels: ['Primeras 30 preguntas', '70 preguntas restantes', 'Revisión final'],
      series: [{name: 'Minutos', values: [90, 135, 15]}],
    },
  },
  'RC-EXP-02': {
    difficulty: 'basico',
    chart: {
      type: 'bar',
      title: 'Puntajes ordenados de los 9 docentes evaluados',
      subtitle: 'Umbral mínimo de referencia: 60,00 puntos',
      labels: ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9'],
      series: [{name: 'Puntaje', color: '#7CB9E8', values: [42, 54, 56, 58, 60, 62, 64, 66, 96]}],
    },
  },

  // Competencias Ciudadanas (Base + Expandido)
  'CC-EST-01': {
    difficulty: 'medio',
    image: {
      src: EDITORIAL_IMAGES.convivencia,
      alt: 'Espacio de orientación escolar y mediación dialogada de conflictos',
      caption: 'Ilustración de apoyo · Activación de Ruta de Atención Integral (Ley 1620)',
      fallbackLabel: 'Convivencia Escolar y Mediación',
    },
  },
  'CC-EST-02': {
    difficulty: 'medio',
    table: {
      caption: 'Diferenciación normativa en educación inclusiva (Decreto 1421 de 2017)',
      headers: ['Instrumento / Principio', 'Alcance institucional'],
      rows: [
        ['DUA (Diseño Universal)', 'Flexibiliza el currículo y las actividades para todo el grupo desde el inicio'],
        ['PIAR (Ajustes Razonables)', 'Apoyos singulares cuando persisten barreras específicas para un estudiante'],
        ['Promoción y evaluación', 'Garantiza acceso, permanencia y participación sin exclusión ni trato degradante'],
      ],
    },
  },
  'CC-EST-03': {
    difficulty: 'alto',
  },
  'CC-EXP-01': {
    difficulty: 'basico',
  },
  'CC-EXP-02': {
    difficulty: 'basico',
    image: {
      src: EDITORIAL_IMAGES.rural,
      alt: 'Aula escolar inclusiva y diversa en entorno territorial colombiano',
      caption: 'Ilustración de apoyo · Pluralismo cultural y enfoque diferencial en el aula',
      fallbackLabel: 'Pluralismo Cultural en el Aula',
    },
  },
  'CC-EXP-03': {
    difficulty: 'medio',
  },
  'CC-EXP-04': {
    difficulty: 'basico',
  },
  'CC-EXP-05': {
    difficulty: 'alto',
  },
  'CC-EXP-06': {
    difficulty: 'basico',
    image: {
      src: EDITORIAL_IMAGES.convivencia,
      alt: 'Diálogo constructivo entre docente y acudientes en orientación escolar',
      caption: 'Ilustración de apoyo · Corresponsabilidad familia-escuela y comunicación asertiva',
      fallbackLabel: 'Diálogo Familia y Escuela',
    },
  },
  'CC-EXP-07': {
    difficulty: 'medio',
  },
  'CC-EXP-08': {
    difficulty: 'basico',
  },
  'CC-EXP-09': {
    difficulty: 'medio',
  },
  'CC-EXP-10': {
    difficulty: 'medio',
  },

  // Pedagogía, Normatividad y Gestión (Base + Expandido)
  'PG-EST-01': {
    difficulty: 'medio',
    table: {
      caption: 'Referentes del SIEE según Decreto 1290 de 2009',
      headers: ['Componente', 'Regla normativa'],
      rows: [
        ['Escala nacional', 'Desempeño Superior, Alto, Básico y Bajo'],
        ['Criterios de promoción', 'Definidos en el SIEE con participación de la comunidad y debido proceso'],
        ['Acciones de seguimiento', 'Planes de apoyo y superación continuos durante el año lectivo'],
      ],
    },
  },
  'PG-EST-02': {
    difficulty: 'alto',
  },
  'PG-DIR-01': {
    difficulty: 'alto',
    image: {
      src: EDITORIAL_IMAGES.rectoria,
      alt: 'Despacho de rectoría con plan de mejoramiento institucional Guía 34',
      caption: 'Ilustración de apoyo · Planeación directiva estratégica y FSE (Guía 34 / Decreto 4791)',
      fallbackLabel: 'Gestión Directiva y FSE',
    },
  },
  'PG-DIR-02': {
    difficulty: 'medio',
    image: {
      src: EDITORIAL_IMAGES.rural,
      alt: 'Aula multigrado rural con guías de aprendizaje cooperativo',
      caption: 'Ilustración de apoyo · Dirección rural y modelos educativos flexibles',
      fallbackLabel: 'Escuela Rural Multigrado',
    },
  },
  'PG-ORI-01': {
    difficulty: 'medio',
    image: {
      src: EDITORIAL_IMAGES.convivencia,
      alt: 'Consultorio de orientación escolar y activación de rutas intersectoriales',
      caption: 'Ilustración de apoyo · Delimitación funcional del Docente Orientador',
      fallbackLabel: 'Orientación Escolar',
    },
  },
  'PG-AULA-01': {
    difficulty: 'basico',
    image: {
      src: EDITORIAL_IMAGES.laboratorio,
      alt: 'Mesa pedagógica de ciencias y matemáticas para evaluación formativa',
      caption: 'Ilustración de apoyo · Uso pedagógico del error en el aula',
      fallbackLabel: 'Didáctica y Evaluación Formativa',
    },
  },
  'PG-AULA-02': {
    difficulty: 'medio',
  },
  'PG-EXP-01': {
    difficulty: 'basico',
    chart: {
      type: 'donut',
      title: 'Distribución semanal del docente de aula (Decreto 1850)',
      subtitle: '30 horas semanales de permanencia en el establecimiento',
      unit: 'h',
      labels: ['Asignación académica en aula', 'Actividades curriculares complementarias'],
      series: [{name: 'Horas semanales', values: [22, 8]}],
    },
  },
  'PG-EXP-02': {
    difficulty: 'basico',
  },
  'PG-EXP-03': {
    difficulty: 'medio',
  },
  'PG-EXP-04': {
    difficulty: 'medio',
  },
  'PG-EXP-05': {
    difficulty: 'basico',
  },
  'PG-EXP-06': {
    difficulty: 'medio',
  },
  'PG-EXP-07': {
    difficulty: 'medio',
  },
  'PG-EXP-08': {
    difficulty: 'basico',
    table: {
      caption: 'Equivalencia de escala institucional con Escala Nacional (Decreto 1290 Art. 5)',
      headers: ['Nivel de desempeño nacional', 'Significado evaluativo'],
      rows: [
        ['Desempeño Superior', 'Supera ampliamente los estándares básicos esperados'],
        ['Desempeño Alto', 'Alcanza satisfactoriamente la totalidad de desempeños previstos'],
        ['Desempeño Básico', 'Superación de desempeños mínimos necesarios para el área'],
        ['Desempeño Bajo', 'No superación de los desempeños necesarios en el área'],
      ],
    },
  },
  'PG-EXP-09': {
    difficulty: 'basico',
    table: {
      caption: 'Umbrales eliminatorios y ponderación de la prueba escrita',
      headers: ['Categoría de cargo', 'Mínimo eliminatorio', 'Peso en concurso'],
      rows: [
        ['Docentes de Aula y Orientadores', '60,00 / 100,00', '55%'],
        ['Directivos Docentes (Rector, Coord., Dir. Rural)', '70,00 / 100,00', '55%'],
      ],
    },
  },
  'PG-EXP-10': {
    difficulty: 'basico',
  },
};

export function enrichCuratedQuestion(item: QuestionItem): QuestionItem {
  const meta = CURATED_META_BY_ID[item.id];
  if (!meta) {
    return {
      ...item,
      difficulty: item.difficulty || 'medio',
    };
  }
  return {
    ...item,
    difficulty: meta.difficulty,
    stimulus: {
      ...item.stimulus,
      image: item.stimulus.image || meta.image,
      chart: item.stimulus.chart || meta.chart,
      table: item.stimulus.table || meta.table,
    },
  };
}
