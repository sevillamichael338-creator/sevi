import type {QuestionItem} from '../types/domain';
import {enrichCuratedQuestion} from './curatedEnrichment';
import {EXPANDED_QUESTION_BANK} from './expandedBank';

const BASE_QUESTION_BANK: QuestionItem[] = [
  // =========================================================================
  // LECTURA CRÍTICA (TEXTOS DENSOS, INFERENCIA COMPLEJA, FALACIAS, INTERTEXTUALIDAD)
  // =========================================================================
  {
    id: 'LC-EST-01',
    familyId: 'FAM-LC-EVALUACION',
    axis: 'lectura_critica',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Crítico-intertextual y presuposiciones',
    isParametric: false,
    normativeRef: 'Eje Lectura Crítica · Evaluación de tesis y supuestos implícitos',
    stimulus: {
      kind: 'texto_continuo',
      title: 'La paradoja de la estandarización punitiva',
      source: 'Adaptado de ensayo sobre sociología de la evaluación educativa (2025)',
      paragraphs: [
        'Quienes defienden la publicación de escalafones escolares basados exclusivamente en promedios de pruebas censales suelen invocar el principio de transparencia: afirman que las familias, al disponer de información comparable, ejercerán una presión virtuosa que obligará a las instituciones rezagadas a mejorar sus prácticas pedagógicas. Sin embargo, este razonamiento da por sentado que el mercado educativo opera bajo simetría informativa y movilidad real, ignorando que en contextos de alta segregación socioespacial el "consumidor" escolar carece de alternativas viables.',
        'Más aún, cuando los incentivos institucionales o salariales se atan a un indicador único y de alto impacto, emerge inevitablemente la ley de Campbell: cuanto más se utiliza un indicador cuantitativo social para la toma de decisiones administrativas, mayor es la corrupción de las prácticas que dicho indicador pretendía medir. El currículo se estrecha hacia el adiestramiento en reactivos de opción múltiple, se desplaza la formación ciudadana y estética, y se desincentiva la matrícula de estudiantes con ritmos diversos de aprendizaje para proteger la media estadística del establecimiento.',
      ],
    },
    prompt:
      '¿Cuál es la función lógica que cumple la referencia a la "ley de Campbell" dentro de la estructura argumentativa del segundo párrafo?',
    options: [
      'Aportar un principio explicativo que transforma la crítica económica del primer párrafo en una objeción sobre la distorsión pedagógica generada por el incentivo mismo.',
      'Demostrar empíricamente que las pruebas censales carecen de validez psicométrica para medir competencias básicas en población vulnerable.',
      'Rechazar cualquier forma de evaluación externa en el sistema educativo oficial por considerarla incompatible con la autonomía escolar.',
      'Confirmar que la transparencia informativa mejora la calidad educativa siempre que las familias tengan movilidad geográfica entre colegios.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'En el primer párrafo el autor refuta el supuesto de simetría y movilidad del mercado escolar; en el segundo ("Más aún...") introduce la ley de Campbell para mostrar que, incluso independientemente de las familias, atar decisiones administrativas a un indicador único corrompe la práctica pedagógica (estrechamiento curricular y exclusión).',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: articula el paso de la crítica de mercado (párrafo 1) a la distorsión interna del currículo (párrafo 2).'},
        {optionIndex: 1, reason: 'Incorrecta: la ley de Campbell no cuestiona la validez psicométrica intrínseca de la prueba, sino el efecto de atar consecuencias punitivas a un indicador único.'},
        {optionIndex: 2, reason: 'Incorrecta (generalización extrema): el texto critica los escalafones punitivos de indicador único, no toda evaluación externa.'},
        {optionIndex: 3, reason: 'Incorrecta (tergiversación): el texto precisamente cuestiona la premisa de que la presión competitiva produzca mejora pedagógica genuina.'},
      ],
      competencyTested: 'Análisis de estructura argumentativa y función lógica de premisas',
    },
  },
  {
    id: 'LC-EST-02',
    familyId: 'FAM-LC-POLITICA-ED',
    axis: 'lectura_critica',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Detección de falacias y postura implícita',
    isParametric: false,
    normativeRef: 'Eje Lectura Crítica · Evaluación de validez argumentativa',
    stimulus: {
      kind: 'texto_continuo',
      title: 'Sobre la neutralidad del currículo escolar',
      source: 'Fragmento filosófico-político sobre pedagogía pública',
      paragraphs: [
        'Con frecuencia se exige que la escuela pública sea "ideológicamente neutra" y se limite a transmitir hechos verificables y destrezas instrumentales. Quienes sostienen esta consigna presuponen que seleccionar qué episodios históricos recordar, qué lengua legitimar como culta o qué problemas éticos excluir del debate en el aula constituye una operación técnica desprovista de valores.',
        'Paradójicamente, declarar que ciertos conflictos estructurales no pertenecen al ámbito escolar no equivale a suspender el juicio político, sino a consagrar el estado de cosas vigente como si fuera el orden natural. La pretensión de neutralidad absoluta no elimina la toma de postura; simplemente la vuelve invisible ante quienes se benefician de que el estudiante no interrogue las premisas del mundo social que habita.',
      ],
    },
    prompt:
      'De acuerdo con el texto, la contradicción central en el discurso que exige una escuela "ideológicamente neutra" radica en que:',
    options: [
      'Asume que la omisión de debates políticos equivale a objetividad, cuando en realidad naturaliza y legitima una postura particular sobre el orden social.',
      'Defiende la enseñanza exclusiva de destrezas instrumentales mientras promueve el estudio crítico de conflictos históricos en el aula.',
      'Confunde la neutralidad científica de las ciencias naturales con la imposibilidad de evaluar aprendizajes en ciencias sociales.',
      'Sostiene que los docentes deben expresar abiertamente su afiliación partidista para garantizar la transparencia frente a los estudiantes.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'El segundo párrafo expone la paradoja: excluir conflictos estructurales "no equivale a suspender el juicio político, sino a consagrar el estado de cosas vigente como si fuera el orden natural", ocultando la toma de postura.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: sintetiza con precisión la paradoja de la falsa neutralidad por omisión.'},
        {optionIndex: 1, reason: 'Incorrecta: quienes exigen neutralidad no promueven el estudio crítico de conflictos, sino su exclusión.'},
        {optionIndex: 2, reason: 'Incorrecta (fuera de alcance): el texto no contrasta ciencias naturales frente a evaluación en ciencias sociales.'},
        {optionIndex: 3, reason: 'Incorrecta (falso dilema / tergiversación): cuestionar la "neutralidad absoluta" no implica abogar por proselitismo partidista del docente.'},
      ],
      competencyTested: 'Identificación de presuposiciones y paradojas conceptuales',
    },
  },
  {
    id: 'LC-EST-03',
    familyId: 'FAM-LC-EPISTEMOLOGIA',
    axis: 'lectura_critica',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Inferencia compleja y contraargumentación',
    isParametric: false,
    normativeRef: 'Eje Lectura Crítica · Postura del autor y alcance de las premisas',
    stimulus: {
      kind: 'texto_continuo',
      title: 'Innovación tecnológica y mediación pedagógica',
      source: 'Revista Iberoamericana de Análisis Curricular',
      paragraphs: [
        'La narrativa tecnocrática contemporánea suele presentar la incorporación masiva de plataformas adaptativas como la superación definitiva de la clase magistral. Según este relato, la personalización algorítmica del ritmo de ejercicios resolvería por sí sola las brechas de aprendizaje acumuladas en la educación básica. No obstante, confundir la dosificación individual de tareas procedimentales con la construcción intersubjetiva del conocimiento constituye un reduccionismo cognitivo de graves consecuencias.',
        'Aprender a argumentar, a reformular una hipótesis frente a la objeción de un par o a situar un concepto en una tradición cultural exige fricción dialógica, no meramente retroalimentación automatizada de acierto o error. La tecnología puede liberar tiempo docente al sistematizar diagnósticos frecuentes, pero solo cuando se subordina a una intencionalidad didáctica deliberada; de lo contrario, automatiza la rutina memorística bajo una estética de modernidad.',
      ],
    },
    prompt:
      '¿Cuál de los siguientes enunciados expresa una objeción que el autor aceptaría sin contradecir su tesis central?',
    options: [
      'Una institución puede integrar plataformas de diagnóstico automatizado con resultados valiosos, siempre que el docente utilice esos datos para enriquecer el debate y la mediación dialógica en el aula.',
      'La clase magistral tradicional supera en eficacia cognitiva a cualquier recurso digital, dado que la interacción humana presencial garantiza automáticamente la construcción intersubjetiva.',
      'Las plataformas adaptativas son perjudiciales en todas las áreas del conocimiento porque impiden que los estudiantes desarrollen habilidades procedimentales básicas.',
      'La brecha de aprendizaje en educación básica obedece exclusivamente a la falta de conectividad y equipamiento tecnológico en las sedes oficiales.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'El autor reconoce explícitamente que "La tecnología puede liberar tiempo docente al sistematizar diagnósticos frecuentes, pero solo cuando se subordina a una intencionalidad didáctica deliberada". La opción A refleja exactamente esa tesis matizada.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: recoge la condición de subordinación didáctica planteada al cierre del texto.'},
        {optionIndex: 1, reason: 'Incorrecta (falsa dicotomía): el autor no idealiza la clase magistral ni afirma que la presencialidad garantice "automáticamente" el diálogo.'},
        {optionIndex: 2, reason: 'Incorrecta (generalización abusiva): el texto no niega la utilidad procedimental o diagnóstica, sino su suficiencia.'},
        {optionIndex: 3, reason: 'Incorrecta (contraria al texto): atribuye la brecha a una causa monocausal tecnológica que el propio texto refuta.'},
      ],
      competencyTested: 'Evaluación de compatibilidad inferencial con la tesis del autor',
    },
  },
  {
    id: 'LC-EST-04',
    familyId: 'FAM-LC-DATOS-PISA',
    axis: 'lectura_critica',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Lectura crítica de texto discontinuo',
    isParametric: false,
    normativeRef: 'Eje Lectura Crítica · Integración de texto continuo y tabla estadística',
    stimulus: {
      kind: 'texto_discontinuo',
      title: 'Desempeño lector y acceso a biblioteca escolar en dos cohortes territoriales',
      source: 'Informe técnico hipotético de seguimiento territorial',
      paragraphs: [
        'Un informe territorial comparó el porcentaje de estudiantes en nivel "Crítico-Inferencial" tras implementar dotación de bibliotecas de aula durante dos años. Un vocero gubernamental concluyó ante la prensa: "Los datos prueban que dotar libros no sirve en zonas rurales, pues la Zona Rural B tuvo una mejora marginal mucho menor que la Zona Urbana A".',
      ],
      table: {
        caption: 'Tabla 1. Resultados por zona y dotación efectiva (2024–2026)',
        headers: ['Zona', 'Población evaluada', 'Nivel crítico 2024', 'Nivel crítico 2026', 'Horas semanales de lectura mediada'],
        rows: [
          ['Urbana A (Con biblioteca)', '1.200 estudiantes', '42%', '58%', '4,5 horas'],
          ['Urbana A (Sin biblioteca)', '1.150 estudiantes', '41%', '44%', '1,5 horas'],
          ['Rural B (Con biblioteca)', '480 estudiantes', '18%', '31%', '3,0 horas'],
          ['Rural B (Sin biblioteca)', '510 estudiantes', '19%', '20%', '0,8 horas'],
        ],
      },
    },
    prompt:
      'Al contrastar la afirmación del vocero con los datos completos de la Tabla 1, ¿cuál es la falla metodológica e inferencial más grave de su conclusión?',
    options: [
      'Compara la ganancia bruta entre grupos urbanos y rurales ignorando la línea base de cada zona, el grupo de control sin biblioteca en la propia Zona Rural B y la variable asociada de horas de lectura mediada.',
      'Confunde el tamaño muestral de la Zona Rural B (480 estudiantes) con el de la Zona Urbana A (1.200 estudiantes), lo cual invalida porcentualmente cualquier comparación entre tasas.',
      'Asume que el incremento de 1 punto porcentual en el grupo Rural B sin biblioteca demuestra un deterioro en la comprensión literal de esa población.',
      'Omite calcular el promedio aritmético simple entre los grupos con y sin biblioteca para demostrar que la diferencia global supera los 20 puntos porcentuales.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'En Rural B, el grupo con biblioteca pasó de 18% a 31% (+13 puntos porcentuales, un incremento relativo del 72,2%) frente a Rural B sin biblioteca que pasó de 19% a 20% (+1 punto). El vocero ignoró el contrafactual local (Rural B sin biblioteca), la diferencia de línea base (18% vs 42%) y la intensidad de mediación docente (3,0 h vs 4,5 h).',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: identifica con rigor los tres sesgos comparativos (línea base, grupo control local y variable mediadora).'},
        {optionIndex: 1, reason: 'Incorrecta: las tasas porcentuales precisamente permiten comparar poblaciones de distinto tamaño; el error no es que 480 < 1.200.'},
        {optionIndex: 2, reason: 'Incorrecta: pasar de 19% a 20% no es un deterioro, sino un estancamiento estadístico.'},
        {optionIndex: 3, reason: 'Incorrecta: promediar grupos con y sin tratamiento ocultaría el efecto de la intervención.'},
      ],
      competencyTested: 'Lectura crítica de evidencia empírica y detección de sesgos inferenciales',
    },
  },
  {
    id: 'LC-EST-05',
    familyId: 'FAM-LC-AUTONOMIA',
    axis: 'lectura_critica',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Análisis conceptual y relación intertextual',
    isParametric: false,
    normativeRef: 'Eje Lectura Crítica · Tensión normativa e interpretación textual',
    stimulus: {
      kind: 'texto_continuo',
      title: 'Autonomía institucional y función social de la educación',
      source: 'Exégesis sobre el artículo 77 de la Ley 115 de 1994',
      paragraphs: [
        'La autonomía escolar consagrada en la legislación educativa colombiana suele interpretarse erróneamente como un fuero de soberanía privada mediante el cual cada establecimiento podría definir sus criterios de promoción y su plan de estudios al margen del sistema nacional de derechos. Quienes adoptan esta lectura reduccionista olvidan que la autonomía no es un fin en sí mismo, sino una prerrogativa instrumental para contextualizar el Proyecto Educativo Institucional a las realidades culturales y territoriales de la comunidad.',
        'Por consiguiente, cuando un consejo académico invoca la autonomía para imponer requisitos de permanencia que expulsan de facto a estudiantes en situación de vulnerabilidad o para suprimir áreas obligatorias, no ejerce una facultad legal: incurre en desviación de poder, al subordinar el derecho fundamental a la educación a una noción meramente corporativa del prestigio institucional.',
      ],
    },
    prompt:
      'En el texto, la expresión "prerrogativa instrumental" implica que la autonomía escolar:',
    options: [
      'Se justifica jurídicamente únicamente en la medida en que sirva de medio para adecuar la pertinencia pedagógica sin vulnerar los fines y derechos esenciales del sistema educativo.',
      'Tiene carácter subordinado frente a las decisiones discrecionales de las entidades territoriales, las cuales pueden reemplazar el PEI cuando lo consideren técnico.',
      'Es un mecanismo transitorio que solo aplica en establecimientos rurales o con modelos educativos flexibles mientras alcanzan estándares urbanos.',
      'Autoriza a los consejos académicos a modificar el catálogo de áreas obligatorias cuando las condiciones presupuestales de la institución así lo demanden.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'El texto opone "fin en sí mismo" a "prerrogativa instrumental para contextualizar el PEI". Eso significa que es un medio subordinado al derecho fundamental a la educación y al marco legal obligatorio.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: traduce con exactitud la distinción medio-fin y el límite de derechos fundamentales.'},
        {optionIndex: 1, reason: 'Incorrecta: el texto no afirma que la ETC pueda reemplazar unilateralmente el PEI.'},
        {optionIndex: 2, reason: 'Incorrecta (restricción arbitraria): nada en el fragmento limita la autonomía al ámbito rural.'},
        {optionIndex: 3, reason: 'Incorrecta (opuesta al texto): el segundo párrafo califica como desviación de poder suprimir áreas obligatorias.'},
      ],
      competencyTested: 'Comprensión de vocabulario conceptual en contexto jurídico-pedagógico',
    },
  },
  {
    id: 'LC-EST-06',
    familyId: 'FAM-LC-TEXTO-JURIDICO',
    axis: 'lectura_critica',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Inferencia normativa y alcance de excepciones',
    isParametric: false,
    normativeRef: 'Eje Lectura Crítica · Lectura de cláusulas normativas y excepciones',
    stimulus: {
      kind: 'texto_continuo',
      title: 'Mérito, OPEC y asignación territorial en la carrera docente',
      source: 'Nota técnica sobre Acuerdos de Convocatoria CNSC 2917–3006',
      paragraphs: [
        'En los concursos de méritos para la provisión de empleos docentes en Colombia, la inscripción en el sistema SIMO exige que el aspirante seleccione una única Oferta Pública de Empleos de Carrera (OPEC), vinculada a una Entidad Territorial Certificada y a una denominación específica de cargo. Con excepción del empleo de Director Rural —cuyo ámbito territorial se encuentra delimitado desde la convocatoria misma—, la determinación de si un docente de aula, orientador, coordinador o rector ejercerá sus funciones en una sede urbana o rural no se define al momento de la inscripción.',
        'Dicha concreción ocurre únicamente en la audiencia pública de escogencia de plaza, instancia en la cual los elegibles eligen entre las vacantes definitivas reportadas por la entidad territorial en estricto orden descendente de la lista de elegibles. Pretender garantizar desde la inscripción una vacante urbana específica en razón de la cercanía familiar desconoce la naturaleza pública y concursal de la OPEC.',
      ],
    },
    prompt:
      'Considere el caso de una aspirante inscrita en la OPEC de "Docente de Aula – Ciencias Sociales" en una ETC con municipios urbanos y rurales dispersos. Si ocupa el puesto 18 en la lista de elegibles para 22 vacantes definitivas (de las cuales 15 son urbanas y 7 rurales), ¿qué conclusión se deriva lógicamente del texto?',
    options: [
      'Su posibilidad de elegir sede urbana dependerá de cuántas de las 15 vacantes urbanas sigan disponibles cuando llegue el turno 18 en audiencia pública, sin que su inscripción inicial le asegure ubicación urbana.',
      'Al quedar dentro de las 22 vacantes ofertadas en la OPEC, tiene derecho adquirido a escoger primero entre las sedes rurales antes de que se asignen las urbanas.',
      'Solo si la aspirante hubiera optado por el cargo de Director Rural habría podido participar en la audiencia pública de escogencia de vacantes urbanas.',
      'Si los primeros 17 elegibles escogen exclusivamente vacantes urbanas, la aspirante perderá su derecho al nombramiento en período de prueba por agotamiento de las plazas urbanas.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'Si los 17 elegibles anteriores toman, por ejemplo, las 15 plazas urbanas y 2 rurales, al turno 18 solo le quedarían plazas rurales; si algunos toman rurales, aún quedarían urbanas. Como las vacantes se eligen en orden descendente en audiencia pública y la OPEC no garantiza zona urbana, la opción A es la única inferencia válida.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: aplica con rigor la regla de orden descendente y la no preasignación urbano/rural.'},
        {optionIndex: 1, reason: 'Incorrecta: el texto no otorga prioridad a quienes elijan sedes rurales ni altera el orden descendente.'},
        {optionIndex: 2, reason: 'Incorrecta: Director Rural tiene ámbito rural definido desde la convocatoria, no habilita vacantes urbanas.'},
        {optionIndex: 3, reason: 'Incorrecta: aunque se agoten las 15 urbanas, quedan 7 rurales dentro de las 22 vacantes de la lista.'},
      ],
      competencyTested: 'Deducción lógica aplicada a reglas institucionales de concurso',
    },
  },
  {
    id: 'LC-EST-07',
    familyId: 'FAM-LC-DILEMA-ETICO',
    axis: 'lectura_critica',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Evaluación de argumentos contrapuestos',
    isParametric: false,
    normativeRef: 'Eje Lectura Crítica · Diálogo argumentativo y presupuestos',
    stimulus: {
      kind: 'texto_continuo',
      title: 'Dos posturas frente a la repitencia escolar',
      source: 'Debate académico sobre promoción automática vs. repitencia',
      paragraphs: [
        'Postura A (Sostenibilidad trayectorial): "Obligar a un estudiante a repetir todo un año escolar por reprobar dos áreas castiga de manera desproporcionada sus aprendizajes ya logrados en las demás asignaturas, multiplica la extraedad y eleva drásticamente la probabilidad de deserción definitiva. La escuela debe promover con planes de apoyo continuo, en lugar de usar la repitencia como filtro de selección."',
        'Postura B (Exigencia y certificación): "Suprimir de hecho la repitencia mediante promoción automática envía a los estudiantes el mensaje de que el esfuerzo sostenido es irrelevante para avanzar de grado. Cuando se promueve sin dominio mínimo de prerrequisitos, simplemente se traslada el fracaso hacia los grados superiores, donde el rezago acumulado se vuelve irreversible y vacía de significado el título académico."',
      ],
    },
    prompt:
      '¿Qué presupuesto compartido subyace tanto a la Postura A como a la Postura B, pese a que defienden políticas opuestas?',
    options: [
      'Ambas asumen que la trayectoria escolar debe garantizar aprendizajes efectivos y evitar que el estudiante fracase definitivamente en el sistema educativo, aunque discrepan sobre el mecanismo institucional que produce dicho fracaso.',
      'Ambas coinciden en que el Decreto 1290 de 2009 prohíbe explícitamente la repitencia en la educación básica secundaria y media.',
      'Ambas aceptan que la evaluación sumativa al final del año es el único instrumento fiable para determinar si un estudiante adquirió competencias básicas.',
      'Ambas sostienen que la deserción escolar responde únicamente a factores socioeconómicos externos a las decisiones de promoción de la escuela.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'La Postura A teme que la repitencia cause deserción definitiva; la Postura B teme que la promoción sin prerrequisitos vuelva "irreversible" el rezago acumulado. Por tanto, ambas comparten la preocupación por evitar el fracaso educativo irreversible y asegurar aprendizajes, difiriendo en el efecto causal de la repitencia.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: identifica el terreno común normativo-pedagógico detrás de dos tesis opuestas.'},
        {optionIndex: 1, reason: 'Incorrecta: ninguna cita el Decreto 1290 (que además sí permite la no promoción según el SIEE).'},
        {optionIndex: 2, reason: 'Incorrecta: la Postura A aboga por "planes de apoyo continuo", no por evaluación sumativa única.'},
        {optionIndex: 3, reason: 'Incorrecta: ambas atribuyen efectos significativos a la política escolar interna de promoción/repitencia.'},
      ],
      competencyTested: 'Identificación de supuestos implícitos compartidos entre tesis rivales',
    },
  },
  {
    id: 'LC-EST-08',
    familyId: 'FAM-LC-LENGUAJE-POLITICO',
    axis: 'lectura_critica',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Análisis pragmático e intencionalidad retórica',
    isParametric: false,
    normativeRef: 'Eje Lectura Crítica · Pragmática del discurso y tono del enunciador',
    stimulus: {
      kind: 'texto_continuo',
      title: 'El eufemismo de la "flexibilidad laboral" en la docencia',
      source: 'Columna de análisis sobre políticas de profesionalización docente',
      paragraphs: [
        'Cuando ciertos documentos de política pública elogian la "gestión ágil y flexible del talento humano educativo" para justificar vinculaciones provisionales prolongadas sin estabilidad de carrera ni evaluación formativa, el lenguaje técnico opera como anestesia conceptual. No se describe una mejora organizacional al servicio de las comunidades rurales; se disfraza la precarización contractual con el léxico prestigioso de la innovación gerencial.',
        'Un sistema educativo serio no confunde la rigidez burocrática con el estatuto profesional de carrera: la estabilidad condicionada al mérito, al concurso público y al desempeño evaluado protege al maestro de la arbitrariedad clientelista y garantiza continuidad en los proyectos pedagógicos institucionales.',
      ],
    },
    prompt:
      '¿Qué quiere expresar el autor con la metáfora "el lenguaje técnico opera como anestesia conceptual"?',
    options: [
      'Que el uso de términos gerenciales aparentemente positivos adormece la capacidad crítica del lector al ocultar la pérdida de garantías laborales y pedagógicas detrás de una fachada de modernidad.',
      'Que los documentos de política pública emplean vocabulario especializado comprensible únicamente para rectores y administradores de entidades territoriales.',
      'Que la estabilidad laboral de los docentes vinculados por concurso impide adoptar innovaciones tecnológicas y metodologías ágiles en las instituciones.',
      'Que el estatuto de carrera docente debe redactarse sin conceptos jurídicos para que toda la comunidad educativa pueda interpretarlo.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'La frase inmediatamente posterior explica la metáfora: "se disfraza la precarización contractual con el léxico prestigioso de la innovación gerencial". Anestesia conceptual significa neutralizar la percepción crítica frente a una pérdida real.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: interpreta la metáfora en estricta coherencia con la explicación del párrafo 1.'},
        {optionIndex: 1, reason: 'Incorrecta: el problema señalado no es la dificultad técnica del léxico, sino su función encubridora.'},
        {optionIndex: 2, reason: 'Incorrecta: el párrafo 2 defiende precisamente el estatuto de carrera por mérito frente a la provisionalidad.'},
        {optionIndex: 3, reason: 'Incorrecta: no critica el lenguaje jurídico en sí, sino el eufemismo gerencial.'},
      ],
      competencyTested: 'Interpretación de recursos retóricos y sentido pragmático',
    },
  },

  // =========================================================================
  // RAZONAMIENTO CUANTITATIVO (MULTI-PASO, ESTADÍSTICA, PONDERACIÓN, SUFICIENCIA)
  // =========================================================================
  {
    id: 'RC-EST-01',
    familyId: 'FAM-RC-PONDERACION',
    axis: 'razonamiento_cuantitativo',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Modelación matemática con restricciones y ponderación',
    isParametric: false,
    normativeRef: 'Acuerdos CNSC 2917–3006 · Ponderación de pruebas (55% / 5% / 30% / 10%)',
    stimulus: {
      kind: 'caso_cuantitativo',
      title: 'Cálculo de puntaje ponderado en concurso Docente de Aula',
      paragraphs: [
        'En el concurso para Docente de Aula, las ponderaciones oficiales sobre 100 puntos son: Aptitudes y Competencias Básicas (55%, eliminatoria con mínimo 60,00), Psicotécnica (5%), Valoración de Antecedentes (30%) y Entrevista (10%). Dos aspirantes compiten por la última vacante disponible en una ETC:',
      ],
      table: {
        caption: 'Tabla de puntajes parciales obtenidos (escala 0 a 100)',
        headers: ['Aspirante', 'Aptitudes Básicas (55%)', 'Psicotécnica (5%)', 'Antecedentes (30%)', 'Entrevista (10%)'],
        rows: [
          ['Aspirante M', '76,00', '80,00', '60,00', 'Por presentar'],
          ['Aspirante N', '68,00', '90,00', '80,00', '75,00'],
        ],
      },
    },
    prompt:
      '¿Cuál es el puntaje mínimo que debe obtener el Aspirante M en la Entrevista para superar estrictamente el puntaje final ponderado del Aspirante N?',
    options: [
      'Un puntaje estrictamente mayor a 96,00 (es decir, al menos 96,01 sobre 100).',
      'Exactamente 76,00 puntos, dado que su ventaja en Aptitudes Básicas compensa la diferencia en Antecedentes.',
      'Al menos 86,01 puntos, puesto que la Entrevista pondera el 10% del total final.',
      'Es matemáticamente imposible que el Aspirante M supere al Aspirante N, incluso obteniendo 100,00 en la Entrevista.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'Calculamos el puntaje final de N: 68×0,55 + 90×0,05 + 80×0,30 + 75×0,10 = 37,40 + 4,50 + 24,00 + 7,50 = 73,40 puntos. Para M sin entrevista: 76×0,55 + 80×0,05 + 60×0,30 = 41,80 + 4,00 + 18,00 = 63,80 puntos. La diferencia por cubrir es 73,40 − 63,80 = 9,60 puntos ponderados. Como la entrevista vale el 10% (0,10), requiere E × 0,10 > 9,60 ⇒ E > 96,00.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: despeje exacto de la desigualdad lineal ponderada (9,60 / 0,10 = 96,00).'},
        {optionIndex: 1, reason: 'Incorrecta: ignora que N tiene 20 puntos más en Antecedentes (6,00 puntos ponderados) y 10 más en Psicotécnica.'},
        {optionIndex: 2, reason: 'Incorrecta: error aritmético al sumar los parciales (subestima la diferencia en 1,00 punto ponderado).'},
        {optionIndex: 3, reason: 'Incorrecta: con 100 en entrevista, M alcanza 63,80 + 10,00 = 73,80 > 73,40, luego sí es posible.'},
      ],
      competencyTested: 'Formulación y ejecución de ecuaciones lineales ponderadas con restricción de orden',
    },
  },
  {
    id: 'RC-EST-02',
    familyId: 'FAM-RC-TASA-DESERCION',
    axis: 'razonamiento_cuantitativo',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Porcentajes encadenados y trampa aditiva',
    isParametric: false,
    normativeRef: 'Eje Razonamiento Cuantitativo · Variación porcentual compuesta',
    stimulus: {
      kind: 'caso_cuantitativo',
      title: 'Seguimiento longitudinal de permanencia estudiantil en una institución oficial',
      paragraphs: [
        'Una institución educativa registró 800 estudiantes matriculados en grado sexto al inicio del ciclo analizado. Durante el tránsito a séptimo desertó el 15% de la cohorte; al finalizar octavo, la población remanente se redujo nuevamente en un 20%. Para el año siguiente, gracias a una estrategia de orientación escolar y transporte rural, la matrícula de este grupo en noveno aumentó en un 25% respecto a la población que terminó octavo (por reintegro de exalumnos y traslados).',
      ],
    },
    prompt:
      'En comparación con la matrícula inicial de 800 estudiantes, ¿cuál es el cambio porcentual neto de la cohorte al llegar a grado noveno?',
    options: [
      'Una disminución neta del 15%, quedando exactamente 680 estudiantes.',
      'Una disminución neta del 10%, dado que −15% − 20% + 25% equivale a −10%.',
      'Una disminución neta del 12%, quedando exactamente 704 estudiantes.',
      'Un equilibrio exacto (0% de cambio), porque el aumento del 25% compensa las reducciones acumuladas sobre una base menor.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'Aplicando factores multiplicativos sucesivos: 800 × 0,85 = 680 estudiantes tras séptimo; 680 × 0,80 = 544 estudiantes tras octavo; 544 × 1,25 = 680 estudiantes en noveno. El cambio neto frente a 800 es (680 − 800) / 800 = −120 / 800 = −15%.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: 0,85 × 0,80 × 1,25 = 0,85 × 1,00 = 0,85, es decir, −15% neto (680 estudiantes).'},
        {optionIndex: 1, reason: 'Incorrecta (trampa aditiva): suma directamente los porcentajes (−15 − 20 + 25 = −10%) ignorando el cambio de base.'},
        {optionIndex: 2, reason: 'Incorrecta: aplica el 25% sobre 800 o confunde 544 × 1,25 con otro factor.'},
        {optionIndex: 3, reason: 'Incorrecta: 0,80 × 1,25 = 1,00, lo que compensa solo la caída del 20%, pero no la caída inicial del 15%.'},
      ],
      competencyTested: 'Modelación multiplicativa de variaciones porcentuales sucesivas',
    },
  },
  {
    id: 'RC-EST-03',
    familyId: 'FAM-RC-PRESUPUESTO-SGP',
    axis: 'razonamiento_cuantitativo',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Razones, proporciones y restricción presupuestal',
    isParametric: false,
    normativeRef: 'Gestión financiera escolar · Ley 715 de 2001 / Fondo de Servicios Educativos',
    stimulus: {
      kind: 'caso_cuantitativo',
      title: 'Distribución del Fondo de Servicios Educativos (FSE) entre sedes',
      paragraphs: [
        'El Consejo Directivo de una institución educativa debe asignar $126.000.000 de recursos de gratuidad para dotación didáctica entre tres sedes (Central, Rural Norte y Rural Sur). El acuerdo establece que la asignación es directamente proporcional al número de estudiantes matriculados, pero con una ponderación de 1,5 por cada estudiante rural respecto a 1,0 por cada estudiante urbano, para compensar costos de transporte y dispersión.',
        'La Sede Central (urbana) tiene 600 estudiantes; la Sede Rural Norte tiene 200 estudiantes; y la Sede Rural Sur tiene 300 estudiantes.',
      ],
    },
    prompt:
      '¿Cuánto dinero adicional recibe la Sede Rural Sur en comparación con lo que habría recibido si la distribución se hubiera hecho de manera estrictamente proporcional al número simple de estudiantes (sin ponderación rural de 1,5)?',
    options: [
      'Recibe $7.636.364 adicionales aproximadamente (pasa de $34.363.636 a $42.000.000).',
      'Recibe $18.000.000 adicionales, equivalentes al 50% extra directo sobre su asignación inicial.',
      'Recibe $4.200.000 adicionales aproximadamente, pues la ponderación rural también beneficia a Rural Norte.',
      'No presenta variación neta en su asignación, ya que el aumento proporcional se anula al incrementar la base total de estudiantes.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'Sin ponderación: total = 600 + 200 + 300 = 1.100 estudiantes. Rural Sur recibiría (300 / 1.100) × $126.000.000 = $34.363.636,36. Con ponderación 1,5 rural: unidades = 600(1) + 200(1,5) + 300(1,5) = 600 + 300 + 450 = 1.350 unidades. Rural Sur recibe (450 / 1.350) × $126.000.000 = (1/3) × $126.000.000 = $42.000.000. Diferencia: $42.000.000 − $34.363.636,36 ≈ $7.636.364.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: calcula ambas proporciones sobre totales distintos (1.100 vs 1.350 unidades ponderadas).'},
        {optionIndex: 1, reason: 'Incorrecta: multiplica el monto sin ponderación por 1,5 sin renormalizar el denominador total.'},
        {optionIndex: 2, reason: 'Incorrecta: error de cálculo proporcional al prorratear el factor 1,5.'},
        {optionIndex: 3, reason: 'Incorrecta: la proporción cambia de 3/11 (27,27%) a 1/3 (33,33%) porque la Sede Central urbana tiene factor 1,0.'},
      ],
      competencyTested: 'Reparto proporcional ponderado y análisis comparativo de escenarios',
    },
  },
  {
    id: 'RC-EST-04',
    familyId: 'FAM-RC-PROBABILIDAD-OPEC',
    axis: 'razonamiento_cuantitativo',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Probabilidad condicional sobre tabla de contingencia',
    isParametric: false,
    normativeRef: 'Eje Razonamiento Cuantitativo · Probabilidad condicional e interpretación tabular',
    stimulus: {
      kind: 'caso_cuantitativo',
      title: 'Resultados de simulacro diagnóstico en cohorte de aspirantes',
      paragraphs: [
        'Una consultoría académica aplicó una prueba diagnóstica de ingreso a 240 aspirantes inscritos en dos perfiles: Docentes de Aula (160 aspirantes) y Directivos Docentes (80 aspirantes). Se clasificó como "Aprobado en umbral oficial" a quienes alcanzaron al menos 60,00 (Docentes) o 70,00 (Directivos). Los resultados consolidados se muestran a continuación:',
      ],
      table: {
        caption: 'Tabla de contingencia: Desempeño por perfil de aspirante',
        headers: ['Perfil', 'Supera umbral del cargo', 'No supera umbral', 'Total'],
        rows: [
          ['Docentes de Aula (umbral 60)', '104', '56', '160'],
          ['Directivos Docentes (umbral 70)', '36', '44', '80'],
          ['Total general', '140', '100', '240'],
        ],
      },
    },
    prompt:
      'Si se selecciona al azar un expediente del grupo que NO superó el umbral de su respectivo cargo, ¿cuál es la probabilidad de que corresponda a un aspirante a Directivo Docente, y en qué porcentaje supera o es inferior respecto a la proporción de Directivos en toda la muestra?',
    options: [
      'La probabilidad condicional es 44% (0,44), lo cual supera en 10,67 puntos porcentuales la participación de Directivos en la muestra total (33,33%).',
      'La probabilidad condicional es 55% (0,55), dado que 44 de los 80 Directivos Docentes no alcanzaron el umbral de 70,00.',
      'La probabilidad condicional es 18,33% (44/240), por lo que es inferior a la participación de Directivos en la muestra total.',
      'La probabilidad condicional es 33,33%, igual a la proporción general de Directivos en la cohorte porque el umbral no altera la distribución.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'El espacio muestral condicionado son quienes NO superaron el umbral: 100 aspirantes. De ellos, 44 son Directivos Docentes, por lo que P(Directivo | No supera) = 44 / 100 = 44%. En la muestra total, los Directivos representan 80 / 240 = 33,33%. La diferencia es 44% − 33,33% = +10,67 puntos porcentuales.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: distingue con rigor P(Directivo | No supera) = 44/100 de P(No supera | Directivo) y de P(Directivo ∩ No supera).'},
        {optionIndex: 1, reason: 'Incorrecta (falacia de la condicional inversa): 44/80 = 55% corresponde a P(No supera | Directivo), no a P(Directivo | No supera).'},
        {optionIndex: 2, reason: 'Incorrecta: 44/240 = 18,33% es la probabilidad conjunta sobre toda la cohorte, no condicionada a no superar.'},
        {optionIndex: 3, reason: 'Incorrecta: la tasa de reprobación de Directivos (55%) es mayor que la de Docentes (35%), por eso están sobrerrepresentados entre quienes no superan.'},
      ],
      competencyTested: 'Probabilidad condicional vs. probabilidad inversa y conjunta',
    },
  },
  {
    id: 'RC-EST-05',
    familyId: 'FAM-RC-SUFICIENCIA',
    axis: 'razonamiento_cuantitativo',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Análisis de suficiencia de datos',
    isParametric: false,
    normativeRef: 'Eje Razonamiento Cuantitativo · Suficiencia de información y modelación',
    stimulus: {
      kind: 'caso_cuantitativo',
      title: 'Asignación de carga académica en secundaria (Decreto 1850)',
      paragraphs: [
        'En un colegio oficial, la jornada académica semanal de los estudiantes de secundaria contempla 30 horas de clase. Un coordinador debe determinar exactamente cuántos docentes de Matemáticas de tiempo completo (cada uno con asignación académica de 22 horas semanales efectivas de aula) se requieren para cubrir todos los grupos de grados 6° a 11° en la jornada mañana.',
        'Información adicional disponible:',
        'Dato I: En cada grado de 6° a 11° existen exactamente 4 grupos, y el plan de estudios asigna 5 horas semanales de Matemáticas a los grupos de 6° a 8°, y 4 horas semanales a los de 9° a 11°.',
        'Dato II: El colegio cuenta actualmente con 3 docentes de planta en Matemáticas, de los cuales uno tiene descarga de 6 horas semanales por liderar el proyecto de calidad institucional.',
      ],
    },
    prompt:
      'Para determinar con exactitud cuántas horas semanales adicionales de Matemáticas quedarían descubiertas (o sobrantes) frente a la planta actual disponible, ¿qué información es indispensable?',
    options: [
      'Se requieren conjuntamente el Dato I y el Dato II, y con ellos se establece que faltan 48 horas semanales (equivalentes a 2 docentes completos y 4 horas adicionales).',
      'El Dato I por sí solo es suficiente, ya que permite calcular que se necesitan 108 horas semanales y dividirlas entre 22 horas por docente.',
      'Se requieren conjuntamente el Dato I y el Dato II, y con ellos se establece que faltan exactamente 44 horas semanales (2 docentes de planta exactos).',
      'Incluso con el Dato I y el Dato II juntos falta información, pues no se conoce el número total de estudiantes matriculados por grupo.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'El Dato I permite hallar la demanda total: grados 6° a 8° son 3 grados × 4 grupos = 12 grupos × 5 h = 60 h; grados 9° a 11° son 3 grados × 4 grupos = 12 grupos × 4 h = 48 h. Total demanda = 108 horas semanales. El Dato II permite hallar la oferta real disponible: 2 docentes × 22 h + 1 docente × (22 − 6) h = 44 + 16 = 60 horas semanales. Al combinarlos se determina un déficit exacto de 108 − 60 = 48 horas (2 docentes de 22 h + 4 horas adicionales).',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: tanto la demanda total de horas (Dato I) como la capacidad real descontando la descarga (Dato II) son indispensables.'},
        {optionIndex: 1, reason: 'Incorrecta: el Dato I halla la demanda total, pero sin el Dato II no se conoce la planta actual disponible.'},
        {optionIndex: 2, reason: 'Incorrecta: omite o malinterpreta la descarga de 6 horas en la planta disponible.'},
        {optionIndex: 3, reason: 'Incorrecta: la carga académica docente depende del número de grupos y su intensidad horaria, no del tamaño de cada grupo.'},
      ],
      competencyTested: 'Análisis de suficiencia de datos y modelación de capacidad operativa',
    },
  },
  {
    id: 'RC-EST-06',
    familyId: 'FAM-RC-COHORTES',
    axis: 'razonamiento_cuantitativo',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Paradoja estadística y promedios ponderados',
    isParametric: false,
    normativeRef: 'Eje Razonamiento Cuantitativo · Comparación de promedios agregados vs. desagregados',
    stimulus: {
      kind: 'caso_cuantitativo',
      title: 'Evaluación comparada de desempeño en Lectura Crítica entre dos colegios',
      paragraphs: [
        'Dos establecimientos oficiales (Colegio Alfa y Colegio Beta) presentan sus promedios en la prueba interna de Lectura Crítica desagregados por jornada (Mañana y Tarde):',
      ],
      table: {
        caption: 'Resultados desagregados por jornada académica',
        headers: ['Institución', 'Estudiantes Mañana', 'Promedio Mañana', 'Estudiantes Tarde', 'Promedio Tarde'],
        rows: [
          ['Colegio Alfa', '200', '72,0', '50', '60,0'],
          ['Colegio Beta', '50', '74,0', '200', '62,0'],
        ],
      },
    },
    prompt:
      '¿Qué afirmación describe con exactitud matemática la comparación global entre ambas instituciones (Paradoja de Simpson)?',
    options: [
      'Aunque el Colegio Beta supera al Alfa en ambas jornadas por separado (74 vs 72 y 62 vs 60), el Colegio Alfa obtiene un promedio institucional global superior (69,6 frente a 64,4).',
      'Dado que el Colegio Beta supera al Colegio Alfa en la jornada Mañana y en la jornada Tarde, su promedio global institucional necesariamente supera al del Colegio Alfa en exactamente 2,0 puntos.',
      'Ambos colegios tienen exactamente el mismo promedio global (67,0), puesto que ambos cuentan con 250 estudiantes totales y los valores se compensan simétricamente.',
      'El Colegio Alfa tiene mayor promedio global únicamente si la jornada Tarde pondera el doble que la jornada Mañana en la evaluación institucional.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'Promedio global Alfa = (200×72 + 50×60) / 250 = (14.400 + 3.000) / 250 = 17.400 / 250 = 69,6. Promedio global Beta = (50×74 + 200×62) / 250 = (3.700 + 12.400) / 250 = 16.100 / 250 = 64,4. Aunque Beta gana en ambos subgrupos, Alfa concentra el 80% de sus estudiantes en la jornada de mayor rendimiento.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: demuestra numéricamente la inversión del ordenamiento al agregar subgrupos de distinto peso.'},
        {optionIndex: 1, reason: 'Incorrecta: falacia de invarianza agregada (ignora que los pesos 200/50 están invertidos entre ambos colegios).'},
        {optionIndex: 2, reason: 'Incorrecta: calcula el promedio simple sin ponderar los tamaños de cada jornada.'},
        {optionIndex: 3, reason: 'Incorrecta: con ponderación natural por número de estudiantes ya supera Alfa a Beta.'},
      ],
      competencyTested: 'Comprensión profunda de promedios ponderados y Paradoja de Simpson',
    },
  },

  // =========================================================================
  // COMPETENCIAS CIUDADANAS Y BLANDAS (JUICIO ÉTICO Y CONVIVENCIA)
  // =========================================================================
  {
    id: 'CC-EST-01',
    familyId: 'FAM-CC-LEY1620',
    axis: 'competencias_ciudadanas',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Juicio situacional normativo (Ley 1620 / Decreto 1965)',
    isParametric: false,
    normativeRef: 'Ley 1620 de 2013 y Decreto 1965 de 2013 · Clasificación de situaciones y Ruta de Atención',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Ciberacoso reiterado y vulneración de intimidad en grado noveno',
      paragraphs: [
        'Durante la clase de Lengua Castellana, una estudiante de grado noveno se acerca visiblemente afectada a la docente titular y le muestra un grupo de mensajería instantánea administrado por tres compañeros del mismo curso, donde desde hace tres semanas difunden fotomontajes humillantes sobre su aspecto físico acompañados de amenazas explícitas de agresión física si denuncia el hecho.',
        'Al enterarse, uno de los coordinadores sugiere citar a los cuatro estudiantes en rectoría para que firmen un acta de conciliación mutua y pidan disculpas públicas en la formación del lunes, argumentando que así se preserva la armonía institucional sin involucrar entidades externas.',
      ],
    },
    prompt:
      'Frente a la propuesta del coordinador y a la luz de la Ley 1620 de 2013 (Sistema Nacional de Convivencia Escolar), ¿cuál es la actuación jurídicamente procedente y éticamente rigurosa?',
    options: [
      'Descartar la conciliación entre víctima y agresores; clasificar el hecho como Situación Tipo II (con verificación inmediata de posible escalamiento a Tipo III por las amenazas), activar el protocolo de atención integral, garantizar protección y confidencialidad a la víctima, informar a acudientes, remitir al Comité Escolar de Convivencia y reportar al SIUCE.',
      'Acoger la conciliación propuesta por el coordinador como primera medida pedagógica restaurativa, condicionando la no remisión a entidades externas a que los tres estudiantes eliminen el grupo de mensajería frente al orientador.',
      'Sancionar disciplinariamente de forma inmediata con suspensión de cinco días a los tres agresores mediante resolución rectoral, omitiendo la intervención del Comité Escolar de Convivencia por tratarse de hechos ocurridos en redes sociales fuera de la jornada.',
      'Abstenerse de intervenir institucionalmente por haberse producido la conducta en una plataforma digital privada, orientando a la familia de la estudiante para que instaure una denuncia directa ante la Policía de Infancia y Adolescencia sin trámite escolar.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'Según el Decreto 1965 de 2013 (compilado en Decreto 1075), el ciberacoso reiterado sin incapacidad física grave constituye Situación Tipo II (y si hay amenazas constitutivas de presunto delito contra la integridad o libertad, escala a Tipo III con remisión inmediata a autoridad competente). En casos de acoso escolar sistemático o amenazas está prohibido exponer a la víctima a confrontaciones o conciliaciones forzadas; debe activarse la Ruta de Atención Integral, proteger a la víctima y llevar el caso al Comité Escolar de Convivencia.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: integra clasificación normativa, prohibición de revictimización, protección y ruta institucional.'},
        {optionIndex: 1, reason: 'Incorrecta: la conciliación simétrica y disculpa pública revictimiza y desconoce la asimetría de poder del acoso y amenaza.'},
        {optionIndex: 2, reason: 'Incorrecta: la escuela sí tiene competencia frente al ciberacoso entre estudiantes cuando afecta la convivencia escolar, y no debe omitir el debido proceso ni el Comité de Convivencia.'},
        {optionIndex: 3, reason: 'Incorrecta: omisión de deber de garante escolar; la Ley 1620 cubre explícitamente el ciberacoso escolar.'},
      ],
      competencyTested: 'Aplicación rigurosa de la Ruta de Atención Integral y ética de protección al menor',
    },
  },
  {
    id: 'CC-EST-02',
    familyId: 'FAM-CC-INCLUSION',
    axis: 'competencias_ciudadanas',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Juicio ético-profesional en educación inclusiva',
    isParametric: false,
    normativeRef: 'Decreto 1421 de 2017 · Diseño Universal para el Aprendizaje (DUA) y PIAR',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Resistencia docente frente a ajustes razonables en el aula',
      paragraphs: [
        'Al inicio del segundo período académico, ingresa a grado séptimo un estudiante con diagnóstico de trastorno del espectro autista (TEA) y alta sensibilidad auditiva, acompañado de valoración interdisciplinaria. En reunión de área, un docente manifiesta que "hacer ajustes curriculares en las guías y permitir evaluaciones diferenciadas constituye una injusticia frente al resto de compañeros y baja el nivel académico del grado", por lo cual propone exigirle exactamente las mismas pruebas escritas cronometradas sin adaptaciones, o recomendar su traslado a una institución de educación especial.',
      ],
    },
    prompt:
      '¿Qué argumento normativo y pedagógico refuta con mayor solidez la postura del docente?',
    options: [
      'El principio de equidad del Decreto 1421 de 2017 obliga a diseñar e implementar un PIAR con ajustes razonables y estrategias DUA en el aula regular, entendiendo que ajustar los medios de acceso y expresión no implica eliminar la exigencia formativa sino garantizar el derecho a la educación sin discriminación ni segregación.',
      'La institución debe eximir al estudiante de todas las evaluaciones sumativas del área mientras el Ministerio de Educación nombra un docente sombra exclusivo que asuma la totalidad de su proceso académico.',
      'El Consejo Académico puede autorizar el traslado sugerido a educación especial siempre que los padres firmen un consentimiento informado aceptando que el aula regular carece de recursos.',
      'La autonomía de cátedra faculta al docente para mantener idénticos instrumentos cronometrados, compensando cualquier dificultad posterior mediante una nota mínima aprobatoria automática al cierre del año.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'El Decreto 1421 de 2017 prohíbe la segregación en escuelas especiales para niños que pueden ser atendidos en el sistema ordinario con apoyos y establece la obligatoriedad del PIAR y del DUA. Ajustar tiempos, formatos sensoriales o mediaciones evalúa el aprendizaje real removiendo barreras, no "regalando" notas.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: diferencia equidad de igualdad formal y fundamenta el PIAR/DUA en el Decreto 1421.'},
        {optionIndex: 1, reason: 'Incorrecta: eximirlo de evaluar anula su derecho a retroalimentación y delega indebidamente la responsabilidad del docente titular.'},
        {optionIndex: 2, reason: 'Incorrecta: ni el Consejo Académico ni un consentimiento pueden legitimar la exclusión del derecho a educación inclusiva.'},
        {optionIndex: 3, reason: 'Incorrecta: regalar una nota mínima sin ajustes reales vulnera tanto el derecho al aprendizaje como la integridad evaluativa.'},
      ],
      competencyTested: 'Ética de la inclusión y fundamentación jurídica de ajustes razonables',
    },
  },
  {
    id: 'CC-EST-03',
    familyId: 'FAM-CC-CONFLICTO-PARES',
    axis: 'competencias_ciudadanas',
    targetCategories: ['ALL'],
    cognitiveLevel: 'Resolución constructiva de conflictos institucionales',
    isParametric: false,
    normativeRef: 'Competencias Blandas · Trabajo en equipo, comunicación asertiva y clima institucional',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Tensión entre enfoque metodológico tradicional y proyecto interdisciplinar',
      paragraphs: [
        'Durante la planeación institucional de un proyecto transversal obligatorio de educación ambiental (PRAE), dos grupos de docentes de distintas áreas se estancan en una discusión polarizada: un sector acusa al otro de "improvisación activista sin rigor conceptual", mientras el segundo tilda al primero de "inmovilismo burocrático que sabotea toda innovación". La sesión amenaza con disolverse sin acuerdos ni cronograma.',
      ],
    },
    prompt:
      'Si usted asume un rol de mediación constructiva orientada al cumplimiento de las metas institucionales del PEI, ¿cuál intervención resulta más efectiva?',
    options: [
      'Reencuadrar el debate separando las descalificaciones personales de los criterios pedagógicos compartidos, proponiendo una matriz concreta que articule los objetivos conceptuales exigidos por un grupo con las estrategias prácticas de campo planteadas por el otro.',
      'Someter inmediatamente a votación secreta cuál de las dos propuestas metodológicas se impone por mayoría simple, evitando prolongar la deliberación para cumplir con la entrega del acta.',
      'Solicitar al rector que suspenda temporalmente la ejecución del PRAE hasta que la coordinación académica redacte de manera unilateral un protocolo único obligatorio para ambos grupos.',
      'Dividir el proyecto en dos actividades paralelas e independientes para que cada grupo trabaje por separado sin necesidad de coordinar criterios ni evidencias de aprendizaje.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'La mediación profesional efectiva desescala la polarización personal ("improvisación" vs "inmovilismo"), identifica intereses comunes (rigor conceptual + pertinencia práctica) y construye un diseño integrador operativo.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: integra negociación basada en intereses, asertividad y articulación curricular.'},
        {optionIndex: 1, reason: 'Incorrecta: votar en un clima polarizado profundiza la fractura y genera resistencia pasiva del grupo derrotado.'},
        {optionIndex: 2, reason: 'Incorrecta: delega hacia arriba un conflicto colegiado y paraliza un proyecto obligatorio.'},
        {optionIndex: 3, reason: 'Incorrecta: fragmentar un proyecto transversal destruye su naturaleza interdisciplinar.'},
      ],
      competencyTested: 'Liderazgo colaborativo y manejo constructivo del disenso profesional',
    },
  },

  // =========================================================================
  // PEDAGOGÍA, NORMATIVIDAD Y GESTIÓN DEL CARGO (ESPECÍFICOS Y TRANSVERSALES)
  // =========================================================================
  {
    id: 'PG-EST-01',
    familyId: 'FAM-PG-DECRETO1290',
    axis: 'pedagogia_gestion',
    targetCategories: ['DOCENTE_AULA', 'DIRECTIVO_DOCENTE', 'DOCENTE_ORIENTADOR'],
    cognitiveLevel: 'Juicio normativo-pedagógico (Decreto 1290 / SIEE)',
    isParametric: false,
    normativeRef: 'Decreto 1290 de 2009 (compilado en Decreto 1075 de 2015) · SIEE y debido proceso evaluativo',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Modificación unilateral de criterios de reprobación al cierre del año escolar',
      paragraphs: [
        'Faltando tres semanas para finalizar el año lectivo, un Consejo Académico aprueba reducir el umbral de asistencia y aumentar de tres a cuatro el número de áreas reprobadas permitidas para ser promovido, con el propósito declarado de mejorar las estadísticas de retención institucional frente a la Secretaría de Educación. Varios docentes aplican la nueva regla de inmediato sin consultar al Consejo Directivo ni notificar previamente a la comunidad.',
      ],
    },
    prompt:
      'Desde el marco jurídico del Decreto 1290 de 2009 y el Decreto 1075 de 2015, ¿por qué adolece de nulidad procedimental la actuación descrita?',
    options: [
      'Porque los criterios de evaluación y promoción pertenecen al SIEE, cuya modificación exige el procedimiento formal liderado por el Consejo Académico pero aprobado por el Consejo Directivo, socializado oportunamente a la comunidad educativa y aplicado sin vulnerar la seguridad jurídica del año lectivo en curso.',
      'Porque el Decreto 1290 fija una escala nacional única de reprobación máxima de tres áreas que ninguna institución oficial ni privada puede modificar bajo ninguna circunstancia.',
      'Porque la única autoridad competente para autorizar cambios en los criterios de promoción escolar de una institución oficial es el Comité de Calidad de la Entidad Territorial Certificada.',
      'Porque el Consejo Académico carece totalmente de funciones relacionadas con el diseño o revisión del Sistema Institucional de Evaluación de los Estudiantes.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'El artículo 2.3.3.3.3.8 del Decreto 1075 (Decreto 1290, art. 8) define la ruta obligatoria para definir o modificar el SIEE: requiere aprobación del Consejo Directivo (previa recomendación del Consejo Académico), incorporación al PEI, divulgación a la comunidad educativa y garantía de debido proceso/reglas previas claras para los estudiantes.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: precisa las competencias diferenciadas entre Consejo Académico y Consejo Directivo y el principio de publicidad previa.'},
        {optionIndex: 1, reason: 'Incorrecta: el Decreto 1290 otorga autonomía para definir los criterios de promoción dentro del SIEE, no impone un tope nacional rígido de 3 áreas.'},
        {optionIndex: 2, reason: 'Incorrecta: la ETC orienta y vigila, pero el SIEE es competencia del Gobierno Escolar institucional.'},
        {optionIndex: 3, reason: 'Incorrecta: el Consejo Académico sí participa en la estructuración pedagógica del SIEE, aunque la adopción final corresponde al Consejo Directivo.'},
      ],
      competencyTested: 'Gobierno Escolar y procedimiento legal del SIEE',
    },
  },
  {
    id: 'PG-EST-02',
    familyId: 'FAM-PG-1278-EVALUACION',
    axis: 'pedagogia_gestion',
    targetCategories: ['DOCENTE_AULA', 'DOCENTE_ORIENTADOR', 'DIRECTIVO_DOCENTE'],
    cognitiveLevel: 'Aplicación normativa del Estatuto de Profesionalización Docente',
    isParametric: false,
    normativeRef: 'Decreto Ley 1278 de 2002 (Arts. 31–36) · Período de prueba y evaluación de desempeño',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Seguimiento a docente en período de prueba tras concurso de méritos',
      paragraphs: [
        'Un docente nombrado en período de prueba bajo el Decreto Ley 1278 de 2002 recibe durante el mes de octubre —al cierre del año escolar— una calificación de 54,0% en su evaluación de período de prueba por parte del rector, sin que hayan existido concertaciones de metas, visitas de aula documentadas ni actas de seguimiento o planes de mejoramiento durante los meses anteriores. El docente interpone recurso de reposición.',
      ],
    },
    prompt:
      '¿Cuál es el defecto sustancial de procedimiento administrativo que compromete la validez de la calificación asignada?',
    options: [
      'La evaluación del período de prueba exige un proceso continuo, objetivo y documentado en evidencias (planeación, concertación de compromisos y seguimiento en protocolo oficial) que garantice el debido proceso y el derecho de contradicción antes de emitir una calificación no satisfactoria (<60%).',
      'Ningún rector puede calificar por debajo de 60% a un docente que haya superado la prueba eliminatoria de la CNSC, pues el concurso de méritos presume idoneidad pedagógica definitiva.',
      'El período de prueba tiene una duración obligatoria de dos años lectivos completos, por lo que no procede emitir calificación alguna al término del primer año.',
      'La competencia exclusiva para evaluar el período de prueba de los docentes de aula corresponde a la Comisión Nacional del Servicio Civil y no al rector del establecimiento.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'Conforme al Decreto 1278 de 2002 y los lineamientos metodológicos del MEN/CNSC para evaluación de período de prueba, la calificación (aprobatoria ≥ 60%) debe sustentarse en carpeta de evidencias, concertación de acuerdos, seguimiento periódico y respeto estricto al debido proceso.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: articula la exigencia de evidencias objetivas, concertación y debido proceso.'},
        {optionIndex: 1, reason: 'Incorrecta: el período de prueba sí puede resultar no satisfactorio (<60%) y generar retiro del servicio si se evalúa con debido proceso.'},
        {optionIndex: 2, reason: 'Incorrecta: el período de prueba dura hasta finalizar el año académico (mínimo 4 meses de servicio efectivo), no dos años.'},
        {optionIndex: 3, reason: 'Incorrecta: el evaluador directo del docente de aula es el rector o director rural.'},
      ],
      competencyTested: 'Régimen de carrera docente Decreto 1278 y debido proceso evaluativo',
    },
  },
  {
    id: 'PG-DIR-01',
    familyId: 'FAM-PG-GUIA34',
    axis: 'pedagogia_gestion',
    targetCategories: ['DIRECTIVO_DOCENTE'],
    specificCargos: ['DIRECTIVO_RECTOR', 'DIRECTIVO_COORDINADOR', 'DIRECTIVO_DIRECTOR_RURAL'],
    cognitiveLevel: 'Gestión directiva estratégica y planeación institucional',
    isParametric: false,
    normativeRef: 'Guía 34 del MEN · Autoevaluación institucional, PMI y articulación presupuestal (Decreto 4791)',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Desarticulación entre autoevaluación institucional y ejecución del FSE',
      paragraphs: [
        'Al asumir la rectoría de una institución oficial, usted encuentra que la autoevaluación institucional de los últimos tres años clasifica en nivel "1 (Existencia)" el proceso de seguimiento a egresados y el uso pedagógico de resultados de pruebas externas. Sin embargo, el Plan de Mejoramiento Institucional (PMI) vigente prioriza únicamente la compra de mobiliario para la sala de profesores, y el presupuesto anual del Fondo de Servicios Educativos (FSE) no asigna partida alguna para acciones de mejoramiento académico.',
      ],
    },
    prompt:
      'De acuerdo con la Guía 34 del MEN y el Decreto 4791 de 2008, ¿cuál secuencia de decisión directiva corrige estructuralmente esta incoherencia?',
    options: [
      'Convocar la revisión participativa del PMI a partir de las brechas reales identificadas en las cuatro áreas de gestión de la autoevaluación, definir metas verificables con responsables e indicadores, y presentar al Consejo Directivo la modificación presupuestal del FSE vinculando explícitamente las partidas de gasto a dichas metas del PMI.',
      'Ejecutar de inmediato por resolución rectoral el traslado de recursos del FSE hacia capacitaciones docentes, sin modificar el PMI ni someter la redistribución presupuestal a consideración del Consejo Directivo.',
      'Reemplazar la autoevaluación institucional anterior por una nueva valoración en nivel "3 (Apropiación)" para alinear los reportes ante la Secretaría de Educación con el presupuesto ya aprobado.',
      'Centrar exclusivamente los recursos del FSE en infraestructura física mientras se solicita a los docentes de aula financiar con actividades comunitarias las estrategias de seguimiento académico.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'La Guía 34 establece el ciclo Autoevaluación -> PMI -> Seguimiento, y el Decreto 4791 de 2008 exige que el presupuesto del FSE responda a las prioridades del PEI y del PMI con aprobación del Consejo Directivo.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: articula el ciclo técnico de la Guía 34 con las competencias del Consejo Directivo en el FSE.'},
        {optionIndex: 1, reason: 'Incorrecta: el rector no puede modificar unilateralmente el presupuesto anual de ingresos y gastos sin el Consejo Directivo.'},
        {optionIndex: 2, reason: 'Incorrecta: alterar artificialmente los puntajes de autoevaluación constituye falsedad de diagnóstico.'},
        {optionIndex: 3, reason: 'Incorrecta: traslada a la comunidad una obligación misional de gestión académica financiable vía FSE.'},
      ],
      competencyTested: 'Articulación estratégica Autoevaluación – PMI – Fondo de Servicios Educativos',
    },
  },
  {
    id: 'PG-DIR-02',
    familyId: 'FAM-PG-DIRECTOR-RURAL',
    axis: 'pedagogia_gestion',
    targetCategories: ['DIRECTIVO_DOCENTE'],
    specificCargos: ['DIRECTIVO_DIRECTOR_RURAL', 'DIRECTIVO_RECTOR'],
    cognitiveLevel: 'Gestión territorial y modelos flexibles multigrado',
    isParametric: false,
    normativeRef: 'Resolución 003842 de 2022 · Dirección de Centros Educativos Rurales y Modelos Flexibles',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Reorganización curricular en Centro Educativo Rural multigrado',
      paragraphs: [
        'Usted ejerce como Director Rural de un Centro Educativo compuesto por 6 sedes veredales dispersas, cada una atendida por un único docente para grados de Transición a Quinto bajo modalidad multigrado. Varios docentes recién nombrados manifiestan que, al intentar dictar seis planes de clase lineales distintos por separado cada día, no alcanzan a cubrir los contenidos mínimos y aumenta el ausentismo en época de cosecha.',
      ],
    },
    prompt:
      '¿Cuál estrategia directiva y pedagógica responde con mayor rigor al contexto normativo y didáctico de la educación rural colombiana?',
    options: [
      'Implementar y acompañar pedagógicamente el modelo Escuela Nueva (guías de autoaprendizaje colaborativo, gobierno estudiantil, rincones de trabajo y promoción flexible por competencias), articulando calendarios flexibles acordados con la comunidad sin perder el cumplimiento de las semanas lectivas legales.',
      'Reunir en una sola sede central a todos los estudiantes de las seis veredas suprimiendo los grados de Transición y Primero en las veredas distantes para asignar un docente por cada grado único.',
      'Instruir a los docentes para que trabajen únicamente el currículo de los grados Cuarto y Quinto con toda la sede multigrado, asumiendo que los estudiantes menores aprenderán por exposición pasiva.',
      'Solicitar a la Secretaría de Educación la conversión automática de las seis sedes en jornadas nocturnas de educación formal para adultos, con el fin de liberar las mañanas durante las cosechas.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'Escuela Nueva y los Modelos Educativos Flexibles avalados por el MEN están diseñados específicamente para aulas multigrado rurales dispersas, combinando trabajo autónomo/colaborativo por guías, promoción flexible frente a ausentismo estacional y gobierno escolar.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: responde con pertinencia pedagógica (Escuela Nueva) y gestión territorial del calendario.'},
        {optionIndex: 1, reason: 'Incorrecta: suprimir Transición y Primero en veredas vulnerables vulnera el derecho al acceso cercano a la educación inicial.'},
        {optionIndex: 2, reason: 'Incorrecta: desconoce las etapas evolutivas y derechos básicos de aprendizaje de los grados iniciales.'},
        {optionIndex: 3, reason: 'Incorrecta: la educación de adultos (Decreto 3011) no es aplicable a niños en edad escolar regular.'},
      ],
      competencyTested: 'Dirección de establecimientos rurales y gestión de modelos educativos flexibles',
    },
  },
  {
    id: 'PG-ORI-01',
    familyId: 'FAM-PG-ORIENTADOR',
    axis: 'pedagogia_gestion',
    targetCategories: ['DOCENTE_ORIENTADOR', 'DIRECTIVO_DOCENTE'],
    specificCargos: ['DOCENTE_ORIENTADOR', 'DIRECTIVO_COORDINADOR', 'DIRECTIVO_RECTOR'],
    cognitiveLevel: 'Delimitación funcional y activación intersectorial',
    isParametric: false,
    normativeRef: 'Resolución 003842 de 2022 · Funciones del Docente Orientador y corresponsabilidad intersectorial',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Límites clínicos y competencia institucional del Docente Orientador',
      paragraphs: [
        'Un estudiante de grado décimo presenta ideación suicida persistente verbalizada en entrevista individual con la Docente Orientadora, además de lesiones recientes en antebrazos. La rectoría le solicita a la orientadora que "asuma sesiones semanales de psicoterapia clínica dentro del colegio durante los próximos seis meses para evitar remitir el caso al sector salud y mantener discreción frente a la familia".',
      ],
    },
    prompt:
      '¿Por qué la instrucción de la rectoría contradice el marco funcional de la Resolución 003842 de 2022 y las rutas de protección integral?',
    options: [
      'Porque el Docente Orientador ejerce orientación psicosocial pedagógica, prevención y detección temprana, pero NO realiza psicoterapia clínica; ante riesgo vital inmediato debe activar de forma urgente la ruta intersectorial con el sector salud (urgencias/EPS), notificar a los padres/acudientes o autoridad de protección (ICBF) si hay riesgo familiar, y hacer seguimiento escolar.',
      'Porque la Docente Orientadora únicamente tiene funciones de orientación vocacional en grados décimo y undécimo, por lo que los casos de riesgo emocional corresponden exclusivamente al director de grupo.',
      'Porque cualquier información revelada en orientación escolar está sujeta a secreto absoluto que prohíbe incluso activar servicios médicos de urgencia en menores de edad en riesgo vital.',
      'Porque la psicoterapia clínica escolar solo puede ejecutarse si el Comité Escolar de Convivencia aprueba por mayoría simple la intervención terapéutica del orientador.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'La Resolución 003842 de 2022 delimita claramente el rol del Docente Orientador al ámbito educativo/preventivo/psicosocial, excluyendo la atención clínica o psicoterapéutica. Frente a riesgo vital (ideación suicida y autolesiones), prevalece el principio de interés superior del menor: activación inmediata de urgencias en salud, notificación a acudientes y seguimiento articulado.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: delimita el rol no clínico y prioriza la activación urgente intersectorial por riesgo vital.'},
        {optionIndex: 1, reason: 'Incorrecta: reduce indebidamente la orientación escolar al componente vocacional.'},
        {optionIndex: 2, reason: 'Incorrecta: la reserva profesional cede legal y éticamente ante riesgo grave e inminente para la vida o integridad de un menor.'},
        {optionIndex: 3, reason: 'Incorrecta: el Comité de Convivencia no puede habilitar ejercicio clínico terapéutico dentro del colegio.'},
      ],
      competencyTested: 'Rol funcional del Docente Orientador y activación urgente de rutas intersectoriales',
    },
  },
  {
    id: 'PG-AULA-01',
    familyId: 'FAM-PG-EVALUACION-FORMATIVA',
    axis: 'pedagogia_gestion',
    targetCategories: ['DOCENTE_AULA'],
    cognitiveLevel: 'Diseño didáctico y evaluación formativa auténtica',
    isParametric: false,
    normativeRef: 'Decreto 1290 de 2009 · Retroalimentación formativa y metacognición',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Uso pedagógico del error en el aula',
      paragraphs: [
        'Al calificar un taller complejo de resolución de problemas, un docente nota que el 70% de sus estudiantes obtuvo la respuesta incorrecta por cometer exactamente el mismo error conceptual al interpretar una gráfica de proporcionalidad inversa. Faltando dos semanas para la evaluación de período, el docente debe decidir cómo usar ese hallazgo.',
      ],
    },
    prompt:
      '¿Qué intervención expresa una concepción rigurosamente formativa y metacognitiva de la evaluación?',
    options: [
      'Seleccionar anónimamente ejemplos reales del error recurrente, guiar al grupo para que identifique la premisa falsa que originó el procedimiento incorrecto, contrastarla con casos de proporcionalidad directa e inversa, y proponer una actividad de verificación antes de la valoración sumativa.',
      'Anular la calificación del taller para todo el grupo y asignar una nueva batería de veinte ejercicios repetitivos de cálculo directo para que mecanicen la fórmula correcta.',
      'Mantener la nota reprobatoria sin devolución explicativa para sancionar la falta de atención durante la explicación magistral previa y reforzar la disciplina de estudio en casa.',
      'Entregar la solución correcta copiada en el tablero en los últimos cinco minutos de clase para avanzar inmediatamente al siguiente tema del cronograma curricular.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'La evaluación formativa usa el error como insumo diagnóstico para reorientar la enseñanza y promover metacognición en el estudiante (analizar por qué falló el razonamiento, no solo repetir algoritmos).',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: convierte el error sistémico en objeto de análisis conceptual y autorregulación.'},
        {optionIndex: 1, reason: 'Incorrecta: la repetición mecánica sin comprensión conceptual no corrige el obstáculo epistemológico.'},
        {optionIndex: 2, reason: 'Incorrecta: usa la nota como castigo sin retroalimentación ni oportunidad de mejora.'},
        {optionIndex: 3, reason: 'Incorrecta: prioriza la cobertura formal del temario sobre la consolidación del aprendizaje.'},
      ],
      competencyTested: 'Didáctica de la evaluación formativa y uso pedagógico del error',
    },
  },
  {
    id: 'PG-AULA-02',
    familyId: 'FAM-PG-CURRICULO-DBA',
    axis: 'pedagogia_gestion',
    targetCategories: ['DOCENTE_AULA'],
    cognitiveLevel: 'Coherencia curricular (Estándares, DBA y matriz de evaluación)',
    isParametric: false,
    normativeRef: 'Ley 115 de 1994 · Estándares Básicos de Competencias y Derechos Básicos de Aprendizaje',
    stimulus: {
      kind: 'caso_situacional',
      title: 'Alineación constructiva entre planeación y evaluación',
      paragraphs: [
        'Durante una revisión de planeación curricular, una docente de aula observa que su plan de área declara como meta desarrollar competencias de argumentación crítica e interpretación de fenómenos en contexto; sin embargo, al auditar sus exámenes bimestrales de los últimos dos períodos, el 90% de los puntos exige únicamente memorizar definiciones textuales del cuaderno y fechas aisladas.',
      ],
    },
    prompt:
      'Desde la teoría del alineamiento constructivo y los referentes de calidad del MEN, ¿cuál es el diagnóstico preciso y la acción correctiva coherente?',
    options: [
      'Existe ruptura entre la competencia declarada y el nivel cognitivo evaluado (enseñanza/evaluación de bajo orden); debe rediseñar actividades y rúbricas de evaluación centradas en desempeños auténticos, análisis de fuentes y transferencia a situaciones nuevas.',
      'La coherencia curricular está garantizada siempre que las definiciones memorizadas pertenezcan a los temas listados en el plan de estudios anual aprobado por la secretaría.',
      'El ajuste debe consistir en modificar el texto del plan de área para declarar únicamente objetivos de memoria literal, logrando así coherencia con las pruebas aplicadas.',
      'Basta con incluir una pregunta abierta opcional al final del examen bimestral manteniendo el 90% de recordación literal para no afectar el promedio histórico del grupo.',
    ],
    correctIndex: 0,
    explanation: {
      correctRationale:
        'El alineamiento constructivo exige coherencia entre objetivos competenciales, actividades didácticas y evaluación. Nivelar hacia abajo el plan de área para adaptarlo a exámenes memorísticos degrada los Estándares Básicos de Competencias.',
      distractorAnalysis: [
        {optionIndex: 0, reason: 'Correcta: diagnostica la brecha cognitiva y alinea la evaluación con desempeños de orden superior.'},
        {optionIndex: 1, reason: 'Incorrecta: confundir cobertura temática con desarrollo de competencias.'},
        {optionIndex: 2, reason: 'Incorrecta: adapta la meta educativa a una práctica deficiente en vez de elevar la práctica.'},
        {optionIndex: 3, reason: 'Incorrecta: un cambio cosmético del 10% no corrige el sesgo memorístico del sistema de evaluación del aula.'},
      ],
      competencyTested: 'Alineamiento constructivo curricular y diseño de evaluación por competencias',
    },
  },
];

export const CURATED_QUESTION_BANK: QuestionItem[] = [
  ...BASE_QUESTION_BANK,
  ...EXPANDED_QUESTION_BANK,
].map(enrichCuratedQuestion);
