import {EDITORIAL_IMAGES} from '../data/curatedEnrichment';
import {getCargoById} from '../data/normativa';
import type {CargoId, DifficultyTier, QuestionItem} from '../types/domain';
import {
  generateTieredQuantitative,
  generateTieredReading,
  generateTieredSituational,
} from './tieredGenerators';

function formatCOP(amount: number): string {
  return '$' + Math.round(amount).toLocaleString('es-CO');
}

function formatDec(value: number, decimals = 2): string {
  return value.toFixed(decimals).replace('.', ',');
}

function seededRand(seed: number): () => number {
  let state = (seed ^ 0x9e3779b9) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 1. Ponderación CNSC con restricción de orden y umbral eliminatorio
function genWeightedMeritComparison(seed: number, cargoId: CargoId): QuestionItem {
  const rng = seededRand(seed * 101 + 7);
  const cargo = getCargoById(cargoId);
  const isDirectivo = cargo.category === 'DIRECTIVO_DOCENTE';
  const wApt = cargo.weights.aptitudesBasicas / 100; // 0.55
  const wPsi = cargo.weights.psicotecnica / 100; // 0.05 or 0.10
  const wAnt = cargo.weights.antecedentes / 100; // 0.30 or 0.25
  const wEnt = cargo.weights.entrevista / 100; // 0.10

  const baseApt = isDirectivo ? 72 + Math.floor(rng() * 11) : 64 + Math.floor(rng() * 15);
  const aptA = baseApt + 6 + Math.floor(rng() * 5); // higher written
  const aptB = baseApt;

  const psiA = 70 + Math.floor(rng() * 15);
  const psiB = 80 + Math.floor(rng() * 15);

  const antA = 55 + Math.floor(rng() * 15);
  const antB = antA + 16 + Math.floor(rng() * 10);

  // Target total of B around 70-78
  const entB = 68 + Math.floor(rng() * 15);
  const totalB = aptB * wApt + psiB * wPsi + antB * wAnt + entB * wEnt;
  const partialA = aptA * wApt + psiA * wPsi + antA * wAnt;
  const diff = totalB - partialA;
  const requiredEntA = diff / wEnt;

  // Ensure solvable within (50..96) for rigorous realistic answer
  if (requiredEntA < 45 || requiredEntA > 95) {
    return genWeightedMeritComparison(seed + 17, cargoId);
  }

  const reqRounded = Math.round(requiredEntA * 100) / 100;
  const minStrict = Math.round((reqRounded + 0.01) * 100) / 100;
  const wrongSimpleAvg = Math.round((aptB + psiB + antB + entB - (aptA + psiA + antA)) * 100) / 100;
  const wrongForgetPsi =
    Math.round((((aptB * wApt + antB * wAnt + entB * wEnt) - (aptA * wApt + antA * wAnt)) / wEnt) * 100) / 100;

  const opt1 = `Al menos ${formatDec(minStrict)} puntos sobre 100 en la Entrevista.`;
  const opt2 = `Al menos ${formatDec(Math.max(10, Math.min(99, reqRounded - 6.5)))} puntos, dado que su ventaja en Aptitudes Básicas (55%) compensa parcialmente los antecedentes.`;
  const opt3 = `Exactamente ${formatDec(Math.max(12, Math.min(98, wrongForgetPsi)))} puntos, omitiendo el peso diferencial de la prueba psicotécnica.`;
  const opt4 =
    wrongSimpleAvg > 0 && wrongSimpleAvg <= 100
      ? `Al menos ${formatDec(wrongSimpleAvg)} puntos, igualando la suma aritmética simple de los cuatro componentes.`
      : `Es matemáticamente imposible superar al Aspirante B incluso obteniendo 100,00 en la Entrevista.`;

  return {
    id: `PRM-RC-WGT-${cargo.category}-${seed}`,
    familyId: 'FAM-RC-PONDERACION',
    axis: 'razonamiento_cuantitativo',
    difficulty: 'alto',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Modelación lineal ponderada con restricción de orden',
    isParametric: true,
    normativeRef: `Acuerdos CNSC 2917–3006 · Ponderación oficial (${cargo.categoryLabel})`,
    stimulus: {
      kind: 'caso_cuantitativo',
      title: `Desempate ponderado en lista de elegibles (${cargo.shortTitle})`,
      paragraphs: [
        `Para el cargo de ${cargo.title} (umbral eliminatorio ${cargo.thresholdScore},00 en Aptitudes Básicas), las ponderaciones vigentes son: Aptitudes Básicas (${cargo.weights.aptitudesBasicas}%), Psicotécnica (${cargo.weights.psicotecnica}%), Antecedentes (${cargo.weights.antecedentes}%) y Entrevista (${cargo.weights.entrevista}%). Dos aspirantes que superaron la fase eliminatoria presentan los siguientes registros:`,
      ],
      chart: {
        type: 'grouped_bar',
        title: 'Comparativo de puntajes parciales sin ponderar (0–100)',
        subtitle: 'El aspirante A tiene pendiente la entrevista',
        labels: ['Aptitudes', 'Psicotécnica', 'Antecedentes', 'Entrevista'],
        series: [
          {name: 'Aspirante A', color: '#7CB9E8', values: [aptA, psiA, antA, 0]},
          {name: 'Aspirante B', color: '#A78BFA', values: [aptB, psiB, antB, entB]},
        ],
      },
      table: {
        caption: `Registro de puntajes parciales — Variante #${seed}`,
        headers: [
          'Aspirante',
          `Aptitudes (${cargo.weights.aptitudesBasicas}%)`,
          `Psicotécnica (${cargo.weights.psicotecnica}%)`,
          `Antecedentes (${cargo.weights.antecedentes}%)`,
          `Entrevista (${cargo.weights.entrevista}%)`,
        ],
        rows: [
          ['Aspirante A', formatDec(aptA), formatDec(psiA), formatDec(antA), 'Pendiente'],
          ['Aspirante B', formatDec(aptB), formatDec(psiB), formatDec(antB), formatDec(entB)],
        ],
      },
    },
    prompt:
      '¿Cuál es el puntaje mínimo requerido por el Aspirante A en la Entrevista para superar estrictamente el puntaje total ponderado del Aspirante B?',
    options: [opt1, opt2, opt3, opt4],
    correctIndex: 0,
    explanation: {
      correctRationale: `Total Aspirante B = ${aptB}×${formatDec(wApt)} + ${psiB}×${formatDec(wPsi)} + ${antB}×${formatDec(wAnt)} + ${entB}×${formatDec(wEnt)} = ${formatDec(totalB)}. Parcial Aspirante A = ${aptA}×${formatDec(wApt)} + ${psiA}×${formatDec(wPsi)} + ${antA}×${formatDec(wAnt)} = ${formatDec(partialA)}. Brecha por cubrir = ${formatDec(diff)} puntos ponderados; dividida entre ${formatDec(wEnt)} exige E > ${formatDec(reqRounded)}, es decir, al menos ${formatDec(minStrict)}.`,
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: despeja exactamente la desigualdad lineal con todas las ponderaciones del cargo.'},
        {optionIndex: 1, reason: 'Incorrecta: subestima el peso de la diferencia en Antecedentes y Psicotécnica.'},
        {optionIndex: 2, reason: 'Incorrecta: omite el componente psicotécnico o aplica pesos invertidos.'},
        {optionIndex: 3, reason: 'Incorrecta: utiliza suma simple sin ponderación o deduce erróneamente imposibilidad.'},
      ],
      competencyTested: 'Formulación de ecuaciones ponderadas y análisis comparativo de mérito',
    },
  };
}

// 2. Variación porcentual compuesta (trampa aditiva)
function genCompoundingCohort(seed: number): QuestionItem {
  const rng = seededRand(seed * 131 + 19);
  const initialOptions = [400, 500, 600, 800, 1000, 1200];
  const initial = initialOptions[Math.floor(rng() * initialOptions.length)];
  const drop1Opts = [10, 15, 20, 25];
  const drop2Opts = [10, 15, 20, 25];
  const gainOpts = [20, 25, 30, 40];

  const d1 = drop1Opts[Math.floor(rng() * drop1Opts.length)];
  const d2 = drop2Opts[Math.floor(rng() * drop2Opts.length)];
  const g3 = gainOpts[Math.floor(rng() * gainOpts.length)];

  const after1 = initial * (1 - d1 / 100);
  const after2 = after1 * (1 - d2 / 100);
  const finalCount = after2 * (1 + g3 / 100);
  const netFactor = (1 - d1 / 100) * (1 - d2 / 100) * (1 + g3 / 100);
  const netPct = (netFactor - 1) * 100;
  const additivePct = -d1 - d2 + g3;

  // Ensure clear difference between multiplicative and additive so no option collides
  if (Math.abs(netPct - additivePct) < 1.8 || Math.abs(netPct) < 0.5) {
    return genCompoundingCohort(seed + 13);
  }

  const direction = netPct < 0 ? 'disminución neta' : 'incremento neto';
  const absNet = Math.abs(netPct);
  const addDir = additivePct < 0 ? 'disminución neta' : additivePct > 0 ? 'incremento neto' : 'variación nula (0%)';

  const opt1 = `Una ${direction} del ${formatDec(absNet)}% respecto a la matrícula inicial (equivalente a ${formatDec(finalCount, 1).replace(',0', '')} estudiantes).`;
  const opt2 =
    additivePct === 0
      ? `Una variación neta de 0%, puesto que −${d1}% − ${d2}% + ${g3}% se compensan exactamente.`
      : `Un(a) ${addDir} del ${formatDec(Math.abs(additivePct))}%, obtenido al sumar algebraicamente −${d1}% − ${d2}% + ${g3}%.`;
  const opt3 = `Una variación del ${formatDec(Math.abs(netPct) + 3.5)}% sobre la base del segundo año, que corresponde a ${Math.round(after2)} estudiantes.`;
  const opt4 = `Un cambio equivalente al promedio simple de los tres períodos (${formatDec(Math.abs(additivePct / 3))}%), independiente del tamaño inicial.`;

  return {
    id: `PRM-RC-COH-${seed}`,
    familyId: 'FAM-RC-TASA-DESERCION',
    axis: 'razonamiento_cuantitativo',
    difficulty: 'alto',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Tasas encadenadas sobre bases variables',
    isParametric: true,
    normativeRef: 'Eje Razonamiento Cuantitativo · Variación porcentual sucesiva',
    stimulus: {
      kind: 'caso_cuantitativo',
      title: 'Dinámica de cobertura estudiantil en tres vigencias consecutivas',
      paragraphs: [
        `Una Entidad Territorial Certificada analiza la evolución de matrícula de una cohorte rural que inició con ${initial.toLocaleString('es-CO')} estudiantes en el año 1. Al cierre del año 1 se registró una deserción del ${d1}%; durante el año 2 la población remanente cayó nuevamente en un ${d2}%; y en el año 3 un programa de internados rurales y transporte incrementó en un ${g3}% la matrícula existente al final del año 2.`,
      ],
      chart: {
        type: 'line',
        title: 'Variaciones porcentuales aplicadas por vigencia',
        subtitle: `Base inicial: ${initial.toLocaleString('es-CO')} estudiantes`,
        unit: '%',
        labels: ['Cierre Año 1 (baja)', 'Cierre Año 2 (baja)', 'Cierre Año 3 (alza)'],
        series: [{name: 'Magnitud tasa (%)', color: '#F2B279', values: [d1, d2, g3]}],
      },
    },
    prompt:
      'Al comparar el cierre del año 3 frente a los estudiantes iniciales del año 1, ¿cuál es el balance porcentual exacto?',
    options: [opt1, opt2, opt3, opt4],
    correctIndex: 0,
    explanation: {
      correctRationale: `Las tasas se aplican sucesivamente sobre la base vigente: ${initial} × ${formatDec(1 - d1 / 100)} × ${formatDec(1 - d2 / 100)} × ${formatDec(1 + g3 / 100)} = ${formatDec(finalCount, 2).replace(',00', '')}. El factor acumulado es ${formatDec(netFactor, 4)}, lo que representa una ${direction} del ${formatDec(absNet)}%.`,
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: multiplica los factores de variación sobre bases cambiantes.'},
        {optionIndex: 1, reason: 'Incorrecta (error aditivo clásico): suma porcentajes calculados sobre denominadores distintos.'},
        {optionIndex: 2, reason: 'Incorrecta: reporta la base intermedia del año 2 o altera el cálculo relativo.'},
        {optionIndex: 3, reason: 'Incorrecta: promediar tasas secuenciales carece de validez para hallar variación acumulada.'},
      ],
      competencyTested: 'Modelación multiplicativa frente a falacia de suma porcentual',
    },
  };
}

// 3. Reserva del 7% para población con discapacidad en OPEC
function genOpecDisabilityReserve(seed: number): QuestionItem {
  const rng = seededRand(seed * 157 + 23);
  const v1 = 35 + Math.floor(rng() * 45);
  const v2 = 25 + Math.floor(rng() * 35);
  const v3 = 18 + Math.floor(rng() * 25);
  const totalV = v1 + v2 + v3;
  // Rule: 7% rounded up or standard integer reserve per convocatoria / global
  const exact7 = totalV * 0.07;
  const reserveCeil = Math.ceil(exact7);
  const openGeneral = totalV - reserveCeil;
  const wrongFloor = Math.floor(exact7);
  const wrongTenPct = Math.round(totalV * 0.1);

  if (reserveCeil === wrongFloor || wrongTenPct === reserveCeil) {
    return genOpecDisabilityReserve(seed + 11);
  }

  return {
    id: `PRM-RC-OPEC7-${seed}`,
    familyId: 'FAM-RC-RESERVA-OPEC',
    axis: 'razonamiento_cuantitativo',
    difficulty: 'medio',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Porcentajes, redondeo normativo y análisis proporcional de vacantes',
    isParametric: true,
    normativeRef: 'Decreto 2011 de 2017 y Acuerdos CNSC 2917–3006 · Reserva del 7% de vacantes',
    stimulus: {
      kind: 'caso_cuantitativo',
      title: 'Distribución de vacantes OPEC y reserva para personas con discapacidad',
      paragraphs: [
        `Una Entidad Territorial Certificada consolida su oferta pública de vacantes definitivas para tres empleos docentes: Primaria (${v1} vacantes), Matemáticas (${v2} vacantes) y Lengua Castellana (${v3} vacantes), sumando ${totalV} vacantes en total. De acuerdo con la normatividad de reserva del 7% para personas con discapacidad, cuando el cálculo sobre el total arroja fracción decimal se aproxima al entero inmediatamente superior para garantizar al menos la cuota mínima legal.`,
      ],
      chart: {
        type: 'bar',
        title: 'Vacantes definitivas por empleo OPEC',
        subtitle: `Total consolidado: ${totalV} vacantes`,
        labels: ['Primaria', 'Matemáticas', 'Lengua Castellana'],
        series: [{name: 'Vacantes', values: [v1, v2, v3]}],
      },
    },
    prompt:
      'Si la reserva del 7% se aplica sobre el consolidado global de las tres OPEC y el resto de vacantes se provee por lista general de mérito, ¿cuántas vacantes quedan en la bolsa general y qué porcentaje real representa la reserva aplicada?',
    options: [
      `Quedan ${openGeneral} vacantes para lista general, con ${reserveCeil} vacantes reservadas (equivalentes al ${formatDec((reserveCeil / totalV) * 100)}% real del total).`,
      `Quedan ${totalV - wrongFloor} vacantes para lista general, con ${wrongFloor} vacantes reservadas al truncar la parte decimal de ${formatDec(exact7)}.`,
      `Quedan ${totalV - wrongTenPct} vacantes para lista general, dado que la cuota de inclusión educativa equivale al 10% de las vacantes OPEC.`,
      `Quedan exactamente ${Math.round(totalV * 0.93)} vacantes, sin necesidad de aproximar a número entero porque los nombramientos pueden fraccionarse por horas.`,
    ],
    correctIndex: 0,
    explanation: {
      correctRationale: `El 7% de ${totalV} es ${formatDec(exact7)}. Al aproximar al entero inmediatamente superior se reservan ${reserveCeil} plazas, lo cual representa (${reserveCeil} / ${totalV}) × 100 = ${formatDec((reserveCeil / totalV) * 100)}% real, dejando ${totalV} − ${reserveCeil} = ${openGeneral} vacantes en lista general.`,
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: aplica el techo entero indicado para garantizar la cuota mínima y recalcula el porcentaje efectivo.'},
        {optionIndex: 1, reason: 'Incorrecta: trunca hacia abajo, incumpliendo el mínimo legal del 7%.'},
        {optionIndex: 2, reason: 'Incorrecta: sustituye la norma del 7% por una cifra arbitraria del 10%.'},
        {optionIndex: 3, reason: 'Incorrecta: las vacantes OPEC de tiempo completo son indivisibles.'},
      ],
      competencyTested: 'Cálculo porcentual con regla de redondeo normativo y proporción efectiva',
    },
  };
}

// 4. Probabilidad condicional en tabla 2x2
function genConditionalProbability(seed: number): QuestionItem {
  const rng = seededRand(seed * 173 + 29);
  const urbPass = 72 + Math.floor(rng() * 25);
  const urbFail = 28 + Math.floor(rng() * 18);
  const rurPass = 24 + Math.floor(rng() * 18);
  const rurFail = 36 + Math.floor(rng() * 20);

  const urbTot = urbPass + urbFail;
  const rurTot = rurPass + rurFail;
  const passTot = urbPass + rurPass;
  const failTot = urbFail + rurFail;
  const grandTot = urbTot + rurTot;

  const pRurGivenFail = (rurFail / failTot) * 100;
  const pFailGivenRur = (rurFail / rurTot) * 100;
  const pJoint = (rurFail / grandTot) * 100;
  const pRurMarginal = (rurTot / grandTot) * 100;

  if (
    Math.abs(pRurGivenFail - pFailGivenRur) < 3 ||
    Math.abs(pRurGivenFail - pRurMarginal) < 3 ||
    Math.abs(pFailGivenRur - pJoint) < 3
  ) {
    return genConditionalProbability(seed + 19);
  }

  return {
    id: `PRM-RC-PROB-${seed}`,
    familyId: 'FAM-RC-PROBABILIDAD-OPEC',
    axis: 'razonamiento_cuantitativo',
    difficulty: 'alto',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Probabilidad condicional y comparación con tasa marginal',
    isParametric: true,
    normativeRef: 'Eje Razonamiento Cuantitativo · Tablas de contingencia y probabilidad condicional',
    stimulus: {
      kind: 'caso_cuantitativo',
      title: 'Diagnóstico de competencia lectora por ubicación territorial de sedes',
      paragraphs: [
        'Una evaluación censal territorial evaluó a estudiantes de grado noveno en sedes urbanas y rurales, clasificando su desempeño frente al estándar mínimo esperado:',
      ],
      chart: {
        type: 'grouped_bar',
        title: 'Estudiantes según estándar de lectura y zona',
        subtitle: `Muestra total evaluada: ${grandTot} estudiantes`,
        labels: ['Sedes Urbanas', 'Sedes Rurales'],
        series: [
          {name: 'Alcanza estándar', color: '#74C69D', values: [urbPass, rurPass]},
          {name: 'No alcanza estándar', color: '#F2B279', values: [urbFail, rurFail]},
        ],
      },
      table: {
        caption: `Distribución de desempeño — Cohorte #${seed}`,
        headers: ['Ámbito', 'Alcanza estándar', 'No alcanza estándar', 'Total'],
        rows: [
          ['Sedes Urbanas', String(urbPass), String(urbFail), String(urbTot)],
          ['Sedes Rurales', String(rurPass), String(rurFail), String(rurTot)],
          ['Total territorio', String(passTot), String(failTot), String(grandTot)],
        ],
      },
    },
    prompt:
      'Si se extrae al azar un registro del grupo de estudiantes que NO alcanzó el estándar, ¿cuál es la probabilidad de que provenga de una sede rural y cuál es el error que cometería quien responda usando la fila de Sedes Rurales como denominador?',
    options: [
      `La probabilidad correcta es ${formatDec(pRurGivenFail)}% (${rurFail}/${failTot}); usar ${rurTot} como denominador hallaría la probabilidad inversa (${formatDec(pFailGivenRur)}%) de no alcanzar el estándar dado que es rural.`,
      `La probabilidad correcta es ${formatDec(pFailGivenRur)}% (${rurFail}/${rurTot}); usar ${failTot} como denominador confundiría la muestra total con la subpoblación rural.`,
      `La probabilidad correcta es ${formatDec(pJoint)}% (${rurFail}/${grandTot}), equivalente a la intersección de ambos eventos respecto al total del territorio.`,
      `La probabilidad correcta coincide con el peso marginal de las sedes rurales en la población (${formatDec(pRurMarginal)}%).`,
    ],
    correctIndex: 0,
    explanation: {
      correctRationale: `Se pide P(Rural | No alcanza) = ${rurFail} / ${failTot} = ${formatDec(pRurGivenFail)}%. Si se divide entre ${rurTot} (total rurales), se calcula P(No alcanza | Rural) = ${formatDec(pFailGivenRur)}%, invirtiendo el condicionamiento.`,
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: calcula exactamente la probabilidad condicionada y diagnostica la falacia de la condicional inversa.'},
        {optionIndex: 1, reason: 'Incorrecta: confunde P(Rural | No alcanza) con P(No alcanza | Rural).'},
        {optionIndex: 2, reason: 'Incorrecta: calcula la probabilidad conjunta P(Rural ∩ No alcanza) sobre el gran total.'},
        {optionIndex: 3, reason: 'Incorrecta: asume independencia estadística cuando las tasas de no logro difieren entre zonas.'},
      ],
      competencyTested: 'Diferenciación entre probabilidad condicional, condicional inversa y conjunta',
    },
  };
}

// 5. Paradoja de Simpson paramétrica
function genSimpsonsParadox(seed: number): QuestionItem {
  const rng = seededRand(seed * 199 + 31);
  // School A has mostly high-performing group (say Group 1), School B has mostly low-performing group (Group 2)
  const nA1 = 180 + Math.floor(rng() * 4) * 20;
  const nA2 = 40 + Math.floor(rng() * 3) * 10;
  const nB1 = 40 + Math.floor(rng() * 3) * 10;
  const nB2 = 180 + Math.floor(rng() * 4) * 20;

  const sA1 = 74 + Math.floor(rng() * 5);
  const sB1 = sA1 + 2 + Math.floor(rng() * 3);
  const sA2 = 56 + Math.floor(rng() * 5);
  const sB2 = sA2 + 2 + Math.floor(rng() * 3);

  const avgA = (nA1 * sA1 + nA2 * sA2) / (nA1 + nA2);
  const avgB = (nB1 * sB1 + nB2 * sB2) / (nB1 + nB2);

  if (avgA <= avgB + 1.5) {
    return genSimpsonsParadox(seed + 7);
  }

  const unweightedA = (sA1 + sA2) / 2;
  const unweightedB = (sB1 + sB2) / 2;

  return {
    id: `PRM-RC-SMP-${seed}`,
    familyId: 'FAM-RC-COHORTES',
    axis: 'razonamiento_cuantitativo',
    difficulty: 'alto',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Paradoja estadística y promedios ponderados',
    isParametric: true,
    normativeRef: 'Eje Razonamiento Cuantitativo · Agregación ponderada de indicadores escolares',
    stimulus: {
      kind: 'caso_cuantitativo',
      title: 'Comparación de resultados globales frente a subgrupos poblacionales',
      paragraphs: [
        'Dos establecimientos educativos analizan su desempeño promedio en Razonamiento Cuantitativo en dos modalidades de atención (Presencial Regular y Modelo Flexible):',
      ],
      chart: {
        type: 'grouped_bar',
        title: 'Promedio por modalidad de atención educativa',
        subtitle: 'Composición poblacional invertida entre instituciones',
        labels: ['Modalidad Regular', 'Modelo Flexible'],
        series: [
          {name: `Inst. Norte (${nA1} Reg / ${nA2} Flex)`, color: '#7CB9E8', values: [sA1, sA2]},
          {name: `Inst. Sur (${nB1} Reg / ${nB2} Flex)`, color: '#A78BFA', values: [sB1, sB2]},
        ],
      },
      table: {
        caption: `Indicadores desagregados — Análisis #${seed}`,
        headers: ['Establecimiento', 'Regular (n)', 'Prom. Regular', 'Flexible (n)', 'Prom. Flexible'],
        rows: [
          ['Institución Norte', String(nA1), formatDec(sA1, 1), String(nA2), formatDec(sA2, 1)],
          ['Institución Sur', String(nB1), formatDec(sB1, 1), String(nB2), formatDec(sB2, 1)],
        ],
      },
    },
    prompt:
      '¿Cuál conclusión describe rigurosamente el comportamiento de los promedios institucionales globales?',
    options: [
      `Aunque la Institución Sur supera a la Norte en ambas modalidades por separado, el promedio global de la Institución Norte (${formatDec(avgA)}) supera al de la Sur (${formatDec(avgB)}) debido al peso poblacional de cada modalidad.`,
      `Como la Institución Sur obtiene mayor puntaje en Regular y en Flexible, su promedio global institucional es necesariamente superior (${formatDec(unweightedB)} frente a ${formatDec(unweightedA)}).`,
      `La Institución Norte solo puede superar a la Sur si modifica el tamaño de su población en modalidad Regular para igualar el número de estudiantes en Flexible.`,
      `Ambas instituciones empatan en desempeño global porque las diferencias parciales entre modalidades son constantes.`,
    ],
    correctIndex: 0,
    explanation: {
      correctRationale: `Global Norte = (${nA1}×${sA1} + ${nA2}×${sA2}) / ${nA1 + nA2} = ${formatDec(avgA)}. Global Sur = (${nB1}×${sB1} + ${nB2}×${sB2}) / ${nB1 + nB2} = ${formatDec(avgB)}. La composición demográfica invertida produce la Paradoja de Simpson.`,
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: calcula ambos promedios ponderados y explica el efecto de composición.'},
        {optionIndex: 1, reason: 'Incorrecta: calcula el promedio simple no ponderado, ignorando las diferencias de tamaño n.'},
        {optionIndex: 2, reason: 'Incorrecta: con las cifras actuales ya la supera sin modificar tamaños.'},
        {optionIndex: 3, reason: 'Incorrecta: la igualdad de brechas parciales no produce empate en promedios ponderados asimétricos.'},
      ],
      competencyTested: 'Razonamiento estadístico sobre promedios ponderados y efectos de composición',
    },
  };
}

// 6. Lectura Crítica paramétrica (textos académicos densos con múltiples lentes analíticos)
const CRITICAL_READING_POOL: Array<{
  code: string;
  familyId: string;
  title: string;
  source: string;
  paragraphs: string[];
  lenses: Array<{
    cognitiveLevel: string;
    prompt: string;
    options: [string, string, string, string];
    explanation: QuestionItem['explanation'];
  }>;
}> = [
  {
    code: 'MERIT',
    familyId: 'FAM-LC-MERITOCRACIA',
    title: 'Los límites epistémicos de la meritocracia psicométrica',
    source: 'Ensayo sobre sociología de la selección pública docente',
    paragraphs: [
      'Defender el concurso público de méritos frente al clientelismo político constituye un avance democrático irrenunciable: sustituye la lealtad facciosa por criterios verificables e impersonales. Sin embargo, convertir la noción de mérito en una equivalencia absoluta con el puntaje estandarizado de una prueba escrita introduce una ceguera peligrosa sobre la naturaleza compleja del oficio docente.',
      'La prueba escrita puede discriminar con aceptable precisión el dominio conceptual, la lectura inferencial y la capacidad de modelación lógica; pero resulta estructuralmente ciega ante virtudes pedagógicas situadas como la escucha ética en contextos de conflicto, la capacidad de improvisar andamiajes didácticos ante la perplejidad de un niño o la perseverancia comunitaria en escuelas rurales aisladas. Reconocer ese límite no desacredita el mérito: exige evitar que el instrumento de selección sea confundido con la totalidad de la excelencia educativa.',
    ],
    lenses: [
      {
        cognitiveLevel: 'Evaluación de tesis matizada y distinción de alcances',
        prompt: '¿Cuál es la tesis central que articula ambos párrafos del texto?',
        options: [
          'El concurso de méritos es indispensable para erradicar el clientelismo, pero debe reconocerse que las pruebas escritas miden dimensiones relevantes sin agotar las capacidades situadas propias del ejercicio docente.',
          'Las pruebas escritas estandarizadas carecen de valor predictivo y deberían sustituirse íntegramente por entrevistas comunitarias subjetivas en zonas rurales.',
          'El clientelismo político y la estandarización psicométrica producen exactamente las mismas consecuencias negativas sobre la autonomía pedagógica.',
          'Quienes obtienen altos puntajes en comprensión lectora y lógica matemática suelen carecer de sensibilidad ética en escenarios de conflicto escolar.',
        ],
        explanation: {
          correctRationale:
            'El autor defiende el concurso frente al clientelismo ("avance democrático irrenunciable"), pero advierte contra la reducción del mérito al puntaje escrito ("evitar que el instrumento... sea confundido con la totalidad").',
          distractorAnalysis: [
            {optionIndex: 0, reason: 'Correcta: mantiene la doble afirmación (defensa del mérito + crítica al reduccionismo psicométrico).'},
            {optionIndex: 1, reason: 'Incorrecta: el texto reconoce que la prueba escrita discrimina "con aceptable precisión" dominio conceptual e inferencial.'},
            {optionIndex: 2, reason: 'Incorrecta: el autor califica el paso del clientelismo al mérito como "avance democrático irrenunciable".'},
            {optionIndex: 3, reason: 'Incorrecta (falacia): que la prueba sea ciega a ciertas virtudes no implica correlación negativa entre puntaje alto y ética.'},
          ],
          competencyTested: 'Síntesis de tesis compleja con concesión y límite argumentativo',
        },
      },
      {
        cognitiveLevel: 'Inferencia sobre supuestos y contraargumentos',
        prompt:
          'Si un defensor de reformas educativas propusiera eliminar el componente de entrevista y evaluación de antecedentes para decidir todo el concurso únicamente con una prueba de selección múltiple, ¿qué objeción directa extraería del texto?',
        options: [
          'Que dicha reforma agravaría el reduccionismo denunciado al absolutizar un instrumento incapaz de captar las dimensiones situadas, dialógicas y contextuales de la práctica pedagógica.',
          'Que eliminar la entrevista violaría el principio de igualdad formal entre aspirantes urbanos y rurales al impedirles escoger plaza en audiencia.',
          'Que las pruebas de selección múltiple son incompatibles con la evaluación de competencias de modelación lógica y lectura inferencial.',
          'Que la única manera legítima de evaluar antecedentes es mediante observación directa en aula antes del nombramiento.',
        ],
        explanation: {
          correctRationale:
            'El texto advierte explícitamente contra "convertir la noción de mérito en una equivalencia absoluta con el puntaje estandarizado de una prueba escrita" porque deja fuera las virtudes pedagógicas situadas.',
          distractorAnalysis: [
            {optionIndex: 0, reason: 'Correcta: aplica la premisa central del segundo párrafo a la hipótesis planteada.'},
            {optionIndex: 1, reason: 'Incorrecta: el texto no trata sobre audiencias de escogencia de plaza.'},
            {optionIndex: 2, reason: 'Incorrecta: contradice la afirmación literal de que la prueba sí discrimina modelación lógica y lectura inferencial.'},
            {optionIndex: 3, reason: 'Incorrecta: afirmación ajena al argumento del texto.'},
          ],
          competencyTested: 'Aplicación crítica de premisas textuales a escenarios hipotéticos',
        },
      },
    ],
  },
  {
    code: 'IA_ESC',
    familyId: 'FAM-LC-IA-AUTORIA',
    title: 'Escritura escolar y delegación cognitiva en la era generativa',
    source: 'Boletín de Didáctica de la Lengua y Pensamiento Crítico',
    paragraphs: [
      'El debate escolar sobre los modelos de lenguaje generativos suele quedar atrapado en una disyuntiva estéril entre la prohibición policiaca y la celebración ingenua. Los prohibicionistas confían en detectores estadísticos falibles para restaurar una supuesta pureza de la tarea domiciliaria, sin advertir que el problema ya existía cuando la escuela pedía resúmenes enciclopédicos desprovistos de voz propia.',
      'Por su parte, los entusiastas acríticos celebran que el estudiante "ahorre tiempo en tareas mecánicas", ignorando que en la escritura argumentativa la fricción de elegir una palabra, reordenar una premisa o descubrir una contradicción al redactar no es un trámite mecánico previo al pensamiento: es el pensamiento mismo haciéndose consciente. Delegar por completo esa lucha sintáctica atrofia precisamente la capacidad de juzgar si la respuesta producida por la máquina es falaz o superficial.',
    ],
    lenses: [
      {
        cognitiveLevel: 'Análisis de falsa dicotomía y tesis central',
        prompt:
          '¿Por qué el autor califica de "disyuntiva estéril" la oposición entre prohibicionistas y entusiastas acríticos?',
        options: [
          'Porque ambos bandos eluden el núcleo pedagógico del problema: los primeros reducen la escritura a vigilancia de tareas replicables y los segundos confunden la elaboración del pensamiento con un trámite mecánico delegable.',
          'Porque considera que los detectores estadísticos son herramientas confiables únicamente cuando los docentes los combinan con tareas domiciliarias tradicionales.',
          'Porque sostiene que los modelos de lenguaje generativos nunca cometen errores lógicos ni producen argumentos superficiales en trabajos escolares.',
          'Porque defiende prohibir temporalmente la escritura argumentativa en casa hasta que desaparezcan las plataformas digitales gratuitas.',
        ],
        explanation: {
          correctRationale:
            'El párrafo 1 señala la falacia de vigilar resúmenes sin voz propia; el párrafo 2 critica reducir la redacción argumentativa a "trámite mecánico" cuando "es el pensamiento mismo haciéndose consciente".',
          distractorAnalysis: [
            {optionIndex: 0, reason: 'Correcta: sintetiza la doble crítica del texto a ambos extremos.'},
            {optionIndex: 1, reason: 'Incorrecta: el texto afirma explícitamente que los detectores son "falibles".'},
            {optionIndex: 2, reason: 'Incorrecta: la frase final alude justamente a detectar si la respuesta de la máquina es "falaz o superficial".'},
            {optionIndex: 3, reason: 'Incorrecta: absurda frente al alegato a favor de la escritura como acto cognitivo.'},
          ],
          competencyTested: 'Desmontaje de falsas dicotomías y comprensión de argumento epistémico',
        },
      },
      {
        cognitiveLevel: 'Inferencia sobre implicación didáctica',
        prompt:
          'De la tesis desarrollada en el segundo párrafo se desprende que, si un docente permite usar herramientas generativas en clase, su criterio didáctico prioritario debería consistir en:',
        options: [
          'Exigir procesos de escritura iterativa, defensa oral de premisas y auditoría crítica de borradores donde el estudiante confronte las inconsistencias del texto y construya juicio propio.',
          'Permitir que la herramienta redacte el ensayo completo para que el estudiante dedique exclusivamente su tiempo a memorizar citas bibliográficas.',
          'Reemplazar la evaluación de lectura crítica por cuestionarios breves de opción múltiple sobre historia de la computación.',
          'Calificar la extensión en páginas del texto final sin indagar en el proceso de revisión argumentativa seguido por el estudiante.',
        ],
        explanation: {
          correctRationale:
            'Si redactar y confrontar contradicciones es "el pensamiento mismo haciéndose consciente" y forma el criterio para detectar falacias, la mediación debe centrarse en auditoría crítica, revisión de premisas y defensa argumentativa.',
          distractorAnalysis: [
            {optionIndex: 0, reason: 'Correcta: coherente con la defensa de la fricción cognitiva y el juicio crítico.'},
            {optionIndex: 1, reason: 'Incorrecta: equivale a la "delegación completa" que atrofia el juicio crítico.'},
            {optionIndex: 2, reason: 'Incorrecta: elude por completo la competencia escritural y argumentativa.'},
            {optionIndex: 3, reason: 'Incorrecta: promueve la superficialidad textual.'},
          ],
          competencyTested: 'Transferencia de principios críticos a decisiones pedagógicas',
        },
      },
    ],
  },
  {
    code: 'DES_SGP',
    familyId: 'FAM-LC-DESCENTRALIZACION',
    title: 'Descentralización educativa y asimetrías territoriales',
    source: 'Análisis institucional sobre la Ley 715 de 2001 en Colombia',
    paragraphs: [
      'El diseño institucional de la descentralización educativa en Colombia buscó acercar la gestión del servicio a las realidades locales mediante la certificación de entidades territoriales y la asignación de transferencias del Sistema General de Participaciones por alumno atendido. En el plano teórico, financiar la demanda y responsabilizar al ente territorial debía incentivar eficiencia administrativa y pertinencia curricular.',
      'No obstante, financiar por estudiante matriculado bajo fórmulas homogéneas tiende a castigar estructuralmente a los municipios rurales dispersos, donde sostener una sede veredal con doce niños exige costos fijos por docente y transporte muy superiores a los de un megacolegio urbano. Cuando la regla financiera trata como iguales a territorios profundamente desiguales, la neutralidad contable termina reproduciendo la brecha educativa que la descentralización prometía cerrar.',
    ],
    lenses: [
      {
        cognitiveLevel: 'Crítica de política pública y paradoja de equidad',
        prompt:
          '¿Por qué afirma el autor que "la neutralidad contable termina reproduciendo la brecha educativa"?',
        options: [
          'Porque aplicar una fórmula uniforme por estudiante desconoce que los costos fijos por alumno en zonas rurales dispersas son estructuralmente mayores, desfinanciando de hecho a los territorios más vulnerables.',
          'Porque los municipios rurales reciben mayores recursos por estudiante que las ciudades principales, generando desperdicio administrativo en sedes veredales.',
          'Porque la Ley 715 de 2001 prohíbe explícitamente a las entidades territoriales certificadas administrar establecimientos educativos rurales.',
          'Porque el único indicador válido para medir la calidad educativa es la relación numérica entre estudiantes matriculados y tamaño de las aulas urbanas.',
        ],
        explanation: {
          correctRationale:
            'El párrafo 2 contrasta los altos costos fijos por alumno en dispersión rural frente a megacolegios urbanos: una regla "homogénea" (neutralidad contable) subfinancia lo rural y amplía la brecha.',
          distractorAnalysis: [
            {optionIndex: 0, reason: 'Correcta: explica con precisión el mecanismo económico-territorial de la inequidad.'},
            {optionIndex: 1, reason: 'Incorrecta: invierte exactamente la relación descrita en el texto.'},
            {optionIndex: 2, reason: 'Incorrecta: afirmación falsa e inexistente en el pasaje.'},
            {optionIndex: 3, reason: 'Incorrecta: ajena a la argumentación sobre financiamiento territorial.'},
          ],
          competencyTested: 'Comprensión de crítica estructural en textos socioeconómicos y normativos',
        },
      },
    ],
  },
  {
    code: 'RESTAU',
    familyId: 'FAM-LC-JUSTICIA-RESTAURATIVA',
    title: 'Disciplina punitiva frente a justicia restaurativa escolar',
    source: 'Revista Colombiana de Convivencia y Pedagogía Ciudadana',
    paragraphs: [
      'La expulsión o suspensión reiterada del aula suele presentarse como defensa del "orden académico", bajo la premisa de que aislar al estudiante disruptivo protege el aprendizaje del grupo mayoritario. No obstante, la evidencia longitudinal muestra que la exclusión punitiva no resuelve las causas relacionales del conflicto; por el contrario, consolida trayectorias de desapego escolar y traslada el problema hacia la deserción.',
      'Frente a ello, la justicia restaurativa no equivale a impunidad ni a ausencia de normas claras: exige que quien causó el daño reconozca su responsabilidad ante la comunidad afectada y asuma acciones concretas de reparación y reconstrucción del vínculo. Su exigencia ética es mayor que la del castigo mecánico, porque demanda diálogo sostenido y corresponsabilidad institucional.',
    ],
    lenses: [
      {
        cognitiveLevel: 'Distinción conceptual y refutación de estereotipo',
        prompt:
          'Según el segundo párrafo, ¿qué malentendido común sobre la justicia restaurativa busca desvirtuar el autor?',
        options: [
          'La creencia de que los enfoques restaurativos eliminan las normas y eximen de responsabilidad al infractor, cuando en realidad exigen mayor compromiso ético y reparación efectiva.',
          'La idea de que la suspensión escolar aumenta el promedio académico de los estudiantes con menor rendimiento disciplinario.',
          'La suposición de que las normas del Manual de Convivencia solo deben aplicarse en educación básica primaria.',
          'El argumento de que el diálogo institucional debe reemplazar por completo las rutas legales ante delitos cometidos dentro del colegio.',
        ],
        explanation: {
          correctRationale:
            'El texto afirma explícitamente que "la justicia restaurativa no equivale a impunidad ni a ausencia de normas claras" y que "su exigencia ética es mayor que la del castigo mecánico".',
          distractorAnalysis: [
            {optionIndex: 0, reason: 'Correcta: desmiente la equiparación falsa entre enfoque restaurativo e impunidad.'},
            {optionIndex: 1, reason: 'Incorrecta: esa premisa aparece en el primer párrafo sobre el castigo excluyente, no sobre justicia restaurativa.'},
            {optionIndex: 2, reason: 'Incorrecta: afirmación ajena al texto.'},
            {optionIndex: 3, reason: 'Incorrecta: confunde conflictos convivenciales restaurativos con delitos penales.'},
          ],
          competencyTested: 'Comprensión de matices conceptuales y refutación de falsas equivalencias',
        },
      },
    ],
  },
  {
    code: 'PIAR_DUA',
    familyId: 'FAM-LC-INCLUSION-DUA',
    title: 'Diseño Universal y ajustes razonables: dos lógicas complementarias',
    source: 'Cuadernos de Pedagogía Inclusiva y Equidad Curricular',
    paragraphs: [
      'En muchas instituciones educativas suele asumirse que implementar el Diseño Universal para el Aprendizaje (DUA) vuelve innecesarios los Planes Individuales de Ajustes Razonables (PIAR), o, a la inversa, que atender la diversidad consiste únicamente en elaborar un cuadernillo paralelo para el estudiante diagnosticado. Ambas posturas desconocen la arquitectura escalonada de la educación inclusiva.',
      'El DUA actúa de manera proactiva sobre el currículo común desde la planeación inicial —diversificando formatos de representación, acción y motivación para reducir barreras previsibles en todo el grupo—. El PIAR, en cambio, interviene de forma personalizada cuando, aun bajo una enseñanza flexible, persisten barreras específicas que demandan apoyos singulares para un estudiante concreto. Sustituir el DUA por adaptaciones aisladas segrega al estudiante bajo el rótulo de "diferente"; prescindir del PIAR confiando en un DUA genérico deja desprotegido a quien requiere mediaciones irreductibles al diseño grupal.',
    ],
    lenses: [
      {
        cognitiveLevel: 'Relación conceptual y crítica de reduccionismo',
        prompt: '¿Cuál es la relación funcional correcta entre DUA y PIAR según el segundo párrafo?',
        options: [
          'El DUA flexibiliza proactivamente el aula común para toda la cohorte, mientras el PIAR provee apoyos individualizados cuando las barreras específicas de un estudiante exceden los ajustes universales.',
          'El PIAR reemplaza progresivamente al DUA en educación secundaria porque los contenidos disciplinares impiden diversificar las representaciones grupales.',
          'El DUA consiste en entregar guías paralelas simplificadas exclusivamente a estudiantes con diagnóstico clínico certificado.',
          'Tanto el DUA como el PIAR son incompatibles con la evaluación formativa porque exigen eximir al estudiante de todo estándar curricular.',
        ],
        explanation: {
          correctRationale:
            'El párrafo 2 define el DUA como acción proactiva sobre el currículo común y el PIAR como intervención personalizada cuando persisten barreras específicas.',
          distractorAnalysis: [
            {optionIndex: 0, reason: 'Correcta: sintetiza la complementariedad proactiva-individual descrita.'},
            {optionIndex: 1, reason: 'Incorrecta: el texto no limita el DUA a primaria ni plantea reemplazo.'},
            {optionIndex: 2, reason: 'Incorrecta: esa caricatura corresponde precisamente al error criticado al inicio.'},
            {optionIndex: 3, reason: 'Incorrecta: la flexibilización busca derribar barreras, no suprimir criterios pedagógicos.'},
          ],
          competencyTested: 'Comprensión de distinciones conceptuales en textos pedagógicos normativos',
        },
      },
      {
        cognitiveLevel: 'Inferencia crítica sobre consecuencias institucionales',
        prompt:
          'De acuerdo con la advertencia final del texto, ¿qué riesgo corre un colegio que elabora PIAR individuales sin transformar sus prácticas rígidas de enseñanza en el aula común?',
        options: [
          'Reproducir formas de segregación interna al tratar las diferencias como anomalías individuales en lugar de flexibilizar primero el entorno pedagógico compartido.',
          'Eliminar automáticamente todas las barreras actitudinales y físicas del establecimiento sin intervención directiva.',
          'Sobrepasar las metas de promoción anticipada establecidas en el Sistema Institucional de Evaluación.',
          'Impedir que los docentes de aula participen en la elaboración de estrategias didácticas diferenciadas.',
        ],
        explanation: {
          correctRationale:
            'El texto señala textualmente que "sustituir el DUA por adaptaciones aisladas segrega al estudiante bajo el rótulo de \'diferente\'".',
          distractorAnalysis: [
            {optionIndex: 0, reason: 'Correcta: captura el efecto segregador de aislar ajustes sin transformar el currículo común.'},
            {optionIndex: 1, reason: 'Incorrecta: contradice el sentido crítico de la advertencia.'},
            {optionIndex: 2, reason: 'Incorrecta: tema ausente en el pasaje.'},
            {optionIndex: 3, reason: 'Incorrecta: el riesgo señalado es la segregación del estudiante, no la exclusión docente.'},
          ],
          competencyTested: 'Deducción de implicaciones socioeducativas a partir de un argumento crítico',
        },
      },
    ],
  },
  {
    code: 'EVAL_NUM',
    familyId: 'FAM-LC-ILUSION-METRICA',
    title: 'La ilusión de objetividad en la cuantificación educativa',
    source: 'Revista Iberoamericana de Evaluación y Política Escolar',
    paragraphs: [
      'Cuando una escala numérica convierte la comprensión histórica o la sensibilidad estética de un estudiante en un decimal como 3,74, suele producirse un efecto retórico poderoso: la precisión aritmética del dígito sugiere una exactitud científica que rara vez posee el juicio pedagógico subyacente. Se confunde la fineza de la notación decimal con la validez del instrumento evaluativo.',
      'Esta "ilusión métrica" se agrava cuando las decisiones institucionales privilegian indicadores fácilmente medibles —como el porcentaje de asistencia o la rapidez en pruebas de recuerdo literal— sobre aprendizajes complejos pero esquivos al conteo inmediato, como la deliberación ética o la formulación original de hipótesis. Evaluar con rigor no exige renunciar a los datos cuantitativos, sino someter cada número a la pregunta previa de qué dimensión del aprendizaje captura y qué silencios produce.',
    ],
    lenses: [
      {
        cognitiveLevel: 'Análisis de metáfora conceptual y tesis',
        prompt: 'En el texto, la expresión "ilusión métrica" alude principalmente a:',
        options: [
          'La falsa creencia de que expresar un juicio pedagógico mediante decimales exactos y métricas observables garantiza por sí mismo validez y profundidad evaluativa.',
          'La imposibilidad absoluta de utilizar promedios aritméticos o porcentajes para analizar la deserción escolar en una entidad territorial.',
          'El error de cálculo que cometen los docentes cuando redondean calificaciones de escala numérica a escala cualitativa.',
          'La superioridad técnica de las pruebas de recuerdo literal frente a la formulación original de hipótesis.',
        ],
        explanation: {
          correctRationale:
            'El párrafo 1 explica que se "confunde la fineza de la notación decimal con la validez del instrumento", y el párrafo 2 amplía cómo se prioriza lo fácilmente contable sobre lo complejo.',
          distractorAnalysis: [
            {optionIndex: 0, reason: 'Correcta: recoge con exactitud el fenómeno epistemológico criticado.'},
            {optionIndex: 1, reason: 'Incorrecta: el cierre aclara que evaluar con rigor "no exige renunciar a los datos cuantitativos".'},
            {optionIndex: 2, reason: 'Incorrecta: no se trata de errores de redondeo aritmético sino de validez conceptual.'},
            {optionIndex: 3, reason: 'Incorrecta: invierte la valoración crítica del autor.'},
          ],
          competencyTested: 'Interpretación de categorías críticas y posición epistémica del autor',
        },
      },
      {
        cognitiveLevel: 'Evaluación de coherencia pragmática',
        prompt:
          '¿Cuál de las siguientes prácticas directivas sería coherente con la propuesta de cierre del segundo párrafo?',
        options: [
          'Contrastar los resultados de pruebas estandarizadas con evidencias cualitativas de desempeño complejo, explicitando qué mide cada indicador y sus límites interpretativos.',
          'Suprimir toda escala numérica del Sistema Institucional de Evaluación y prohibir los análisis estadísticos de cohorte.',
          'Bonificar económicamente únicamente la rapidez en pruebas de memorización literal por ser el indicador más objetivo.',
          'Aumentar a tres cifras decimales la escala de calificación diaria para eliminar la subjetividad en el aula.',
        ],
        explanation: {
          correctRationale:
            'La conclusión propone no renunciar al dato cuantitativo, sino interrogar críticamente su alcance ("qué dimensión captura y qué silencios produce").',
          distractorAnalysis: [
            {optionIndex: 0, reason: 'Correcta: integra análisis cuantitativo con vigilancia epistemológica y evidencia compleja.'},
            {optionIndex: 1, reason: 'Incorrecta: postura radical expresamente descartada por el texto.'},
            {optionIndex: 2, reason: 'Incorrecta: profundiza la distorsión denunciada.'},
            {optionIndex: 3, reason: 'Incorrecta: ilustra literalmente la falacia del primer párrafo.'},
          ],
          competencyTested: 'Aplicación de criterios de lectura crítica a toma de decisiones',
        },
      },
    ],
  },
  {
    code: 'RUR_CON',
    familyId: 'FAM-LC-RURALIDAD-SABER',
    title: 'Pertinencia territorial sin encapsulamiento curricular',
    source: 'Simposio Nacional sobre Educación Rural y Currículo',
    paragraphs: [
      'Una crítica frecuente a la escuela rural señala que sus planes de estudio importan modelos urbanos ajenos a la vida campesina, invisibilizando las economías locales, los saberes ambientales y las dinámicas comunitarias. Sin embargo, cierta respuesta compensatoria cae en el extremo opuesto: reducir la formación rural exclusivamente al aprendizaje de oficios agropecuarios locales, bajo el pretexto de "evitar el desarraigo".',
      'Confundir pertinencia territorial con confinamiento curricular priva a los jóvenes rurales del acceso a lenguajes científicos, filosóficos y matemáticos universales que les permiten dialogar en pie de igualdad con el mundo global o transformar críticamente su propio territorio. La verdadera justicia curricular articula el anclaje en la experiencia local como punto de partida cognitivo con la apropiación rigurosa del patrimonio cultural y científico universal.',
    ],
    lenses: [
      {
        cognitiveLevel: 'Identificación de doble crítica argumentativa',
        prompt: '¿Qué dos extremos rechaza el autor en su planteamiento sobre el currículo rural?',
        options: [
          'Tanto la imposición acrítica de un currículo urbano descontextualizado como la reducción paternalista de la escuela rural a oficios locales que niega el saber universal.',
          'Tanto la enseñanza de las matemáticas en escuelas veredales como la incorporación de saberes ambientales comunitarios.',
          'Tanto la educación media técnica agropecuaria como la formación universitaria de los docentes rurales.',
          'Tanto los modelos educativos flexibles multigrado como el uso de textos escolares impresos en zonas dispersas.',
        ],
        explanation: {
          correctRationale:
            'El párrafo 1 cuestiona importar modelos urbanos ajenos y, acto seguido, rechaza el extremo opuesto de confinar la escuela rural a oficios locales.',
          distractorAnalysis: [
            {optionIndex: 0, reason: 'Correcta: identifica ambos polos de la crítica y preserva el equilibrio de la tesis.'},
            {optionIndex: 1, reason: 'Incorrecta: el texto defiende integrar lo local con las matemáticas y ciencias universales.'},
            {optionIndex: 2, reason: 'Incorrecta: distorsiona por completo los referentes del texto.'},
            {optionIndex: 3, reason: 'Incorrecta: no menciona modelos multigrado ni textos impresos.'},
          ],
          competencyTested: 'Comprensión de postura dialéctica frente a dos extremos opuestos',
        },
      },
      {
        cognitiveLevel: 'Análisis de función argumentativa de un concepto',
        prompt:
          'Según el segundo párrafo, ¿qué papel cumple el "anclaje en la experiencia local" dentro de una justicia curricular genuina?',
        options: [
          'Funciona como punto de partida significativo para apropiar saberes universales y fortalecer la capacidad crítica sobre el territorio, no como límite final del aprendizaje.',
          'Constituye un sustituto completo de la formación científica y filosófica para evitar que los jóvenes migren hacia las ciudades.',
          'Sirve exclusivamente para evaluar el comportamiento convivencial de las familias campesinas ante el establecimiento.',
          'Demuestra que la enseñanza matemática universal carece de aplicación en contextos rurales.',
        ],
        explanation: {
          correctRationale:
            'La oración final define lo local como "punto de partida cognitivo" articulado con la "apropiación rigurosa del patrimonio cultural y científico universal".',
          distractorAnalysis: [
            {optionIndex: 0, reason: 'Correcta: precisa la función mediadora y no excluyente del contexto local.'},
            {optionIndex: 1, reason: 'Incorrecta: describe exactamente el "confinamiento curricular" rechazado por el autor.'},
            {optionIndex: 2, reason: 'Incorrecta: ajena al contenido textual.'},
            {optionIndex: 3, reason: 'Incorrecta: contradice la defensa de los lenguajes matemáticos universales.'},
          ],
          competencyTested: 'Comprensión precisa del rol de una premisa dentro de una síntesis argumentativa',
        },
      },
    ],
  },
  {
    code: 'AUT_DOC',
    familyId: 'FAM-LC-AUTONOMIA-RESPONSABILIDAD',
    title: 'Autonomía docente y colegialidad institucional',
    source: 'Debates sobre Profesionalización Docente en América Latina',
    paragraphs: [
      'A menudo se invoca la "libertad de cátedra" o la autonomía profesional del docente como si significara soberanía individual absoluta tras cerrar la puerta del aula: la potestad de enseñar y evaluar según criterios privados sin rendir cuentas a colegas ni al proyecto educativo común. Esta concepción atomizada convierte a la institución escolar en un archipiélago de criterios incompatibles donde el estudiante padece rupturas bruscas de exigencia al cambiar de grado.',
      'La autonomía profesional madura no es aislamiento individualista, sino ejercicio colegiado de criterio pedagógico fundamentado. Supone margen para adaptar estrategias didácticas a la singularidad del grupo, pero dentro de acuerdos institucionales transparentes sobre propósitos formativos, criterios de evaluación y progresión curricular.',
    ],
    lenses: [
      {
        cognitiveLevel: 'Contraste conceptual y detección de falacia',
        prompt:
          'De acuerdo con el texto, ¿cuál es la principal distorsión de equiparar autonomía docente con "soberanía individual absoluta" en el aula?',
        options: [
          'Que fragmenta la coherencia formativa de la institución e impide acuerdos colegiados de evaluación y progresión curricular en perjuicio del estudiante.',
          'Que obliga a los docentes a seguir un guion único minuto a minuto dictado por el Ministerio de Educación.',
          'Que impide por definición que los profesores adapten sus estrategias didácticas a las características de su grupo.',
          'Que elimina la necesidad de construir un Proyecto Educativo Institucional participativo.',
        ],
        explanation: {
          correctRationale:
            'El párrafo 1 advierte que esa concepción atomizada convierte la escuela en "un archipiélago de criterios incompatibles" con rupturas bruscas de exigencia para el estudiante.',
          distractorAnalysis: [
            {optionIndex: 0, reason: 'Correcta: sintetiza la consecuencia institucional y estudiantil descrita.'},
            {optionIndex: 1, reason: 'Incorrecta: ese sería el extremo burocrático contrario, no la crítica al individualismo.'},
            {optionIndex: 2, reason: 'Incorrecta: el texto afirma que la autonomía madura SÍ permite adaptar estrategias.'},
            {optionIndex: 3, reason: 'Incorrecta: invierte la argumentación sobre el proyecto común.'},
          ],
          competencyTested: 'Identificación de consecuencias argumentativas en textos sobre ética profesional',
        },
      },
      {
        cognitiveLevel: 'Inferencia sobre coherencia institucional',
        prompt:
          '¿Cuál de las siguientes actuaciones refleja mejor la "autonomía profesional madura" defendida en el segundo párrafo?',
        options: [
          'Un área acuerda colectivamente los criterios de rigor argumentativo por ciclo y cada docente diseña con libertad las secuencias didácticas pertinentes para su curso.',
          'Cada docente define en secreto porcentajes y escalas de aprobación distintos al SIEE para mantener su autoridad personal.',
          'El rector redacta unilateralmente las guías diarias de clase y prohíbe cualquier ajuste metodológico en el aula.',
          'Los docentes evitan reunirse por áreas para no interferir en la libertad de cátedra de sus compañeros.',
        ],
        explanation: {
          correctRationale:
            'Combina "margen para adaptar estrategias didácticas a la singularidad del grupo" con "acuerdos institucionales transparentes sobre propósitos formativos, criterios de evaluación y progresión curricular".',
          distractorAnalysis: [
            {optionIndex: 0, reason: 'Correcta: materializa el equilibrio entre colegialidad y libertad metodológica.'},
            {optionIndex: 1, reason: 'Incorrecta: ejemplifica la concepción atomizada criticada.'},
            {optionIndex: 2, reason: 'Incorrecta: anula la autonomía pedagógica.'},
            {optionIndex: 3, reason: 'Incorrecta: reproduce el aislamiento individualista rechazado.'},
          ],
          competencyTested: 'Transferencia de un principio conceptual a escenarios de práctica escolar',
        },
      },
    ],
  },
];

function genParametricReading(seed: number, targetDifficulty?: DifficultyTier): QuestionItem {
  if (targetDifficulty === 'basico' || targetDifficulty === 'medio') {
    const tiered = generateTieredReading(seed, targetDifficulty);
    if (tiered) return tiered;
  }

  const combos: Array<{pIdx: number; lIdx: number}> = [];
  CRITICAL_READING_POOL.forEach((p, pIdx) => {
    p.lenses.forEach((_, lIdx) => combos.push({pIdx, lIdx}));
  });
  const pick = combos[seed % combos.length];
  const passage = CRITICAL_READING_POOL[pick.pIdx];
  const lens = passage.lenses[pick.lIdx];

  const imageMap: Record<string, QuestionItem['stimulus']['image']> = {
    MERIT: {
      src: EDITORIAL_IMAGES.estudio,
      alt: 'Escritorio docente con textos de análisis psicométrico y pedagógico',
      caption: 'Apoyo visual · Reflexión sobre mérito, concurso público y práctica situada',
      fallbackLabel: 'Meritocracia y Pedagogía',
    },
    DES_SGP: {
      src: EDITORIAL_IMAGES.rural,
      alt: 'Aula rural multigrado en contexto territorial disperso',
      caption: 'Apoyo visual · Costos estructurales y equidad en educación rural',
      fallbackLabel: 'Educación Rural y Equidad',
    },
    RESTAU: {
      src: EDITORIAL_IMAGES.convivencia,
      alt: 'Espacio escolar de diálogo y justicia restaurativa',
      caption: 'Apoyo visual · Justicia restaurativa frente a disciplina punitiva',
      fallbackLabel: 'Convivencia Restaurativa',
    },
    RUR_CON: {
      src: EDITORIAL_IMAGES.rural,
      alt: 'Escuela rural colombiana articulando contexto territorial y saberes universales',
      caption: 'Apoyo visual · Justicia curricular y pertinencia territorial rural',
      fallbackLabel: 'Currículo Rural',
    },
  };

  return {
    id: `PRM-LC-${passage.code}-${pick.lIdx}-${seed}`,
    familyId: passage.familyId,
    axis: 'lectura_critica',
    difficulty: 'alto',
    targetCategories: ['ALL'],
    cognitiveLevel: lens.cognitiveLevel,
    isParametric: true,
    normativeRef: 'Eje Lectura Crítica · Comprensión inferencial y crítica de alto nivel',
    stimulus: {
      kind: 'texto_continuo',
      title: passage.title,
      source: passage.source,
      paragraphs: passage.paragraphs,
      image: imageMap[passage.code],
    },
    prompt: lens.prompt,
    options: lens.options,
    correctIndex: 0,
    explanation: lens.explanation,
  };
}

// 7. Situational Normative / Pedagogical Parametric Pool
function genParametricSituational(
  axis: 'competencias_ciudadanas' | 'pedagogia_gestion',
  seed: number,
  cargoId: CargoId,
  targetDifficulty?: DifficultyTier
): QuestionItem {
  const cargo = getCargoById(cargoId);
  const scenarios: QuestionItem[] = [
    {
      id: `PRM-SIT-FSE-${cargo.category}-${seed}`,
      familyId: 'FAM-PG-CONTRATACION-FSE',
      axis: 'pedagogia_gestion',
      targetCategories: ['DIRECTIVO_DOCENTE', 'DOCENTE_AULA', 'DOCENTE_ORIENTADOR'],
      cognitiveLevel: 'Juicio normativo sobre Gobierno Escolar y recursos públicos',
      isParametric: true,
      normativeRef: 'Ley 715 de 2001 · Decreto 4791 de 2008 (FSE) · Gratuidad educativa',
      stimulus: {
        kind: 'caso_situacional',
        title: `Cobros complementarios y administración escolar (${cargo.shortTitle})`,
        paragraphs: [
          'En una institución educativa oficial, la asociación de padres de familia y algunos integrantes del equipo docente proponen establecer una cuota obligatoria de $45.000 por estudiante al momento de la matrícula para financiar papelería de exámenes, carné estudiantil y mantenimiento de laboratorios, condicionando la entrega del boletín del primer período al pago del recibo.',
        ],
      },
      prompt:
        'A la luz del derecho fundamental a la educación y el régimen de gratuidad educativa en establecimientos oficiales (Decreto 4807 de 2011 / Decreto 1075), ¿cuál es la postura jurídicamente válida?',
      options: [
        'Rechazar cualquier cobro obligatorio o condicionamiento de matrícula o entrega de boletines; los costos de funcionamiento y material institucional deben gestionarse mediante los recursos de gratuidad transferidos al FSE y su ejecución aprobada por el Consejo Directivo.',
        'Aprobar la cuota mediante acta del Consejo Académico siempre que se denomine "aporte voluntario solidario" y se exima únicamente a los estudiantes con promedio superior a 4,0.',
        'Autorizar el cobro exclusivo de papelería y carné estudiantil, limitando la prohibición legal únicamente a los derechos académicos de matrícula.',
        'Permitir que la asociación de padres retenga los boletines académicos como mecanismo privado de recaudo sin intervención del rector ni de la Secretaría de Educación.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'La gratuidad educativa en instituciones oficiales (transición a grado 11°) prohíbe taxativamente cobros por derechos académicos, servicios complementarios o retención de documentos/boletines por razones económicas.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: protege el derecho fundamental a la educación y canaliza las necesidades por el FSE.'},
          {optionIndex: 1, reason: 'Incorrecta: un cobro obligatorio disfrazado de aporte voluntario o condicionado sigue siendo ilegal.'},
          {optionIndex: 2, reason: 'Incorrecta: la gratuidad incluye derechos académicos y servicios complementarios básicos de funcionamiento.'},
          {optionIndex: 3, reason: 'Incorrecta: retener boletines vulnera el derecho a la educación y constituye falta disciplinaria.'},
        ],
        competencyTested: 'Defensa de la gratuidad educativa y gestión legal de recursos institucionales',
      },
    },
    {
      id: `PRM-SIT-1620-T3-${cargo.category}-${seed}`,
      familyId: 'FAM-CC-SITUACION-TIPO3',
      axis: 'competencias_ciudadanas',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Actuación frente a Situación Tipo III (Presunto delito)',
      isParametric: true,
      normativeRef: 'Ley 1620 de 2013 · Decreto 1965 Art. 44 (Protocolo Tipo III)',
      stimulus: {
        kind: 'caso_situacional',
        title: `Sospecha de violencia sexual intrafamiliar detectada en el aula (${cargo.shortTitle})`,
        paragraphs: [
          'Una estudiante de quinto grado de primaria entrega a su docente un dibujo y un relato escrito donde describe tocamientos por parte de un familiar adulto en su vivienda, pidiendo entre lágrimas "que no le cuenten a nadie porque la amenazaron con golpearla si habla". Al ser informado, un colega sugiere citar primero al presunto agresor al colegio para verificar su versión antes de reportar a autoridades externas y evitar "problemas legales si resulta falso".',
        ],
      },
      prompt:
        '¿Cuál es la actuación obligatoria conforme al protocolo de Situaciones Tipo III y el Código de Infancia y Adolescencia?',
      options: [
        'NO citar ni confrontar al presunto agresor, NO realizar interrogatorios investigativos ni exigir pruebas; garantizar protección inmediata de la menor, activar de forma urgente la ruta con sector salud, Policía de Infancia/ICBF o Fiscalía, informar al rector y documentar con estricta reserva.',
        'Citar reservadamente al acudiente señalado junto con la estudiante para contrastar versiones y solo remitir al ICBF si el adulto admite los hechos en acta.',
        'Esperar a que el Comité Escolar de Convivencia se reúna en su sesión ordinaria mensual para aprobar por mayoría la remisión del expediente a la Comisaría de Familia.',
        'Respetar el pedido de silencio de la menor por principio de confidencialidad y programar únicamente seguimiento semanal en orientación escolar.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'Ante indicios de violencia sexual contra un NNA (Situación Tipo III / presunto delito), el docente y directivo no investigan ni confrontan al agresor (lo cual pone en peligro extremo a la víctima y contamina la actuación penal); tienen el deber legal inmediato de activar protección urgente (Salud + ICBF/Fiscalía/Policía de Infancia).',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: aplica el principio de corresponsabilidad, interés superior del menor y no revictimización.'},
          {optionIndex: 1, reason: 'Incorrecta: confrontar al agresor pone en grave riesgo físico a la niña.'},
          {optionIndex: 2, reason: 'Incorrecta: las Situaciones Tipo III exigen reporte inmediato, jamás esperar sesiones ordinarias.'},
          {optionIndex: 3, reason: 'Incorrecta: encubrir o guardar silencio frente a presunto abuso infantil constituye omisión punible.'},
        ],
        competencyTested: 'Protección integral de derechos de la niñez y protocolo Situación Tipo III',
      },
    },
    {
      id: `PRM-SIT-DEBIDO-PROC-${cargo.category}-${seed}`,
      familyId: 'FAM-CC-DEBIDO-PROCESO',
      axis: 'competencias_ciudadanas',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Garantía constitucional del debido proceso en el Manual de Convivencia',
      isParametric: true,
      normativeRef: 'Constitución Política Art. 29 · Sentencias Corte Constitucional sobre Manuales de Convivencia',
      stimulus: {
        kind: 'caso_situacional',
        title: `Sanción disciplinaria inmediata por apariencia personal (${cargo.shortTitle})`,
        paragraphs: [
          'El coordinador de convivencia impide el ingreso a clase de un estudiante de grado décimo por llevar el cabello teñido y exige a sus acudientes firmar una matrícula condicional inmediata argumentando que el Manual de Convivencia aprobado en 2018 prohíbe "cortes o tintes extravagantes". El estudiante alega que su rendimiento y respeto hacia la comunidad han sido ejemplares.',
        ],
      },
      prompt:
        'Conforme a la jurisprudencia constitucional reiterada sobre libre desarrollo de la personalidad y debido proceso escolar, ¿qué criterio debe prevalecer?',
      options: [
        'Las normas sobre presentación personal no pueden restringir el libre desarrollo de la personalidad ni convertirse en causal de exclusión del aula o sanción disciplinaria; corresponde adecuar el Manual de Convivencia a los estándares constitucionales vigentes.',
        'El Manual de Convivencia tiene fuerza de ley absoluta sobre cualquier derecho fundamental siempre que haya sido firmado por el acudiente al momento de la matrícula.',
        'La sanción es válida únicamente si cuenta con el aval escrito de la mayoría de los docentes del grado y se aplica durante el segundo semestre.',
        'El estudiante puede permanecer en el colegio solo si asiste aislado en biblioteca realizando guías impresas hasta que recupere el tono natural del cabello.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'La Corte Constitucional ha reiterado de manera uniforme que los manuales de convivencia no pueden imponer restricciones estéticas desproporcionadas sobre el cabello o apariencia que vulneren el libre desarrollo de la personalidad ni condicionar el derecho fundamental a la educación.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: aplica la supremacía constitucional sobre cláusulas reglamentarias desproporcionadas.'},
          {optionIndex: 1, reason: 'Incorrecta: ningún pacto de matrícula puede validar la renuncia a derechos fundamentales.'},
          {optionIndex: 2, reason: 'Incorrecta: una mayoría docente no convalida una vulneración constitucional.'},
          {optionIndex: 3, reason: 'Incorrecta: segregar al estudiante en biblioteca por su apariencia sigue siendo discriminación punitiva.'},
        ],
        competencyTested: 'Supremacía constitucional, libre desarrollo de la personalidad y debido proceso',
      },
    },
    {
      id: `PRM-SIT-GOB-${cargo.category}-${seed}`,
      familyId: 'FAM-PG-GOBIERNO-ESCOLAR',
      axis: 'pedagogia_gestion',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Competencias diferenciadas del Gobierno Escolar (Ley 115)',
      isParametric: true,
      normativeRef: 'Ley 115 de 1994 (Arts. 142–145) y Decreto 1075 de 2015 · Gobierno Escolar',
      stimulus: {
        kind: 'caso_situacional',
        title: `Conflicto de competencias entre Consejo Académico y Consejo Directivo`,
        paragraphs: [
          'En una institución educativa oficial surge una controversia formal sobre tres decisiones institucionales urgentes: (1) adoptar el Manual de Convivencia actualizado tras concertación participativa, (2) aprobar el plan de estudios anual de las áreas obligatorias y fundamentales, y (3) autorizar el presupuesto anual del Fondo de Servicios Educativos.',
        ],
      },
      prompt:
        '¿Qué distribución de competencias corresponde estrictamente al diseño legal del Gobierno Escolar colombiano?',
      options: [
        'El Consejo Directivo adopta el Manual de Convivencia y aprueba el presupuesto del FSE, mientras el Consejo Académico lidera el estudio, modificación y ajuste del currículo y plan de estudios (que luego se integra al PEI adoptado por el Consejo Directivo).',
        'El Rector expide autónomamente el presupuesto del FSE y el Manual de Convivencia, dejando al Consejo Directivo únicamente funciones consultivas sobre el plan de estudios.',
        'La Asociación de Padres de Familia aprueba el plan de estudios anual y el Consejo de Estudiantes tiene voto decisorio vinculante sobre la contratación del FSE.',
        'El Consejo Académico aprueba directamente el presupuesto del FSE y las sanciones disciplinarias de cancelación de matrícula sin revisión del Consejo Directivo.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'El Decreto 1075 (Decreto 1860/94) asigna al Consejo Directivo la adopción del PEI, Manual de Convivencia y presupuesto del FSE, y al Consejo Académico la orientación pedagógica, estudio del currículo y organización del plan de estudios.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: delimita con exactitud las funciones de cada instancia del Gobierno Escolar.'},
          {optionIndex: 1, reason: 'Incorrecta: el rector ejecuta, pero no sustituye al Consejo Directivo en adopción de Manual o FSE.'},
          {optionIndex: 2, reason: 'Incorrecta: confunde instancias de participación con competencias decisorias legales.'},
          {optionIndex: 3, reason: 'Incorrecta: el Consejo Académico no administra el FSE ni impone sanciones disciplinarias.'},
        ],
        competencyTested: 'Conocimiento estructural del Gobierno Escolar y competencias orgánicas',
      },
    },
    {
      id: `PRM-SIT-CC-ACOSO-${cargo.category}-${seed}`,
      familyId: 'FAM-CC-ACOSO-DIGITAL',
      axis: 'competencias_ciudadanas',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Manejo de ciberacoso escolar (Ley 1620 - Situación Tipo II)',
      isParametric: true,
      normativeRef: 'Ley 1620 de 2013 · Decreto 1965 Art. 43 (Ciberacoso / Situación Tipo II)',
      stimulus: {
        kind: 'caso_situacional',
        title: `Difusión sistemática de montajes ofensivos en redes estudiantiles (${cargo.shortTitle})`,
        paragraphs: [
          'Durante dos semanas, un grupo de estudiantes de octavo grado ha creado un perfil anónimo para publicar montajes fotográficos humillantes sobre una compañera, generando burlas continuas en descansos y crisis de ansiedad en la afectada. Algunos docentes opinan que, al ocurrir en plataformas digitales fuera del horario escolar, el colegio carece de competencia para intervenir.',
        ],
      },
      prompt:
        'De acuerdo con la Ley 1620 de 2013 y el Decreto 1965 de 2013, ¿cómo debe proceder la institución educativa?',
      options: [
        'Activar el protocolo de Situación Tipo II de inmediato, pues el ciberacoso sistemático que impacta la convivencia y dignidad escolar obliga al Comité de Convivencia a proteger a la víctima, informar a acudientes, adoptar medidas de restauración y remitir a salud si hay afectación psicológica.',
        'Abstenerse de intervenir y sugerir a la familia cambiar de colegio a la estudiante porque los hechos ocurrieron en redes sociales privadas fuera de la jornada.',
        'Sancionar únicamente a la estudiante afectada por no haber bloqueado oportunamente la cuenta anónima en su teléfono personal.',
        'Resolver la situación mediante conciliación informal secreta entre agresores y víctima sin dejar registro ni informar a los padres de familia.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'La Ley 1620 define expresamente el ciberacoso escolar como forma de acoso bajo competencia de la Ruta de Atención Integral cuando involucra miembros de la comunidad y afecta la convivencia, clasificándose típicamente como Situación Tipo II por sistematicidad y afectación emocional.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: reconoce el alcance de la Ley 1620 en entornos digitales y activa la ruta Tipo II.'},
          {optionIndex: 1, reason: 'Incorrecta: la omisión de protección ante ciberacoso vulnera derechos de la estudiante.'},
          {optionIndex: 2, reason: 'Incorrecta: culpabiliza a la víctima y omite el deber institucional.'},
          {optionIndex: 3, reason: 'Incorrecta: las Situaciones Tipo II exigen documentación formal, notificación a familias y no conciliación secreta.'},
        ],
        competencyTested: 'Aplicación de la Ley 1620 frente a ciberacoso y protección de víctimas',
      },
    },
    {
      id: `PRM-SIT-CC-INCL-1421-${cargo.category}-${seed}`,
      familyId: 'FAM-CC-DISCAPACIDAD-MATRICULA',
      axis: 'competencias_ciudadanas',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Garantía de acceso sin barreras (Decreto 1421 de 2017)',
      isParametric: true,
      normativeRef: 'Decreto 1421 de 2017 · Decreto 1075 (Educación Inclusiva)',
      stimulus: {
        kind: 'caso_situacional',
        title: `Condicionamiento de matrícula por discapacidad cognitiva leve`,
        paragraphs: [
          'Al solicitar cupo para grado cuarto, una madre presenta diagnóstico médico de trastorno del espectro autista para su hijo. En secretaría académica le indican que solo podrán matricularlo si la familia contrata y paga un acompañante terapéutico permanente de tiempo completo o si acepta asistir únicamente dos horas diarias mientras "se adapta al ritmo del salón".',
        ],
      },
      prompt:
        'A la luz del Decreto 1421 de 2017 y la jurisprudencia constitucional, ¿qué valoración corresponde a esa exigencia institucional?',
      options: [
        'Es ilegal y discriminatoria: el establecimiento debe matricular sin condicionamientos económicos ni reducción arbitraria de jornada, realizando valoración pedagógica y construyendo el PIAR con apoyo de la Secretaría de Educación.',
        'Es legítima porque el derecho a la educación inclusiva en colegios oficiales se limita a jornada parcial cuando no existe docente sombra contratado por la familia.',
        'Es procedente solo si el Consejo Directivo aprueba un cobro adicional de apoyo terapéutico en el recibo de matrícula.',
        'Es válida mientras el estudiante no presente un certificado de aptitud emitido por un docente de educación especial privado.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'El Decreto 1421 prohíbe negar o condicionar la matrícula, exigir acompañantes costeados por la familia o recortar unilateralmente la jornada escolar de estudiantes con discapacidad.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: garantiza acceso en igualdad de condiciones y activa la responsabilidad institucional del PIAR.'},
          {optionIndex: 1, reason: 'Incorrecta: la reducción de jornada por discapacidad constituye barrera discriminatoria.'},
          {optionIndex: 2, reason: 'Incorrecta: viola gratuidad e inclusión.'},
          {optionIndex: 3, reason: 'Incorrecta: la valoración pedagógica es deber institucional posterior al ingreso, nunca filtro de matrícula.'},
        ],
        competencyTested: 'Defensa del derecho a la educación inclusiva sin barreras de acceso',
      },
    },
    {
      id: `PRM-SIT-CC-CULTO-${cargo.category}-${seed}`,
      familyId: 'FAM-CC-LIBERTAD-CULTO',
      axis: 'competencias_ciudadanas',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Laicidad escolar y libertad de conciencia',
      isParametric: true,
      normativeRef: 'Constitución Política Art. 19 · Ley 115 de 1994 Art. 23 · Sentencia C-555/94',
      stimulus: {
        kind: 'caso_situacional',
        title: `Objeción de conciencia frente a actos religiosos institucionales`,
        paragraphs: [
          'En un colegio oficial, al inicio de cada semana se realiza una oración confesional obligatoria en el patio principal. Dos estudiantes de una confesión minoritaria solicitan permanecer en silencio respetuoso o aguardar en un espacio cercano sin participar en el rito. Un directivo advierte que quien no participe será reportado por "falta de respeto a los valores institucionales".',
        ],
      },
      prompt:
        '¿Qué decisión respeta el marco constitucional colombiano en establecimientos educativos oficiales?',
      options: [
        'Garantizar la libertad religiosa y de conciencia permitiendo que los estudiantes no participen en actos confesionales ni sufran represalias disciplinarias o académicas por sus convicciones.',
        'Imponer la participación obligatoria en la oración por tratarse de la religión mayoritaria entre las familias del municipio.',
        'Calificar con nota mínima el área de Ética y Valores a los estudiantes que objeten los actos religiosos semanales.',
        'Exigir una autorización notariada de un ministro de culto para eximirlos únicamente durante el primer trimestre.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'El Estado colombiano es pluralista y reconoce la libertad de cultos (Art. 19 C.P.). Nadie puede ser obligado a practicar actos de culto contrario a sus convicciones en instituciones públicas.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: protege la libertad de conciencia sin menoscabar el respeto mutuo.'},
          {optionIndex: 1, reason: 'Incorrecta: las mayorías no pueden suprimir derechos fundamentales de minorías.'},
          {optionIndex: 2, reason: 'Incorrecta: usar la evaluación académica como represalia religiosa es inconstitucional.'},
          {optionIndex: 3, reason: 'Incorrecta: impone barreras burocráticas desproporcionadas al ejercicio de un derecho fundamental.'},
        ],
        competencyTested: 'Respeto al pluralismo y libertad de conciencia en la escuela pública',
      },
    },
    {
      id: `PRM-SIT-CC-MATERNIDAD-${cargo.category}-${seed}`,
      familyId: 'FAM-CC-EMBARAZO-ADOLESCENTE',
      axis: 'competencias_ciudadanas',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Protección de permanencia escolar a estudiante gestante',
      isParametric: true,
      normativeRef: 'Constitución Política Arts. 43 y 67 · Jurisprudencia protección a la maternidad',
      stimulus: {
        kind: 'caso_situacional',
        title: `Permanencia escolar y flexibilidad para estudiante en estado de embarazo`,
        paragraphs: [
          'Una estudiante de grado undécimo comunica en coordinación que tiene cinco meses de embarazo. Algunos integrantes del comité proponen trasladarla obligatoriamente a educación sabatina de adultos argumentando que "su presencia altera la disciplina del grupo y el uniforme ya no le ajusta al reglamento".',
        ],
      },
      prompt:
        '¿Cuál es la actuación institucional constitucionalmente exigible frente a este caso?',
      options: [
        'Garantizar su permanencia voluntaria en la jornada regular sin discriminación por uniforme o estado gestante, acordando flexibilizaciones académicas razonables para controles prenatales y licencia de maternidad.',
        'Trasladarla unilateralmente a jornada nocturna o sabatina para proteger el orden estético del establecimiento.',
        'Suspender su matrícula hasta el año siguiente para evitar riesgos físicos durante las clases de educación física.',
        'Permitirle asistir solo si presenta cada semana una autorización escrita del médico tratante exonerando al colegio de cualquier responsabilidad.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'La Corte Constitucional prohíbe de manera absoluta expulsar, estigmatizar o trasladar forzosamente de jornada a estudiantes embarazadas, obligando a brindar ajustes razonables para su continuidad educativa.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: protege igualdad, maternidad y derecho a la educación.'},
          {optionIndex: 1, reason: 'Incorrecta: el traslado forzado constituye discriminación por razón de género y maternidad.'},
          {optionIndex: 2, reason: 'Incorrecta: suspender matrícula vulnera el derecho fundamental a la educación.'},
          {optionIndex: 3, reason: 'Incorrecta: crea cargas discriminatorias no previstas en la ley.'},
        ],
        competencyTested: 'Enfoque de derechos, igualdad de género y permanencia escolar',
      },
    },
    {
      id: `PRM-SIT-CC-DATOS-${cargo.category}-${seed}`,
      familyId: 'FAM-CC-HABEAS-DATA',
      axis: 'competencias_ciudadanas',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Protección de datos sensibles de menores (Ley 1581)',
      isParametric: true,
      normativeRef: 'Ley 1581 de 2012 · Decreto 1075 · Reserva de historia psicosocial',
      stimulus: {
        kind: 'caso_situacional',
        title: `Exposición pública de diagnósticos clínicos y listados de bajo rendimiento`,
        paragraphs: [
          'Con el propósito de "motivar la competencia académica y alertar a las familias", un docente propone publicar en la cartelera del pasillo principal y en un grupo abierto de mensajería el listado nominal de estudiantes reprobados junto con una columna que indica quiénes tienen diagnóstico psicológico o acompañamiento de orientación.',
        ],
      },
      prompt:
        '¿Qué principio ético y jurídico impide ejecutar esa iniciativa?',
      options: [
        'La protección reforzada de datos personales sensibles de niños y adolescentes, la reserva de la historia psicosocial y la prohibición de prácticas pedagógicas que expongan al escarnio público.',
        'La restricción presupuestal del FSE que prohíbe imprimir listados en carteleras durante el primer semestre.',
        'La regla del Decreto 1290 que exige publicar los boletines únicamente en la página web de la Secretaría de Educación.',
        'La competencia exclusiva del personero estudiantil para autorizar qué diagnósticos clínicos pueden divulgarse en el pasillo.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'Los datos de salud y orientación psicológica de menores son datos sensibles sujetos a reserva estricta (Ley 1581 de 2012); además, la exposición pública vulnera la dignidad del estudiante.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: protege intimidad, dignidad y habeas data de menores.'},
          {optionIndex: 1, reason: 'Incorrecta: reduce un problema de derechos fundamentales a un trámite presupuestal.'},
          {optionIndex: 2, reason: 'Incorrecta: el Decreto 1290 jamás exige publicación abierta de boletines.'},
          {optionIndex: 3, reason: 'Incorrecta: nadie puede autorizar la divulgación pública no consentida de datos sensibles.'},
        ],
        competencyTested: 'Confidencialidad, ética del cuidado y habeas data escolar',
      },
    },
    {
      id: `PRM-SIT-CC-EQUIPO-${cargo.category}-${seed}`,
      familyId: 'FAM-CC-TRABAJO-COLEGIADO',
      axis: 'competencias_ciudadanas',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Resolución constructiva de desacuerdos en equipo docente',
      isParametric: true,
      normativeRef: 'Competencias Blandas · Liderazgo colaborativo y clima institucional',
      stimulus: {
        kind: 'caso_situacional',
        title: `Tensión entre docentes antiguos y recién vinculados por criterios de proyecto de área`,
        paragraphs: [
          'Al iniciar el año escolar, dos docentes recién nombrados por concurso proponen actualizar las rúbricas del proyecto transversal de lectura. Un docente de mayor antigüedad rechaza la propuesta frente al grupo diciendo que "los nuevos vienen a descalificar veinte años de experiencia" y amenaza con no entregar sus planeaciones si se modifica el formato histórico.',
        ],
      },
      prompt:
        'Desde un enfoque de comunicación asertiva y gestión constructiva del conflicto laboral, ¿cuál es la estrategia más efectiva para destrabar el trabajo del área?',
      options: [
        'Reconocer explícitamente los aciertos de la trayectoria acumulada, separar las personas del desacuerdo metodológico y convocar una mesa técnica para integrar lo valioso del formato previo con las mejoras basadas en evidencias de aprendizaje.',
        'Ignorar la postura del docente antiguo y aprobar las nuevas rúbricas por votación rápida para demostrar autoridad de la mayoría.',
        'Desistir de cualquier ajuste pedagógico durante todo el año para evitar incomodidades personales en las reuniones de área.',
        'Elevar de inmediato un informe disciplinario por insubordinación ante la oficina de control interno antes de dialogar sobre los criterios técnicos.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'La gestión colaborativa de conflictos interpersonales legitima la experiencia previa, desescala la defensa identitaria y reconduce la discusión hacia evidencias de aprendizaje y construcción compartida.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: combina asertividad, validación respetuosa y foco técnico en los estudiantes.'},
          {optionIndex: 1, reason: 'Incorrecta: profundiza la fractura relacional y boicotea la implementación real.'},
          {optionIndex: 2, reason: 'Incorrecta: sacrifica la mejora pedagógica por evitación pasiva del conflicto.'},
          {optionIndex: 3, reason: 'Incorrecta: escala punitivamente un desacuerdo profesional manejable por mediación.'},
        ],
        competencyTested: 'Comunicación asertiva, manejo de tensiones generacionales y colegialidad',
      },
    },
    {
      id: `PRM-SIT-CC-ETNIA-${cargo.category}-${seed}`,
      familyId: 'FAM-CC-INTERCULTURALIDAD',
      axis: 'competencias_ciudadanas',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Prevención de discriminación étnica y pedagogía intercultural',
      isParametric: true,
      normativeRef: 'Ley 1482 de 2011 · Cátedra de Estudios Afrocolombianos (Decreto 1122/98)',
      stimulus: {
        kind: 'caso_situacional',
        title: `Comentarios estigmatizantes y exclusión en actividades grupales (${cargo.shortTitle})`,
        paragraphs: [
          'En una clase de secundaria, varios estudiantes se niegan a integrar a un compañero afrodescendiente en su equipo de trabajo utilizando apodos raciales entre risas. Al ser llamado la atención, uno de los estudiantes responde que "es solo humor entre amigos y él no se molesta". El estudiante afectado guarda silencio y evita mirar al grupo.',
        ],
      },
      prompt:
        '¿Qué respuesta pedagógica y formativa resulta pertinente ante este hecho?',
      options: [
        'Intervenir con firmeza en el momento para detener la agresión verbal, explicar por qué la naturalización de estereotipos raciales configura discriminación (aunque se disfrace de humor), acompañar al afectado y activar acciones formativas e institucionales conforme al Manual de Convivencia.',
        'Aceptar la explicación de los estudiantes siempre que prometan no repetir los apodos cuando haya evaluaciones calificables.',
        'Pedir al estudiante afectado que cambie de salón para evitar nuevos roces con ese grupo de compañeros.',
        'Minimizar el episodio sugiriendo al estudiante afectado que aprenda a responder con bromas similares para integrarse.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'El silencio de la víctima nunca equivale a consentimiento; normalizar el racismo como "humor" reproduce violencia simbólica y exige intervención pedagógica inmediata más activación convivencial.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: protege la dignidad, desnaturaliza la microagresión y articula sanción formativa.'},
          {optionIndex: 1, reason: 'Incorrecta: tolera conductas discriminatorias.'},
          {optionIndex: 2, reason: 'Incorrecta: traslada el costo de la agresión a la víctima.'},
          {optionIndex: 3, reason: 'Incorrecta: fomenta escalamiento del conflicto y abandono institucional.'},
        ],
        competencyTested: 'Educación antirracista, lectura emocional y convivencia intercultural',
      },
    },
    {
      id: `PRM-SIT-CC-PADRES-${cargo.category}-${seed}`,
      familyId: 'FAM-CC-COMUNICACION-FAMILIAS',
      axis: 'competencias_ciudadanas',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Mediación asertiva ante reclamo airado de acudiente',
      isParametric: true,
      normativeRef: 'Competencias Blandas · Atención respetuosa y desescalamiento emocional',
      stimulus: {
        kind: 'caso_situacional',
        title: `Reclamo verbal agresivo de un acudiente en la puerta del aula`,
        paragraphs: [
          'Al finalizar la jornada, un padre de familia irrumpe alterado en el pasillo frente a varios estudiantes alzando la voz y acusando a la docente de "perseguir a su hijo" por una anotación en el observador. Exige que se borre el registro de inmediato antes de retirarse.',
        ],
      },
      prompt:
        '¿Cuál es la actuación profesional más adecuada para desescalar la situación y proteger el debido proceso?',
      options: [
        'Mantener un tono sereno y respetuoso, invitar al acudiente a dialogar en un espacio privado con presencia de coordinación u orientación para evitar exposición frente a estudiantes, escuchar sus argumentos y revisar las evidencias del observador conforme al conducto regular.',
        'Responder en el mismo volumen frente a los estudiantes para defender la autoridad docente y exigirle que abandone el colegio.',
        'Borrar inmediatamente la anotación del observador sin revisarla para evitar conflictos posteriores con la familia.',
        'Citar a los estudiantes del curso en el pasillo como testigos para someter a votación si el hijo del acudiente tuvo o no culpa.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'Desescalar el conflicto protege a los estudiantes presentes, traslada la conversación a un entorno institucional controlado y resuelve el reclamo con evidencias objetivas y conducto regular.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: combina autorregulación emocional, protección de menores y transparencia procedimental.'},
          {optionIndex: 1, reason: 'Incorrecta: escala la hostilidad frente a los estudiantes.'},
          {optionIndex: 2, reason: 'Incorrecta: cede bajo presión anulando la trazabilidad pedagógica.'},
          {optionIndex: 3, reason: 'Incorrecta: expone innecesariamente a menores a un conflicto adulto.'},
        ],
        competencyTested: 'Autorregulación emocional, manejo de crisis y comunicación con familias',
      },
    },
    {
      id: `PRM-SIT-CC-PERSONERO-${cargo.category}-${seed}`,
      familyId: 'FAM-CC-PARTICIPACION-ESTUDIANTIL',
      axis: 'competencias_ciudadanas',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Democracia escolar y rol del Personero Estudiantil',
      isParametric: true,
      normativeRef: 'Ley 115 de 1994 Art. 94 · Decreto 1075 · Gobierno Escolar',
      stimulus: {
        kind: 'caso_situacional',
        title: `Límites y garantías frente a solicitudes del Personero Estudiantil`,
        paragraphs: [
          'El personero estudiantil elegido democráticamente presenta un derecho de petición respetuoso solicitando revisar las condiciones sanitarias de los baños y el horario de uso de la biblioteca. Un integrante del equipo administrativo sugiere archivar la solicitud sin respuesta porque "los estudiantes menores de edad no pueden cuestionar decisiones administrativas".',
        ],
      },
      prompt:
        'Conforme a la Ley 115 de 1994 y la formación ciudadana, ¿cómo debe tramitarse la solicitud?',
      options: [
        'Dar respuesta formal, oportuna y motivada al personero estudiantil, reconociendo su mandato legal como promotor de derechos y deberes estudiantiles y articulando mejoras verificables dentro de las posibilidades del establecimiento.',
        'Declarar improcedente la petición hasta que sea radicada por un abogado o por al menos cincuenta padres de familia.',
        'Sancionar disciplinariamente al personero por exceder sus funciones al referirse a infraestructura escolar.',
        'Destituirlo del cargo mediante decisión unilateral de coordinación por generar inconformidad estudiantil.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'El Art. 94 de la Ley 115 encomienda al personero promover el cumplimiento de derechos y deberes y presentar solicitudes respetuosas ante directivos para proteger derechos estudiantiles.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: fortalece la cultura democrática escolar y respeta el marco legal.'},
          {optionIndex: 1, reason: 'Incorrecta: el derecho de petición (Art. 23 C.P.) aplica también a menores de edad.'},
          {optionIndex: 2, reason: 'Incorrecta: reprender la participación legítima contradice la formación ciudadana.'},
          {optionIndex: 3, reason: 'Incorrecta: vulnera la autonomía de la representación estudiantil.'},
        ],
        competencyTested: 'Ciudadanía democrática escolar y garantías de participación estudiantil',
      },
    },
    {
      id: `PRM-SIT-CC-ACOSO-DOC-${cargo.category}-${seed}`,
      familyId: 'FAM-CC-ETICA-TRATO-IGUAL',
      axis: 'competencias_ciudadanas',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Ética pública y neutralidad docente en evaluación',
      isParametric: true,
      normativeRef: 'Código General Disciplinario (Ley 1952/2019) · Estatuto Docente',
      stimulus: {
        kind: 'caso_situacional',
        title: `Oferta de obsequios costosos vinculada a recuperación académica`,
        paragraphs: [
          'Al cierre del cuarto período, el acudiente de un estudiante con tres asignaturas reprobadas entrega al docente un sobre con un bono de compra de alto valor "en agradecimiento anticipado por su comprensión para ayudar al joven a graduarse este año".',
        ],
      },
      prompt:
        '¿Cuál es la única conducta ética y jurídicamente íntegra por parte del servidor público docente?',
      options: [
        'Rehusar de inmediato el obsequio explicando con claridad que la evaluación académica responde exclusivamente a criterios pedagógicos del SIEE, dejar constancia escrita ante dirección y ofrecer el plan institucional de nivelación transparente.',
        'Recibir el bono únicamente si el estudiante entrega después un taller adicional para justificar formalmente la nota.',
        'Aceptar el obsequio sin modificar la calificación, guardando silencio para no incomodar al acudiente.',
        'Entregar el bono a la asociación de padres para destinarlo a la fiesta de graduación mientras aprueba al estudiante.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'Recibir dádivas o beneficios vinculados al ejercicio de funciones públicas constituye falta disciplinaria grave y posible conducta punible, quebrantando la imparcialidad evaluativa.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: preserva probidad pública, transparencia documental y debido proceso académico.'},
          {optionIndex: 1, reason: 'Incorrecta: encubre un intercambio ilícito bajo apariencia de taller.'},
          {optionIndex: 2, reason: 'Incorrecta: aceptar la dádiva ya compromete la probidad del servidor público.'},
          {optionIndex: 3, reason: 'Incorrecta: sigue constituyendo tráfico de favor evaluativo.'},
        ],
        competencyTested: 'Integridad del servidor público, probidad ética y transparencia evaluativa',
      },
    },
    {
      id: `PRM-SIT-CC-VIOLENCIA-GEN-${cargo.category}-${seed}`,
      familyId: 'FAM-CC-CONVIVENCIA-NOVIAZGO',
      axis: 'competencias_ciudadanas',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Detección de violencia en noviazgo adolescente',
      isParametric: true,
      normativeRef: 'Ley 1620 de 2013 · Ley 1257 de 2008 · Rutas de prevención de violencias',
      stimulus: {
        kind: 'caso_situacional',
        title: `Control coercitivo y agresiones entre pareja adolescente en institución media`,
        paragraphs: [
          'En grado décimo, un estudiante revisa diariamente el celular de su novia en los descansos, le prohíbe hablar con compañeros y la empuja contra la pared tras una discusión. Al intervenir un docente, ambos jóvenes aseguran que "es asunto privado de pareja y se arreglan solos".',
        ],
      },
      prompt:
        '¿Por qué no puede considerarse este episodio un asunto privado ajeno a la ruta institucional?',
      options: [
        'Porque la violencia física y psicológica basada en control vulnera la integridad personal dentro del ámbito escolar y obliga a activar protección, notificación a acudientes y ruta convivencial o externa según la gravedad de las lesiones o riesgo.',
        'Porque las relaciones afectivas entre estudiantes están prohibidas penalmente en todas las instituciones educativas públicas.',
        'Porque solo los mayores de dieciocho años pueden resolver conflictos de pareja mediante diálogo autónomo.',
        'Porque el Manual de Convivencia obliga a expulsar automáticamente a ambos estudiantes sin intervención de orientación escolar.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'La violencia física o psicológica no es un asunto privado ni conciliable bajo coacción; el establecimiento tiene deber de garantía y protección mediante orientación y ruta Ley 1620 / sector salud o comisaría si hay riesgo.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: desmonta la naturalización de la violencia de pareja y activa protección.'},
          {optionIndex: 1, reason: 'Incorrecta: afirmación falsa; el problema no es el noviazgo sino la violencia y coerción.'},
          {optionIndex: 2, reason: 'Incorrecta: el criterio es la presencia de violencia/coerción, no la mayoría de edad.'},
          {optionIndex: 3, reason: 'Incorrecta: revictimiza a la estudiante agredida y omite el debido proceso.'},
        ],
        competencyTested: 'Prevención de violencias basadas en género y activación de protección',
      },
    },
    {
      id: `PRM-SIT-CC-MIGRANTE-${cargo.category}-${seed}`,
      familyId: 'FAM-CC-ESTUDIANTE-MIGRANTE',
      axis: 'competencias_ciudadanas',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Derecho a la educación de niñez migrante sin documentos apostillados',
      isParametric: true,
      normativeRef: 'Circular Conjunta MEN-Migración Colombia 016 de 2018 · Decreto 1075',
      stimulus: {
        kind: 'caso_situacional',
        title: `Solicitud de cupo escolar para menor migrante sin certificados apostillados`,
        paragraphs: [
          'Una familia migrante recién llegada al municipio solicita matrícula para su hijo de diez años. No cuenta aún con certificados escolares apostillados ni documento de identidad colombiano vigente, por lo que en secretaría planean rechazar la inscripción hasta que regularicen su estatus migratorio.',
        ],
      },
      prompt:
        '¿Qué criterio normativo rige el acceso al servicio educativo público para niños, niñas y adolescentes migrantes?',
      options: [
        'El derecho a la educación prevalece sobre trámites migratorios o apostillas: se debe garantizar matrícula oportuna, asignar código de identificación provisional en SIMAT y realizar validación o ubicación por grado mediante evaluación pedagógica.',
        'Solo es posible matricular al estudiante en calidad de asistente oyente sin derecho a boletines ni registro en SIMAT.',
        'El colegio debe exigir primero visa de residente y certificados apostillados por cancillería antes de permitir el ingreso al aula.',
        'La obligación educativa para menores migrantes aplica únicamente en establecimientos privados mediante convenio.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'La normatividad colombiana (Circular 016 de 2018 MEN–Migración y Decreto 1075) garantiza acceso sin discriminación a NNA migrantes con registro provisional en SIMAT y validación pedagógica.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: asegura el interés superior del niño y la continuidad educativa.'},
          {optionIndex: 1, reason: 'Incorrecta: la figura de "oyente" sin reconocimiento formal vulnera la trayectoria educativa.'},
          {optionIndex: 2, reason: 'Incorrecta: condicionar matrícula a apostillas o estatus migratorio es contrario a la norma.'},
          {optionIndex: 3, reason: 'Incorrecta: la educación oficial gratuita cubre a todos los NNA en el territorio.'},
        ],
        competencyTested: 'Garantía universal del derecho a la educación e inclusión territorial',
      },
    },
    {
      id: `PRM-SIT-CC-SUSTANCIAS-${cargo.category}-${seed}`,
      familyId: 'FAM-CC-CONSUMO-SPA',
      axis: 'competencias_ciudadanas',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Manejo preventivo y de salud ante consumo de SPA en adolescentes',
      isParametric: true,
      normativeRef: 'Ley 1620 de 2013 · Ley 1566 de 2012 (Salud pública) · Protocolos SPA',
      stimulus: {
        kind: 'caso_situacional',
        title: `Detección de consumo personal de sustancia psicoactiva en estudiante de noveno`,
        paragraphs: [
          'Un docente orientador identifica que un estudiante de catorce años presenta síntomas de intoxicación leve en el colegio y reconoce estar consumiendo sustancias psicoactivas por problemas familiares. Un integrante del equipo propone llamar de inmediato a la policía para judicializarlo y expulsarlo "como ejemplo disuasivo para el resto del bachillerato".',
        ],
      },
      prompt:
        '¿Qué enfoque normativo y pedagógico debe primar ante un caso de consumo personal en un menor de edad?',
      options: [
        'Abordar el caso con enfoque de salud pública y protección integral: prestar atención prioritaria de salud si hay riesgo agudo, informar con reserva a acudientes, activar remisión a EPS/entidad de salud y acompañar pedagógicamente su permanencia sin estigmatización punitiva.',
        'Exhibir al estudiante en formación general como advertencia disciplinaria y cancelar su matrícula de inmediato.',
        'Guardar silencio absoluto ante los padres y la EPS para no afectar la confianza interpersonal del estudiante.',
        'Exigir pruebas toxicológicas semanales costeadas por la familia como requisito para dejarlo presentar evaluaciones.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'La Ley 1566 de 2012 y los lineamientos de convivencia tratan el consumo en menores como asunto de salud pública y protección, no de criminalización o expulsión ejemplarizante (sin perjuicio de reportar redes de microtráfico si existieran).',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: prioriza salud, corresponsabilidad familiar y permanencia escolar.'},
          {optionIndex: 1, reason: 'Incorrecta: estigmatiza y expulsa al menor agravando su vulnerabilidad.'},
          {optionIndex: 2, reason: 'Incorrecta: al tratarse de un menor en riesgo, los acudientes y el sector salud deben activarse.'},
          {optionIndex: 3, reason: 'Incorrecta: impone cargas ilegales y condiciona el derecho a la educación.'},
        ],
        competencyTested: 'Enfoque de salud pública, corresponsabilidad y prevención escolar',
      },
    },
    {
      id: `PRM-SIT-CC-LIDERAZGO-${cargo.category}-${seed}`,
      familyId: 'FAM-CC-CLIMA-ESCUCHA',
      axis: 'competencias_ciudadanas',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Liderazgo empático y manejo de desgaste docente',
      isParametric: true,
      normativeRef: 'Competencias Blandas · Clima organizacional y cuidado de equipos',
      stimulus: {
        kind: 'caso_situacional',
        title: `Sobrecarga emocional y descenso en participación de un colega`,
        paragraphs: [
          'A mitad de año, una docente tradicionalmente comprometida comienza a llegar silenciosa, se aísla en la sala de profesores y responde con irritabilidad ante nuevas comisiones administrativas. Algunos compañeros comentan en pasillos que "perdió la vocación" y sugieren asignarle las tareas operativas que nadie quiere para que "reaccione".',
        ],
      },
      prompt:
        'Desde una ética del cuidado y competencia socioemocional en comunidades educativas, ¿qué acción favorece el bienestar del equipo y la calidad institucional?',
      options: [
        'Promover un acercamiento confidencial y empático para escuchar qué factores laborales o personales generan sobrecarga, redistribuir cargas operativas equitativamente y orientar apoyos institucionales de bienestar laboral cuando corresponda.',
        'Confirmar los rumores de pasillo asignándole más turnos de vigilancia disciplinaria como medida correctiva.',
        'Exponer su irritabilidad públicamente en la reunión general de profesores para someterla a crítica colectiva.',
        'Excluirla de toda comunicación del área hasta que recupere por sí sola el entusiasmo inicial.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'El liderazgo socioemocional evita juicios estigmatizantes, indaga con respeto posibles signos de desgaste profesional (burnout) y busca soluciones organizacionales justas.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: fortalece el clima laboral y previene el deterioro del servicio educativo.'},
          {optionIndex: 1, reason: 'Incorrecta: sobrecargar punitivamente agrava el desgaste.'},
          {optionIndex: 2, reason: 'Incorrecta: vulnera la dignidad profesional y destruye la confianza del equipo.'},
          {optionIndex: 3, reason: 'Incorrecta: profundiza el aislamiento laboral.'},
        ],
        competencyTested: 'Inteligencia socioemocional, clima institucional y ética colegiada',
      },
    },
    {
      id: `PRM-SIT-CC-AUTISMO-${cargo.category}-${seed}`,
      familyId: 'FAM-CC-AJUSTE-CONVIVENCIAL',
      axis: 'competencias_ciudadanas',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Comprensión de crisis sensoriales frente a indisciplina',
      isParametric: true,
      normativeRef: 'Decreto 1421 de 2017 · Ley 1620 (Enfoque diferencial)',
      stimulus: {
        kind: 'caso_situacional',
        title: `Sobrecarga sensorial en acto cívico masivo (${cargo.shortTitle})`,
        paragraphs: [
          'Durante una izada de bandera con alto volumen de sonido y aglomeración en el patio, un estudiante diagnosticado con hipersensibilidad auditiva se tapa los oídos, grita y sale corriendo hacia un rincón tranquilo. Un docente propone anotarlo por "falta grave de respeto a los símbolos patrios y desobediencia".',
        ],
      },
      prompt:
        '¿Qué criterio pedagógico y normativo debe orientar la interpretación y manejo del episodio?',
      options: [
        'Reconocer que la reacción responde a una barrera sensorial involuntaria y no a un acto deliberado de indisciplina; brindar regulación tranquila en un espacio de baja estimulación e incorporar ajustes previos en los actos masivos.',
        'Mantener la anotación por falta grave para enseñar al estudiante que debe tolerar el ruido sin excepciones.',
        'Prohibir al estudiante asistir a cualquier actividad escolar durante los días de celebraciones institucionales.',
        'Obligarlo a permanecer frente a los parlantes acompañado de dos monitores de convivencia.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'El enfoque diferencial exige distinguir conductas intencionales de respuestas neurodivergentes ante entornos sensorialmente hostiles, ajustando el ambiente para garantizar participación digna.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: elimina la barrera ambiental y evita sancionar una condición neurobiológica.'},
          {optionIndex: 1, reason: 'Incorrecta: castiga una respuesta involuntaria de sobrecarga sensorial.'},
          {optionIndex: 2, reason: 'Incorrecta: excluye al estudiante en lugar de ajustar el entorno.'},
          {optionIndex: 3, reason: 'Incorrecta: intensifica el malestar sensorial y puede agravar la crisis.'},
        ],
        competencyTested: 'Enfoque diferencial convivencial y comprensión de barreras sensoriales',
      },
    },
    {
      id: `PRM-SIT-CC-REDES-DOC-${cargo.category}-${seed}`,
      familyId: 'FAM-CC-IDENTIDAD-DIGITAL',
      axis: 'competencias_ciudadanas',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Uso responsable de imagen de menores en redes institucionales',
      isParametric: true,
      normativeRef: 'Ley 1098 de 2006 Art. 47 · Ley 1581 de 2012 (Imagen de menores)',
      stimulus: {
        kind: 'caso_situacional',
        title: `Publicación de fotografías de estudiantes en cuentas personales del docente`,
        paragraphs: [
          'Para mostrar el dinamismo de sus clases de ciencias, un docente graba videos en primer plano de sus estudiantes de primaria durante una práctica y los sube semanalmente a su perfil público personal de redes sociales monetizadas, sin haber solicitado autorización escrita de los padres de familia.',
        ],
      },
      prompt:
        '¿Qué reparo jurídico y ético amerita esta práctica?',
      options: [
        'La imagen y voz de los niños y adolescentes son datos protegidos cuyo uso requiere autorización expresa e informada de sus representantes legales y finalidad estrictamente institucional, evitando exposición en cuentas personales o comerciales.',
        'No existe reparo alguno mientras los estudiantes sonrían en el video y la clase corresponda al horario oficial.',
        'Basta con pedir autorización verbal a los estudiantes de primaria al iniciar el año lectivo.',
        'Solo está prohibido publicar videos cuando los estudiantes obtienen calificaciones bajas en la actividad grabada.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'El Código de Infancia y Adolescencia y la Ley 1581 prohíben divulgar la imagen de menores sin consentimiento expreso de representantes legales, especialmente en perfiles personales o con fines de visibilidad individual.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: protege imagen, identidad y datos de menores frente a exposición digital.'},
          {optionIndex: 1, reason: 'Incorrecta: desconoce la titularidad legal del consentimiento sobre imagen de NNA.'},
          {optionIndex: 2, reason: 'Incorrecta: los menores de primaria no otorgan consentimiento válido para difusión pública.'},
          {optionIndex: 3, reason: 'Incorrecta: el estándar aplica independientemente del desempeño mostrado.'},
        ],
        competencyTested: 'Protección de identidad digital de menores y ética docente en redes',
      },
    },
    {
      id: `PRM-SIT-CC-SUICIDIO-${cargo.category}-${seed}`,
      familyId: 'FAM-CC-ALERTA-SALUD-MENTAL',
      axis: 'competencias_ciudadanas',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Actuación urgente ante ideación suicida manifestada por estudiante',
      isParametric: true,
      normativeRef: 'Ley 1616 de 2013 (Salud Mental) · Ley 1620 · Ruta de urgencia vital',
      stimulus: {
        kind: 'caso_situacional',
        title: `Señales explícitas de riesgo de autoagresión en diario de clase`,
        paragraphs: [
          'Al revisar un cuaderno de lengua castellana, la docente lee una nota escrita esa mañana donde un estudiante de noveno expresa cansancio de vivir y describe cómo planea hacerse daño al llegar a su casa. El estudiante pide confidencialidad si la docente llega a leer el texto.',
        ],
      },
      prompt:
        'Ante un riesgo vital inminente, ¿cuál es el deber ético y legal prioritario del docente?',
      options: [
        'Mantener acompañamiento continuo sin dejar solo al estudiante, activar de forma inmediata a orientación escolar y rectoría, informar con urgencia y contención a la familia y remitir prioritariamente a urgencias de salud mental (EPS / línea de emergencia), pues la protección de la vida prima sobre el secreto solicitado.',
        'Respetar la petición de confidencialidad y esperar quince días para observar si el estado de ánimo del joven mejora espontáneamente.',
        'Devolver el cuaderno con una nota motivacional escrita en rojo sin avisar a orientación ni a la familia.',
        'Reunir a todo el salón para pedirles que vigilen al compañero durante los descansos.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'Cuando existe riesgo para la vida o integridad de un menor, el deber de protección prevalece absolutamente sobre la confidencialidad; se requiere acompañamiento sin dejar solo al estudiante y activación urgente de familia y red de salud.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: aplica protocolo de emergencia vital y articulación intersectorial inmediata.'},
          {optionIndex: 1, reason: 'Incorrecta: la omisión ante riesgo vital pone en peligro directo la vida del estudiante.'},
          {optionIndex: 2, reason: 'Incorrecta: respuesta insuficiente frente a ideación con plan.'},
          {optionIndex: 3, reason: 'Incorrecta: expone al joven y traslada responsabilidad clínica a pares.'},
        ],
        competencyTested: 'Priorización de la vida, límites del secreto y ruta urgente de salud mental',
      },
    },
    {
      id: `PRM-SIT-CC-BULLYING-T2-${cargo.category}-${seed}`,
      familyId: 'FAM-CC-ACOSO-OBSERVADOR',
      axis: 'competencias_ciudadanas',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Rol de observadores y diferenciación Tipo I vs Tipo II',
      isParametric: true,
      normativeRef: 'Decreto 1965 de 2013 Arts. 40–43 · Convivencia Escolar',
      stimulus: {
        kind: 'caso_situacional',
        title: `Escalamiento de burlas reiteradas y exclusión en descanso escolar`,
        paragraphs: [
          'Durante más de un mes, tres estudiantes esconden diariamente la lonchera de un compañero de sexto grado, lo empujan al salir y graban sus reacciones de llanto sin que haya lesiones graves que generen incapacidad médica. El caso se manejó dos veces como "discusión pasajera entre niños", pero persiste.',
        ],
      },
      prompt:
        '¿Por qué este patrón ya no corresponde a una Situación Tipo I sino a Situación Tipo II?',
      options: [
        'Porque presenta agresión repetida y sistemática con asimetría de poder (acoso escolar) que no generó incapacidad, exigiendo activar protocolo Tipo II con registro formal, medidas de protección, atención a familia y seguimiento del Comité Escolar de Convivencia.',
        'Porque las Situaciones Tipo I solo ocurren entre estudiantes de grados décimo y undécimo.',
        'Porque cualquier agresión física sin fractura ósea constituye automáticamente un delito penal Tipo III.',
        'Porque el hecho de grabar en video convierte el caso en un conflicto exclusivamente administrativo del FSE.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'El Decreto 1965 clasifica como Tipo II las situaciones de agresión escolar, acoso (bullying) y ciberacoso que no revistan las características de la comisión de un delito y que se presenten de manera repetida o sistemática, o causen daños al cuerpo o salud sin generar incapacidad.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: aplica con precisión los criterios legales de clasificación Tipo II.'},
          {optionIndex: 1, reason: 'Incorrecta: la tipología no depende del grado escolar.'},
          {optionIndex: 2, reason: 'Incorrecta: las Tipo III implican presunto delito; aquí el criterio definitorio es acoso sistemático sin incapacidad.'},
          {optionIndex: 3, reason: 'Incorrecta: el FSE administra recursos financieros, no protocolos de acoso.'},
        ],
        competencyTested: 'Clasificación normativa precisa de situaciones convivenciales',
      },
    },
    {
      id: `PRM-SIT-PG-1278-PERIODO-${cargo.category}-${seed}`,
      familyId: 'FAM-PG-PERIODO-PRUEBA',
      axis: 'pedagogia_gestion',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Régimen de vinculación y período de prueba (Decreto 1278)',
      isParametric: true,
      normativeRef: 'Decreto Ley 1278 de 2002 Art. 12 y Art. 31 · Decreto 1075',
      stimulus: {
        kind: 'caso_situacional',
        title: `Condiciones para superar el período de prueba del docente nuevo (${cargo.shortTitle})`,
        paragraphs: [
          'Un profesional ganador del concurso público de méritos se posesiona en período de prueba al inicio del año académico. Al cierre del año escolar, tras haber laborado más de cuatro meses efectivos en el cargo, consulta cuáles son los requisitos legales para obtener inscripción o actualización en el Escalafón Docente.',
        ],
      },
      prompt:
        'De acuerdo con el Decreto Ley 1278 de 2002, ¿qué condición es indispensable para superar el período de prueba?',
      options: [
        'Obtener calificación satisfactoria igual o superior al 60% en la evaluación de desempeño y competencias realizada por el rector o director rural al finalizar el año académico, habiendo servido al menos cuatro meses continuos o discontinuos en el respectivo año.',
        'Aprobar únicamente una entrevista oral ante la Junta Departamental de Educación sin evaluación de desempeño en el establecimiento.',
        'Cumplir dos años calendario continuos independientemente de la calificación obtenida en su gestión pedagógica.',
        'Presentar un título de maestría antes de completar los primeros noventa días de posesión.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'Según los artículos 12 y 31 del Decreto 1278, el docente o directivo en período de prueba es evaluado al término de cada año académico (mínimo 4 meses de servicio) y adquiere derechos de carrera al obtener al menos 60% en dicha evaluación.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: recoge el término mínimo de servicio y el umbral del 60% del Decreto 1278.'},
          {optionIndex: 1, reason: 'Incorrecta: el procedimiento es la evaluación anual de desempeño en la IE.'},
          {optionIndex: 2, reason: 'Incorrecta: la evaluación es anual al término del año lectivo (no dos años automáticos).'},
          {optionIndex: 3, reason: 'Incorrecta: el título de maestría incide en nivel salarial posterior (3A/3M), no como requisito para superar período de prueba.'},
        ],
        competencyTested: 'Dominio normativo del Estatuto de Profesionalización Docente (Decreto 1278)',
      },
    },
    {
      id: `PRM-SIT-PG-1290-PROMOCION-${cargo.category}-${seed}`,
      familyId: 'FAM-PG-PROMOCION-ANTICIPADA',
      axis: 'pedagogia_gestion',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Promoción anticipada de grado (Decreto 1290 de 2009)',
      isParametric: true,
      normativeRef: 'Decreto 1290 de 2009 Art. 7 · Decreto 1075 Art. 2.3.3.3.3.7',
      stimulus: {
        kind: 'caso_situacional',
        title: `Trámite de promoción anticipada durante el primer período académico`,
        paragraphs: [
          'Durante las primeras seis semanas del año lectivo, un estudiante que reprobó el grado anterior demuestra un rendimiento superior en todas las áreas del plan de estudios vigente, y tanto sus docentes como su acudiente solicitan estudiar su promoción anticipada al grado siguiente.',
        ],
      },
      prompt:
        'Conforme al artículo 7 del Decreto 1290 de 2009, ¿qué órgano institucional tiene la competencia para recomendar y formalizar la decisión?',
      options: [
        'Durante el primer período del año escolar, el Consejo Académico (previo consentimiento de los padres de familia) recomienda ante el Consejo Directivo la promoción anticipada al grado siguiente cuando el estudiante demuestre rendimiento superior; si es aprobada, se consigna en acta y registro escolar.',
        'El docente titular de aula expide autónomamente la resolución de promoción anticipada en cualquier mes del cuarto período.',
        'La promoción anticipada está prohibida por ley para estudiantes que hayan reprobado el grado inmediatamente anterior.',
        'La Secretaría de Educación municipal realiza un examen externo único y ordena el cambio sin intervención del Consejo Académico ni Directivo.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'El Art. 7 del Decreto 1290 regula explícitamente la promoción anticipada durante el primer período académico por recomendación del Consejo Académico (con consentimiento familiar) y aprobación del Consejo Directivo, aplicando tanto a estudiantes excepcionales como a no promovidos el año previo.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: describe la ruta orgánica, temporalidad y consentimiento exactos del Decreto 1290.'},
          {optionIndex: 1, reason: 'Incorrecta: un docente individual no decide promoción anticipada ni se hace en cuarto período.'},
          {optionIndex: 2, reason: 'Incorrecta: el Art. 7 exige expresamente que los establecimientos adopten criterios para facilitar la promoción de quienes no fueron promovidos el año anterior.'},
          {optionIndex: 3, reason: 'Incorrecta: es una competencia autónoma del establecimiento en su SIEE.'},
        ],
        competencyTested: 'Aplicación procedimental del Decreto 1290 sobre promoción anticipada',
      },
    },
    {
      id: `PRM-SIT-PG-1850-JORNADA-${cargo.category}-${seed}`,
      familyId: 'FAM-PG-ASIGNACION-ACADEMICA',
      axis: 'pedagogia_gestion',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Jornada escolar y asignación académica semanal (Decreto 1850 / 1075)',
      isParametric: true,
      normativeRef: 'Decreto 1850 de 2002 · Decreto 1075 (Jornada laboral y asignación académica)',
      stimulus: {
        kind: 'caso_situacional',
        title: `Distribución de horas efectivas de clase y jornada laboral docente`,
        paragraphs: [
          'Al organizar el horario de básica secundaria y media al inicio del año, un coordinador propone asignar 28 horas semanales efectivas de clase frente a grupo a un docente de tiempo completo de matemáticas, argumentando que "las 8 horas diarias de jornada laboral permiten cubrir todas las horas de clase necesarias sin contratar horas extras".',
        ],
      },
      prompt:
        'A la luz del Decreto 1850 de 2002 (compilado en el Decreto 1075 de 2015), ¿cuál es el parámetro normativo de asignación académica semanal para docentes de básica secundaria y media?',
      options: [
        'La asignación académica ordinaria es de veintidós (22) horas semanales efectivas de 60 minutos en básica secundaria y media (20 horas en preescolar y 25 horas en primaria); el resto de la jornada laboral de 8 horas diarias se dedica a actividades curriculares complementarias, atención a familias, planeación y evaluación.',
        'La asignación académica ordinaria es de treinta (30) horas semanales de clase directa frente a grupo para todos los niveles desde preescolar hasta media.',
        'No existe límite normativo de asignación académica mientras no se superen las 48 horas semanales totales.',
        'El rector puede elevar unilateralmente la asignación a 28 horas ordinarias siempre que reduzca a 40 minutos la duración de cada período de clase.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'El Decreto 1850 (compilado en Decreto 1075) fija la asignación académica semanal en 20 horas para preescolar, 25 para primaria y 22 horas efectivas de 60 minutos para básica secundaria y media, dentro de 6 horas de permanencia en IE y 2 horas complementarias.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: distingue con rigor asignación académica directa frente a actividades curriculares complementarias.'},
          {optionIndex: 1, reason: 'Incorrecta: desconoce los topes diferenciados por nivel del Decreto 1850.'},
          {optionIndex: 2, reason: 'Incorrecta: confunde jornada laboral general con asignación académica docente.'},
          {optionIndex: 3, reason: 'Incorrecta: los topes se miden en tiempo efectivo equivalente de 60 minutos semanales.'},
        ],
        competencyTested: 'Regulación de jornada laboral y asignación académica docente',
      },
    },
    {
      id: `PRM-SIT-PG-GUIA34-AUTO-${cargo.category}-${seed}`,
      familyId: 'FAM-PG-GUIA34-PMI',
      axis: 'pedagogia_gestion',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Autoevaluación institucional y Plan de Mejoramiento (Guía 34 MEN)',
      isParametric: true,
      normativeRef: 'Guía 34 MEN · Ruta de Mejoramiento Institucional (Áreas de Gestión)',
      stimulus: {
        kind: 'caso_situacional',
        title: `Articulación entre autoevaluación institucional y Plan de Mejoramiento (PMI)`,
        paragraphs: [
          'Un equipo directivo redacta el Plan de Mejoramiento Institucional (PMI) copiando las metas del año anterior sin revisar los resultados de la autoevaluación anual ni analizar las cuatro áreas de gestión, argumentando que "lo urgente es subir el archivo a la Secretaría de Educación antes del plazo".',
        ],
      },
      prompt:
        'Según la metodología de la Guía 34 del MEN, ¿qué error estructural invalida ese PMI?',
      options: [
        'Desconocer que el PMI debe formularse a partir de las debilidades y oportunidades identificadas en la autoevaluación institucional de las cuatro áreas de gestión (directiva, académica, administrativa-financiera y comunitaria), definiendo objetivos, metas verificables, indicadores y responsables.',
        'Incluir metas en el área de gestión académica cuando la Guía 34 únicamente evalúa la gestión financiera del FSE.',
        'Participar con docentes y padres en la autoevaluación, dado que el PMI es un documento reservado exclusivamente para el rector.',
        'Definir metas medibles a tres años en lugar de limitarse a actividades recreativas trimestrales.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'La ruta de la Guía 34 consta de tres etapas articuladas: autoevaluación institucional (4 áreas de gestión), elaboración del PMI sobre los hallazgos críticos priorizados y seguimiento periódico de metas e indicadores.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: sintetiza las cuatro áreas de gestión y el vínculo causal autoevaluación–PMI.'},
          {optionIndex: 1, reason: 'Incorrecta: la gestión académica es el núcleo misional de la Guía 34.'},
          {optionIndex: 2, reason: 'Incorrecta: la autoevaluación institucional es participativa por esencia.'},
          {optionIndex: 3, reason: 'Incorrecta: el PMI requiere precisamente horizonte estratégico de mediano plazo con metas medibles.'},
        ],
        competencyTested: 'Gestión estratégica escolar y ruta de mejoramiento institucional (Guía 34)',
      },
    },
    {
      id: `PRM-SIT-PG-3842-FUNC-${cargo.category}-${seed}`,
      familyId: 'FAM-PG-RES003842',
      axis: 'pedagogia_gestion',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Manual de Funciones y Competencias (Resolución 003842 de 2022)',
      isParametric: true,
      normativeRef: 'Resolución 003842 de 2022 (MEN) · Manual de Funciones Docentes y Directivos',
      stimulus: {
        kind: 'caso_situacional',
        title: `Naturaleza de las competencias comportamentales en el perfil docente actual`,
        paragraphs: [
          'Al revisar los referentes de la convocatoria CNSC para preparar su equipo docente, un aspirante sostiene que la Resolución 003842 de 2022 solo regula los títulos académicos habilitantes para cada área y no define competencias funcionales ni comportamentales para el ejercicio del cargo.',
        ],
      },
      prompt:
        '¿Qué precisión normativa corrige esa afirmación respecto a la Resolución 003842 de 2022?',
      options: [
        'La Resolución 003842 de 2022 adopta el Manual de Funciones, Requisitos y Competencias para cargos de directivos docentes y docentes, articulando propósito principal, funciones esenciales, competencias funcionales (por áreas de gestión) y competencias comportamentales evaluables en concurso y desempeño.',
        'La Resolución 003842 de 2022 derogó el Decreto Ley 1278 y eliminó la prueba psicotécnica del concurso de méritos.',
        'La Resolución 003842 de 2022 aplica exclusivamente a rectores de establecimientos privados no certificados.',
        'La Resolución 003842 de 2022 sustituyó el Proyecto Educativo Institucional por un currículo único nacional obligatorio.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'La Resolución 003842 de 2022 es la norma estructural vigente del MEN que define funciones, requisitos de formación y competencias funcionales/comportamentales para directivos docentes, docentes de aula y orientadores del sistema oficial.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: describe fielmente el objeto y estructura de la Resolución 003842 de 2022.'},
          {optionIndex: 1, reason: 'Incorrecta: el Decreto 1278 sigue vigente y la prueba psicotécnica continúa en los concursos.'},
          {optionIndex: 2, reason: 'Incorrecta: rige los cargos oficiales bajo el sistema especial de carrera docente.'},
          {optionIndex: 3, reason: 'Incorrecta: respeta la autonomía escolar del PEI (Art. 77 Ley 115).'},
        ],
        competencyTested: 'Conocimiento del Manual de Funciones y Competencias (Res. 003842 de 2022)',
      },
    },
    {
      id: `PRM-SIT-PG-PEI-AUT-${cargo.category}-${seed}`,
      familyId: 'FAM-PG-AUTONOMIA-CURRICULAR',
      axis: 'pedagogia_gestion',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Autonomía escolar y áreas obligatorias (Ley 115 Arts. 23 y 77)',
      isParametric: true,
      normativeRef: 'Ley 115 de 1994 Arts. 23, 31 y 77 · Autonomía curricular',
      stimulus: {
        kind: 'caso_situacional',
        title: `Rediseño del plan de estudios en el marco de la autonomía institucional`,
        paragraphs: [
          'En la actualización anual del PEI, un establecimiento decide fortalecer un proyecto interdisciplinario ambiental y suprimir por completo del plan de estudios de básica secundaria la enseñanza de Ciencias Sociales y Educación Artística para reasignar todo ese tiempo a Matemáticas y Tecnología.',
        ],
      },
      prompt:
        'A la luz de la autonomía escolar consagrada en la Ley 115 de 1994, ¿es jurídicamente viable suprimir dichas áreas obligatorias?',
      options: [
        'No: la autonomía escolar del artículo 77 permite organizar áreas, introducir asignaturas optativas y adaptar métodos al contexto, pero exige garantizar el desarrollo de todas las áreas obligatorias y fundamentales establecidas en los artículos 23 y 31 de la Ley 115.',
        'Sí: el Consejo Directivo puede suprimir cualquier área obligatoria del artículo 23 si obtiene mayoría simple en votación estudiantil.',
        'Sí: la autonomía escolar significa que cada colegio escoge libremente solo tres áreas de conocimiento para certificar la educación básica.',
        'No: únicamente el Congreso de la República puede autorizar proyectos pedagógicos transversales dentro del PEI.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'El Art. 77 de la Ley 115 otorga autonomía para organizar las áreas fundamentales, adaptar contenidos y definir optativas, pero dentro de los lineamientos del MEN y respetando las áreas obligatorias (mínimo 80% del plan de estudios).',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: delimita el alcance y límite legal de la autonomía curricular.'},
          {optionIndex: 1, reason: 'Incorrecta: el Consejo Directivo no puede derogar normas legales de áreas obligatorias.'},
          {optionIndex: 2, reason: 'Incorrecta: confunde autonomía pedagógica con supresión de formación integral.'},
          {optionIndex: 3, reason: 'Incorrecta: los proyectos transversales sí se formulan autónomamente en el PEI.'},
        ],
        competencyTested: 'Alcance y límites legales de la autonomía escolar en la Ley 115',
      },
    },
    {
      id: `PRM-SIT-PG-1290-ESCALA-${cargo.category}-${seed}`,
      familyId: 'FAM-PG-ESCALA-NACIONAL',
      axis: 'pedagogia_gestion',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Equivalencia obligatoria con la Escala de Valoración Nacional (Decreto 1290)',
      isParametric: true,
      normativeRef: 'Decreto 1290 de 2009 Art. 5 · Escala de Valoración Nacional',
      stimulus: {
        kind: 'caso_situacional',
        title: `Adopción de escala institucional y reportes de transferencia estudiantil`,
        paragraphs: [
          'Un colegio adopta en su SIEE una escala institucional propia de letras (M, R, B, E) y se niega a entregar equivalencia con la escala nacional cuando un estudiante solicita traslado a otra ciudad, argumentando que el Decreto 1290 eliminó por completo las categorías nacionales unificadas.',
        ],
      },
      prompt:
        '¿Qué establece exactamente el artículo 5 del Decreto 1290 de 2009 respecto a las escalas de valoración?',
      options: [
        'Cada establecimiento define autónomamente su escala institucional en el SIEE, pero debe expresar obligatoriamente su equivalencia con la Escala de Valoración Nacional: Desempeño Superior, Desempeño Alto, Desempeño Básico y Desempeño Bajo para garantizar movilidad en todo el país.',
        'El Decreto 1290 impone una escala numérica única obligatoria de 1,0 a 5,0 en todo el territorio nacional sin permitir letras ni conceptos.',
        'Cada institución puede usar su escala propia sin declarar equivalencia nacional cuando el traslado sea entre departamentos distintos.',
        'La Escala de Valoración Nacional consta únicamente de dos niveles: Aprobado y Reprobado.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'El Art. 5 del Decreto 1290 protege la autonomía de la escala institucional (numérica, letras o conceptos), pero exige correspondencia explícita con los cuatro desempeños nacionales (Superior, Alto, Básico y Bajo) para facilitar movilidad estudiantil.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: integra autonomía institucional y portabilidad nacional de certificados.'},
          {optionIndex: 1, reason: 'Incorrecta: precisamente el Decreto 1290 permitió escalas propias con equivalencia nacional.'},
          {optionIndex: 2, reason: 'Incorrecta: la equivalencia en certificados aplica en todo el territorio nacional.'},
          {optionIndex: 3, reason: 'Incorrecta: son cuatro niveles definidos expresamente en el Art. 5.'},
        ],
        competencyTested: 'Reglas de equivalencia evaluativa y movilidad escolar (Decreto 1290)',
      },
    },
    {
      id: `PRM-SIT-PG-EVAL-FORM-${cargo.category}-${seed}`,
      familyId: 'FAM-PG-EVALUACION-FORMATIVA',
      axis: 'pedagogia_gestion',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Coherencia entre evaluación formativa y retroalimentación oportuna',
      isParametric: true,
      normativeRef: 'Decreto 1290 de 2009 Art. 3 · Propósitos de la evaluación del aprendizaje',
      stimulus: {
        kind: 'caso_situacional',
        title: `Devolución tardía de trabajos y ausencia de criterios previos (${cargo.shortTitle})`,
        paragraphs: [
          'Un docente aplica un examen escrito al final de cada período sin socializar previamente los criterios de desempeño, no devuelve los exámenes corregidos para evitar reclamos sobre las notas y publica únicamente el promedio final en la última semana del bimestre.',
        ],
      },
      prompt:
        'Desde los propósitos pedagógicos de la evaluación en el Decreto 1290, ¿qué deficiencia crítica presenta esta práctica?',
      options: [
        'Convierte la evaluación en un veredicto opaco y terminal al negar criterios claros previos y retroalimentación oportuna que permitan al estudiante identificar fortalezas, debilidades y reorientar su aprendizaje a tiempo.',
        'Incumple la norma porque el Decreto 1290 prohíbe aplicar exámenes escritos en cualquier grado escolar.',
        'Falla únicamente porque los promedios deben publicarse al finalizar el año completo y no por bimestres.',
        'Vulnera la autonomía docente al exigir demasiados informes cualitativos durante las clases.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'El Art. 3 del Decreto 1290 define como propósitos identificar características personales, ritmos y estilos de aprendizaje para proporcionar información básica que consolide o reoriente los procesos educativos; sin criterios transparentes ni devolución oportuna no hay evaluación formativa.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: diagnostica la ruptura con el sentido formativo y transparente del SIEE.'},
          {optionIndex: 1, reason: 'Incorrecta: los exámenes escritos son válidos cuando son transparentes y retroalimentados.'},
          {optionIndex: 2, reason: 'Incorrecta: la retroalimentación debe ser continua durante el período, no anual.'},
          {optionIndex: 3, reason: 'Incorrecta: justifica la opacidad evaluativa.'},
        ],
        competencyTested: 'Diseño evaluativo formativo, transparencia de rúbricas y retroalimentación',
      },
    },
    {
      id: `PRM-SIT-PG-PROY-TRANS-${cargo.category}-${seed}`,
      familyId: 'FAM-PG-PROYECTOS-PEDAGOGICOS',
      axis: 'pedagogia_gestion',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Integración transversal de proyectos obligatorios (Decreto 1075)',
      isParametric: true,
      normativeRef: 'Ley 115 Art. 14 · Decreto 1743 de 1994 (PRAE) · Decreto 1075',
      stimulus: {
        kind: 'caso_situacional',
        title: `Articulación curricular de proyectos pedagógicos transversales`,
        paragraphs: [
          'En la planeación anual de un colegio, los proyectos pedagógicos obligatorios (educación ambiental PRAE, educación sexual, democracia y aprovechamiento del tiempo libre) quedan reducidos a cuatro carteleras decorativas elaboradas la víspera de fechas conmemorativas por docentes asignados al azar.',
        ],
      },
      prompt:
        '¿Qué principio pedagógico y normativo exige superar ese enfoque meramente conmemorativo?',
      options: [
        'Los proyectos pedagógicos transversales deben integrarse de manera planificada, interdisciplinaria y continua al currículo y al PEI para abordar problemáticas reales del contexto escolar y comunitario.',
        'Cada proyecto transversal debe convertirse en una asignatura aislada de dos horas semanales con examen memorístico.',
        'Los proyectos obligatorios del artículo 14 de la Ley 115 solo aplican para estudiantes de grado once como requisito de servicio social.',
        'Su ejecución corresponde exclusivamente a las alcaldías municipales fuera del horario escolar.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'Según la Ley 115 (Art. 14) y el Decreto 1075 (Decreto 1860/94 Art. 36), el proyecto pedagógico es una actividad planificada dentro del plan de estudios que ejercita al educando en la solución de problemas cotidianos en relación con su entorno social, cultural y científico.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: recupera el sentido interdisciplinario y contextual del proyecto pedagógico.'},
          {optionIndex: 1, reason: 'Incorrecta: la transversalidad busca articular áreas, no fragmentarlas en memorización aislada.'},
          {optionIndex: 2, reason: 'Incorrecta: son transversales a toda la educación formal (preescolar, básica y media).'},
          {optionIndex: 3, reason: 'Incorrecta: son responsabilidad misional del proyecto educativo escolar.'},
        ],
        competencyTested: 'Transversalidad curricular y planeación de proyectos pedagógicos',
      },
    },
    {
      id: `PRM-SIT-PG-1278-ASCENSO-${cargo.category}-${seed}`,
      familyId: 'FAM-PG-EVALUACION-ANUAL',
      axis: 'pedagogia_gestion',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Evaluación anual de desempeño y consecuencias (Decreto 1278 Art. 32)',
      isParametric: true,
      normativeRef: 'Decreto Ley 1278 de 2002 Arts. 32 y 34 · Evaluación anual de desempeño',
      stimulus: {
        kind: 'caso_situacional',
        title: `Efectos normativos de obtener calificación no satisfactoria consecutiva`,
        paragraphs: [
          'Un docente inscrito en propiedad bajo el Decreto 1278 obtiene una calificación inferior al 60% en su evaluación anual de desempeño correspondiente a un año lectivo, y pregunta a dirección cuáles son los efectos inmediatos previstos en el estatuto.',
        ],
      },
      prompt:
        'Conforme al artículo 32 del Decreto Ley 1278 de 2002, ¿qué consecuencia legal conlleva la evaluación anual de desempeño no satisfactoria?',
      options: [
        'Una primera calificación inferior al 60% obliga a concertar un plan de mejoramiento profesional; si el docente obtiene calificación no satisfactoria en evaluación anual durante dos años consecutivos, será excluido del escalafón y retirado del servicio.',
        'Un solo resultado inferior al 60% produce la destitución automática e inmediata sin derecho a plan de mejoramiento ni segunda evaluación.',
        'La calificación no satisfactoria solo impide disfrutar de vacaciones remuneradas hasta que sea repetida en enero.',
        'No genera ningún efecto sobre la permanencia en el servicio siempre que el docente tenga más de diez años de antigüedad.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'El Decreto 1278 establece la evaluación anual de desempeño como proceso continuo basado en evidencias y concertación de contribuciones; dos evaluaciones anuales consecutivas no satisfactorias (< 60%) conllevan exclusión del escalafón y retiro del servicio.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: precisa la regla de dos años consecutivos no satisfactorios y el acompañamiento previo.'},
          {optionIndex: 1, reason: 'Incorrecta: un solo año no satisfactorio en propiedad no produce retiro inmediato.'},
          {optionIndex: 2, reason: 'Incorrecta: afirmación ajena al régimen prestacional y de carrera.'},
          {optionIndex: 3, reason: 'Incorrecta: el mérito y desempeño permanente rigen toda la carrera 1278.'},
        ],
        competencyTested: 'Evaluación de desempeño y permanencia en carrera docente (Decreto 1278)',
      },
    },
    {
      id: `PRM-SIT-PG-DUA-PLAN-${cargo.category}-${seed}`,
      familyId: 'FAM-PG-PLANEACION-DUA',
      axis: 'pedagogia_gestion',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Planeación didáctica bajo principios del DUA (Decreto 1421)',
      isParametric: true,
      normativeRef: 'Decreto 1421 de 2017 · Principios del Diseño Universal para el Aprendizaje',
      stimulus: {
        kind: 'caso_situacional',
        title: `Diversificación de medios de representación y expresión en clase heterogénea`,
        paragraphs: [
          'En un grupo de treinta y cinco estudiantes con diversos ritmos lectores, estilos de procesamiento y un estudiante con baja visión, un docente decide reemplazar su única guía densa de texto fotocopiado por una secuencia que combina audio-resumen, esquema visual de alto contraste, manipulación de ejemplos concretos y opciones variadas (oral, gráfica o escrita) para sustentar la comprensión.',
        ],
      },
      prompt:
        '¿Qué principio central del Diseño Universal para el Aprendizaje (DUA) materializa esta decisión didáctica?',
      options: [
        'Proporcionar múltiples formas de implicación, representación de la información y acción/expresión desde el diseño común del aula, beneficiando simultáneamente a estudiantes con discapacidad y a toda la diversidad del grupo.',
        'Rebajar los objetivos cognitivos del grado para que todos los estudiantes obtengan la calificación máxima sin esfuerzo argumentativo.',
        'Segregar al estudiante con baja visión en una actividad recreativa paralela mientras el resto del curso desarrolla el currículo real.',
        'Sustituir toda lectura de textos académicos por actividades audiovisuales sin verificación conceptual.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'El DUA se sustenta en tres redes/principios: múltiples formas de implicación (el porqué), representación (el qué) y acción/expresión (el cómo), manteniendo altas expectativas cognitivas con accesibilidad universal.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: articula los tres principios DUA con beneficio universal y rigor.'},
          {optionIndex: 1, reason: 'Incorrecta: diversificar vías de acceso no significa disminuir la exigencia intelectual.'},
          {optionIndex: 2, reason: 'Incorrecta: contradice la inclusión en el aula común.'},
          {optionIndex: 3, reason: 'Incorrecta: el DUA amplía formatos sin renunciar a la lectura crítica.'},
        ],
        competencyTested: 'Aplicación didáctica del DUA sin reducción del rigor cognitivo',
      },
    },
    {
      id: `PRM-SIT-PG-TRANSICION-${cargo.category}-${seed}`,
      familyId: 'FAM-PG-PRIMERA-INFANCIA',
      axis: 'pedagogia_gestion',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Evaluación cualitativa y promoción en grado Transición (Decreto 2247)',
      isParametric: true,
      normativeRef: 'Decreto 2247 de 1997 Art. 10 · Decreto 1075 (Nivel Preescolar)',
      stimulus: {
        kind: 'caso_situacional',
        title: `Propuesta de reprobación numérica en grado Transición`,
        paragraphs: [
          'Al finalizar el año escolar, una docente de preescolar propone declarar "reprobado" en grado Transición a un niño de cinco años porque aún no lee palabras completas de manera fluida ni resuelve sumas en hoja plana, aplicando una nota numérica de 2,5 en el boletín.',
        ],
      },
      prompt:
        '¿Por qué dicha decisión contraviene la normatividad vigente de educación preescolar en Colombia?',
      options: [
        'Porque en el nivel preescolar (grado Transición) no se reprueban grados ni actividades; la evaluación es un proceso integral, sistemático, cualitativo y descriptivo orientado al desarrollo de dimensiones mediante las actividades rectoras de la primera infancia.',
        'Porque la reprobación en preescolar solo procede cuando el niño supera los siete años de edad.',
        'Porque las notas numéricas en Transición deben expresarse únicamente en escala de 1 a 100 para emular la prueba Saber.',
        'Porque los estudiantes de Transición deben pasar un examen de lectura fluida ante el Consejo Académico para ingresar a primero.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'El Art. 10 del Decreto 2247 de 1997 (compilado en Decreto 1075) establece explícitamente que en el nivel de educación preescolar no se reprueban grados ni actividades y los educandos avanzan conforme a sus capacidades y aptitudes personales.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: recoge la prohibición expresa de reprobación y el carácter cualitativo en preescolar.'},
          {optionIndex: 1, reason: 'Incorrecta: la norma no condiciona la no reprobación a edad.'},
          {optionIndex: 2, reason: 'Incorrecta: promueve escolarización prematura contraria al enfoque de desarrollo infantil.'},
          {optionIndex: 3, reason: 'Incorrecta: está prohibido exigir exámenes de admisión o lectoescritura para ingreso a primero.'},
        ],
        competencyTested: 'Normatividad de evaluación cualitativa y no reprobación en preescolar',
      },
    },
    {
      id: `PRM-SIT-PG-MATRIZ-INV-${cargo.category}-${seed}`,
      familyId: 'FAM-PG-ANALISIS-DATOS-AULA',
      axis: 'pedagogia_gestion',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Uso pedagógico de resultados Saber / evaluaciones internas',
      isParametric: true,
      normativeRef: 'Gestión Académica (Guía 34) · Seguimiento al uso pedagógico de evaluaciones',
      stimulus: {
        kind: 'caso_situacional',
        title: `Intervención curricular tras análisis de brechas por competencia`,
        paragraphs: [
          'El análisis de resultados internos muestra que el 68% de los estudiantes de séptimo grado responde correctamente preguntas de recuperación literal de datos en una tabla, pero falla sistemáticamente cuando debe comparar dos tendencias proporcionales o inferir una premisa implícita en un argumento.',
        ],
      },
      prompt:
        '¿Qué decisión didáctica y curricular de área responde estratégicamente a este diagnóstico?',
      options: [
        'Rediseñar las secuencias de aprendizaje en todas las áreas afines para modelar explícitamente estrategias de inferencia textual y comparación proporcional sobre textos y gráficos reales, monitoreando el avance mediante evaluaciones formativas periódicas.',
        'Aumentar el número de preguntas de memoria literal en los exámenes de período para mejorar artificialmente el porcentaje de aprobación.',
        'Dedicar el semestre únicamente a repetir simulacros de opción múltiple sin retroalimentación conceptual de los errores.',
        'Limitar la responsabilidad de la comprensión inferencial exclusivamente al docente de lengua castellana durante la última semana del año.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'El uso pedagógico de resultados identifica competencias específicas deficitarias (inferencia y comparación proporcional) para transformar la enseñanza cotidiana de manera articulada, no para maquillar cifras ni mecanizar respuestas.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: ataca la causa cognitiva detectada con didáctica interdisciplinar y monitoreo.'},
          {optionIndex: 1, reason: 'Incorrecta: infla calificaciones ocultando la brecha real de aprendizaje.'},
          {optionIndex: 2, reason: 'Incorrecta: entrenar formato sin mediación conceptual no desarrolla pensamiento crítico.'},
          {optionIndex: 3, reason: 'Incorrecta: la lectura crítica y análisis cuantitativo son corresponsabilidad curricular.'},
        ],
        competencyTested: 'Uso pedagógico de resultados evaluativos para transformación didáctica',
      },
    },
    {
      id: `PRM-SIT-PG-PIAR-ACTORES-${cargo.category}-${seed}`,
      familyId: 'FAM-PG-PIAR-CORRESPONSABILIDAD',
      axis: 'pedagogia_gestion',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Construcción colegiada y seguimiento del PIAR (Decreto 1421)',
      isParametric: true,
      normativeRef: 'Decreto 1421 de 2017 Art. 2.3.3.5.2.3.5 · Responsables del PIAR',
      stimulus: {
        kind: 'caso_situacional',
        title: `Responsabilidad en el diseño e implementación del PIAR en secundaria`,
        paragraphs: [
          'En un colegio con docente de apoyo pedagógico itinerante, varios profesores de secundaria se niegan a incorporar ajustes en sus clases para un estudiante con discapacidad auditiva afirmando que "elaborar y ejecutar el PIAR es tarea exclusiva del docente orientador o del profesional de apoyo externo".',
        ],
      },
      prompt:
        'De acuerdo con el Decreto 1421 de 2017, ¿a quién corresponde liderar la elaboración y aplicación curricular del PIAR?',
      options: [
        'Los docentes de aula (en trabajo articulado con el docente de apoyo pedagógico, orientación escolar, directivos, la familia y el propio estudiante) lideran su elaboración e implementación en cada área y actualizan los avances periódicamente.',
        'Corresponde exclusivamente a la EPS tratante remitir las actividades diarias de clase al correo de coordinación.',
        'Es función exclusiva del docente orientador dictar todas las asignaturas de manera individual al estudiante en su oficina.',
        'Solo el rector redacta todos los PIAR del establecimiento sin participación de los docentes de área.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'El Decreto 1421 asigna el liderazgo del PIAR al docente de aula en articulación con los docentes de apoyo pedagógico y orientadores, involucrando activamente a la familia y al estudiante.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: refleja la corresponsabilidad curricular liderada por el docente de aula con apoyo interdisciplinar.'},
          {optionIndex: 1, reason: 'Incorrecta: el PIAR es un instrumento pedagógico escolar, no una prescripción clínica de la EPS.'},
          {optionIndex: 2, reason: 'Incorrecta: contradice la inclusión en aula y las funciones de orientación.'},
          {optionIndex: 3, reason: 'Incorrecta: el rector garantiza condiciones institucionales, no redacta los ajustes didácticos de cada área.'},
        ],
        competencyTested: 'Corresponsabilidad institucional en la elaboración y seguimiento del PIAR',
      },
    },
    {
      id: `PRM-SIT-PG-COMITE-CONV-${cargo.category}-${seed}`,
      familyId: 'FAM-PG-COMITE-CONVIVENCIA',
      axis: 'pedagogia_gestion',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Conformación y naturaleza del Comité Escolar de Convivencia',
      isParametric: true,
      normativeRef: 'Ley 1620 de 2013 Art. 12 · Comité Escolar de Convivencia',
      stimulus: {
        kind: 'caso_situacional',
        title: `Integración participativa del Comité Escolar de Convivencia`,
        paragraphs: [
          'Al conformar el Comité Escolar de Convivencia para la vigencia actual, un directivo decide integrarlo únicamente con el rector, el coordinador y tres docentes designados a dedo, excluyendo al personero estudiantil, al presidente del consejo estudiantil y al representante de padres de familia para "agilizar las reuniones".',
        ],
      },
      prompt:
        '¿Qué vicio normativo invalida esa conformación del Comité Escolar de Convivencia?',
      options: [
        'Desconoce el artículo 12 de la Ley 1620 de 2013, que exige participación obligatoria del rector (quien preside), personero estudiantil, docente con función de orientación, coordinador, presidente del consejo de padres, presidente del consejo de estudiantes y un docente líder de procesos de convivencia.',
        'Incumple la Ley 1620 porque el comité debe estar conformado exclusivamente por padres de familia sin docentes ni directivos.',
        'Falla únicamente porque faltó incluir un delegado permanente de la Policía Nacional con voto decisorio.',
        'Es válida siempre que se excluya únicamente a los estudiantes menores de dieciséis años.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'El Art. 12 de la Ley 1620 establece la composición plural e intersectorial obligatoria del Comité Escolar de Convivencia, garantizando representación estudiantil, familiar, docente y directiva.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: enumera fielmente los integrantes legales del Comité según la Ley 1620.'},
          {optionIndex: 1, reason: 'Incorrecta: el rector lo preside por mandato legal y los docentes/orientación son parte esencial.'},
          {optionIndex: 2, reason: 'Incorrecta: la Policía no es miembro permanente con voto dentro del comité interno escolar.'},
          {optionIndex: 3, reason: 'Incorrecta: la participación estudiantil del personero y presidente del consejo no está sujeta a mayoría de edad.'},
        ],
        competencyTested: 'Estructura legal y participación estamentaria del Comité de Convivencia',
      },
    },
    {
      id: `PRM-SIT-PG-CONTRATO-FSE-${cargo.category}-${seed}`,
      familyId: 'FAM-PG-FSE-ORDENACION',
      axis: 'pedagogia_gestion',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Ejecución transparente del Fondo de Servicios Educativos (Decreto 4791)',
      isParametric: true,
      normativeRef: 'Decreto 4791 de 2008 · Decreto 1075 (Fondo de Servicios Educativos)',
      stimulus: {
        kind: 'caso_situacional',
        title: `Modificación presupuestal urgente en el Fondo de Servicios Educativos`,
        paragraphs: [
          'A mitad de año se presenta un daño urgente en la red eléctrica de tres aulas. El rector necesita trasladar recursos de un rubro no ejecutado hacia mantenimiento de infraestructura dentro del presupuesto del Fondo de Servicios Educativos (FSE), pero un miembro del equipo propone hacer el gasto primero y "legalizarlo después sin acta del Consejo Directivo".',
        ],
      },
      prompt:
        'De acuerdo con el Decreto 4791 de 2008 y los principios de gestión fiscal escolar, ¿qué procedimiento garantiza legalidad y transparencia?',
      options: [
        'Someter la modificación o traslado presupuestal a aprobación del Consejo Directivo con sustento técnico y disponibilidad previa, ejecutar mediante el régimen contractual aplicable y publicar los informes financieros conforme a la rendición de cuentas.',
        'Realizar el pago en efectivo con aportes recogidos entre los estudiantes y omitir el registro contable del FSE.',
        'Ejecutar el gasto sin respaldo presupuestal ni acuerdo del Consejo Directivo bajo el argumento de emergencia escolar.',
        'Solicitar al Consejo Académico aprobar la adición presupuestal de manera reservada.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'Toda modificación al presupuesto del FSE requiere acto motivado aprobado por el Consejo Directivo, respetando disponibilidad presupuestal y principios de contratación pública.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: asegura legalidad presupuestal, control del Consejo Directivo y trazabilidad.'},
          {optionIndex: 1, reason: 'Incorrecta: vulnera gratuidad y prohibición de manejos extrapresupuestales.'},
          {optionIndex: 2, reason: 'Incorrecta: comprometer recursos sin respaldo genera responsabilidad fiscal y disciplinaria.'},
          {optionIndex: 3, reason: 'Incorrecta: el Consejo Académico no tiene competencia presupuestal sobre el FSE.'},
        ],
        competencyTested: 'Gestión financiera escolar, control presupuestal del FSE y probidad fiscal',
      },
    },
    {
      id: `PRM-SIT-PG-RURAL-ESC-NVA-${cargo.category}-${seed}`,
      familyId: 'FAM-PG-MODELO-MULTIGRADO',
      axis: 'pedagogia_gestion',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Pedagogía multigrado y modelos educativos flexibles (Escuela Nueva)',
      isParametric: true,
      normativeRef: 'Decreto 1075 · Modelos Educativos Flexibles y Escuela Nueva multigrado',
      stimulus: {
        kind: 'caso_situacional',
        title: `Atención simultánea a cinco grados en aula unitaria rural (${cargo.shortTitle})`,
        paragraphs: [
          'Un docente asume una sede rural veredal con veintidós estudiantes distribuidos entre primero y quinto de primaria en una sola aula. Para manejar el grupo, decide dictar exactamente el mismo contenido magistral de tercer grado a todos los niños simultáneamente durante toda la mañana.',
        ],
      },
      prompt:
        '¿Qué estrategia pedagógica propia de los modelos flexibles multigrado supera eficazmente esa homogenización improductiva?',
      options: [
        'Organizar mesas cooperativas por niveles de avance, articular guías de autoaprendizaje graduadas y aprendizaje entre pares (gobierno estudiantil, rincones y tutorías), liberando tiempo docente para mediación focalizada con cada subgrupo.',
        'Separar físicamente las jornadas atendiendo solo un grado por día de la semana (lunes primero, martes segundo, etc.).',
        'Solicitar a los padres de primero y segundo que dejen a sus hijos en casa hasta que alcancen el nivel de tercero.',
        'Evaluar a los niños de primero con los mismos exámenes de quinto grado para acelerar su nivelación.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'La pedagogía multigrado (Escuela Nueva) convierte la heterogeneidad de edades en recurso cooperativo mediante guías estructuradas por nivel, trabajo autónomo en pequeños grupos y acompañamiento docente rotativo.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: aplica los principios metodológicos probados de la educación rural multigrado.'},
          {optionIndex: 1, reason: 'Incorrecta: reduce drásticamente la jornada efectiva de los niños y viola su derecho a la educación.'},
          {optionIndex: 2, reason: 'Incorrecta: excluye a los grados iniciales.'},
          {optionIndex: 3, reason: 'Incorrecta: desconoce el desarrollo evolutivo y el currículo graduado.'},
        ],
        competencyTested: 'Didáctica multigrado, aprendizaje cooperativo y pertinencia rural',
      },
    },
    {
      id: `PRM-SIT-PG-SIEE-RECLAMO-${cargo.category}-${seed}`,
      familyId: 'FAM-PG-SIEE-DEBIDO-PROCESO',
      axis: 'pedagogia_gestion',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Instancias y conducto regular de reclamaciones evaluativas (Decreto 1290)',
      isParametric: true,
      normativeRef: 'Decreto 1290 de 2009 Art. 4 numeral 10 · Instancias del SIEE',
      stimulus: {
        kind: 'caso_situacional',
        title: `Recurso formal de revisión frente a no promoción de grado`,
        paragraphs: [
          'Al concluir el año lectivo, un estudiante resulta no promovido por una diferencia de dos décimas en una asignatura. Su madre solicita por escrito segunda revisión y recalificación argumentando inconsistencias en el cómputo de trabajos del tercer período, pero en coordinación le responden que "las decisiones de la comisión de evaluación son inapelables".',
        ],
      },
      prompt:
        '¿Qué derecho estudiantil y requisito obligatorio del SIEE vulnera esa respuesta?',
      options: [
        'El Decreto 1290 exige que todo SIEE defina instancias, procedimientos y mecanismos claros de atención y resolución de reclamaciones de padres y estudiantes sobre evaluación y promoción, garantizando el debido proceso y respuesta motivada.',
        'El SIEE solo permite reclamos evaluativos si el promedio general del estudiante supera 4,0 en las demás materias.',
        'Las reclamaciones por promoción deben presentarse directamente ante el Ministerio de Educación Nacional en Bogotá.',
        'La comisión de evaluación solo revisa notas cuando el acudiente presenta prueba testimonial juramentada.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'El Art. 4 del Decreto 1290 obliga a que el SIEE incorpore instancias, procedimientos y mecanismos transparentes de reclamación ante evaluación y promoción; ninguna decisión escolar puede declararse inapelable sin revisión motivada.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: garantiza debido proceso evaluativo y mecanismos internos de revisión del SIEE.'},
          {optionIndex: 1, reason: 'Incorrecta: el derecho a reclamar con evidencias no se condiciona al promedio de otras materias.'},
          {optionIndex: 2, reason: 'Incorrecta: el trámite corresponde al conducto regular interno establecido en el SIEE.'},
          {optionIndex: 3, reason: 'Incorrecta: exige requisitos probatorios inexistentes en la normatividad escolar.'},
        ],
        competencyTested: 'Debido proceso en el SIEE y atención de reclamaciones evaluativas',
      },
    },
    {
      id: `PRM-SIT-PG-PRAE-RIE-${cargo.category}-${seed}`,
      familyId: 'FAM-PG-GESTION-RIESGO',
      axis: 'pedagogia_gestion',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Gestión escolar del riesgo de desastres (Ley 1523 / Directiva 12 MEN)',
      isParametric: true,
      normativeRef: 'Ley 1523 de 2012 · Plan Escolar de Gestión del Riesgo de Desastres (PEGR)',
      stimulus: {
        kind: 'caso_situacional',
        title: `Prevención y simulacros ante riesgo sísmico o deslizamiento en la sede escolar`,
        paragraphs: [
          'Una institución ubicada en zona de ladera y alta sismicidad no ha actualizado su Plan Escolar de Gestión del Riesgo ni ha señalizado rutas de evacuación porque considera que "esa es una tarea exclusiva de los bomberos cuando ocurra una emergencia real".',
        ],
      },
      prompt:
        '¿Cuál es la responsabilidad institucional correcta frente a la gestión escolar del riesgo?',
      options: [
        'Toda institución educativa debe formular, actualizar y socializar su Plan Escolar de Gestión del Riesgo (PEGR) con brigadas escolares, señalización visible, simulacros periódicos y articulación con el Consejo Municipal de Gestión del Riesgo y el PRAE.',
        'La gestión del riesgo solo aplica a establecimientos de educación superior o colegios privados con más de mil estudiantes.',
        'Los simulacros escolares están desaconsejados porque generan ansiedad innecesaria en los estudiantes de primaria.',
        'Basta con archivar un plano arquitectónico antiguo en la oficina de rectoría sin conocimiento de docentes ni estudiantes.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'La política nacional de gestión del riesgo y lineamientos del MEN obligan a las IE a mantener activo su PEGR (conocimiento del riesgo, reducción y manejo de desastres) involucrando a toda la comunidad educativa.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: integra prevención, preparación comunitaria y articulación territorial.'},
          {optionIndex: 1, reason: 'Incorrecta: aplica a todos los establecimientos educativos del país.'},
          {optionIndex: 2, reason: 'Incorrecta: los simulacros pedagógicos entrenan calma, rutas y salvaguarda de vidas.'},
          {optionIndex: 3, reason: 'Incorrecta: un documento guardado sin apropiación colectiva no protege a nadie.'},
        ],
        competencyTested: 'Gestión preventiva del riesgo escolar y cultura de autoprotección',
      },
    },
    {
      id: `PRM-SIT-PG-CURRICULO-DBA-${cargo.category}-${seed}`,
      familyId: 'FAM-PG-ESTANDARES-DBA',
      axis: 'pedagogia_gestion',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Articulación entre Estándares Básicos, DBA y mallas curriculares',
      isParametric: true,
      normativeRef: 'Referentes de Calidad MEN · Estándares Básicos de Competencias y DBA',
      stimulus: {
        kind: 'caso_situacional',
        title: `Diferencia funcional entre Estándares Básicos, DBA y plan de aula`,
        paragraphs: [
          'Durante la semana de desarrollo institucional, un equipo de área discute cómo integrar los Derechos Básicos de Aprendizaje (DBA) en sus mallas curriculares. Un docente propone reemplazar completamente el plan de estudios y los Estándares Básicos copiando textualmente la lista de DBA como único temario rígido.',
        ],
      },
      prompt:
        '¿Qué precisión conceptual orienta adecuadamente la planeación curricular institucional?',
      options: [
        'Los Estándares Básicos fijan referentes amplios por grupos de grados, mientras los DBA estructuran aprendizajes estructurantes grado a grado como insumo flexible para diseñar mallas y secuencias contextualizadas en el PEI, sin convertirse en camisa de fuerza única.',
        'Los DBA sustituyeron legalmente la Ley 115 y prohíben incluir contenidos contextuales propios de la región.',
        'Los Estándares Básicos se aplican únicamente en educación rural y los DBA únicamente en colegios urbanos certificados.',
        'Ningún referente del MEN puede usarse en la planeación de aula porque violaría la libertad de cátedra.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'Los DBA explicitan aprendizajes estructurantes anuales coherentes con los Lineamientos y Estándares Básicos de Competencias; orientan la planeación curricular respetando el contexto del PEI.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: define la articulación jerárquica y flexible entre EBC, DBA y PEI.'},
          {optionIndex: 1, reason: 'Incorrecta: los DBA no derogan la Ley 115 ni la contextualización regional.'},
          {optionIndex: 2, reason: 'Incorrecta: ambos referentes son nacionales para todo el sistema.'},
          {optionIndex: 3, reason: 'Incorrecta: la autonomía curricular se ejerce dentro de referentes nacionales de calidad.'},
        ],
        competencyTested: 'Diseño curricular articulado con referentes de calidad del MEN',
      },
    },
    {
      id: `PRM-SIT-PG-SERV-SOCIAL-${cargo.category}-${seed}`,
      familyId: 'FAM-PG-SERVICIO-SOCIAL',
      axis: 'pedagogia_gestion',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Sentido pedagógico del Servicio Social Estudiantil Obligatorio',
      isParametric: true,
      normativeRef: 'Ley 115 Art. 97 · Resolución 4210 de 1996 (Servicio Social Estudiantil)',
      stimulus: {
        kind: 'caso_situacional',
        title: `Desnaturalización del Servicio Social Estudiantil en educación media`,
        paragraphs: [
          'En una institución de educación media, a los estudiantes de grados décimo y undécimo se les exige cumplir sus 80 horas de Servicio Social Estudiantil Obligatorio limpiando los vehículos privados de directivos o vendiendo boletas de rifas para fiestas internas del personal.',
        ],
      },
      prompt:
        'Según la Resolución 4210 de 1996 y la Ley 115, ¿por qué esta práctica desvirtúa el Servicio Social Estudiantil?',
      options: [
        'Porque el Servicio Social hace parte integral del currículo del PEI y debe responder a proyectos pedagógicos de beneficio comunitario, cultural, ambiental o alfabetizador con población vulnerable, jamás a labores particulares o recaudos ajenos al fin formativo.',
        'Porque el Servicio Social Estudiantil debe pagarse económicamente al estudiante como contrato de aprendizaje laboral.',
        'Porque las horas mínimas legales del Servicio Social en educación media son exactamente cuatrocientas (400) horas.',
        'Porque solo los estudiantes de básica primaria están obligados a cumplir servicio social en proyectos ambientales.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'La Resolución 4210 de 1996 establece que el Servicio Social Estudiantil Obligatorio (mínimo 80 horas en educación media) tiene carácter pedagógico y de proyección social comunitaria articulada al PEI.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: protege el carácter formativo y comunitario del servicio social.'},
          {optionIndex: 1, reason: 'Incorrecta: es un componente curricular formativo sin vínculo laboral remunerado.'},
          {optionIndex: 2, reason: 'Incorrecta: el mínimo legal es de 80 horas.'},
          {optionIndex: 3, reason: 'Incorrecta: corresponde a los grados de educación media (10° y 11°).'},
        ],
        competencyTested: 'Gestión de proyección comunitaria y sentido formativo del Servicio Social',
      },
    },
    {
      id: `PRM-SIT-PG-SIMAT-DESERC-${cargo.category}-${seed}`,
      familyId: 'FAM-PG-PERMANENCIA-DESERCION',
      axis: 'pedagogia_gestion',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Prevención temprana de deserción escolar y seguimiento de asistencia',
      isParametric: true,
      normativeRef: 'Estrategias de Permanencia MEN · Seguimiento a trayectorias educativas',
      stimulus: {
        kind: 'caso_situacional',
        title: `Ausentismo prolongado no reportado en básica secundaria`,
        paragraphs: [
          'Un estudiante de octavo grado deja de asistir durante tres semanas consecutivas. El director de grupo simplemente marca "Falla" en su planilla esperando a que llegue el final del período para reportarlo en la comisión de evaluación y darlo por retirado en el sistema.',
        ],
      },
      prompt:
        '¿Qué protocolo preventivo de permanencia y protección integral se está omitiendo?',
      options: [
        'Activar alerta temprana desde las primeras inasistencias injustificadas, contactar a la familia para identificar causas (económicas, transporte, salud, trabajo infantil o convivencia), articular orientación escolar y redes territoriales de apoyo antes de registrar retiro en SIMAT.',
        'Cancelar inmediatamente el cupo al tercer día de ausencia sin contactar al acudiente para asignar la silla a otro aspirante.',
        'Esperar al cierre del año lectivo para enviar el boletín de reprobación por correo certificado.',
        'Solicitar a los compañeros del salón que visiten solos la vivienda del estudiante ausente para indagar motivos.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'La prevención de la deserción exige alertas tempranas desde los primeros días de ausencia injustificada y articulación intersectorial (PAE, transporte, ICBF/Comisaría si hay vulneración de derechos), no el registro pasivo de fallas.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: promueve búsqueda activa y protección de trayectorias educativas completas.'},
          {optionIndex: 1, reason: 'Incorrecta: expulsa administrativamente al estudiante sin indagar riesgo.'},
          {optionIndex: 2, reason: 'Incorrecta: llega demasiado tarde cuando la desvinculación ya se consolidó.'},
          {optionIndex: 3, reason: 'Incorrecta: pone en riesgo a otros menores trasladando responsabilidades institucionales.'},
        ],
        competencyTested: 'Sistema de alertas tempranas y gestión de permanencia escolar',
      },
    },
    {
      id: `PRM-SIT-PG-REGL-LABORAL-${cargo.category}-${seed}`,
      familyId: 'FAM-PG-DESARROLLO-INST',
      axis: 'pedagogia_gestion',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Uso efectivo de las semanas de desarrollo institucional',
      isParametric: true,
      normativeRef: 'Decreto 1850 de 2002 Art. 8 · Semanas de desarrollo institucional',
      stimulus: {
        kind: 'caso_situacional',
        title: `Propósito normativo de las cinco semanas de desarrollo institucional`,
        paragraphs: [
          'Durante la semana de desarrollo institucional de mitad de año, un directivo propone suspender todo trabajo pedagógico de área para que los docentes organicen únicamente la celebración social del aniversario del colegio o permanezcan en actividades libres sin agenda académica.',
        ],
      },
      prompt:
        'Conforme al artículo 8 del Decreto 1850 de 2002 (Decreto 1075), ¿cuál es la destinación obligatoria de las cinco semanas de desarrollo institucional?',
      options: [
        'Actividades colectivas de planeación, evaluación y ajuste del PEI, estudio de resultados académicos, actualización curricular, evaluación institucional y actualización pedagógica del equipo docente y directivo.',
        'Períodos adicionales de vacaciones remuneradas exclusivos para docentes con más de cinco años de vinculación.',
        'Recuperación obligatoria de clases regulares con asistencia de todos los estudiantes reprobados.',
        'Jornadas dedicadas exclusivamente a la limpieza física y pintura de la planta educativa.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'Las 5 semanas de desarrollo institucional (distintas a las 40 semanas lectivas con estudiantes y a las 7 semanas de vacaciones docentes) están destinadas a planeación, evaluación del PEI, diseño curricular, investigación y cualificación institucional.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: define con exactitud la finalidad técnica y pedagógica de estas semanas.'},
          {optionIndex: 1, reason: 'Incorrecta: confunde semanas de desarrollo institucional con las 7 semanas de vacaciones.'},
          {optionIndex: 2, reason: 'Incorrecta: las semanas de desarrollo institucional se realizan sin presencia de estudiantes en clases regulares.'},
          {optionIndex: 3, reason: 'Incorrecta: desconoce la naturaleza académico-pedagógica de la labor docente.'},
        ],
        competencyTested: 'Organización del calendario académico y semanas de desarrollo institucional',
      },
    },
    {
      id: `PRM-SIT-PG-INTERDISC-${cargo.category}-${seed}`,
      familyId: 'FAM-PG-DIDACTICA-CRITICA',
      axis: 'pedagogia_gestion',
      targetCategories: ['ALL'],
      cognitiveLevel: 'Aprendizaje Basado en Problemas y rigor conceptual en el aula',
      isParametric: true,
      normativeRef: 'Didáctica contemporánea · Enfoque por competencias y evaluación auténtica',
      stimulus: {
        kind: 'caso_situacional',
        title: `Rigor cognitivo frente a activismo superficial en proyectos de aula`,
        paragraphs: [
          'Un grupo de docentes adopta el Aprendizaje Basado en Proyectos (ABP), pero las actividades finales terminan limitándose a elaborar maquetas decorativas en icopor sin formulación de preguntas investigables, análisis de datos ni sustentación argumentada de hallazgos frente a criterios disciplinarios.',
        ],
      },
      prompt:
        '¿Qué ajuste metodológico garantiza que el ABP conserve alta exigencia cognitiva y no derive en activismo manual sin aprendizaje profundo?',
      options: [
        'Estructurar el proyecto alrededor de una pregunta problema desafiante, exigir indagación con fuentes o datos verificables, acompañar borradores con rúbricas conceptuales y evaluar la sustentación crítica individual y grupal.',
        'Eliminar todo producto tangible o trabajo colaborativo para retornar exclusivamente al dictado magistral de definiciones.',
        'Calificar únicamente la estética visual y el costo de los materiales usados en la maqueta final.',
        'Dejar el proyecto completo como tarea domiciliaria sin seguimiento docente hasta el día de la exposición.',
      ],
      correctIndex: 0,
      explanation: {
        correctRationale:
          'El ABP riguroso exige indagación conceptual, manejo de evidencias, andamiaje formativo y evaluación auténtica de la comprensión disciplinar; de lo contrario, el hacer manual oculta ausencia de aprendizaje.',
        distractorAnalysis: [
          {optionIndex: 0, reason: 'Correcta: asegura coherencia entre metodología activa y profundidad cognitiva.'},
          {optionIndex: 1, reason: 'Incorrecta: cae en la falsa dicotomía entre proyecto superficial y dictado pasivo.'},
          {optionIndex: 2, reason: 'Incorrecta: privilegia apariencia estética y capacidad económica sobre aprendizaje.'},
          {optionIndex: 3, reason: 'Incorrecta: abandona el acompañamiento pedagógico y reproduce desigualdades familiares.'},
        ],
        competencyTested: 'Diseño didáctico activo con alta exigencia cognitiva y evaluación auténtica',
      },
    },
  ];

  const decorateScenario = (item: QuestionItem, idxInFiltered: number): QuestionItem => {
    const inferredDiff: DifficultyTier =
      idxInFiltered % 3 === 0 ? 'basico' : idxInFiltered % 3 === 1 ? 'medio' : 'alto';

    let image = item.stimulus.image;
    if (!image && idxInFiltered % 2 === 0) {
      if (item.id.includes('RURAL') || item.id.includes('ETNIA') || item.id.includes('MIGRANTE')) {
        image = {
          src: EDITORIAL_IMAGES.rural,
          alt: 'Aula escolar diversa y contexto territorial rural',
          caption: 'Apoyo visual · Pertinencia territorial e inclusión en el aula',
          fallbackLabel: 'Aula y Diversidad',
        };
      } else if (item.id.includes('FSE') || item.id.includes('GUIA34') || item.id.includes('PEI')) {
        image = {
          src: EDITORIAL_IMAGES.rectoria,
          alt: 'Planeación directiva y gestión institucional',
          caption: 'Apoyo visual · Gestión estratégica institucional (Guía 34 / FSE)',
          fallbackLabel: 'Gestión Institucional',
        };
      } else if (item.axis === 'competencias_ciudadanas') {
        image = {
          src: EDITORIAL_IMAGES.convivencia,
          alt: 'Espacio de orientación y mediación escolar',
          caption: 'Apoyo visual · Convivencia escolar y protección integral',
          fallbackLabel: 'Convivencia Escolar',
        };
      } else {
        image = {
          src: EDITORIAL_IMAGES.estudio,
          alt: 'Mesa pedagógica de planeación curricular y evaluación formativa',
          caption: 'Apoyo visual · Práctica pedagógica y normativa docente',
          fallbackLabel: 'Pedagogía y Evaluación',
        };
      }
    }

    return {
      ...item,
      difficulty: item.difficulty || inferredDiff,
      stimulus: {
        ...item.stimulus,
        image,
      },
    };
  };

  const filtered = scenarios
    .filter((s) => s.axis === axis)
    .map((s, idx) => decorateScenario(s, idx));

  if (targetDifficulty && (targetDifficulty === 'basico' || targetDifficulty === 'medio')) {
    // Interleave dedicated tiered cases with matching difficulty scenarios from the main pool
    const extraTiered = generateTieredSituational(axis, seed, targetDifficulty);
    const matchingInPool = filtered.filter((s) => s.difficulty === targetDifficulty);
    if (extraTiered && seed % 2 === 0) {
      return extraTiered;
    }
    if (matchingInPool.length > 0) {
      return matchingInPool[seed % matchingInPool.length];
    }
    if (extraTiered) return extraTiered;
  }

  if (targetDifficulty === 'alto') {
    const matchingAlto = filtered.filter((s) => s.difficulty === 'alto');
    if (matchingAlto.length > 0) {
      return matchingAlto[seed % matchingAlto.length];
    }
  }

  return filtered[seed % filtered.length];
}

export function generateParametricQuestion(
  axis: 'lectura_critica' | 'razonamiento_cuantitativo' | 'competencias_ciudadanas' | 'pedagogia_gestion',
  seed: number,
  cargoId: CargoId,
  targetDifficulty?: DifficultyTier
): QuestionItem {
  if (axis === 'razonamiento_cuantitativo') {
    if (targetDifficulty === 'basico') {
      const basicItem = generateTieredQuantitative(seed, cargoId, 'basico');
      if (basicItem) return basicItem;
    }
    if (targetDifficulty === 'medio') {
      if (seed % 3 === 2) return genOpecDisabilityReserve(seed);
      const medItem = generateTieredQuantitative(seed, cargoId, 'medio');
      if (medItem) return medItem;
    }
    // Alto (or fallback)
    const mode = seed % 4;
    if (mode === 0) return genWeightedMeritComparison(seed, cargoId);
    if (mode === 1) return genCompoundingCohort(seed);
    if (mode === 2) return genConditionalProbability(seed);
    return genSimpsonsParadox(seed);
  }
  if (axis === 'lectura_critica') {
    return genParametricReading(seed, targetDifficulty);
  }
  return genParametricSituational(axis, seed, cargoId, targetDifficulty);
}
