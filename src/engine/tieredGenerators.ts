import {EDITORIAL_IMAGES} from '../data/curatedEnrichment';
import {getCargoById} from '../data/normativa';
import type {CargoId, DifficultyTier, QuestionAxis, QuestionItem} from '../types/domain';

function seededRand(seed: number): () => number {
  let state = (seed + 1) * 1664525 + 1013904223;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function formatCOP(amount: number): string {
  return '$' + Math.round(amount).toLocaleString('es-CO');
}

function formatDec(value: number, decimals = 2): string {
  return value.toLocaleString('es-CO', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

// ============================================================================
// RAZONAMIENTO CUANTITATIVO — NIVEL BÁSICO (Lectura directa de gráficas/tablas, regla de 3, promedio)
// ============================================================================

function genBasicProportionalAllocation(seed: number): QuestionItem {
  const rand = seededRand(seed * 29 + 11);
  const unitMoney = [40000, 50000, 60000, 75000][Math.floor(rand() * 4)];
  const central = 220 + Math.floor(rand() * 6) * 20;
  const norte = 80 + Math.floor(rand() * 4) * 20;
  const sur = 100 + Math.floor(rand() * 4) * 20;
  const totalStudents = central + norte + sur;
  const totalBudget = totalStudents * unitMoney;
  const surShare = sur * unitMoney;
  const wrongEqualShare = Math.round(totalBudget / 3);
  const wrongCombinedRural = (norte + sur) * unitMoney;
  const wrongTenPercent = Math.round(totalBudget * 0.1);
  const surPct = formatDec((sur / totalStudents) * 100, 1);

  return {
    id: `PRM-RC-BAS-ALLOC-${seed}`,
    familyId: 'FAM-RC-BAS-REPARTO',
    axis: 'razonamiento_cuantitativo',
    difficulty: 'basico',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Reparto proporcional directo e interpretación gráfica',
    isParametric: true,
    normativeRef: 'Eje Razonamiento Cuantitativo · Proporcionalidad directa (Nivel Básico)',
    stimulus: {
      kind: 'caso_cuantitativo',
      title: 'Distribución proporcional de material didáctico entre tres sedes',
      paragraphs: [
        `Una institución educativa dispone de ${formatCOP(totalBudget)} para adquirir textos y material de laboratorio, y decide repartir el presupuesto de manera directamente proporcional al número de estudiantes matriculados en cada sede.`,
      ],
      image: {
        src: EDITORIAL_IMAGES.laboratorio,
        alt: 'Mesa pedagógica con material geométrico y de laboratorio escolar',
        caption: 'Apoyo visual · Dotación proporcional de material pedagógico por sede',
        fallbackLabel: 'Material Didáctico Escolar',
      },
      chart: {
        type: 'donut',
        title: 'Matrícula por sede educativa',
        subtitle: `Total institucional: ${totalStudents} estudiantes`,
        labels: ['Sede Central', 'Sede Rural Norte', 'Sede Rural Sur'],
        series: [{name: 'Estudiantes', values: [central, norte, sur]}],
      },
      table: {
        caption: 'Distribución de matrícula por sede',
        headers: ['Sede', 'Estudiantes matriculados'],
        rows: [
          ['Sede Central', String(central)],
          ['Sede Rural Norte', String(norte)],
          ['Sede Rural Sur', String(sur)],
          ['Total institución', String(totalStudents)],
        ],
      },
    },
    prompt: '¿Qué monto exacto le corresponde a la Sede Rural Sur bajo este reparto proporcional?',
    options: [
      `${formatCOP(surShare)} (equivalente al ${surPct}% del presupuesto total).`,
      `${formatCOP(wrongEqualShare)} (una tercera parte exacta del presupuesto total).`,
      `${formatCOP(wrongCombinedRural)} (sumando la asignación de las dos sedes rurales).`,
      `${formatCOP(wrongTenPercent)} (correspondiente al 10% del fondo total).`,
    ],
    correctIndex: 0,
    explanation: {
      correctRationale: `Primero hallamos el valor asignado por estudiante: ${formatCOP(totalBudget)} ÷ ${totalStudents} = ${formatCOP(unitMoney)} por estudiante. Multiplicando por los ${sur} estudiantes de la Sede Rural Sur: ${sur} × ${formatCOP(unitMoney)} = ${formatCOP(surShare)}.`,
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: calcula la razón unitaria y la aplica a la Sede Rural Sur.'},
        {optionIndex: 1, reason: 'Incorrecta: divide en partes iguales sin considerar el tamaño de cada sede.'},
        {optionIndex: 2, reason: 'Incorrecta: suma ambas sedes rurales en lugar de aislar Rural Sur.'},
        {optionIndex: 3, reason: 'Incorrecta: aplica un porcentaje fijo arbitrario.'},
      ],
      competencyTested: 'Regla de tres simple directa y lectura de gráfica de proporciones',
    },
  };
}

function genBasicChartComparison(seed: number): QuestionItem {
  const rand = seededRand(seed * 37 + 19);
  const g6 = 48 + Math.floor(rand() * 14);
  const g7 = g6 + 6 + Math.floor(rand() * 6);
  const g8 = g7 - (4 + Math.floor(rand() * 6));
  const g9 = g8 + 8 + Math.floor(rand() * 6);
  const diff = g9 - g6;
  const maxVal = Math.max(g6, g7, g8, g9);
  const minVal = Math.min(g6, g7, g8, g9);
  const rangeVal = maxVal - minVal;
  const avgVal = formatDec((g6 + g7 + g8 + g9) / 4, 1);

  return {
    id: `PRM-RC-BAS-CHART-${seed}`,
    familyId: 'FAM-RC-BAS-LECTURA-GRAFICA',
    axis: 'razonamiento_cuantitativo',
    difficulty: 'basico',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Lectura directa de gráfica de barras y comparación de variaciones',
    isParametric: true,
    normativeRef: 'Eje Razonamiento Cuantitativo · Interpretación de representaciones gráficas (Nivel Básico)',
    stimulus: {
      kind: 'caso_cuantitativo',
      title: 'Estudiantes en nivel satisfactorio de lectura por grado',
      paragraphs: [
        'El equipo académico consolidó el porcentaje de estudiantes que alcanzó nivel satisfactorio en comprensión lectora en los grados de básica secundaria durante el primer semestre.',
      ],
      chart: {
        type: 'bar',
        title: 'Porcentaje en nivel satisfactorio por grado (%)',
        subtitle: 'Medición institucional primer semestre',
        unit: '%',
        labels: ['Grado 6°', 'Grado 7°', 'Grado 8°', 'Grado 9°'],
        series: [{name: 'Nivel satisfactorio (%)', values: [g6, g7, g8, g9]}],
      },
    },
    prompt:
      'Según la gráfica de barras, ¿cuál es la diferencia en puntos porcentuales entre el grado con mayor rendimiento y el grado con menor rendimiento, y cuál es el promedio simple de los cuatro porcentajes?',
    options: [
      `La amplitud (rango) entre el mayor y el menor es de ${rangeVal} puntos porcentuales y el promedio simple es ${avgVal}%.`,
      `La diferencia entre Grado 9° y Grado 6° es de ${diff} puntos porcentuales y ese mismo valor corresponde al rango total.`,
      `El promedio simple de los cuatro grados es ${formatDec(maxVal - 2, 1)}% y la amplitud es ${rangeVal + 5} puntos.`,
      `El Grado 8° supera al Grado 7° en desempeño y el promedio institucional supera el ${maxVal}%.`,
    ],
    correctIndex: 0,
    explanation: {
      correctRationale: `El mayor porcentaje corresponde a ${maxVal}% y el menor a ${minVal}%, por lo que la amplitud es ${maxVal} − ${minVal} = ${rangeVal} puntos porcentuales. El promedio simple es (${g6} + ${g7} + ${g8} + ${g9}) / 4 = ${avgVal}%.`,
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: identifica máximo, mínimo, rango exacto y promedio aritmético.'},
        {optionIndex: 1, reason: 'Incorrecta: confunde la diferencia entre extremos del eje horizontal (9° y 6°) con la amplitud total.'},
        {optionIndex: 2, reason: 'Incorrecta: error de cálculo en media y rango.'},
        {optionIndex: 3, reason: 'Incorrecta: un promedio nunca puede superar el valor máximo del conjunto.'},
      ],
      competencyTested: 'Lectura precisa de barras, cálculo de rango y media aritmética simple',
    },
  };
}

function genBasicWeightedAverage(seed: number, cargoId: CargoId): QuestionItem {
  const rand = seededRand(seed * 41 + 7);
  const cargo = getCargoById(cargoId);
  const wApt = cargo.weights.aptitudesBasicas;
  const wPsi = cargo.weights.psicotecnica;
  const wAnt = cargo.weights.antecedentes;
  const wEnt = cargo.weights.entrevista;

  const sApt = 64 + Math.floor(rand() * 18);
  const sPsi = 70 + Math.floor(rand() * 20);
  const sAnt = 55 + Math.floor(rand() * 25);
  const sEnt = 75 + Math.floor(rand() * 20);

  const finalScore =
    (sApt * wApt + sPsi * wPsi + sAnt * wAnt + sEnt * wEnt) / 100;
  const simpleMean = (sApt + sPsi + sAnt + sEnt) / 4;
  const gapDiff = Math.abs(finalScore - simpleMean);

  return {
    id: `PRM-RC-BAS-WGT-${cargo.category}-${seed}`,
    familyId: 'FAM-RC-BAS-PONDERADO',
    axis: 'razonamiento_cuantitativo',
    difficulty: 'basico',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Cálculo directo de promedio ponderado frente a promedio simple',
    isParametric: true,
    normativeRef: `Acuerdos CNSC 2917–3006 · Ponderación oficial ${cargo.categoryLabel} (Nivel Básico)`,
    stimulus: {
      kind: 'caso_cuantitativo',
      title: `Cálculo de calificación final para ${cargo.shortTitle}`,
      paragraphs: [
        `Un aspirante al cargo de ${cargo.title} obtuvo los puntajes parciales mostrados en la gráfica y en la tabla según las ponderaciones oficiales del concurso.`,
      ],
      chart: {
        type: 'bar',
        title: 'Puntaje parcial obtenido por prueba (escala 0–100)',
        subtitle: `Ponderación: Aptitudes ${wApt}% · Psicotécnica ${wPsi}% · Antecedentes ${wAnt}% · Entrevista ${wEnt}%`,
        labels: ['Aptitudes', 'Psicotécnica', 'Antecedentes', 'Entrevista'],
        series: [{name: 'Puntaje parcial', values: [sApt, sPsi, sAnt, sEnt]}],
      },
      table: {
        caption: 'Desglose de pruebas y pesos oficiales',
        headers: ['Prueba', 'Peso oficial', 'Puntaje obtenido'],
        rows: [
          ['Aptitudes y Competencias Básicas', `${wApt}%`, `${sApt},00`],
          ['Prueba Psicotécnica', `${wPsi}%`, `${sPsi},00`],
          ['Valoración de Antecedentes', `${wAnt}%`, `${sAnt},00`],
          ['Entrevista', `${wEnt}%`, `${sEnt},00`],
        ],
      },
    },
    prompt: '¿Cuál es el puntaje final ponderado exacto del aspirante en el concurso?',
    options: [
      `${formatDec(finalScore, 2)} puntos sobre 100,00.`,
      `${formatDec(simpleMean, 2)} puntos (promedio aritmético simple de las cuatro pruebas).`,
      `${formatDec(Math.min(99.5, finalScore + Math.max(4.5, gapDiff + 3.2)), 2)} puntos sobre 100,00.`,
      `${formatDec(Math.max(45.0, finalScore - Math.max(5.5, gapDiff + 4.1)), 2)} puntos sobre 100,00.`,
    ],
    correctIndex: 0,
    explanation: {
      correctRationale: `Multiplicamos cada puntaje por su peso decimal: ${sApt}×${formatDec(wApt / 100, 2)} + ${sPsi}×${formatDec(wPsi / 100, 2)} + ${sAnt}×${formatDec(wAnt / 100, 2)} + ${sEnt}×${formatDec(wEnt / 100, 2)} = ${formatDec(finalScore, 2)} puntos.`,
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: aplica los porcentajes oficiales a cada componente y suma.'},
        {optionIndex: 1, reason: 'Incorrecta: promedia las cuatro notas asignando 25% a cada una.'},
        {optionIndex: 2, reason: 'Incorrecta: sobreestima el aporte ponderado de las pruebas de menor peso.'},
        {optionIndex: 3, reason: 'Incorrecta: subestima el peso dominante (55%) de Aptitudes y Competencias Básicas.'},
      ],
      competencyTested: 'Aplicación directa de porcentajes y promedio ponderado',
    },
  };
}

// ============================================================================
// RAZONAMIENTO CUANTITATIVO — NIVEL MEDIO (Dos pasos, tasas comparativas, tablas 2x2)
// ============================================================================

function genMediumTwoStepRate(seed: number): QuestionItem {
  const rand = seededRand(seed * 47 + 23);
  const startMat = [400, 500, 600, 800][Math.floor(rand() * 4)];
  const year2 = Math.round(startMat * 0.9);
  const year3 = Math.round(year2 * 1.15);
  const year4 = Math.round(year3 * 1.1);
  const netDelta = year4 - startMat;
  const netPct = (netDelta / startMat) * 100;

  return {
    id: `PRM-RC-MED-RATE-${seed}`,
    familyId: 'FAM-RC-MED-TENDENCIA',
    axis: 'razonamiento_cuantitativo',
    difficulty: 'medio',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Interpretación de serie temporal y cálculo de variación neta multi-paso',
    isParametric: true,
    normativeRef: 'Eje Razonamiento Cuantitativo · Análisis de tendencias (Nivel Medio)',
    stimulus: {
      kind: 'caso_cuantitativo',
      title: 'Evolución cuatrienal de matrícula en programa de media técnica',
      paragraphs: [
        'La gráfica de línea muestra la matrícula anual en el programa de media técnica institucional desde 2023 hasta 2026 tras implementar articulación curricular y orientación vocacional.',
      ],
      chart: {
        type: 'line',
        title: 'Estudiantes matriculados en media técnica (2023–2026)',
        subtitle: 'Seguimiento institucional por año lectivo',
        labels: ['2023', '2024', '2025', '2026'],
        series: [{name: 'Matrícula', color: '#5D6FB3', values: [startMat, year2, year3, year4]}],
      },
    },
    prompt:
      '¿Cuál fue la variación porcentual acumulada entre 2023 y 2026, y qué tramo registró el mayor incremento relativo interanual?',
    options: [
      `La matrícula creció un ${formatDec(netPct, 2)}% neto (+${netDelta} estudiantes) y el mayor aumento relativo ocurrió entre 2024 y 2025 (+15,0%).`,
      'La matrícula creció un 15,00% neto porque −10% + 15% + 10% suma exactamente +15%.',
      `La matrícula creció un ${formatDec(netPct + 5, 2)}% neto y el mayor incremento relativo ocurrió entre 2025 y 2026.`,
      'La matrícula final es inferior a la de 2023 porque la caída inicial del 10% ocurrió sobre la base mayor.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale: `De ${startMat} en 2023 pasó a ${year4} en 2026: variación neta = (${year4} − ${startMat}) / ${startMat} = ${netDelta} / ${startMat} = +${formatDec(netPct, 2)}%. Entre 2024 y 2025 subió (${year3} − ${year2}) / ${year2} = +15%, superior al +10% de 2025–2026.`,
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: calcula variación neta sobre base 2023 y compara tasas relativas interanuales.'},
        {optionIndex: 1, reason: 'Incorrecta (trampa aditiva): suma porcentajes sin considerar el cambio de base anual.'},
        {optionIndex: 2, reason: 'Incorrecta: +15% (2024–2025) es mayor que +10% (2025–2026).'},
        {optionIndex: 3, reason: 'Incorrecta: 0,90 × 1,15 × 1,10 = 1,1385 > 1,00.'},
      ],
      competencyTested: 'Lectura de gráficas de tendencia y comparación de variaciones relativas',
    },
  };
}

function genMediumTwoWayComparison(seed: number): QuestionItem {
  const rand = seededRand(seed * 53 + 31);
  const urbPass = 72 + Math.floor(rand() * 14);
  const urbFail = 28 + Math.floor(rand() * 10);
  const rurPass = 44 + Math.floor(rand() * 12);
  const rurFail = 36 + Math.floor(rand() * 10);
  const urbTotal = urbPass + urbFail;
  const rurTotal = rurPass + rurFail;

  const urbRate = (urbPass / urbTotal) * 100;
  const rurRate = (rurPass / rurTotal) * 100;
  const diffPts = urbRate - rurRate;

  return {
    id: `PRM-RC-MED-2WAY-${seed}`,
    familyId: 'FAM-RC-MED-CONTINGENCIA',
    axis: 'razonamiento_cuantitativo',
    difficulty: 'medio',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Comparación de tasas sobre tabla y gráfica agrupada',
    isParametric: true,
    normativeRef: 'Eje Razonamiento Cuantitativo · Razones y tasas comparativas (Nivel Medio)',
    stimulus: {
      kind: 'caso_cuantitativo',
      title: 'Aprobación de prueba diagnóstica en sedes urbanas y rurales',
      paragraphs: [
        'La secretaría académica consolidó la cantidad de estudiantes que aprobó y reprobó una prueba diagnóstica de matemáticas según la zona de su sede educativa.',
      ],
      chart: {
        type: 'grouped_bar',
        title: 'Estudiantes evaluados por resultado y zona',
        subtitle: 'Conteo absoluto de estudiantes por categoría',
        labels: ['Zona Urbana', 'Zona Rural'],
        series: [
          {name: 'Aprueba', color: '#74C69D', values: [urbPass, rurPass]},
          {name: 'No aprueba', color: '#F2B279', values: [urbFail, rurFail]},
        ],
      },
      table: {
        caption: 'Resultados absolutos por zona',
        headers: ['Zona', 'Aprueba', 'No aprueba', 'Total evaluados'],
        rows: [
          ['Zona Urbana', String(urbPass), String(urbFail), String(urbTotal)],
          ['Zona Rural', String(rurPass), String(rurFail), String(rurTotal)],
        ],
      },
    },
    prompt:
      '¿Cuál es la brecha en puntos porcentuales entre la tasa de aprobación de la Zona Urbana y la de la Zona Rural?',
    options: [
      `Aproximadamente ${formatDec(diffPts, 1)} puntos porcentuales (${formatDec(urbRate, 1)}% urbana frente a ${formatDec(rurRate, 1)}% rural).`,
      `Exactamente ${urbPass - rurPass} puntos porcentuales, correspondiente a la diferencia directa entre ${urbPass} y ${rurPass}.`,
      `Aproximadamente ${formatDec(diffPts / 2, 1)} puntos porcentuales, calculados sobre el total consolidado.`,
      'No existe brecha porcentual relevante porque en la Zona Rural hay menos estudiantes no aprobados en términos absolutos.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale: `Tasa urbana = ${urbPass} / ${urbTotal} = ${formatDec(urbRate, 1)}%. Tasa rural = ${rurPass} / ${rurTotal} = ${formatDec(rurRate, 1)}%. Brecha = ${formatDec(urbRate, 1)}% − ${formatDec(rurRate, 1)}% = ${formatDec(diffPts, 1)} puntos porcentuales.`,
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: calcula cada tasa respecto al total de su propia zona y halla la diferencia.'},
        {optionIndex: 1, reason: 'Incorrecta: confunde frecuencias absolutas (estudiantes) con puntos porcentuales.'},
        {optionIndex: 2, reason: 'Incorrecta: divide erróneamente por el total combinado sin respetar denominadores.'},
        {optionIndex: 3, reason: 'Incorrecta: en grupos de distinto tamaño, el conteo absoluto no refleja la proporción de éxito.'},
      ],
      competencyTested: 'Cálculo de tasas relativas por subgrupo y contraste frente a conteos absolutos',
    },
  };
}

// ============================================================================
// LECTURA CRÍTICA — NIVELES BÁSICO Y MEDIO (Con imágenes, tablas y gráficas)
// ============================================================================

interface ReadingSeedItem {
  code: string;
  familyId: string;
  difficulty: DifficultyTier;
  title: string;
  source: string;
  paragraphs: string[];
  image?: QuestionItem['stimulus']['image'];
  chart?: QuestionItem['stimulus']['chart'];
  table?: QuestionItem['stimulus']['table'];
  lenses: Array<{
    cognitiveLevel: string;
    prompt: string;
    options: [string, string, string, string];
    explanation: QuestionItem['explanation'];
  }>;
}

const TIERED_READING_POOL: ReadingSeedItem[] = [
  // BÁSICO 1: Lectura literal-inferencial + Gráfica
  {
    code: 'BAS_BIB',
    familyId: 'FAM-LC-BAS-HABITOS',
    difficulty: 'basico',
    title: 'Club de lectura escolar y préstamo de libros por trimestre',
    source: 'Boletín de Biblioteca Escolar (2026)',
    paragraphs: [
      'Durante el año 2025, la biblioteca de la Institución Educativa El Roble reorganizó los horarios de acceso para permitir que los grupos de primaria y secundaria realizaran talleres semanales de lectura compartida antes del descanso. Además, se habilitó el préstamo domiciliario de novelas juveniles los días viernes.',
      'Como resultado del seguimiento interno, el préstamo mensual pasó de 140 libros en el primer trimestre a 265 en el último trimestre. Los coordinadores observaron que la mayor demanda provino de textos ilustrados de divulgación científica y crónica literaria, mientras que los manuales enciclopédicos disminuyeron su rotación.',
    ],
    image: {
      src: EDITORIAL_IMAGES.biblioteca,
      alt: 'Estudiantes y textos organizados en mesa de lectura en biblioteca escolar',
      caption: 'Apoyo visual · Estrategia de biblioteca abierta y préstamo semanal',
      fallbackLabel: 'Biblioteca Escolar',
    },
    chart: {
      type: 'bar',
      title: 'Promedio mensual de libros prestados por trimestre (2025)',
      subtitle: 'Registro de circulación bibliotecaria',
      labels: ['Trimestre 1', 'Trimestre 2', 'Trimestre 3', 'Trimestre 4'],
      series: [{name: 'Libros/mes', values: [140, 185, 220, 265]}],
    },
    lenses: [
      {
        cognitiveLevel: 'Comprensión literal e integración texto-gráfica',
        prompt:
          'De acuerdo con el texto y la gráfica de apoyo, ¿qué cambio administrativo acompañó el incremento continuo de préstamos entre el Trimestre 1 y el Trimestre 4?',
        options: [
          'La reorganización de horarios para talleres semanales de lectura compartida y la apertura del préstamo domiciliario los viernes.',
          'La eliminación de los textos de divulgación científica para priorizar únicamente enciclopedias impresas.',
          'La prohibición del préstamo de novelas juveniles durante el horario de descanso.',
          'El cierre parcial de la biblioteca para estudiantes de básica primaria durante el segundo semestre.',
        ],
        explanation: {
          correctRationale:
            'El primer párrafo señala explícitamente ambas medidas (talleres semanales antes del descanso y préstamo domiciliario los viernes), y la gráfica muestra el ascenso sostenido de 140 a 265 libros.',
          distractorAnalysis: [
            {optionIndex: 0, reason: 'Correcta: recupera información explícita articulada con la tendencia gráfica.'},
            {optionIndex: 1, reason: 'Incorrecta: el texto indica justamente lo opuesto (subió la divulgación y bajaron enciclopedias).'},
            {optionIndex: 2, reason: 'Incorrecta: se habilitó, no se prohibió, el préstamo los viernes.'},
            {optionIndex: 3, reason: 'Incorrecta: contradice la apertura para primaria y secundaria.'},
          ],
          competencyTested: 'Comprensión literal e integración coherente de texto y gráfica',
        },
      },
      {
        cognitiveLevel: 'Inferencia directa sobre propósito del texto',
        prompt: '¿Cuál es el propósito comunicativo principal del fragmento leído?',
        options: [
          'Informar los efectos positivos de flexibilizar los horarios y el préstamo domiciliario sobre el uso de la biblioteca escolar.',
          'Criticar a los estudiantes de secundaria por no consultar manuales enciclopédicos en la biblioteca.',
          'Demostrar que las bibliotecas digitales deben reemplazar por completo las colecciones impresas.',
          'Proponer una sanción disciplinaria para quienes no devuelvan los libros el día viernes.',
        ],
        explanation: {
          correctRationale:
            'El boletín describe dos estrategias de gestión bibliotecaria y presenta los resultados de préstamo trimestral para mostrar su impacto.',
          distractorAnalysis: [
            {optionIndex: 0, reason: 'Correcta: identifica la intención expositiva-informativa global.'},
            {optionIndex: 1, reason: 'Incorrecta: solo describe un cambio de preferencias lectoras, sin reproche.'},
            {optionIndex: 2, reason: 'Incorrecta: no menciona bibliotecas digitales.'},
            {optionIndex: 3, reason: 'Incorrecta: no habla de sanciones.'},
          ],
          competencyTested: 'Identificación de la intención comunicativa global del texto',
        },
      },
    ],
  },

  // BÁSICO 2: Escuela rural + Tabla de datos
  {
    code: 'BAS_RUR',
    familyId: 'FAM-LC-BAS-RURAL-ASIST',
    difficulty: 'basico',
    title: 'Alimentación escolar, transporte y asistencia en veredas dispersas',
    source: 'Informe de permanencia rural (2025)',
    paragraphs: [
      'En el Centro Educativo Rural La Esperanza, las inasistencias de los grados 1° a 5° aumentaban históricamente durante los meses de lluvia debido a la dificultad para transitar los caminos veredales. A partir del segundo semestre, la alcaldía municipal garantizó rutas escolares veredales y fortaleció el complemento nutricional del Programa de Alimentación Escolar (PAE).',
      'La tabla comparativa muestra que, al contar con transporte y alimentación oportuna, la asistencia promedio mensual subió en todas las sedes y la entrega oportuna de actividades de Escuela Nueva mejoró significativamente.',
    ],
    image: {
      src: EDITORIAL_IMAGES.rural,
      alt: 'Aula rural colombiana con trabajo cooperativo de estudiantes multigrado',
      caption: 'Apoyo visual · Estrategia de permanencia en sede rural multigrado',
      fallbackLabel: 'Centro Educativo Rural',
    },
    table: {
      caption: 'Indicadores de asistencia antes y después de la estrategia',
      headers: ['Sede veredal', 'Asistencia Semestre I', 'Asistencia Semestre II', 'Variación'],
      rows: [
        ['Vereda Alto Verde', '74%', '91%', '+17 pts'],
        ['Vereda Quebrada Azul', '68%', '88%', '+20 pts'],
        ['Vereda El Cedro', '79%', '93%', '+14 pts'],
      ],
    },
    lenses: [
      {
        cognitiveLevel: 'Lectura inferencial básica y verificación en tabla',
        prompt:
          'Al observar conjuntamente el texto y la tabla, ¿qué sede presentó el mayor incremento porcentual de asistencia tras implementarse las rutas y el PAE?',
        options: [
          'La Vereda Quebrada Azul, que pasó de 68% a 88% (+20 puntos porcentuales).',
          'La Vereda El Cedro, porque alcanzó el porcentaje absoluto más alto (93%).',
          'La Vereda Alto Verde, porque fue la única que superó el 90% de asistencia.',
          'Todas las sedes aumentaron exactamente en la misma proporción de 15 puntos.',
        ],
        explanation: {
          correctRationale:
            'La pregunta indaga por el mayor incremento: Quebrada Azul subió +20 puntos (de 68% a 88%), frente a +17 en Alto Verde y +14 en El Cedro.',
          distractorAnalysis: [
            {optionIndex: 0, reason: 'Correcta: distingue entre mayor nivel final (El Cedro) y mayor incremento (Quebrada Azul).'},
            {optionIndex: 1, reason: 'Incorrecta: confunde valor máximo final (93%) con mayor variación (+14 vs +20).'},
            {optionIndex: 2, reason: 'Incorrecta: tanto Alto Verde (91%) como El Cedro (93%) superan el 90%.'},
            {optionIndex: 3, reason: 'Incorrecta: las variaciones de la tabla son distintas.'},
          ],
          competencyTested: 'Lectura comparativa entre texto expositivo y tabla estadística',
        },
      },
    ],
  },

  // BÁSICO 3: Convivencia y diálogo
  {
    code: 'BAS_CONV',
    familyId: 'FAM-LC-BAS-MEDIACION',
    difficulty: 'basico',
    title: 'Círculos de palabra como prevención de conflictos en el aula',
    source: 'Cartilla de Convivencia Escolar Constructiva',
    paragraphs: [
      'En lugar de esperar a que las discusiones verbales escalen hacia agresiones físicas, diversos equipos docentes implementan semanalmente "círculos de palabra" de quince minutos. En este espacio, los estudiantes aprenden a expresar inconformidades en primera persona, escuchar sin interrumpir y acordar reglas comunes de respeto.',
      'La experiencia muestra que cuando el grupo participa activamente en la formulación de acuerdos de convivencia, disminuye la percepción de arbitrariedad frente a la norma y aumenta la disposición a buscar ayuda adulta antes de responder con violencia.',
    ],
    image: {
      src: EDITORIAL_IMAGES.convivencia,
      alt: 'Espacio escolar de mediación y diálogo entre estudiantes y orientador',
      caption: 'Apoyo visual · Mediación preventiva y construcción colectiva de acuerdos',
      fallbackLabel: 'Círculos de Palabra Escolar',
    },
    lenses: [
      {
        cognitiveLevel: 'Comprensión literal y relación causa-efecto',
        prompt:
          'Según el segundo párrafo, ¿por qué la participación estudiantil en la creación de acuerdos mejora la convivencia?',
        options: [
          'Porque reduce la sensación de que las normas son arbitrarias y fortalece la búsqueda temprana de mediación antes de agredir.',
          'Porque suprime el reglamento institucional y deja las decisiones disciplinarias exclusivamente en manos de los alumnos.',
          'Porque garantiza que ningún estudiante vuelva a tener desacuerdos de opinión en el aula.',
          'Porque reemplaza las funciones legales del Comité Escolar de Convivencia.',
        ],
        explanation: {
          correctRationale:
            'El segundo párrafo explica textualmente que participar "disminuye la percepción de arbitrariedad frente a la norma y aumenta la disposición a buscar ayuda adulta".',
          distractorAnalysis: [
            {optionIndex: 0, reason: 'Correcta: sintetiza los dos efectos explícitos del párrafo 2.'},
            {optionIndex: 1, reason: 'Incorrecta: crear acuerdos participativos no suprime el Manual ni las normas.'},
            {optionIndex: 2, reason: 'Incorrecta: los círculos gestionan desacuerdos, no eliminan la diversidad de opiniones.'},
            {optionIndex: 3, reason: 'Incorrecta: es una estrategia preventiva de aula, no sustituye al Comité.'},
          ],
          competencyTested: 'Identificación de relaciones causales explícitas en textos pedagógicos',
        },
      },
    ],
  },

  // MEDIO 1: Lectura crítica intermedia + Gráfica combinada
  {
    code: 'MED_TIEMPO',
    familyId: 'FAM-LC-MED-TAREAS',
    difficulty: 'medio',
    title: 'Cantidad de tareas escolares frente a calidad de la retroalimentación',
    source: 'Revista de Investigación Educativa Latinoamericana',
    paragraphs: [
      'Durante décadas prevaleció en muchos colegios la idea de que aumentar la cantidad diaria de tareas para la casa demostraba mayor rigor académico. Sin embargo, estudios recientes sugieren que sobrecargar las tardes con ejercicios repetitivos genera fatiga y profundiza brechas entre hogares con acompañamiento profesional y aquellos donde los padres cumplen extensas jornadas laborales.',
      'Los datos sugieren que el impacto positivo en el aprendizaje no crece de forma ilimitada con los minutos asignados: después de cierto umbral moderado, el rendimiento tiende a estabilizarse o caer, mientras que la retroalimentación formativa oportuna en clase multiplica el progreso sin ampliar la desigualdad familiar.',
    ],
    chart: {
      type: 'line',
      title: 'Puntaje medio observado según horas semanales de tarea rutinaria',
      subtitle: 'Relación no lineal observada en muestra de básica secundaria',
      labels: ['2 h/sem', '4 h/sem', '6 h/sem', '8 h/sem', '10 h/sem'],
      series: [{name: 'Puntaje medio (0–100)', color: '#7CB9E8', values: [58, 69, 73, 72, 68]}],
    },
    lenses: [
      {
        cognitiveLevel: 'Integración de argumento textual y tendencia no lineal',
        prompt:
          '¿De qué manera respalda la gráfica de línea el argumento presentado en el segundo párrafo?',
        options: [
          'Muestra que el puntaje mejora hasta las 6 horas semanales (73 puntos), pero luego se estanca y desciende hacia las 10 horas (68 puntos), refutando que más tareas siempre produzcan más aprendizaje.',
          'Demuestra que asignar cero horas de trabajo independiente en casa produce los mejores resultados posibles en secundaria.',
          'Confirma que duplicar las horas de tarea de 4 a 8 horas duplica proporcionalmente el puntaje promedio de los estudiantes.',
          'Prueba que la desigualdad socioeconómica desaparece por completo cuando los docentes asignan exactamente 6 horas semanales.',
        ],
        explanation: {
          correctRationale:
            'La curva asciende entre 2 y 6 horas (58 → 69 → 73) y luego desciende (72 → 68), ilustrando exactamente el punto de saturación descrito en el párrafo 2.',
          distractorAnalysis: [
            {optionIndex: 0, reason: 'Correcta: lee con exactitud el punto de inflexión y lo vincula con la tesis.'},
            {optionIndex: 1, reason: 'Incorrecta: la gráfica ni siquiera incluye 0 horas y muestra mejora entre 2 y 6 horas.'},
            {optionIndex: 2, reason: 'Incorrecta: entre 4 y 8 horas solo sube de 69 a 72.'},
            {optionIndex: 3, reason: 'Incorrecta: afirmación extrema ausente del texto y la gráfica.'},
          ],
          competencyTested: 'Articulación inferencial entre evidencia gráfica no lineal y tesis textual',
        },
      },
      {
        cognitiveLevel: 'Identificación de supuestos y mediación pedagógica',
        prompt:
          '¿Cuál es la implicación práctica que se infiere del primer y segundo párrafo para la planeación docente?',
        options: [
          'Priorizar tareas breves, con propósito claro y retroalimentación formativa en el aula, en lugar de asignar largos volúmenes mecánicos para el hogar.',
          'Aumentar los ejercicios repetitivos en casa durante los fines de semana para compensar la falta de tiempo escolar.',
          'Evaluar el nivel socioeconómico de las familias antes de asignar notas en las pruebas escritas.',
          'Suprimir toda actividad de lectura autónoma en estudiantes de básica secundaria.',
        ],
        explanation: {
          correctRationale:
            'El texto aboga por moderar la carga en casa y potenciar la retroalimentación formativa en clase para no amplificar la desigualdad.',
          distractorAnalysis: [
            {optionIndex: 0, reason: 'Correcta: traduce el diagnóstico crítico en criterio didáctico.'},
            {optionIndex: 1, reason: 'Incorrecta: agrava exactamente el problema de fatiga y brecha familiar.'},
            {optionIndex: 2, reason: 'Incorrecta: distorsiona el argumento sobre equidad.'},
            {optionIndex: 3, reason: 'Incorrecta: confunde ejercicios repetitivos con lectura autónoma.'},
          ],
          competencyTested: 'Deducción de implicaciones pedagógicas a partir de textos críticos',
        },
      },
    ],
  },

  // MEDIO 2: Lectura crítica intermedia + Tabla comparativa
  {
    code: 'MED_LAB',
    familyId: 'FAM-LC-MED-INDAGACION',
    difficulty: 'medio',
    title: 'Indagación experimental frente a demostración cerrada en ciencias',
    source: 'Cuadernos de Didáctica de las Ciencias Naturales',
    paragraphs: [
      'En muchos laboratorios escolares, la guía experimental funciona como una receta cerrada: indica paso por paso qué medir, qué fórmula aplicar y qué resultado "correcto" debe obtenerse al final. Aunque esta práctica ordena la clase y evita errores imprevistos, suele reducir la ciencia a verificación obediente de verdades ya sabidas.',
      'Por el contrario, la indagación guiada invita al estudiantado a formular hipótesis comprobables, decidir qué variables controlar y explicar por qué un resultado experimental difiere de su predicción inicial. El error deja de ocultarse para convertirse en punto de partida de la argumentación científica.',
    ],
    image: {
      src: EDITORIAL_IMAGES.laboratorio,
      alt: 'Mesa de trabajo de laboratorio escolar con instrumentos de medición y apuntes',
      caption: 'Apoyo visual · Indagación guiada vs. protocolo cerrado de laboratorio',
      fallbackLabel: 'Laboratorio de Indagación Escolar',
    },
    table: {
      caption: 'Comparación de enfoques didácticos en laboratorio escolar',
      headers: ['Dimensión', 'Protocolo cerrado ("Receta")', 'Indagación guiada'],
      rows: [
        ['Rol del estudiante', 'Ejecuta pasos predefinidos', 'Formula hipótesis y justifica controles'],
        ['Tratamiento del error', 'Se corrige o penaliza por desviación', 'Se analiza para refinar el modelo explicativo'],
        ['Competencia priorizada', 'Seguimiento procedimental', 'Argumentación y explicación científica'],
      ],
    },
    lenses: [
      {
        cognitiveLevel: 'Contraste de posturas y tono del enunciador',
        prompt:
          'Al contrastar ambos enfoques en el texto y la tabla, ¿cuál es la crítica central del autor hacia el protocolo cerrado de laboratorio?',
        options: [
          'Que aunque facilita el orden de la sesión, empobrece el aprendizaje científico al impedir que el estudiante formule hipótesis y analice sus propios errores.',
          'Que resulta físicamente peligroso utilizar instrumentos de medición en colegios oficiales sin laboratorios universitarios.',
          'Que los estudiantes de secundaria carecen de disciplina para seguir instrucciones escritas en guías experimentales.',
          'Que el protocolo cerrado impide por completo medir magnitudes o registrar datos numéricos en una tabla.',
        ],
        explanation: {
          correctRationale:
            'El párrafo 1 concede que la receta "ordena la clase y evita errores imprevistos", pero critica que "reduce la ciencia a verificación obediente", privando al estudiante de formular hipótesis y analizar el error.',
          distractorAnalysis: [
            {optionIndex: 0, reason: 'Correcta: conserva la concesión ("ordena la clase") y el núcleo de la crítica epistémica.'},
            {optionIndex: 1, reason: 'Incorrecta: el texto no trata sobre seguridad física ni infraestructura universitaria.'},
            {optionIndex: 2, reason: 'Incorrecta: al contrario, señala que siguen pasos obedientemente.'},
            {optionIndex: 3, reason: 'Incorrecta: el protocolo cerrado sí mide datos, pero de forma mecánica.'},
          ],
          competencyTested: 'Comprensión de concesiones y núcleos críticos en textos didácticos',
        },
      },
    ],
  },

  // MEDIO 3: Gestión escolar y clima institucional + Gráfica agrupada
  {
    code: 'MED_CLIMA',
    familyId: 'FAM-LC-MED-CLIMA',
    difficulty: 'medio',
    title: 'Percepción de clima escolar entre directivos, docentes y estudiantes',
    source: 'Observatorio de Convivencia y Gestión Escolar (Guía 34 MEN)',
    paragraphs: [
      'Durante la autoevaluación institucional anual, un establecimiento aplicó la misma encuesta de percepción sobre participación democrática y claridad de normas a tres estamentos: equipo directivo, docentes y estudiantes. El equipo directivo interpretó inicialmente que "las rutas democráticas gozan de consenso pleno", basándose en su propia valoración.',
      'Sin embargo, el análisis desagregado evidenció una brecha notoria: mientras directivos y docentes reportaron alta satisfacción con los canales de comunicación, menos de la mitad del estudiantado percibió que sus propuestas en el Consejo Estudiantil tuvieran incidencia real en decisiones del plantel.',
    ],
    chart: {
      type: 'grouped_bar',
      title: 'Percepción positiva por estamento (%) en autoevaluación institucional',
      subtitle: 'Comparativo entre claridades normativas e incidencia democrática percibida',
      unit: '%',
      labels: ['Directivos', 'Docentes', 'Estudiantes'],
      series: [
        {name: 'Claridad de normas', color: '#74C69D', values: [92, 81, 64]},
        {name: 'Incidencia real de propuestas', color: '#A78BFA', values: [88, 72, 43]},
      ],
    },
    lenses: [
      {
        cognitiveLevel: 'Inferencia crítica sobre sesgo de perspectiva e interpretación de gráfica',
        prompt:
          'Al contrastar la conclusión inicial del equipo directivo con los datos de la gráfica, ¿qué falla evaluativa queda en evidencia?',
        options: [
          'Generalizar la percepción favorable de quienes toman decisiones (directivos: 88%) ocultando que el 57% del estudiantado no percibe incidencia real de sus propuestas (43% positiva).',
          'Incluir al cuerpo docente en la encuesta de autoevaluación cuando la Guía 34 solo permite consultar al Consejo Directivo.',
          'Calcular la claridad de normas en estudiantes (64%) por debajo del puntaje mínimo de la prueba escrita del concurso docente.',
          'Suponer que el 92% de los directivos desconoce las normas contenidas en el Manual de Convivencia.',
        ],
        explanation: {
          correctRationale:
            'El párrafo 2 y la gráfica muestran la brecha: los directivos reportan 88% en incidencia democrática, pero los estudiantes solo 43% (es decir, 57% no percibe incidencia real). Tomar la voz directiva como consenso total invisibiliza al estamento estudiantil.',
          distractorAnalysis: [
            {optionIndex: 0, reason: 'Correcta: identifica el sesgo de perspectiva y cuantifica exactamente la brecha de la gráfica.'},
            {optionIndex: 1, reason: 'Incorrecta: la Guía 34 promueve autoevaluación participativa multi-estamento.'},
            {optionIndex: 2, reason: 'Incorrecta: mezcla arbitrariamente escalas de clima escolar con puntaje eliminatorio docente.'},
            {optionIndex: 3, reason: 'Incorrecta: 92% es percepción positiva de claridad, no desconocimiento.'},
          ],
          competencyTested: 'Evaluación crítica de sesgos en diagnósticos institucionales multi-fuente',
        },
      },
    ],
  },
];

export function generateTieredReading(seed: number, targetDifficulty: DifficultyTier): QuestionItem | null {
  const pool = TIERED_READING_POOL.filter((item) => item.difficulty === targetDifficulty);
  if (pool.length === 0) return null;

  const combos: Array<{pIdx: number; lIdx: number}> = [];
  pool.forEach((p, pIdx) => {
    p.lenses.forEach((_, lIdx) => combos.push({pIdx, lIdx}));
  });

  const pick = combos[seed % combos.length];
  const passage = pool[pick.pIdx];
  const lens = passage.lenses[pick.lIdx];

  return {
    id: `PRM-LC-${passage.code}-${pick.lIdx}-${seed}`,
    familyId: passage.familyId,
    axis: 'lectura_critica',
    difficulty: passage.difficulty,
    targetCategories: ['ALL'],
    cognitiveLevel: lens.cognitiveLevel,
    isParametric: true,
    normativeRef:
      passage.difficulty === 'basico'
        ? 'Eje Lectura Crítica · Fundamentación y comprensión textual-gráfica (Nivel Básico)'
        : 'Eje Lectura Crítica · Inferencia relacional e integración de fuentes (Nivel Medio)',
    stimulus: {
      kind: passage.chart || passage.table ? 'texto_discontinuo' : 'texto_continuo',
      title: passage.title,
      source: passage.source,
      paragraphs: passage.paragraphs,
      image: passage.image,
      chart: passage.chart,
      table: passage.table,
    },
    prompt: lens.prompt,
    options: lens.options,
    correctIndex: 0,
    explanation: lens.explanation,
  };
}

// ============================================================================
// COMPETENCIAS CIUDADANAS Y PEDAGOGÍA — CASOS ADICIONALES NIVEL BÁSICO Y MEDIO CON APOYOS VISUALES
// ============================================================================

const TIERED_SITUATIONAL_CASES: Array<{
  code: string;
  familyId: string;
  axis: Extract<QuestionAxis, 'competencias_ciudadanas' | 'pedagogia_gestion'>;
  difficulty: DifficultyTier;
  cognitiveLevel: string;
  normativeRef: string;
  title: string;
  paragraphs: string[];
  image?: QuestionItem['stimulus']['image'];
  chart?: QuestionItem['stimulus']['chart'];
  table?: QuestionItem['stimulus']['table'];
  prompt: string;
  options: [string, string, string, string];
  explanation: QuestionItem['explanation'];
}> = [
  {
    code: 'CC-BAS-LEY1620-CLASIF',
    familyId: 'FAM-CC-BAS-TIPOS1620',
    axis: 'competencias_ciudadanas',
    difficulty: 'basico',
    cognitiveLevel: 'Clasificación normativa básica de situaciones de convivencia (Ley 1620)',
    normativeRef: 'Ley 1620 de 2013 y Decreto 1965 · Clasificación Tipo I, II y III',
    title: 'Identificación de protocolo según tipo de situación convivencial',
    paragraphs: [
      'Durante un descanso, dos estudiantes de séptimo grado intercambian apodos ofensivos de forma esporádica tras un partido de fútbol, sin agresiones físicas, sin reincidencia sistemática y sin lesión personal ni delito.',
    ],
    image: {
      src: EDITORIAL_IMAGES.convivencia,
      alt: 'Orientación escolar y mesa de diálogo formativo entre estudiantes',
      caption: 'Apoyo visual · Ruta de Atención Integral según clasificación de la situación',
      fallbackLabel: 'Convivencia Escolar Ley 1620',
    },
    table: {
      caption: 'Síntesis comparativa de situaciones (Decreto 1965 de 2013)',
      headers: ['Categoría', 'Rasgo definitorio', 'Actuación inicial'],
      rows: [
        ['Tipo I', 'Conflictos esporádicos sin daño al cuerpo ni a la salud', 'Mediación pedagógica inmediata y acuerdos'],
        ['Tipo II', 'Agresión escolar, acoso o ciberacoso repetitivo o con daño leve', 'Atención médica si aplica, comité de convivencia y padres'],
        ['Tipo III', 'Presuntos delitos contra la libertad, integridad o vida', 'Remisión inmediata a Policía de Infancia, ICBF / Fiscalía y salud'],
      ],
    },
    prompt:
      'Con base en el Decreto 1965 de 2013 y la tabla de apoyo, ¿cómo se clasifica este evento y cuál es la actuación docente pertinente?',
    options: [
      'Situación Tipo I: realizar mediación pedagógica inmediata, escuchar a ambas partes, propiciar el reconocimiento del daño verbal y establecer acuerdos de trato respetuoso.',
      'Situación Tipo III: suspender de inmediato a ambos estudiantes y radicar denuncia penal ante la Fiscalía General de la Nación.',
      'Situación Tipo II: expulsar definitivamente del colegio a los dos estudiantes sin escuchar sus versiones.',
      'No corresponde a ninguna categoría de la Ley 1620 porque ocurrió durante el descanso y no dentro del salón de clase.',
    ],
    explanation: {
      correctRationale:
        'Un conflicto esporádico verbal sin sistematicidad ni daño físico o delito corresponde a Situación Tipo I, cuyo abordaje es la mediación pedagógica oportuna y restaurativa.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: clasifica exactamente como Tipo I y aplica mediación pedagógica.'},
        {optionIndex: 1, reason: 'Incorrecta: Tipo III aplica únicamente a presuntos delitos.'},
        {optionIndex: 2, reason: 'Incorrecta: la expulsión sin debido proceso vulnera derechos y tampoco es Tipo II por falta de sistematicidad/daño.'},
        {optionIndex: 3, reason: 'Incorrecta: el descanso escolar hace parte integral del ámbito institucional.'},
      ],
      competencyTested: 'Diferenciación básica de situaciones Tipo I, II y III en convivencia escolar',
    },
  },
  {
    code: 'CC-BAS-TRATO-IGUAL',
    familyId: 'FAM-CC-BAS-INCLUSION',
    axis: 'competencias_ciudadanas',
    difficulty: 'basico',
    cognitiveLevel: 'Respeto a la diversidad y convivencia inclusiva en aula',
    normativeRef: 'Constitución Política Art. 13 · Decreto 1421 de 2017 · Ley 1620',
    title: 'Participación equitativa de estudiantes con discapacidad en salidas pedagógicas',
    paragraphs: [
      'Al planear una visita pedagógica a un museo de la ciudad, un docente sugiere excluir a un estudiante con movilidad reducida argumentando que "es más práctico dejarlo haciendo una guía en la biblioteca mientras los demás van al recorrido".',
    ],
    prompt:
      'Frente a los principios constitucionales y el Decreto 1421 de 2017, ¿cuál es la decisión ética y pedagógica correcta?',
    options: [
      'Gestionar los ajustes razonables de transporte accesible y acompañamiento necesarios para que el estudiante participe plenamente con su grupo en condiciones de igualdad y dignidad.',
      'Aceptar la exclusión del estudiante para evitar demoras logísticas al resto del curso durante el trayecto.',
      'Solicitar a los padres del estudiante que paguen un transporte privado aparte o renuncien a la actividad académica.',
      'Cancelar toda salida pedagógica en la institución hasta que cambie el grupo de estudiantes.',
    ],
    explanation: {
      correctRationale:
        'La inclusión educativa prohíbe segregar a estudiantes con discapacidad de las experiencias formativas colectivas; corresponde realizar los ajustes razonables para garantizar participación real.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: garantiza accesibilidad, participación e igualdad de oportunidades.'},
        {optionIndex: 1, reason: 'Incorrecta: legitima discriminación directa por motivo de discapacidad.'},
        {optionIndex: 2, reason: 'Incorrecta: traslada barreras institucionales como carga económica o renuncia a la familia.'},
        {optionIndex: 3, reason: 'Incorrecta: respuesta evasiva que priva al grupo de experiencias formativas.'},
      ],
      competencyTested: 'Garantía de inclusión y no discriminación en actividades escolares',
    },
  },
  {
    code: 'PG-BAS-DUA-PRINCIPIOS',
    familyId: 'FAM-PG-BAS-DUA',
    axis: 'pedagogia_gestion',
    difficulty: 'basico',
    cognitiveLevel: 'Comprensión operativa de los principios del Diseño Universal (DUA)',
    normativeRef: 'Decreto 1421 de 2017 · Orientaciones MEN sobre Diseño Universal para el Aprendizaje',
    title: 'Aplicación de los tres principios del Diseño Universal para el Aprendizaje',
    paragraphs: [
      'Una docente desea explicar el ciclo del agua a un grupo heterogéneo de grado quinto donde hay lectores avanzados, estudiantes que aprenden mejor mediante esquemas visuales y otros que requieren manipular modelos concretos o expresar lo aprendido oralmente.',
    ],
    image: {
      src: EDITORIAL_IMAGES.laboratorio,
      alt: 'Material didáctico concreto, gráficos y esquemas sobre mesa de aula',
      caption: 'Apoyo visual · Diversificación de formatos de representación y expresión (DUA)',
      fallbackLabel: 'Diseño Universal para el Aprendizaje',
    },
    table: {
      caption: 'Principios rectores del Diseño Universal para el Aprendizaje (DUA)',
      headers: ['Principio DUA', 'Pregunta didáctica clave'],
      rows: [
        ['Múltiples formas de representación', '¿Cómo presento la información (texto, audio, imagen, maqueta)?'],
        ['Múltiples formas de acción y expresión', '¿Cómo permito que demuestren lo aprendido (oral, gráfico, escrito)?'],
        ['Múltiples formas de implicación/motivación', '¿Cómo conecto con el interés, reto óptimo y autonomía del grupo?'],
      ],
    },
    prompt:
      '¿Qué diseño de clase materializa adecuadamente los principios del DUA ilustrados en la tabla?',
    options: [
      'Presentar el fenómeno mediante lectura comentada, diagrama visual y experimento sencillo, y permitir que los estudiantes expliquen el ciclo usando maqueta, mapa conceptual o exposición breve.',
      'Dictar exactamente el mismo texto extenso del libro guía y evaluar únicamente mediante examen escrito de copia literal.',
      'Separar del salón a los estudiantes con dificultades lectoras para que coloreen dibujos sin abordar los conceptos científicos del grado.',
      'Eliminar los objetivos conceptuales del ciclo del agua para todos los estudiantes del curso.',
    ],
    explanation: {
      correctRationale:
        'El DUA diversifica las vías de representación (texto + diagrama + experiencia) y de acción/expresión (maqueta, mapa, exposición) manteniendo altas expectativas de aprendizaje para todo el grupo.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: integra múltiples formas de representación y expresión en un aula común.'},
        {optionIndex: 1, reason: 'Incorrecta: enfoque rígido y homogéneo contrario al DUA.'},
        {optionIndex: 2, reason: 'Incorrecta: segrega y empobrece las metas de aprendizaje.'},
        {optionIndex: 3, reason: 'Incorrecta: flexibilizar medios no significa eliminar metas conceptuales.'},
      ],
      competencyTested: 'Aplicación básica del Diseño Universal para el Aprendizaje en aula',
    },
  },
  {
    code: 'PG-BAS-1278-PROPOSITO',
    familyId: 'FAM-PG-BAS-1278',
    axis: 'pedagogia_gestion',
    difficulty: 'basico',
    cognitiveLevel: 'Fundamentos del Estatuto de Profesionalización Docente (Decreto 1278)',
    normativeRef: 'Decreto Ley 1278 de 2002 Arts. 12, 26 y 31 · Ingreso, período de prueba y evaluación',
    title: 'Propósito del período de prueba y la evaluación anual de desempeño',
    paragraphs: [
      'Un docente recién nombrado tras superar el concurso público de méritos pregunta al coordinador cuál es la diferencia entre el período de prueba inicial y las evaluaciones anuales posteriores en el marco del Decreto 1278 de 2002.',
    ],
    table: {
      caption: 'Evaluaciones del Estatuto Docente (Decreto 1278 de 2002)',
      headers: ['Tipo de evaluación', 'Momento / Función'],
      rows: [
        ['Período de prueba', 'Al término del primer año tras nombramiento; define inscripción en el Escalafón (≥ 60%)'],
        ['Evaluación anual de desempeño', 'Cada año tras quedar en propiedad; mide cumplimiento funcional y fortalece mejora'],
        ['Evaluación de competencias', 'Carácter voluntario para ascenso de grado o reubicación salarial en el Escalafón'],
      ],
    },
    prompt:
      'Según el Decreto Ley 1278 de 2002 y la tabla normativa, ¿qué afirmación es correcta?',
    options: [
      'Superar la evaluación del período de prueba (mínimo 60%) otorga los derechos de carrera y la inscripción en el Escalafón Docente; después aplica anualmente la evaluación de desempeño.',
      'Quien supera el concurso de méritos queda inscrito automáticamente en propiedad desde el primer día sin requerir período de prueba.',
      'La evaluación anual de desempeño tiene como único fin otorgar ascensos automáticos de grado sin considerar títulos ni evaluaciones de competencias.',
      'La obtención de dos calificaciones no satisfactorias consecutivas en el período de prueba permite continuar indefinidamente en propiedad.',
    ],
    explanation: {
      correctRationale:
        'El artículo 12 y el artículo 31 del Decreto 1278 establecen que el período de prueba dura hasta finalizar el año académico (mínimo 4 meses) y exige calificación ≥ 60% para adquirir derechos de carrera e inscripción en el escalafón.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: sintetiza la transición de período de prueba a carrera y evaluación anual.'},
        {optionIndex: 1, reason: 'Incorrecta: el nombramiento inicial tras concurso es en período de prueba, no directamente en propiedad.'},
        {optionIndex: 2, reason: 'Incorrecta: los ascensos/reubicaciones tienen evaluación específica de competencias y requisitos de título/tiempo.'},
        {optionIndex: 3, reason: 'Incorrecta: no superar el período de prueba conlleva retiro del servicio.'},
      ],
      competencyTested: 'Comprensión estructural del régimen de carrera del Decreto 1278',
    },
  },
  {
    code: 'PG-MED-RETENCION-CHART',
    familyId: 'FAM-PG-MED-DESERCION-GRAF',
    axis: 'pedagogia_gestion',
    difficulty: 'medio',
    cognitiveLevel: 'Análisis directivo y pedagógico de alertas tempranas con gráfica de apoyo',
    normativeRef: 'Guía 34 MEN · Gestión comunitaria y retención escolar',
    title: 'Diagnóstico institucional de deserción escolar por ciclo',
    paragraphs: [
      'Al revisar las estadísticas de retiro escolar (SIMAT) de los últimos tres períodos, el Consejo Académico observa un pico concentrado en un ciclo específico pese a que los programas de bienestar se habían enfocado exclusivamente en grado undécimo.',
    ],
    image: {
      src: EDITORIAL_IMAGES.rectoria,
      alt: 'Mesa de planeación directiva con gráficos institucionales y análisis de indicadores',
      caption: 'Apoyo visual · Seguimiento de trayectorias educativas en gestión directiva',
      fallbackLabel: 'Planeación Directiva',
    },
    chart: {
      type: 'bar',
      title: 'Tasa anual de deserción interanual por nivel (%)',
      subtitle: 'Consolidado institucional de últimos tres años',
      unit: '%',
      labels: ['Preescolar', 'Primaria (1°–5°)', 'Secundaria (6°–7°)', 'Secundaria (8°–9°)', 'Media (10°–11°)'],
      series: [{name: 'Deserción (%)', values: [1.8, 2.1, 7.6, 4.9, 2.4]}],
    },
    prompt:
      'A partir de la gráfica y los principios de gestión de la permanencia (Guía 34), ¿qué reorientación estratégica debe adoptar la institución?',
    options: [
      'Focalizar el acompañamiento de transición, nivelación pedagógica y alertas tempranas en los grados 6° y 7° (7,6% de deserción), articulando docentes de aula, orientación y familias.',
      'Concentrar todos los recursos de orientación escolar únicamente en grado 11° porque la educación media define el prestigio del colegio.',
      'Eliminar las evaluaciones diagnósticas en grado sexto para ocultar la brecha de aprendizaje proveniente de primaria.',
      'Esperar al cierre del año escolar para analizar qué estudiantes cancelaron matrícula y reportarlos en el anuario.',
    ],
    explanation: {
      correctRationale:
        'La gráfica muestra claramente que el pico crítico (7,6%) ocurre en la transición primaria-secundaria (6°–7°), más del triple que en media (2,4%). La gestión basada en evidencia obliga a focalizar allí alertas tempranas y acompañamiento.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: lee el pico crítico de la gráfica y propone acción pedagógica-comunitaria preventiva.'},
        {optionIndex: 1, reason: 'Incorrecta: perpetúa el sesgo de focalización previo contrario a los datos.'},
        {optionIndex: 2, reason: 'Incorrecta: ocultar información diagnóstica agrava el fracaso temprano.'},
        {optionIndex: 3, reason: 'Incorrecta: las alertas tempranas deben operar en tiempo real, no ex post.'},
      ],
      competencyTested: 'Toma de decisiones pedagógicas y directivas basada en indicadores gráficos',
    },
  },
];

export function generateTieredQuantitative(
  seed: number,
  cargoId: CargoId,
  targetDifficulty: DifficultyTier
): QuestionItem | null {
  if (targetDifficulty === 'basico') {
    const mode = seed % 3;
    if (mode === 0) return genBasicProportionalAllocation(seed);
    if (mode === 1) return genBasicChartComparison(seed);
    return genBasicWeightedAverage(seed, cargoId);
  }
  if (targetDifficulty === 'medio') {
    const mode = seed % 2;
    if (mode === 0) return genMediumTwoStepRate(seed);
    return genMediumTwoWayComparison(seed);
  }
  return null;
}

export function generateTieredSituational(
  axis: Extract<QuestionAxis, 'competencias_ciudadanas' | 'pedagogia_gestion'>,
  seed: number,
  targetDifficulty: DifficultyTier
): QuestionItem | null {
  const matches = TIERED_SITUATIONAL_CASES.filter(
    (c) => c.axis === axis && c.difficulty === targetDifficulty
  );
  if (matches.length === 0) return null;

  const picked = matches[seed % matches.length];
  return {
    id: `PRM-${picked.code}-${seed}`,
    familyId: picked.familyId,
    axis: picked.axis,
    difficulty: picked.difficulty,
    targetCategories: ['ALL'],
    cognitiveLevel: picked.cognitiveLevel,
    isParametric: true,
    normativeRef: picked.normativeRef,
    stimulus: {
      kind: 'caso_situacional',
      title: picked.title,
      paragraphs: picked.paragraphs,
      image: picked.image,
      chart: picked.chart,
      table: picked.table,
    },
    prompt: picked.prompt,
    options: picked.options,
    correctIndex: 0,
    explanation: picked.explanation,
  };
}
