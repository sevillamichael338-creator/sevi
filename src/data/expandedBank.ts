import type {QuestionItem} from '../types/domain';

export const EXPANDED_QUESTION_BANK: QuestionItem[] = [
  // =========================================================================
  // LECTURA CRÍTICA EXPANDIDA (14 NUEVOS REACTIVOS DE ALTA EXIGENCIA)
  // =========================================================================
  {
    id: 'LC-EXP-01',
    familyId: 'FAM-LC-BRECHA-DIGITAL',
    axis: 'lectura_critica',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Evaluación de premisas causales y evidencia',
    isParametric: false,
    normativeRef: 'Eje Lectura Crítica · Análisis de causalidad vs. correlación',
    stimulus: {
      kind: 'texto_continuo',
      title: 'Conectividad escolar y desempeño académico',
      source: 'Informe de política educativa comparada',
      paragraphs: [
        'Diversos programas municipales han entregado tabletas electrónicas a estudiantes de secundaria esperando que la sola tenencia del dispositivo incremente los puntajes en lectura y matemáticas. Sin embargo, las evaluaciones cuasiexperimentales realizadas en seis departamentos mostraron que, en las sedes donde no hubo formación docente en didáctica disciplinar ni acompañamiento pedagógico, la introducción de tabletas tuvo un efecto nulo o ligeramente negativo sobre la comprensión lectora profunda, debido al desplazamiento de la lectura sostenida hacia el consumo fragmentado de pantallas.',
      ],
    },
    prompt:
      '¿Qué hipótesis explica con mayor precisión el efecto ligeramente negativo observado en las sedes sin acompañamiento docente?',
    options: [
      'La sustitución de prácticas de lectura sostenida por consumo fragmentado cuando el dispositivo se introduce sin mediación didáctica intencionada.',
      'La obsolescencia técnica del hardware entregado por los municipios frente a los requisitos de los exámenes nacionales.',
      'La incapacidad cognitiva de los estudiantes de secundaria para operar interfaces digitales sin supervisión administrativa.',
      'El sesgo estadístico de las evaluaciones cuasiexperimentales al medir únicamente habilidades de cálculo mental.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'El fragmento atribuye explícitamente el efecto nulo o negativo en sedes sin acompañamiento al "desplazamiento de la lectura sostenida hacia el consumo fragmentado de pantallas".',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: recoge el mecanismo causal explícito en la parte final del texto.'},
        {optionIndex: 1, reason: 'Incorrecta: el texto no menciona fallas técnicas u obsolescencia del hardware.'},
        {optionIndex: 2, reason: 'Incorrecta: el problema no es saber operar la interfaz, sino la ausencia de mediación pedagógica.'},
        {optionIndex: 3, reason: 'Incorrecta: contradice la referencia directa a "comprensión lectora profunda".'},
      ],
      competencyTested: 'Identificación de mecanismos causales en textos de política pública',
    },
  },
  {
    id: 'LC-EXP-02',
    familyId: 'FAM-LC-HERMENEUTICA',
    axis: 'lectura_critica',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Comprensión filosófica y presupuestos conceptuales',
    isParametric: false,
    normativeRef: 'Eje Lectura Crítica · Argumentación filosófico-pedagógica',
    stimulus: {
      kind: 'texto_continuo',
      title: 'Autoridad pedagógica frente a autoritarismo',
      source: 'Adaptado de Hannah Arendt, La crisis en la educación',
      paragraphs: [
        'Quien confunde la autoridad del maestro con el uso de la coerción ignora que la autoridad genuina descansa en el reconocimiento voluntario de una asimetría legítima: el adulto responde por un mundo que ya existía antes de la llegada de los recién nacidos. Cuando los adultos renuncian a ejercer esa responsabilidad orientadora bajo el pretexto de una horizontalidad absoluta entre niños y maestros, no emancipan al estudiante: lo abandonan a la tiranía silenciosa de su propio grupo de pares o de la industria del entretenimiento.',
      ],
    },
    prompt:
      'Según la argumentación del pasaje, la renuncia del docente a ejercer autoridad pedagógica conduce paradójicamente a:',
    options: [
      'Entregar la formación del estudiante a influencias heterónomas como la presión de pares o el mercado cultural, bajo apariencia de libertad.',
      'Consolidar una comunidad escolar democrática donde los estudiantes construyen autónomamente sus propios criterios éticos sin presiones externas.',
      'Demostrar que el autoritarismo coercitivo es indispensable para garantizar la transmisión de valores cívicos tradicionales.',
      'Equiparar jurídicamente los derechos laborales del docente con los derechos académicos de los estudiantes.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'El texto concluye que abandonar la responsabilidad orientadora no emancipa, sino que deja al estudiante bajo "la tiranía silenciosa de su propio grupo de pares o de la industria del entretenimiento".',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: traduce con precisión la paradoja de falsa emancipación.'},
        {optionIndex: 1, reason: 'Incorrecta: es precisamente la ilusión que el texto refuta.'},
        {optionIndex: 2, reason: 'Incorrecta: el texto distingue explícitamente autoridad legítima de coerción/autoritarismo.'},
        {optionIndex: 3, reason: 'Incorrecta: tema ajeno al texto.'},
      ],
      competencyTested: 'Análisis de paradojas en ensayos filosóficos sobre educación',
    },
  },
  {
    id: 'LC-EXP-03',
    familyId: 'FAM-LC-LENGUAJE-INCLUSIVO',
    axis: 'lectura_critica',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Inferencia de matiz y postura equilibrada',
    isParametric: false,
    normativeRef: 'Eje Lectura Crítica · Evaluación de argumentos complejos',
    stimulus: {
      kind: 'texto_continuo',
      title: 'El mito del "estilo de aprendizaje" único',
      source: 'Síntesis de psicología cognitiva aplicada al aula',
      paragraphs: [
        'Pocas creencias gozan de tanta popularidad en las capacitaciones escolares como la teoría de que cada estudiante pertenece a un canal fijo —visual, auditivo o kinestésico— y que el docente debe adaptar cada clase al canal preferido de cada alumno. Décadas de ensayos controlados muestran, sin embargo, que emparejar la instrucción con la preferencia declarada del estudiante no mejora el aprendizaje en pruebas objetivas. Lo que sí potencia la retención y la transferencia es presentar los conceptos mediante múltiples representaciones complementarias exigidas por la naturaleza del contenido —un mapa para geografía, un diagrama para fracciones, un diálogo para ética— y no por una etiqueta fija del estudiante.',
      ],
    },
    prompt:
      'De acuerdo con el texto, la diferencia crucial entre la práctica rechazada y la práctica recomendada reside en que:',
    options: [
      'La diversificación multimodal debe responder a las demandas epistémicas de la disciplina enseñada, en lugar de encasillar al estudiante en un canal sensorial fijo.',
      'Los ensayos controlados demuestran que los estudiantes visuales obtienen peores resultados cuando utilizan diagramas geométricos.',
      'La enseñanza eficaz requiere eliminar los recursos auditivos y kinestésicos para concentrarse exclusivamente en textos escritos.',
      'Las preferencias declaradas por los estudiantes coinciden siempre con la modalidad instruccional que maximiza su desempeño.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'El texto opone adaptar según "una etiqueta fija del estudiante" a usar múltiples representaciones "exigidas por la naturaleza del contenido".',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: capta el giro desde la etiqueta del alumno hacia la estructura del saber.'},
        {optionIndex: 1, reason: 'Incorrecta: no se afirma tal cosa en el pasaje.'},
        {optionIndex: 2, reason: 'Incorrecta: aboga por múltiples representaciones complementarias, no exclusión de modalidades.'},
        {optionIndex: 3, reason: 'Incorrecta: contradice la evidencia experimental citada.'},
      ],
      competencyTested: 'Diferenciación entre mito pedagógico y evidencia cognitiva',
    },
  },
  {
    id: 'LC-EXP-04',
    familyId: 'FAM-LC-INTERTEXTUALIDAD',
    axis: 'lectura_critica',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Relación intertextual entre dos fuentes normativas',
    isParametric: false,
    normativeRef: 'Eje Lectura Crítica · Intertextualidad y coherencia sistémica',
    stimulus: {
      kind: 'texto_continuo',
      title: 'Tensión entre cobertura estadística y trayectoria real',
      source: 'Comparación de informes sectoriales 2025',
      paragraphs: [
        'Fuente 1 (Reporte de Matrícula): "El municipio alcanzó una cobertura bruta del 104% en educación media, superando la meta del plan de desarrollo territorial mediante campañas de matrícula temprana en todas las comunas."',
        'Fuente 2 (Auditoría de Permanencia): "El análisis longitudinal de las cohortes ingresadas a grado décimo revela que el 22% de los matriculados en febrero abandona el aula antes de septiembre, mientras la extraedad explica por qué la cobertura bruta supera el 100% sin que ello signifique universalización de la graduación oportuna."',
      ],
    },
    prompt:
      '¿Cómo matiza o problematiza la Fuente 2 la afirmación triunfalista de la Fuente 1?',
    options: [
      'Evidencia que la cobertura bruta superior al 100% refleja acumulación de extraedad y no garantiza ni permanencia semestral ni culminación efectiva del ciclo escolar.',
      'Demuestra que la Fuente 1 falsificó intencionalmente las estadísticas de matrícula de grado décimo ante el Ministerio de Educación.',
      'Prueba que las campañas de matrícula temprana causan directamente el abandono escolar del 22% antes del mes de septiembre.',
      'Confirma que la educación media ya alcanzó cobertura neta universal del 100% en todas las comunas del municipio.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'La Fuente 2 explica dos límites de la cifra de la Fuente 1: el >100% se explica por extraedad (cobertura bruta ≠ cobertura neta) y un 22% deserta antes de septiembre.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: articula con rigor técnico la diferencia entre cobertura bruta, extraedad y retención.'},
        {optionIndex: 1, reason: 'Incorrecta: no acusa falsificación, sino insuficiencia interpretativa del indicador bruto.'},
        {optionIndex: 2, reason: 'Incorrecta: confunde secuencia temporal con relación causal.'},
        {optionIndex: 3, reason: 'Incorrecta: confunde cobertura bruta (104%) con cobertura neta universal.'},
      ],
      competencyTested: 'Contraste crítico entre indicadores agregados y evidencia longitudinal',
    },
  },
  {
    id: 'LC-EXP-05',
    familyId: 'FAM-LC-LENGUAJE-ACADEMICO',
    axis: 'lectura_critica',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Identificación de falacia argumentativa',
    isParametric: false,
    normativeRef: 'Eje Lectura Crítica · Detección de falacias informales',
    stimulus: {
      kind: 'texto_continuo',
      title: 'Debate sobre las tareas escolares para el hogar',
      source: 'Acta simulada de Consejo Académico',
      paragraphs: [
        'Durante el debate sobre racionalización de tareas escolares en primaria, un representante argumentó: "Quienes proponen reducir las guías extensas para el fin de semana en realidad pretenden que los niños pasen las tardes frente a redes sociales y que las escuelas públicas bajen su exigencia hasta igualar la mediocridad. Por lo tanto, mantener dos horas diarias de tareas mecánicas es la única manera de defender la excelencia académica."',
      ],
    },
    prompt:
      '¿Qué combinación de errores lógicos invalida el argumento citado?',
    options: [
      'Caricaturiza la intención de sus opositores (falacia del hombre de paja) y reduce el debate a dos opciones extremas excluyentes (falso dilema).',
      'Apela exclusivamente a la autoridad histórica de académicos extranjeros (ad verecundiam) sin aportar cifras municipales.',
      'Utiliza una tautología circular donde la conclusión repite literalmente la definición de educación básica primaria.',
      'Comete una falacia de división al atribuir a cada estudiante individual las propiedades estadísticas del sistema escolar completo.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'Atribuir a quienes buscan racionalizar tareas la intención absurda de promover redes sociales y mediocridad es un hombre de paja; presentar "dos horas de tareas mecánicas" como la única vía frente a la mediocridad es un falso dilema.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: identifica con precisión ambas falacias estructurales.'},
        {optionIndex: 1, reason: 'Incorrecta: no se cita ninguna autoridad.'},
        {optionIndex: 2, reason: 'Incorrecta: no hay definición circular.'},
        {optionIndex: 3, reason: 'Incorrecta: no deduce propiedad de una parte desde un agregado.'},
      ],
      competencyTested: 'Análisis lógico de falacias en debates institucionales',
    },
  },
  {
    id: 'LC-EXP-06',
    familyId: 'FAM-LC-POLITICA-LENGUAJE',
    axis: 'lectura_critica',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Comprensión inferencial sobre diversidad lingüística',
    isParametric: false,
    normativeRef: 'Eje Lectura Crítica · Sociolingüística y pedagogía del lenguaje',
    stimulus: {
      kind: 'texto_continuo',
      title: 'Variación dialectal y escuela',
      source: 'Ensayo de sociolingüística educativa colombiana',
      paragraphs: [
        'Sancionar en el aula los giros regionales o sociolectos populares como "español mal hablado" descansa en una confusión entre adecuación comunicativa y jerarquía social. Toda variedad dialectal posee una gramática interna coherente; lo que la escuela debe enseñar no es el desprecio por la lengua materna de la comunidad, sino el dominio consciente de los registros formales y académicos para que el estudiante pueda transitar con solvencia por espacios públicos, jurídicos y científicos sin renunciar a su identidad cultural.',
      ],
    },
    prompt:
      'Según el enfoque pedagógico defendido en el párrafo, la enseñanza de la norma académica estándar se justifica como:',
    options: [
      'Una ampliación del repertorio discursivo del estudiante que habilita su participación ciudadana y académica sin invalidar su variedad dialectal de origen.',
      'Una sustitución progresiva e indispensable de los dialectos regionales para unificar la gramática oral del país.',
      'Una prueba de que las variedades populares carecen de estructura sintáctica estable cuando se usan en contextos formales.',
      'Un requisito estético orientado exclusivamente a quienes aspiran a estudios universitarios en humanidades.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'El pasaje plantea una pedagogía aditiva: dominar registros formales para transitar por espacios públicos y científicos "sin renunciar a su identidad cultural".',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: refleja el enfoque de repertorio y adecuación comunicativa.'},
        {optionIndex: 1, reason: 'Incorrecta: rechaza expresamente el desprecio o sustitución de la lengua comunitaria.'},
        {optionIndex: 2, reason: 'Incorrecta: afirma explícitamente que toda variedad dialectal posee "una gramática interna coherente".'},
        {optionIndex: 3, reason: 'Incorrecta: menciona espacios públicos, jurídicos y científicos en general.'},
      ],
      competencyTested: 'Inferencia conceptual en textos sobre didáctica de la lengua',
    },
  },
  {
    id: 'LC-EXP-07',
    familyId: 'FAM-LC-DISCONTINUO-DESIGUALDAD',
    axis: 'lectura_critica',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Lectura crítica de tabla e inferencia cuantitativa-textual',
    isParametric: false,
    normativeRef: 'Eje Lectura Crítica · Interpretación crítica de texto discontinuo',
    stimulus: {
      kind: 'texto_discontinuo',
      title: 'Distribución de planta docente y resultados en ciencias naturales',
      source: 'Cuadro comparativo hipotético entre tres ETC',
      paragraphs: [
        'Un analista sostiene que "la única variable explicativa del bajo desempeño en la ETC 3 es la menor proporción de docentes con maestría, puesto que la ETC 1 casi la duplica en posgrados y la supera en puntaje".',
      ],
      table: {
        caption: 'Indicadores comparados por Entidad Territorial Certificada',
        headers: ['Entidad', 'Docentes con maestría', 'Laboratorios dotados', 'Rotación anual docente', 'Puntaje medio Ciencias'],
        rows: [
          ['ETC 1', '46%', '82%', '6%', '64,5'],
          ['ETC 2', '25%', '79%', '7%', '63,8'],
          ['ETC 3', '24%', '28%', '34%', '49,2'],
        ],
      },
    },
    prompt:
      '¿Qué dato de la tabla refuta directamente la tesis monocausal del analista?',
    options: [
      'La ETC 2 tiene prácticamente el mismo porcentaje de maestrías que la ETC 3 (25% frente a 24%), pero alcanza un puntaje casi idéntico al de la ETC 1 (63,8) coincidiendo con alta dotación de laboratorios (79%) y baja rotación docente (7%).',
      'La ETC 1 tiene un 6% de rotación anual docente, lo cual demuestra que los títulos de maestría reducen la movilidad laboral en todas las regiones.',
      'La ETC 3 tiene 49,2 puntos porque el 66% de sus docentes permanece más de cinco años en la misma sede rural.',
      'Ninguna ETC supera los 70 puntos en Ciencias, por lo cual las diferencias entre 64,5 y 49,2 carecen de relevancia estadística.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'Comparar ETC 2 con ETC 3 mantiene constante el porcentaje de maestrías (~25% vs 24%), pero ETC 2 logra 63,8 puntos frente a 49,2 de ETC 3, revelando la fuerte asociación con laboratorios dotados (79% vs 28%) y baja rotación (7% vs 34%).',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: usa el caso de control ETC 2 para falsar la hipótesis monocausal.'},
        {optionIndex: 1, reason: 'Incorrecta: ETC 2 tiene baja rotación (7%) con solo 25% de maestrías.'},
        {optionIndex: 2, reason: 'Incorrecta: invierte el sentido de "rotación anual" (34% anual es altísima inestabilidad).'},
        {optionIndex: 3, reason: 'Incorrecta: una brecha de 15,3 puntos es sustantiva independientemente de un umbral arbitrario de 70.'},
      ],
      competencyTested: 'Control de variables y refutación de explicaciones monocausales en tablas',
    },
  },
  {
    id: 'LC-EXP-08',
    familyId: 'FAM-LC-ETICA-CIENCIA',
    axis: 'lectura_critica',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Implicación ética y postura del autor',
    isParametric: false,
    normativeRef: 'Eje Lectura Crítica · Lectura inferencial de textos científicos y éticos',
    stimulus: {
      kind: 'texto_continuo',
      title: 'La falacia naturalista en las decisiones educativas',
      source: 'Ensayo sobre neurociencia y educación',
      paragraphs: [
        'De la constatación neurobiológica de que el cerebro adolescente presenta mayor reactividad emocional y menor maduración prefrontal que el adulto, algunos divulgadores deducen de inmediato que la escuela debe renunciar a exigir autorregulación y deliberación racional en secundaria. Ese salto lógico ilustra la falacia naturalista: confundir una descripción empírica de cómo operan ciertos procesos biológicos en un momento dado con una prescripción normativa sobre lo que debe hacerse pedagógicamente. Precisamente porque la plasticidad sináptica depende de la exigencia del entorno, un ambiente escolar que deserta de cultivar el juicio crítico priva al joven del estímulo necesario para consolidar esas funciones ejecutivas.',
      ],
    },
    prompt:
      'La relación entre la premisa neurobiológica y la conclusión pedagógica del autor puede sintetizarse así:',
    options: [
      'Una limitación evolutiva descrita empíricamente no justifica disminuir la exigencia formativa, sino que fundamenta la necesidad de mediar deliberadamente su desarrollo.',
      'Las investigaciones sobre maduración prefrontal carecen de validez científica porque fueron diseñadas sin participación de docentes de secundaria.',
      'La neurobiología demuestra que los adolescentes son incapaces de autorregulación hasta alcanzar la mayoría de edad jurídica.',
      'Toda prescripción pedagógica debe deducirse de manera automática a partir de estudios de imagenología cerebral.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'El autor denuncia pasar del "es" biológico al "debe" pasivo, señalando que la plasticidad sináptica requiere precisamente estímulo y exigencia formativa para consolidar las funciones ejecutivas.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: captura la crítica a la falacia naturalista y la inferencia pedagógica.'},
        {optionIndex: 1, reason: 'Incorrecta: el autor no rechaza el dato neurobiológico, sino la inferencia normativa abusiva.'},
        {optionIndex: 2, reason: 'Incorrecta: contradice el concepto de plasticidad dependiente del entorno.'},
        {optionIndex: 3, reason: 'Incorrecta: afirma exactamente lo contrario.'},
      ],
      competencyTested: 'Identificación de la falacia naturalista (ser vs. deber ser) en textos académicos',
    },
  },

  // =========================================================================
  // RAZONAMIENTO CUANTITATIVO EXPANDIDO
  // =========================================================================
  {
    id: 'RC-EXP-01',
    familyId: 'FAM-RC-TIEMPO-RITMO',
    axis: 'razonamiento_cuantitativo',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Modelación de tasas y optimización de tiempo en prueba escrita',
    isParametric: false,
    normativeRef: 'Eje Razonamiento Cuantitativo · Razones de cambio y gestión temporal',
    stimulus: {
      kind: 'caso_cuantitativo',
      title: 'Distribución temporal en prueba escrita de aptitudes y competencias',
      paragraphs: [
        'Un aspirante dispone de 240 minutos totales para resolver una prueba de 100 preguntas. Durante los primeros 90 minutos responde 30 preguntas de Lectura Crítica densa, con un rendimiento del 80% de acierto en ese bloque. Desea completar las 70 preguntas restantes dejando exactamente 15 minutos finales para revisión general.',
      ],
    },
    prompt:
      '¿Qué porcentaje debe reducir en promedio su tiempo por pregunta en las 70 preguntas restantes respecto al ritmo que llevó en las primeras 30?',
    options: [
      'Debe reducir su tiempo promedio por pregunta en un 35,7% aproximadamente (pasa de 3,00 min/pregunta a 1,93 min/pregunta).',
      'Debe reducir su tiempo promedio por pregunta en exactamente un 50,0%, pasando de 3,00 a 1,50 minutos por pregunta.',
      'Debe reducir su tiempo promedio por pregunta en un 28,6% aproximadamente, pues dispone de 150 minutos completos para 70 preguntas.',
      'Le alcanza manteniendo exactamente el mismo ritmo de 3,00 minutos por pregunta si responde al azar las últimas 10.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'Ritmo inicial = 90 min / 30 preguntas = 3,00 min/pregunta. Tiempo restante útil = 240 − 90 − 15 = 135 minutos para 70 preguntas ⇒ 135 / 70 ≈ 1,9286 min/pregunta. Reducción porcentual = (3,00 − 1,9286) / 3,00 = 1,0714 / 3,00 ≈ 35,71%.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: descuenta los 15 min de revisión y calcula la variación relativa exacta.'},
        {optionIndex: 1, reason: 'Incorrecta: sobreestima la reducción requerida.'},
        {optionIndex: 2, reason: 'Incorrecta: olvida descontar los 15 minutos de revisión (150/70 = 2,14 ⇒ −28,6%).'},
        {optionIndex: 3, reason: 'Incorrecta: 70 × 3 = 210 min, que excede por mucho los 135 min disponibles.'},
      ],
      competencyTested: 'Cálculo de tasas medias y variación porcentual bajo restricciones',
    },
  },
  {
    id: 'RC-EXP-02',
    familyId: 'FAM-RC-DESVIACION-MEDIANA',
    axis: 'razonamiento_cuantitativo',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Interpretación de medidas de tendencia central y valores atípicos',
    isParametric: false,
    normativeRef: 'Eje Razonamiento Cuantitativo · Media, mediana y robustez estadística',
    stimulus: {
      kind: 'caso_cuantitativo',
      title: 'Impacto de puntajes extremos en evaluación institucional de un grupo',
      paragraphs: [
        'En un grupo de 9 docentes evaluados en un simulacro diagnóstico, los puntajes ordenados de menor a mayor fueron: 42, 54, 56, 58, 60, 62, 64, 66 y 96. Un coordinador observa que el promedio aritmético del grupo es 62,00 y concluye que "más del 70% del grupo supera el umbral de 60,00 puntos".',
      ],
    },
    prompt:
      'Al auditar los datos ordenados, ¿qué precisión estadística corrige la afirmación del coordinador?',
    options: [
      'Aunque la media es 62,00 (inflada por el valor atípico 96) y la mediana es 60,00, solo 5 de los 9 docentes (55,6%) alcanzaron o superaron 60,00 puntos, y únicamente 4 (44,4%) superaron estrictamente 60,00.',
      'La mediana es 62,00 igual que la media aritmética, por lo cual exactamente el 50% de los docentes se ubica por encima de 62,00.',
      'Al eliminar el valor atípico 96, la mediana desciende drásticamente a 54,00 puntos, demostrando que el grupo reprueba masivamente.',
      'El promedio real del grupo sin considerar el puntaje máximo de 96 sigue siendo superior a 60,00 (exactamente 60,50).',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'Suma = 558 ⇒ Media = 558 / 9 = 62,00. El dato central (posición 5) es la mediana = 60,00. Los puntajes ≥ 60 son {60, 62, 64, 66, 96} = 5/9 = 55,56%, muy lejos de "más del 70%". Si se excluye 96, el promedio de los 8 restantes es 462 / 8 = 57,75 (< 60), y la mediana de los 8 sería (58+60)/2 = 59.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: contrasta media, mediana y proporciones exactas frente al umbral.'},
        {optionIndex: 1, reason: 'Incorrecta: la mediana es 60,00, no 62,00.'},
        {optionIndex: 2, reason: 'Incorrecta: sin el 96 la mediana pasa a 59,00, no a 54,00.'},
        {optionIndex: 3, reason: 'Incorrecta: 462 / 8 = 57,75, por debajo de 60,00.'},
      ],
      competencyTested: 'Análisis crítico de media, mediana y efecto de valores extremos',
    },
  },

  // =========================================================================
  // COMPETENCIAS CIUDADANAS Y BLANDAS EXPANDIDAS (10 NUEVOS CASOS RIGUROSOS)
  // =========================================================================
  {
    id: 'CC-EXP-01',
    familyId: 'FAM-CC-PARTICIPACION-EST',
    axis: 'competencias_ciudadanas',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Democracia escolar y garantías de participación estudiantil',
    isParametric: false,
    normativeRef: 'Ley 115 de 1994 · Decreto 1075 · Personero Estudiantil y Gobierno Escolar',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Censura previa a propuestas del Personero Estudiantil',
      paragraphs: [
        'Durante la campaña para Personero Estudiantil, una candidata de grado undécimo incluye en su programa la solicitud formal de auditar la calidad nutricional del Programa de Alimentación Escolar (PAE) y publicar un informe semestral en la cartelera institucional. Un directivo le exige retirar ese punto de su campaña argumentando que "las cuestiones administrativas y del PAE no competen a los estudiantes y generan malestar frente a los contratistas".',
      ],
    },
    prompt:
      'Desde el marco constitucional de participación democrática escolar y las funciones del Personero Estudiantil, ¿cómo debe valorarse la exigencia del directivo?',
    options: [
      'Resulta improcedente y restrictiva del derecho de participación: el Personero tiene la función legal de promover el cumplimiento de los derechos de los estudiantes —incluida la alimentación escolar digna— y canalizar peticiones respetuosas ante las instancias competentes.',
      'Es procedente porque la Ley 115 limita las funciones del Personero Estudiantil exclusivamente a organizar actividades culturales y deportivas.',
      'Es válida siempre que la candidata cuente con menos de 18 años y no tenga autorización notariada de sus padres para ejercer veeduría ciudadana.',
      'Debe resolverse cancelando la elección del Personero Estudiantil por el año en curso hasta que finalice el contrato vigente del PAE.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'El artículo 2.3.3.1.5.11 del Decreto 1075 (Decreto 1860/94) asigna al Personero Estudiantil la promoción de los derechos y deberes de los estudiantes, recibir sus quejas y presentar solicitudes ante el rector para proteger derechos fundamentales, como el bienestar y alimentación escolar.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: protege la democracia escolar y el alcance legal de la personería estudiantil.'},
        {optionIndex: 1, reason: 'Incorrecta: reduce falsamente la personería a recreación.'},
        {optionIndex: 2, reason: 'Incorrecta: la ciudadanía escolar no requiere mayoría de edad ni poder notarial.'},
        {optionIndex: 3, reason: 'Incorrecta: suspender elecciones escolares vulnera normas de obligatorio cumplimiento.'},
      ],
      competencyTested: 'Garantía de democracia participativa y derechos estudiantiles',
    },
  },
  {
    id: 'CC-EXP-02',
    familyId: 'FAM-CC-INTERCULTURALIDAD',
    axis: 'competencias_ciudadanas',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Pluralismo cultural y enfoque diferencial en aula',
    isParametric: false,
    normativeRef: 'Constitución Política Arts. 7 y 70 · Enfoque étnico y territorial',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Integración de saberes comunitarios e interculturalidad en sede receptora',
      paragraphs: [
        'A una institución educativa urbana ingresan doce estudiantes pertenecientes a familias indígenas desplazadas que hablan su lengua propia en casa y enfrentan burlas de algunos compañeros por su acento al hablar español. Varios docentes sugieren prohibir el uso de su lengua materna incluso en los descansos para "acelerar su adaptación al grupo mayoritario".',
      ],
    },
    prompt:
      '¿Qué decisión pedagógica y ciudadana honra el mandato constitucional de diversidad étnica y cultural?',
    options: [
      'Rechazar cualquier prohibición lingüística, intervenir las burlas mediante acciones pedagógicas y ruta convivencial contra la discriminación, e incorporar el diálogo intercultural en el aula valorando el bilingüismo como riqueza epistémica.',
      'Mantener la prohibición únicamente durante las primeras ocho semanas mientras el área de Lengua Castellana realiza nivelación fonética intensiva.',
      'Agrupar a los doce estudiantes en un salón separado durante toda la jornada para evitar roces lingüísticos con los demás alumnos.',
      'Permitir que las burlas se resuelvan espontáneamente entre los niños sin intervención adulta para fomentar su autonomía social.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'La Constitución protege las lenguas y culturas étnicas (Art. 7 y 10); prohibir la lengua materna o segregar en aulas aparte vulnera derechos fundamentales. La escuela debe frenar la discriminación y promover interculturalidad.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: articula protección contra discriminación y pedagogía intercultural.'},
        {optionIndex: 1, reason: 'Incorrecta: toda prohibición de la lengua propia en el colegio es asimilacionismo discriminatorio.'},
        {optionIndex: 2, reason: 'Incorrecta: la segregación en aula separada vulnera el derecho a educación inclusiva sin discriminación.'},
        {optionIndex: 3, reason: 'Incorrecta: omitir intervención frente a acoso discriminatorio incumple la Ley 1620.'},
      ],
      competencyTested: 'Enfoque diferencial, interculturalidad y prevención de discriminación escolar',
    },
  },
  {
    id: 'CC-EXP-03',
    familyId: 'FAM-CC-PRIVACIDAD-DATOS',
    axis: 'competencias_ciudadanas',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Ética pública, confidencialidad y protección de datos sensibles de menores',
    isParametric: false,
    normativeRef: 'Ley 1581 de 2012 · Ley 1098 de 2006 (Infancia y Adolescencia) · Reserva documental',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Publicación de diagnósticos clínicos y fotografías en redes institucionales',
      paragraphs: [
        'Para demostrar resultados de inclusión ante la comunidad, el encargado de comunicaciones del colegio propone publicar en la página pública de Facebook un álbum fotográfico de estudiantes con discapacidad junto con un resumen de sus diagnósticos médicos y condiciones familiares socioeconómicas.',
      ],
    },
    prompt:
      '¿Qué criterio ético y legal debe regir obligatoriamente frente a esta propuesta?',
    options: [
      'Impedir la divulgación de datos clínicos o socioeconómicos sensibles (sujetos a reserva legal absoluta) y restringir cualquier imagen de menores a autorización previa, expresa e informada de los acudientes sin exponer condiciones médicas ni vulnerabilidad.',
      'Autorizar la publicación de los diagnósticos siempre que se omita el número de documento de identidad de los estudiantes.',
      'Publicar libremente las fotografías y reseñas familiares dado que la institución es oficial y está obligada por principio de transparencia pública.',
      'Solicitar autorización verbal únicamente a los estudiantes mayores de 10 años para publicar su historial clínico escolar.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'La historia clínica, diagnósticos y condiciones de vulnerabilidad de NNA son datos sensibles protegidos por reserva legal (Ley 1581 de 2012 y Ley 1098 de 2006). Su publicación sin garantías y protección de intimidad vulnera derechos fundamentales.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: protege datos sensibles, intimidad y consentimiento informado parental.'},
        {optionIndex: 1, reason: 'Incorrecta: asociar imagen identificable con diagnóstico clínico sigue revelando datos sensibles.'},
        {optionIndex: 2, reason: 'Incorrecta: la transparencia pública aplica a gestión y presupuesto, jamás a intimidad clínica de menores.'},
        {optionIndex: 3, reason: 'Incorrecta: los menores no otorgan consentimiento válido para exponer datos clínicos sensibles.'},
      ],
      competencyTested: 'Protección de datos sensibles e intimidad de niños, niñas y adolescentes',
    },
  },
  {
    id: 'CC-EXP-04',
    familyId: 'FAM-CC-EMBARAZO-ESCOLAR',
    axis: 'competencias_ciudadanas',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Protección de permanencia escolar y no discriminación',
    isParametric: false,
    normativeRef: 'Constitución Política Art. 67 · Jurisprudencia protección a estudiantes gestantes',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Permanencia escolar de estudiante en estado de embarazo',
      paragraphs: [
        'Una estudiante de grado décimo informa que tiene cinco meses de embarazo. Un sector del consejo de profesores propone exigirle trasladarse obligatoriamente a jornada sabatina de educación para adultos argumentando que "su presencia en jornada regular puede distraer a las compañeras o exponerla a empujones en los descansos".',
      ],
    },
    prompt:
      'Conforme al ordenamiento constitucional colombiano y el deber de protección escolar, ¿qué decisión es jurídicamente obligatoria?',
    options: [
      'Garantizar su permanencia en la jornada regular si ella así lo decide, implementar flexibilización académica razonable para sus controles prenatales y licencia posparto, y prevenir cualquier estigmatización o trato discriminatorio.',
      'Trasladarla por resolución rectoral a jornada sabatina como medida preventiva de seguridad física obligatoria.',
      'Suspender temporalmente su matrícula durante el último trimestre de gestación y reintegrarla el año siguiente mediante validación.',
      'Someter a votación de los padres de familia del curso si autorizan su continuidad en el aula regular.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'La Corte Constitucional prohíbe expulsar, suspender o trasladar compulsivamente a jornada nocturna/sabatina a estudiantes embarazadas. La institución debe asegurar permanencia con apoyos y flexibilización académica.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: garantiza igualdad, no discriminación y permanencia escolar.'},
        {optionIndex: 1, reason: 'Incorrecta: el traslado forzoso por embarazo constituye discriminación prohibida.'},
        {optionIndex: 2, reason: 'Incorrecta: suspender la matrícula vulnera el núcleo esencial del derecho a la educación.'},
        {optionIndex: 3, reason: 'Incorrecta: los derechos fundamentales no se someten a plebiscito de terceros.'},
      ],
      competencyTested: 'Protección constitucional contra discriminación por maternidad en el ámbito escolar',
    },
  },
  {
    id: 'CC-EXP-05',
    familyId: 'FAM-CC-ETICA-PUBLICA',
    axis: 'competencias_ciudadanas',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Integridad del servidor público y conflicto de intereses',
    isParametric: false,
    normativeRef: 'Ley 1952 de 2019 (Código General Disciplinario) · Probidad y conflicto de intereses',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Oferta de comisión editorial y conflicto de intereses en selección de textos',
      paragraphs: [
        'Una editorial privada ofrece a los docentes del área de Matemáticas de un colegio oficial financiar un congreso turístico de fin de semana a cambio de incluir en la lista escolar del próximo año sus cartillas impresas de compra obligatoria por las familias.',
      ],
    },
    prompt:
      '¿Cuál es el juicio ético y disciplinario correcto frente a esta práctica?',
    options: [
      'Rechazar tajantemente la dádiva por configurar conflicto de intereses y vulneración del deber de probidad del servidor público, y seleccionar materiales pedagógicos únicamente por criterios académicos y de gratuidad/acceso.',
      'Aceptar el viaje de formación siempre que la editorial entregue becas para tres estudiantes de bajos recursos.',
      'Someter el beneficio a votación interna del departamento de Matemáticas para decidir de forma colectiva y transparente.',
      'Aceptar la invitación a título personal aclarando que no existe un contrato escrito firmado ante notaría.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'Los docentes oficiales son servidores públicos sujetos al régimen disciplinario: recibir beneficios o dádivas condicionadas a orientar compras de familias o decisiones institucionales constituye falta grave por conflicto de intereses y venalidad.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: preserva la probidad pública y protege la economía de las familias.'},
        {optionIndex: 1, reason: 'Incorrecta: compensar con becas no sanea la ilegalidad del soborno comercial.'},
        {optionIndex: 2, reason: 'Incorrecta: la decisión colectiva de cometer una falta disciplinaria no la legitima.'},
        {optionIndex: 3, reason: 'Incorrecta: el conflicto de intereses no depende de la existencia de contrato notariado.'},
      ],
      competencyTested: 'Integridad pública y prevención de conflictos de interés en la función docente',
    },
  },
  {
    id: 'CC-EXP-06',
    familyId: 'FAM-CC-RELACION-FAMILIAS',
    axis: 'competencias_ciudadanas',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Comunicación asertiva y corresponsabilidad familia-escuela',
    isParametric: false,
    normativeRef: 'Decreto 1286 de 2005 · Participación de padres y manejo de crisis comunicativa',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Reclamo airado de acudiente frente a valoración académica',
      paragraphs: [
        'Al finalizar la jornada, un padre de familia llega alterado al portón del colegio y acusa a gritos a una docente frente a otros acudientes de "tener persecución personal" contra su hijo por haber reprobado un área en el tercer período.',
      ],
    },
    prompt:
      '¿Cuál manejo comunicativo y procedimental demuestra mayor madurez profesional y competencia blanda?',
    options: [
      'Mantener tono sereno sin responder a la provocación pública, invitar al acudiente a un espacio privado de atención con presencia de coordinación u orientación si es necesario, presentar las evidencias objetivas del proceso evaluativo según el SIEE y concertar un plan de apoyo.',
      'Confrontar de inmediato al padre en el portón frente a la comunidad para defender la autoridad docente y exigirle retractación pública antes de revisar notas.',
      'Modificar de inmediato la nota en planilla a aprobatoria para desescalar el altercado y evitar una queja escrita ante la Secretaría de Educación.',
      'Negarse definitivamente a atender al acudiente durante el resto del año lectivo remitiendo cualquier consulta exclusivamente por correo certificado.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'La comunicación asertiva traslada el conflicto de la escena pública a un entorno institucional seguro, despersonaliza el desacuerdo mediante evidencias del SIEE y orienta la energía hacia la mejora del aprendizaje.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: combina regulación emocional, debido proceso evaluativo y corresponsabilidad.'},
        {optionIndex: 1, reason: 'Incorrecta: escalar la confrontación pública deteriora el clima institucional.'},
        {optionIndex: 2, reason: 'Incorrecta: ceder a la intimidación adultera la evaluación.'},
        {optionIndex: 3, reason: 'Incorrecta: rompe el deber de comunicación y atención a familias.'},
      ],
      competencyTested: 'Regulación emocional, comunicación asertiva y manejo constructivo de quejas',
    },
  },

  // =========================================================================
  // PEDAGOGÍA, NORMATIVIDAD Y GESTIÓN EXPANDIDA (10 NUEVOS CASOS RIGUROSOS)
  // =========================================================================
  {
    id: 'PG-EXP-01',
    familyId: 'FAM-PG-JORNADA-1850',
    axis: 'pedagogia_gestion',
    targetCategories: ['DIRECTIVO_DOCENTE', 'DOCENTE_AULA'],
    cognitiveLevel: 'Aplicación normativa de jornada escolar y laboral (Decreto 1850)',
    isParametric: false,
    normativeRef: 'Decreto 1850 de 2002 (compilado en Decreto 1075) · Jornada escolar y asignación académica',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Distribución de la jornada laboral docente de ocho horas diarias',
      paragraphs: [
        'En una institución educativa de secundaria, un grupo de docentes sostiene que, una vez cumplidas sus 22 horas semanales efectivas de asignación académica en aula, no tienen obligación de participar en reuniones de área, atención a padres de familia ni proyectos pedagógicos transversales dentro del establecimiento.',
      ],
    },
    prompt:
      'Conforme al Decreto 1850 de 2002 (compilado en el Decreto 1075 de 2015), ¿cuál interpretación jurídica delimita correctamente la jornada laboral docente?',
    options: [
      'La jornada laboral de los docentes es de ocho (8) horas diarias (40 semanales): mínimo seis (6) horas de permanencia en el establecimiento —dentro de las cuales se cumplen las 22 horas de asignación académica en secundaria/media más actividades curriculares complementarias— y dos (2) horas diarias dedicadas a actividades propias del cargo fuera o dentro de la sede.',
      'La jornada laboral docente equivale exclusivamente a las 22 horas semanales de clase en aula, siendo cualquier actividad de planeación o atención a familias voluntaria y no remunerada.',
      'Todos los docentes deben permanecer obligatoriamente ocho (8) horas diarias continuas dentro del aula dictando 40 horas semanales de clase efectiva.',
      'Las reuniones de Consejo Académico y proyectos transversales solo pueden programarse en fines de semana con pago adicional de horas extras.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'El Decreto 1850 de 2002 establece 8 horas diarias de jornada laboral docente: al menos 6 horas diarias dentro de la institución educativa (donde se distribuye la asignación académica de 20h preescolar / 25h primaria / 22h secundaria-media y las actividades curriculares complementarias como atención a padres, evaluación, planeación y proyectos) y 2 horas adicionales.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: precisa las 8h laborales, 6h de permanencia mínima institucional y actividades complementarias.'},
        {optionIndex: 1, reason: 'Incorrecta: confunde asignación académica de aula (22h) con jornada laboral total (40h).'},
        {optionIndex: 2, reason: 'Incorrecta: confunde asignación académica con permanencia total.'},
        {optionIndex: 3, reason: 'Incorrecta: forman parte ordinaria de las actividades curriculares complementarias.'},
      ],
      competencyTested: 'Régimen legal de jornada escolar, asignación académica y jornada laboral',
    },
  },
  {
    id: 'PG-EXP-02',
    familyId: 'FAM-PG-PAE-MATRICULA',
    axis: 'pedagogia_gestion',
    targetCategories: ['DIRECTIVO_DOCENTE', 'DOCENTE_AULA', 'DOCENTE_ORIENTADOR'],
    cognitiveLevel: 'Derecho al acceso escolar sin barreras documentales',
    isParametric: false,
    normativeRef: 'Decreto 1075 de 2015 y directivas MEN · Acceso oportuno al sistema educativo',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Solicitud de cupo escolar para menor migrante o desplazado sin certificados previos',
      paragraphs: [
        'En el mes de marzo llega a la secretaría de un colegio oficial la madre de un niño de nueve años proveniente de otro país/región en situación de desplazamiento, solicitando cupo en básica primaria sin contar con boletines apostillados ni certificado de notas del establecimiento anterior. El secretario escolar le informa que sin documentos completos no puede matricularlo hasta el próximo año.',
      ],
    },
    prompt:
      'De acuerdo con las directrices del Ministerio de Educación Nacional y el principio constitucional de prevalencia de los derechos del menor, ¿cómo debe proceder la institución?',
    options: [
      'Garantizar el ingreso inmediato al sistema escolar asignando el grado correspondiente mediante valoración diagnóstica de saberes realizada por el establecimiento (validación/nivelación interna según SIEE), registrarlo en SIMAT y orientar a la familia en la regularización progresiva de documentos sin condicionar el cupo.',
      'Mantener al niño como "asistente oyente informal" sin registro en el SIMAT ni derecho a boletines hasta que presente los certificados apostillados originales.',
      'Negar la matrícula ordinaria y remitir al niño de nueve años a programas nocturnos de validación para adultos.',
      'Exigir una póliza privada de seguro estudiantil paga por la familia antes de permitir su ingreso a clase.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'La normatividad colombiana prohíbe negar el acceso educativo por falta de documentos previos o estatus migratorio: la institución debe matricular, ubicar por valoración pedagógica de competencias y registrar en SIMAT para activar el servicio.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: asegura acceso inmediato, valoración diagnóstica interna y registro oficial en SIMAT.'},
        {optionIndex: 1, reason: 'Incorrecta: la figura de "oyente" informal niega certificación y protección.'},
        {optionIndex: 2, reason: 'Incorrecta: la educación de adultos no aplica a un niño de 9 años.'},
        {optionIndex: 3, reason: 'Incorrecta: viola el principio de gratuidad y acceso sin barreras económicas.'},
      ],
      competencyTested: 'Garantía de acceso educativo sin barreras burocráticas ni documentales',
    },
  },
  {
    id: 'PG-EXP-03',
    familyId: 'FAM-PG-ASCENSO-1278',
    axis: 'pedagogia_gestion',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Comprensión estatutaria del escalafón docente (Decreto 1278)',
    isParametric: false,
    normativeRef: 'Decreto Ley 1278 de 2002 (Arts. 19–26) · Escalafón y evaluación anual de desempeño',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Requisitos de movilidad en el Escalafón Docente bajo Decreto 1278',
      paragraphs: [
        'Un docente nombrado en propiedad en el Grado 2 Nivel A del Escalafón Docente (Decreto 1278 de 2002) obtiene su título de Maestría en Educación debidamente convalidado y pregunta a la coordinación si dicho título produce automáticamente su ascenso salarial al Grado 3 Nivel A a partir del mes siguiente a la radicación del diploma.',
      ],
    },
    prompt:
      '¿Qué precisión normativa del Decreto Ley 1278 de 2002 aclara correctamente su situación estatutaria?',
    options: [
      'La obtención de maestría o doctorado es un requisito académico habilitante para el Grado 3, pero la reubicación salarial o ascenso de grado en el Decreto 1278 NO es automática por título: exige superar las evaluaciones anuales de desempeño previas y aprobar el proceso de evaluación de competencias / carácter diagnóstico-formativo convocado conforme a disponibilidad presupuestal.',
      'Todo título de maestría produce ascenso inmediato y automático al Grado 3 dentro de los quince días hábiles siguientes a su registro en la Secretaría de Educación.',
      'Los docentes vinculados mediante concurso de méritos bajo el Decreto 1278 permanecen de por vida en el mismo nivel salarial sin posibilidad de ascenso por posgrado.',
      'El ascenso al Grado 3 depende únicamente de acumular cinco años de antigüedad en zona rural sin necesidad de evaluación.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'A diferencia del antiguo Decreto 2277 (donde el ascenso era por tiempo de servicio y créditos/títulos), el Decreto 1278 exige concurrencia de tiempo de servicio, evaluación de desempeño satisfactoria, título requerido para el grado y aprobación de la evaluación para ascenso/reubicación salarial.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: distingue con rigor el sistema de mérito del Decreto 1278 frente al automatismo por antigüedad o título.'},
        {optionIndex: 1, reason: 'Incorrecta: no existe ascenso automático inmediato solo por radicar diploma.'},
        {optionIndex: 2, reason: 'Incorrecta: el estatuto sí contempla movilidad por grados (1, 2, 3) y niveles salariales (A, B, C, D).'},
        {optionIndex: 3, reason: 'Incorrecta: desconoce el requisito esencial de evaluación.'},
      ],
      competencyTested: 'Conocimiento del régimen de ascenso y reubicación del Decreto 1278 de 2002',
    },
  },
  {
    id: 'PG-EXP-04',
    familyId: 'FAM-PG-PERDIDA-ANIO',
    axis: 'pedagogia_gestion',
    targetCategories: ['DOCENTE_AULA', 'DIRECTIVO_DOCENTE'],
    cognitiveLevel: 'SIEE y debido proceso en no promoción escolar',
    isParametric: false,
    normativeRef: 'Decreto 1290 de 2009 · Informes periódicos y alertas tempranas de reprobación',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Reprobación sorpresiva al cierre del cuarto período',
      paragraphs: [
        'Durante los tres primeros períodos del año, un estudiante recibió reportes boletín con desempeño "Básico" y "Alto" en Ciencias Naturales. En diciembre, la familia es notificada de que el estudiante reprobó la asignatura y pierde el año escolar porque un trabajo final valía el 50% de toda la nota anual, sin que existiera registro previo de alerta ni plan de mejoramiento.',
      ],
    },
    prompt:
      'Frente a los principios del Decreto 1290 de 2009 y el debido proceso evaluativo, ¿qué irregularidad pedagógica y normativa se configura?',
    options: [
      'Se vulnera la evaluación continua, integral y formativa y el derecho a conocer oportunamente el proceso: el SIEE debe garantizar seguimiento periódico, estrategias de apoyo permanentes durante el año y reglas transparentes de ponderación que impidan decisiones sorpresivas basadas en una única actividad punitiva.',
      'Ninguna irregularidad, dado que el principio de libertad de cátedra faculta a cada docente a asignar el 100% de la calificación anual en el examen final de noviembre.',
      'La única irregularidad consiste en usar la escala nacional "Básico y Alto" en lugar de la escala numérica única obligatoria de 0 a 10.',
      'El estudiante debe ser promovido automáticamente sin presentar actividades de apoyo porque está prohibido reprobar un solo área en Colombia.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'El Decreto 1290 exige evaluación continua, estrategias de apoyo para superar debilidades durante todo el año y transparencia en el SIEE; concentrar una reprobación sorpresiva en un solo trabajo final tras reportes aprobatorios quebranta el debido proceso pedagógico.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: sintetiza los principios de continuidad, apoyo oportuno y transparencia del SIEE.'},
        {optionIndex: 1, reason: 'Incorrecta: la autonomía docente no autoriza desconocer el SIEE ni el carácter continuo de la evaluación.'},
        {optionIndex: 2, reason: 'Incorrecta: la escala nacional obligatoria es precisamente Superior, Alto, Básico y Bajo.'},
        {optionIndex: 3, reason: 'Incorrecta: el SIEE sí puede establecer criterios de no promoción, pero con debido proceso y apoyos.'},
      ],
      competencyTested: 'Garantías procesales y formativas del Decreto 1290 de 2009',
    },
  },
  {
    id: 'PG-EXP-05',
    familyId: 'FAM-PG-PEI-COMUNITARIO',
    axis: 'pedagogia_gestion',
    targetCategories: ['DIRECTIVO_DOCENTE', 'DOCENTE_AULA', 'DOCENTE_ORIENTADOR'],
    cognitiveLevel: 'Construcción participativa del Proyecto Educativo Institucional (PEI)',
    isParametric: false,
    normativeRef: 'Ley 115 de 1994 (Art. 73) · Decreto 1075 (Decreto 1860/94) · PEI',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Actualización del PEI contratada externamente sin consulta comunitaria',
      paragraphs: [
        'Un rector recién posesionado contrata con recursos del FSE a un consultor externo para que redacte íntegramente un nuevo PEI desde su oficina en otra ciudad y lo entrega impreso a los docentes el primer día de clases ordenando su cumplimiento inmediato.',
      ],
    },
    prompt:
      '¿Qué defecto estructural y normativo invalida este procedimiento frente a la naturaleza del PEI?',
    options: [
      'El PEI debe construirse y resignificarse mediante participación efectiva de la comunidad educativa (directivos, docentes, estudiantes, padres y egresados) respondiendo a las necesidades del contexto territorial, y ser adoptado formalmente por el Consejo Directivo.',
      'La contratación de un asesor externo para redactar el PEI es ilegal únicamente cuando su valor supera los veinte salarios mínimos mensuales.',
      'El PEI es un documento reservado de la rectoría que no requiere socialización previa con estudiantes ni familias.',
      'Solo el Consejo Académico de la Secretaría de Educación municipal tiene competencia para redactar y modificar el PEI de los colegios oficiales.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'El artículo 2.3.3.1.4.2 del Decreto 1075 exige que el PEI sea fruto de un proceso participativo de toda la comunidad educativa y adoptado por el Consejo Directivo, no un documento prefabricado e impuesto unilateralmente.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: destaca participación comunitaria, pertinencia contextual y adopción por Consejo Directivo.'},
        {optionIndex: 1, reason: 'Incorrecta: el problema central es sustantivo (falta de participación y adopción orgánica), no solo cuantía contractual.'},
        {optionIndex: 2, reason: 'Incorrecta: el PEI es público y de construcción comunitaria.'},
        {optionIndex: 3, reason: 'Incorrecta: el PEI es institucional, no redactado por la Secretaría de Educación.'},
      ],
      competencyTested: 'Naturaleza participativa y proceso legal de adopción del PEI',
    },
  },
  {
    id: 'PG-EXP-06',
    familyId: 'FAM-PG-PRIMEROS-AUXILIOS-PEI',
    axis: 'pedagogia_gestion',
    targetCategories: ['DOCENTE_ORIENTADOR', 'DIRECTIVO_DOCENTE', 'DOCENTE_AULA'],
    cognitiveLevel: 'Prevención psicosocial y corresponsabilidad institucional',
    isParametric: false,
    normativeRef: 'Ley 1620 de 2013 · Componente de Promoción y Prevención frente al consumo de SPA',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Abordaje institucional ante detección de consumo experimental de sustancias en jóvenes',
      paragraphs: [
        'En una institución educativa se detectan tres casos de estudiantes de grado noveno que han consumido sustancias psicoactivas fuera del plantel, pero llegan bajo sus efectos al aula. El comité directivo discute si la respuesta principal debe ser realizar requisas policiales semanales a todos los bolsos y expulsar de inmediato a cualquier estudiante involucrado.',
      ],
    },
    prompt:
      '¿Qué orientación responde integralmente al componente de Promoción, Prevención y Atención de la Ley 1620 y la política pública de salud escolar?',
    options: [
      'Articular acciones pedagógicas preventivas con el Docente Orientador, activar la ruta de atención con el sector salud y familias para valoración integral sin criminalizar ni estigmatizar, y evitar la expulsión punitiva que agrava la desescolarización y vulnerabilidad.',
      'Implementar requisas corporales directas por parte de los coordinadores todas las mañanas y cancelar automáticamente el cupo escolar al primer hallazgo.',
      'Omitir cualquier reporte a las familias o al sector salud para evitar conflictos jurídicos con los acudientes.',
      'Delegar el caso exclusivamente a los compañeros de curso mediante padrinazgo estudiantil sin intervención profesional.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'El consumo de SPA en adolescentes se aborda desde salud pública y protección integral: orientación psicosocial, vinculación con familias y EPS/sector salud, y retención protectora en el sistema escolar (evitando requisas invasivas ilegales o expulsión expulsiva).',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: prioriza enfoque de salud pública, protección y corresponsabilidad.'},
        {optionIndex: 1, reason: 'Incorrecta: las requisas corporales por directivos y expulsión sumaria vulneran derechos fundamentales.'},
        {optionIndex: 2, reason: 'Incorrecta: omitir notificación a familias y ruta de salud incumple el deber de cuidado.'},
        {optionIndex: 3, reason: 'Incorrecta: traslada una responsabilidad profesional y de salud pública a menores de edad.'},
      ],
      competencyTested: 'Rutas de prevención y atención psicosocial en el ámbito escolar',
    },
  },
  {
    id: 'LC-EXP-09',
    familyId: 'FAM-LC-DEMOCRACIA-DELIBERATIVA',
    axis: 'lectura_critica',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Evaluación de argumentos y distinción conceptual',
    isParametric: false,
    normativeRef: 'Eje Lectura Crítica · Teoría política y educación ciudadana',
    stimulus: {
      kind: 'texto_continuo',
      title: 'Consenso aparente y disenso democrático',
      source: 'Ensayo sobre filosofía política contemporánea',
      paragraphs: [
        'Suele celebrarse como éxito institucional la unanimidad en las decisiones colegiadas de una comunidad educativa. Sin embargo, cuando la unanimidad se logra mediante la fatiga de las minorías o la penalización informal de la disidencia técnica, no revela cohesión sino empobrecimiento deliberativo. La democracia deliberativa no exige suprimir el desacuerdo para simular armonía; exige someter las razones a escrutinio público de modo que incluso quien pierde una votación reconozca que sus objeciones fueron ponderadas con seriedad y quedaron registradas como límite frente a decisiones arbitrarias.',
      ],
    },
    prompt:
      '¿Cuál de las siguientes situaciones ilustraría el "empobrecimiento deliberativo" criticado por el autor?',
    options: [
      'Un consejo directivo aprueba todas las propuestas sin debate porque quienes formulan reparos técnicos son etiquetados como saboteadores del clima laboral.',
      'Un consejo académico registra en acta dos posiciones divergentes sobre el SIEE antes de someter a votación la fórmula mayoritaria.',
      'Una asamblea de docentes pospone una decisión presupuestal durante una semana para estudiar un informe financiero adicional.',
      'Un comité de convivencia solicita concepto jurídico antes de aplicar una medida pedagógica frente a una falta grave.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'El texto define el empobrecimiento deliberativo como la unanimidad lograda mediante "la penalización informal de la disidencia técnica", exactamente lo descrito en la opción A.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: ejemplifica la coacción informal que silencia el disenso técnico.'},
        {optionIndex: 1, reason: 'Incorrecta: ilustra precisamente la deliberación democrática que registra objeciones.'},
        {optionIndex: 2, reason: 'Incorrecta: muestra prudencia deliberativa basada en evidencia.'},
        {optionIndex: 3, reason: 'Incorrecta: refleja rigor procedimental.'},
      ],
      competencyTested: 'Aplicación de categorías conceptuales a casos institucionales',
    },
  },
  {
    id: 'LC-EXP-10',
    familyId: 'FAM-LC-LECTURA-CRITICA-HISTORIA',
    axis: 'lectura_critica',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Análisis historiográfico y sesgo anacrónico',
    isParametric: false,
    normativeRef: 'Eje Lectura Crítica · Pensamiento histórico y hermenéutica textual',
    stimulus: {
      kind: 'texto_continuo',
      title: 'El riesgo del presentismo en la enseñanza de la historia',
      source: 'Boletín de Didáctica de las Ciencias Sociales',
      paragraphs: [
        'Juzgar las instituciones del siglo XIX exclusivamente con el vocabulario moral y jurídico de los tratados contemporáneos de derechos humanos produce una ilusión pedagógica reconfortante, pero cognitivamente estéril: convierte el estudio del pasado en un tribunal retrospectivo que absuelve o condena personajes sin explicar las condiciones materiales, las creencias epistémicas y los márgenes reales de acción de aquella época. Comprender históricamente no implica justificar la injusticia pretérita; significa reconstruir por qué ciertas ideas resultaron pensables y hegemónicas en su contexto antes de evaluar sus rupturas posteriores.',
      ],
    },
    prompt:
      'Según el fragmento, ¿cuál es la distinción clave que debe evitar confundir el docente de historia?',
    options: [
      'Explicar las condiciones que hicieron posible un fenómeno histórico no equivale a legitimarlo moralmente, mientras que condenarlo sin contextualizar impide comprender su génesis.',
      'Los tratados contemporáneos de derechos humanos carecen de valor pedagógico cuando se analizan conflictos políticos del siglo XX.',
      'La enseñanza de la historia debe limitarse a memorizar cronologías objetivas absteniéndose de analizar creencias o conflictos sociales.',
      'Toda institución del pasado fue inevitable dada la estructura económica de su tiempo, por lo que es imposible evaluar rupturas éticas.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'El texto opone "comprender históricamente" (reconstruir condiciones de posibilidad) a "justificar la injusticia" y critica el presentismo que condena sin explicar.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: distingue con rigor comprensión contextual de justificación moral.'},
        {optionIndex: 1, reason: 'Incorrecta: no niega el valor de los derechos humanos, sino su uso anacrónico como sustituto de explicación.'},
        {optionIndex: 2, reason: 'Incorrecta: el texto pide reconstruir creencias y márgenes de acción, no memorizar fechas.'},
        {optionIndex: 3, reason: 'Incorrecta: el pasaje menciona explícitamente la evaluación de "rupturas posteriores".'},
      ],
      competencyTested: 'Comprensión metodológica y diferenciación entre explicación y valoración moral',
    },
  },
  {
    id: 'LC-EXP-11',
    familyId: 'FAM-LC-ESTADISTICA-MEDIOS',
    axis: 'lectura_critica',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Crítica de representaciones estadísticas engañosas',
    isParametric: false,
    normativeRef: 'Eje Lectura Crítica · Análisis de falacias en informes cuantitativos',
    stimulus: {
      kind: 'texto_continuo',
      title: 'Porcentajes relativos frente a riesgos absolutos',
      source: 'Nota metodológica sobre comunicación científica escolar',
      paragraphs: [
        'Un titular de prensa anuncia: "Se duplicaron las inasistencias injustificadas en los grados avanzados tras el cambio de horario escolar". Al revisar el informe técnico completo, se constata que la tasa pasó de 1,0% a 2,0% en una matrícula de 300 estudiantes, es decir, de 3 a 6 alumnos en un trimestre. Aunque el incremento relativo es técnicamente del 100% ("se duplicaron"), presentar esa cifra sin informar la base absoluta induce al lector a imaginar una crisis masiva de ausentismo.',
      ],
    },
    prompt:
      '¿Qué estrategia retórica engañosa expone el texto en el titular analizado?',
    options: [
      'Amplificar la alarma pública reportando únicamente la variación relativa (100%) sobre una incidencia inicial muy baja sin explicitar las magnitudes absolutas.',
      'Inventar datos inexistentes que contradicen aritméticamente las cifras registradas en el informe técnico del colegio.',
      'Confundir el porcentaje de inasistencias de los estudiantes de primaria con el promedio general de secundaria.',
      'Omitir la diferencia entre inasistencias justificadas por incapacidad médica y llegadas tarde a primera hora.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'Aunque pasar de 1% a 2% sí es duplicar en términos relativos (3 a 6 estudiantes), omitir la base absoluta distorsiona la percepción de magnitud del fenómeno.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: explica el contraste entre cambio relativo (100%) y cambio absoluto (+1 punto / 3 estudiantes).'},
        {optionIndex: 1, reason: 'Incorrecta: el titular es aritméticamente cierto ("técnicamente del 100%"), no inventa cifras.'},
        {optionIndex: 2, reason: 'Incorrecta: ajena al caso.'},
        {optionIndex: 3, reason: 'Incorrecta: el ejemplo habla exclusivamente de inasistencias injustificadas.'},
      ],
      competencyTested: 'Lectura crítica de retórica estadística en medios de comunicación',
    },
  },
  {
    id: 'LC-EXP-12',
    familyId: 'FAM-LC-PEDAGOGIA-CRITICA',
    axis: 'lectura_critica',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Postura implícita y análisis conceptual',
    isParametric: false,
    normativeRef: 'Eje Lectura Crítica · Pedagogía y emancipación intelectual',
    stimulus: {
      kind: 'texto_continuo',
      title: 'La pregunta genuina frente a la pregunta retórica escolar',
      source: 'Ensayo sobre interacción discursiva en el aula',
      paragraphs: [
        'En buena parte de las aulas, el intercambio verbal responde al patrón cerrado de iniciación-respuesta-evaluación: el docente formula una pregunta cuya respuesta única ya conoce de memoria, el estudiante intenta adivinar la palabra esperada y el docente valida o descarta en segundos. Bajo esa coreografía, interrogar deja de ser una invitación a investigar para convertirse en un examen oral disfrazado. Solo cuando el maestro formula problemas abiertos cuya respuesta exige construir evidencia y admite disenso legítimo, el lenguaje del aula recupera su función epistémica.',
      ],
    },
    prompt:
      '¿Qué rasgo define al patrón tradicional criticado como "examen oral disfrazado"?',
    options: [
      'El carácter convergente y predefinido de la interrogación docente, orientada a verificar coincidencia con una respuesta ya cerrada antes que a explorar razones.',
      'La realización de pruebas orales individuales al final del trimestre en reemplazo de evaluaciones escritas.',
      'La participación espontánea de los estudiantes formulando preguntas abiertas que el docente no puede responder.',
      'El uso de debates argumentativos donde el docente evalúa la solidez de las evidencias presentadas por los grupos.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'El texto critica la tríada cerrada donde "el docente formula una pregunta cuya respuesta única ya conoce de memoria" y el estudiante "intenta adivinar la palabra esperada".',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: describe la convergencia cerrada y verificadora del patrón tradicional.'},
        {optionIndex: 1, reason: 'Incorrecta: no se trata de exámenes trimestrales formales, sino de la dinámica cotidiana de clase.'},
        {optionIndex: 2, reason: 'Incorrecta: eso correspondería a apertura epistémica, opuesta al patrón criticado.'},
        {optionIndex: 3, reason: 'Incorrecta: es justamente la alternativa recomendada.'},
      ],
      competencyTested: 'Análisis pragmático del discurso pedagógico',
    },
  },
  {
    id: 'CC-EXP-07',
    familyId: 'FAM-CC-ACOSO-LABORAL',
    axis: 'competencias_ciudadanas',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Convivencia laboral y liderazgo ético entre colegas',
    isParametric: false,
    normativeRef: 'Ley 1010 de 2006 · Clima organizacional y trato digno entre pares docentes',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Exclusión sistemática de docente recién nombrado en período de prueba',
      paragraphs: [
        'Un docente recién llegado en período de prueba es excluido reiteradamente de las convocatorias del equipo de área, recibe burlas públicas sobre su inexperiencia en sala de profesores y un par de colegas antiguos le ocultan las fechas de entrega de informes académicos para hacerle quedar mal ante rectoría.',
      ],
    },
    prompt:
      'Si usted forma parte del equipo docente o directivo y presencia estas conductas, ¿cuál actuación refleja ética pública y responsabilidad convivencial?',
    options: [
      'Intervenir de forma firme frente al trato indigno, compartir con el colega la información institucional transparente, documentar los hechos si persisten para activar el Comité de Convivencia Laboral de la entidad territorial y promover una cultura de acogida profesional.',
      'Mantenerse al margen bajo el argumento de que los docentes antiguos tienen derecho consuetudinario a "probar el carácter" de los nuevos nombrados.',
      'Aconsejar al docente nuevo que renuncie a su plaza en período de prueba y solicite traslado inmediato para evitar conflictos.',
      'Organizar una represalia equivalente ocultando información a los docentes antiguos durante la siguiente semana institucional.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'El hostigamiento laboral y sabotaje de funciones vulnera la Ley 1010 de 2006 y deteriora el servicio educativo. La actuación ética protege la dignidad del colega, garantiza transparencia operativa y canaliza la prevención institucional.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: detiene el hostigamiento, restablece transparencia y activa mecanismos legales.'},
        {optionIndex: 1, reason: 'Incorrecta: normaliza el acoso laboral.'},
        {optionIndex: 2, reason: 'Incorrecta: penaliza a la víctima en lugar de corregir la conducta ilícita.'},
        {optionIndex: 3, reason: 'Incorrecta: escala el conflicto saboteando la gestión escolar.'},
      ],
      competencyTested: 'Ética de las relaciones laborales y prevención de hostigamiento',
    },
  },
  {
    id: 'CC-EXP-08',
    familyId: 'FAM-CC-LIBERTAD-CULTO',
    axis: 'competencias_ciudadanas',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Laicidad estatal y libertad de conciencia y cultos',
    isParametric: false,
    normativeRef: 'Constitución Política Art. 19 · Ley 133 de 1994 · Libertad religiosa en escuelas oficiales',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Obligatoriedad de actos confesionales en institución educativa oficial',
      paragraphs: [
        'En un colegio público, un directivo dispone que todos los lunes durante la primera hora de clase los estudiantes y docentes deben asistir obligatoriamente a un rito religioso confesional específico en el patio central, advirtiendo que quienes profesen otro credo o ninguno recibirán anotación disciplinaria en el observador por "desacato institucional".',
      ],
    },
    prompt:
      'Conforme al carácter pluralista del Estado Social de Derecho y la libertad de cultos (Art. 19 C.P. y Ley 115 Art. 23), ¿cuál es el análisis jurídico procedente?',
    options: [
      'Ninguna institución oficial puede imponer prácticas o ritos confesionales obligatorios ni sancionar a estudiantes o docentes por objeción de conciencia o credo diverso; debe garantizarse la participación voluntaria y alternativas académicas respetuosas.',
      'La orden es obligatoria si la mayoría de las familias del municipio pertenece a esa confesión religiosa.',
      'Solo los docentes tienen derecho a eximirse del acto religioso, pero los menores de edad deben asistir obligatoriamente.',
      'El área de Educación Religiosa escolar consiste legalmente en la práctica litúrgica obligatoria del culto mayoritario.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'La Constitución protege la libertad de conciencia y cultos (Art. 19) y Colombia es un Estado laico/pluralista. Nadie en una institución oficial puede ser compelido a participar en actos religiosos ni sancionado por no hacerlo.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: protege la libertad de conciencia y prohíbe coacción religiosa en entidades públicas.'},
        {optionIndex: 1, reason: 'Incorrecta: los derechos fundamentales de las minorías no se suprimen por regla de mayoría.'},
        {optionIndex: 2, reason: 'Incorrecta: los estudiantes son titulares plenos de libertad de conciencia y cultos.'},
        {optionIndex: 3, reason: 'Incorrecta: la educación religiosa escolar tiene enfoque plural y voluntario, nunca coactivo.'},
      ],
      competencyTested: 'Pluralismo religioso, laicidad institucional y derechos fundamentales',
    },
  },
  {
    id: 'CC-EXP-09',
    familyId: 'FAM-CC-MEDIO-AMBIENTE',
    axis: 'competencias_ciudadanas',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Responsabilidad socioambiental y participación comunitaria',
    isParametric: false,
    normativeRef: 'Decreto 1743 de 1994 (PRAE) · Educación ambiental y ciudadanía activa',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Contaminación de fuente hídrica veredal cercana a la escuela',
      paragraphs: [
        'Estudiantes de grado octavo descubren que una quebrada contigua a la sede rural presenta espuma tóxica periódica proveniente de vertimientos aguas arriba y proponen analizar el problema dentro del PRAE institucional. Algunos miembros de la comunidad piden al docente prohibir el tema porque "puede incomodar a productores locales influyentes".',
      ],
    },
    prompt:
      '¿Cuál decisión pedagógica y ciudadana equilibra rigor académico, formación democrática y seguridad comunitaria?',
    options: [
      'Acoger la inquietud estudiantil en el marco del PRAE mediante indagación científica rigurosa, análisis normativo del derecho al ambiente sano y canalización institucional ante la autoridad ambiental competente (CAR / Secretaría de Salud) sin exponer a los menores a confrontaciones directas.',
      'Prohibir cualquier estudio del tema hídrico en clase para preservar buenas relaciones vecinales con los productores de la vereda.',
      'Organizar a los estudiantes de octavo grado para bloquear la vía principal de la vereda sin informar a las familias ni a las autoridades.',
      'Limitar el PRAE exclusivamente a recoger papeles en el patio escolar evitando abordar problemáticas ambientales reales del territorio.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'El Decreto 1743 de 1994 concibe el PRAE como espacio de lectura crítica de problemáticas ambientales locales con rigor investigativo y articulación interinstitucional, protegiendo siempre la integridad de los estudiantes.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: une investigación científica escolar, ciudadanía responsable y cuidado de los menores.'},
        {optionIndex: 1, reason: 'Incorrecta: autocensura el currículo frente a un problema real de salud pública.'},
        {optionIndex: 2, reason: 'Incorrecta: expone innecesariamente la seguridad de menores de edad.'},
        {optionIndex: 3, reason: 'Incorrecta: trivializa la educación ambiental.'},
      ],
      competencyTested: 'Ciudadanía ambiental responsable y pertinencia territorial del PRAE',
    },
  },
  {
    id: 'CC-EXP-10',
    familyId: 'FAM-CC-MEDIACION-PARES',
    axis: 'competencias_ciudadanas',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Convivencia escolar y manejo de rumores en adolescentes',
    isParametric: false,
    normativeRef: 'Ley 1620 de 2013 · Situaciones Tipo I y prevención de escalamiento',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Conflicto interpersonal incipiente por rumores en octavo grado',
      paragraphs: [
        'Dos grupos de amigos en octavo grado discuten verbalmente por un rumor malintencionado surgido en un partido escolar, sin agresiones físicas ni acoso sistemático sostenido, pero con riesgo de escalar en los descansos si no se interviene a tiempo.',
      ],
    },
    prompt:
      'Conforme al Decreto 1965 de 2013, ¿cómo se clasifica esta situación y cuál es el protocolo adecuado?',
    options: [
      'Situación Tipo I (conflicto manejado inadecuadamente sin daño al cuerpo o salud ni sistematicidad de acoso); requiere mediación dialógica inmediata con las partes, establecimiento de acuerdos de reparación y seguimiento preventivo.',
      'Situación Tipo III que exige denuncia penal inmediata ante la Fiscalía General de la Nación antes de escuchar a los estudiantes.',
      'Falta académica grave que debe sancionarse reduciendo en dos unidades la nota definitiva de Educación Física.',
      'Asunto privado ajeno al colegio mientras no se produzcan lesiones físicas con incapacidad médica.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'El Decreto 1965 define las Situaciones Tipo I como conflictos esporádicos manejados inadecuadamente sin generar daño físico/psicológico grave ni sistematicidad; su atención se basa en mediación pedagógica oportuna y acuerdos restaurativos.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: clasifica exactamente Tipo I y aplica mediación preventiva.'},
        {optionIndex: 1, reason: 'Incorrecta: Tipo III aplica únicamente a presuntos delitos.'},
        {optionIndex: 2, reason: 'Incorrecta: prohibido sancionar conductas convivenciales rebajando notas académicas.'},
        {optionIndex: 3, reason: 'Incorrecta: la prevención temprana evita el escalamiento hacia violencia.'},
      ],
      competencyTested: 'Diferenciación precisa entre Situaciones Tipo I, II y III (Ley 1620)',
    },
  },
  {
    id: 'PG-EXP-07',
    familyId: 'FAM-PG-EVALUACION-ANUAL',
    axis: 'pedagogia_gestion',
    targetCategories: ['DIRECTIVO_DOCENTE', 'DOCENTE_AULA', 'DOCENTE_ORIENTADOR'],
    cognitiveLevel: 'Evaluación anual de desempeño laboral (Decreto 1278)',
    isParametric: false,
    normativeRef: 'Decreto Ley 1278 de 2002 (Art. 32) y Decreto 3782 de 2007 · Evaluación Anual de Desempeño',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Consecuencias estatutarias de dos evaluaciones anuales de desempeño no satisfactorias',
      paragraphs: [
        'Un docente nombrado en propiedad bajo el Decreto 1278 de 2002 obtiene calificación inferior al 60% (no satisfactoria) en su evaluación anual de desempeño laboral en el año 1, y tras recibir plan de mejoramiento vuelve a obtener calificación no satisfactoria en firme en el año 2 consecutivo.',
      ],
    },
    prompt:
      '¿Cuál es la consecuencia jurídica prevista expresamente en el artículo 32 del Decreto Ley 1278 de 2002?',
    options: [
      'El docente será excluido del Escalafón Docente y desvinculado del servicio mediante declaratoria de insubsistencia del nombramiento (retiro del cargo) una vez queden en firme las dos evaluaciones anuales consecutivas no satisfactorias.',
      'El docente desciende automáticamente un grado en el escalafón pero conserva su cargo en propiedad de forma vitalicia.',
      'Se le traslada obligatoriamente a una sede rural sin modificación alguna de su estatus en el escalafón.',
      'El resultado anual no tiene efectos jurídicos si el docente ya aprobó el período de prueba inicial.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'El artículo 32 del Decreto 1278 establece que el docente que obtenga evaluación anual de desempeño no satisfactoria (<60%) durante dos años consecutivos será excluido del escalafón y retirado del servicio.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: recoge la causal legal de retiro por dos evaluaciones anuales consecutivas <60%.'},
        {optionIndex: 1, reason: 'Incorrecta: el estatuto no contempla descenso punitivo de grado.'},
        {optionIndex: 2, reason: 'Incorrecta: el traslado no sustituye la causal de retiro establecida en la ley.'},
        {optionIndex: 3, reason: 'Incorrecta: la permanencia en carrera del 1278 está sujeta a evaluación continua de desempeño.'},
      ],
      competencyTested: 'Régimen de permanencia y evaluación anual de desempeño Decreto 1278',
    },
  },
  {
    id: 'PG-EXP-08',
    familyId: 'FAM-PG-SIEE-ESCALA',
    axis: 'pedagogia_gestion',
    targetCategories: ['DOCENTE_AULA', 'DIRECTIVO_DOCENTE'],
    cognitiveLevel: 'Articulación entre escala institucional y escala nacional (Decreto 1290)',
    isParametric: false,
    normativeRef: 'Decreto 1290 de 2009 (Art. 5) · Escala de valoración nacional y equivalencia institucional',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Autonomía de escala institucional frente a la Escala de Valoración Nacional',
      paragraphs: [
        'Al revisar el SIEE de una institución educativa oficial, el consejo académico propone adoptar una escala numérica propia de 1,0 a 5,0, y además suprimir de los certificados de estudio de grado noveno cualquier mención a la escala nacional ("Superior, Alto, Básico, Bajo") argumentando que la autonomía escolar permite usar únicamente números.',
      ],
    },
    prompt:
      '¿Qué precisión normativa del artículo 5 del Decreto 1290 de 2009 corrige esta propuesta?',
    options: [
      'La institución puede definir su propia escala numérica o conceptual en el SIEE, pero está obligada a expresar en los informes y certificados su equivalencia explícita con la Escala de Valoración Nacional (Desempeño Superior, Alto, Básico y Bajo) para garantizar movilidad estudiantil en todo el país.',
      'El Decreto 1290 obliga a todas las instituciones del país a usar exclusivamente escala numérica de 0 a 100 sin etiquetas cualitativas.',
      'Solo los colegios privados están obligados a usar la escala nacional, mientras los oficiales tienen libertad absoluta de suprimir equivalencias.',
      'La escala nacional únicamente aplica para las pruebas Saber 11° del ICFES y no para informes escolares internos.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'El artículo 5 del Decreto 1290 autoriza escalas propias pero impone su equivalencia obligatoria con la Escala Nacional (Superior, Alto, Básico, Bajo) para facilitar traslados y certificaciones entre instituciones.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: equilibra autonomía del SIEE con obligatoriedad de equivalencia nacional.'},
        {optionIndex: 1, reason: 'Incorrecta: no existe escala única de 0 a 100 impuesta nacionalmente.'},
        {optionIndex: 2, reason: 'Incorrecta: rige por igual para establecimientos oficiales y privados.'},
        {optionIndex: 3, reason: 'Incorrecta: rige expresamente para informes periódicos y certificados escolares.'},
      ],
      competencyTested: 'Sistema Institucional de Evaluación (SIEE) y Escala de Valoración Nacional',
    },
  },
  {
    id: 'PG-EXP-09',
    familyId: 'FAM-PG-RESERVA-DISCAPACIDAD',
    axis: 'pedagogia_gestion',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Conocimiento normativo del Concurso Docente CNSC',
    isParametric: false,
    normativeRef: 'Acuerdos CNSC 2917–3006 y Decreto 2011 de 2017 · Reglas de inscripción y vacantes',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Duda de aspirante sobre inscripción simultánea en varias OPEC',
      paragraphs: [
        'Una licenciada en Humanidades y Lengua Castellana cumple simultáneamente los requisitos del Manual de Funciones (Resolución 003842 de 2022) para postularse a Lengua Castellana en tres Entidades Territoriales Certificadas distintas y también al cargo de Coordinadora. Planea inscribirse en dos OPEC diferentes dentro de la misma convocatoria CNSC (Procesos 2917 a 3006) pagando ambos derechos de participación para asegurar un cupo.',
      ],
    },
    prompt:
      'De acuerdo con las reglas técnicas de los Acuerdos de Convocatoria de los Procesos 2917 a 3006, ¿qué ocurrirá con esa intención?',
    options: [
      'No es procedente: los Acuerdos establecen inscripción única en SIMO a un (1) solo empleo/OPEC dentro de los procesos convocados, por lo cual el aspirante debe elegir estratégicamente una única combinación de ETC y cargo.',
      'Puede inscribirse hasta en tres OPEC distintas siempre que pertenezcan a departamentos diferentes y pague derechos separados.',
      'Puede inscribirse simultáneamente como Docente de Aula y Directivo Docente en la misma ETC, presentando dos pruebas escritas en días distintos.',
      'La plataforma SIMO asigna automáticamente al aspirante a la ETC donde exista menor número de inscritos tras presentar el examen.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'Una regla estructural de la convocatoria CNSC 2917–3006 es la inscripción única a un (1) empleo/OPEC por aspirante en el sistema SIMO.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: precisa la restricción de inscripción única a una OPEC.'},
        {optionIndex: 1, reason: 'Incorrecta: la restricción aplica para todo el proceso convocado, no solo por departamento.'},
        {optionIndex: 2, reason: 'Incorrecta: las pruebas escritas se aplican en jornada única nacional y la inscripción es única.'},
        {optionIndex: 3, reason: 'Incorrecta: la inscripción es vinculante a la OPEC elegida por el aspirante.'},
      ],
      competencyTested: 'Reglas concursales de inscripción única en SIMO (CNSC 2917–3006)',
    },
  },
  {
    id: 'PG-EXP-10',
    familyId: 'FAM-PG-CONSEJO-DIRECTIVO',
    axis: 'pedagogia_gestion',
    targetCategories: ['DIRECTIVO_DOCENTE', 'DOCENTE_AULA'],
    cognitiveLevel: 'Conformación legal del Consejo Directivo (Ley 115)',
    isParametric: false,
    normativeRef: 'Ley 115 de 1994 (Art. 143) y Decreto 1075 · Integración del Consejo Directivo',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Conformación del Consejo Directivo y representación estamentaria',
      paragraphs: [
        'Al iniciar el año escolar, el rector de una institución educativa oficial conforma el Consejo Directivo integrando únicamente a los dos coordinadores del colegio, dos docentes elegidos por el Consejo Académico y el presidente de la junta de acción comunal del barrio, omitiendo convocar elección de representantes de padres de familia, estudiantes y exalumnos por "agilidad administrativa".',
      ],
    },
    prompt:
      '¿Por qué carecen de validez jurídica las decisiones presupuestales y reglamentarias que adopte ese órgano?',
    options: [
      'Porque el artículo 143 de la Ley 115 establece la composición taxativa del Consejo Directivo (Rector, dos docentes elegidos por asamblea de profesores, dos padres de familia, un estudiante del último grado, un exalumno y un representante del sector productivo), cuya ausencia por omisión de convocatoria vicia la representación democrática del órgano.',
      'Porque los coordinadores no pueden asistir a reuniones administrativas y el sector productivo debe tener al menos tres representantes con voto.',
      'Porque el Consejo Directivo solo puede sesionar válidamente cuando cuenta con presencia física del Secretario de Educación municipal.',
      'Porque la Ley 115 prohíbe la participación de exalumnos y estudiantes menores de edad en órganos con competencias presupuestales.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'La composición del Consejo Directivo está fijada taxativamente por ley (Art. 143 Ley 115 / Decreto 1075), garantizando representación plural de docentes, padres, estudiante de último grado, egresado y sector productivo.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: enumera la integración legal exacta y el vicio por omisión estamentaria.'},
        {optionIndex: 1, reason: 'Incorrecta: el sector productivo tiene un (1) representante, no tres.'},
        {optionIndex: 2, reason: 'Incorrecta: el Secretario de Educación no integra el Consejo Directivo institucional.'},
        {optionIndex: 3, reason: 'Incorrecta: tanto el estudiante de último grado como el exalumno son miembros legales obligatorios.'},
      ],
      competencyTested: 'Integración legal y legitimidad orgánica del Consejo Directivo',
    },
  },
];

