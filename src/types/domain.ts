export type CargoCategory = 'DOCENTE_AULA' | 'DOCENTE_ORIENTADOR' | 'DIRECTIVO_DOCENTE';

export type CargoId =
  | 'DOCENTE_PRIMARIA'
  | 'DOCENTE_PREESCOLAR'
  | 'DOCENTE_MATEMATICAS'
  | 'DOCENTE_LENGUA_CASTELLANA'
  | 'DOCENTE_CIENCIAS_NATURALES'
  | 'DOCENTE_CIENCIAS_SOCIALES'
  | 'DOCENTE_INGLES'
  | 'DOCENTE_TECNOLOGIA'
  | 'DOCENTE_FILOSOFIA'
  | 'DOCENTE_ECONOMIA_POLITICA'
  | 'DOCENTE_ETICA_ARTISTICA_ED_FISICA'
  | 'DOCENTE_AREAS_TECNICAS'
  | 'DOCENTE_ORIENTADOR'
  | 'DIRECTIVO_RECTOR'
  | 'DIRECTIVO_COORDINADOR'
  | 'DIRECTIVO_DIRECTOR_RURAL';

export interface CargoDefinition {
  id: CargoId;
  title: string;
  shortTitle: string;
  category: CargoCategory;
  categoryLabel: string;
  thresholdScore: 60 | 70;
  weights: {
    aptitudesBasicas: number;
    psicotecnica: number;
    antecedentes: number;
    entrevista: number;
  };
  ruralAssignmentNote: string;
  normativeFocus: string;
  roleSummary: string;
}

export type QuestionAxis =
  | 'lectura_critica'
  | 'razonamiento_cuantitativo'
  | 'competencias_ciudadanas'
  | 'pedagogia_gestion';

export type TestFocusMode = 'integral' | QuestionAxis;

export type DifficultyTier = 'basico' | 'medio' | 'alto';

export type DifficultyMode = DifficultyTier | 'progresivo';

export type QuestionCountOption = 5 | 10 | 15 | 20 | 25 | 30;

export interface QuestionImage {
  src: string;
  alt: string;
  caption?: string;
  fallbackLabel?: string;
}

export interface QuestionChartSeries {
  name: string;
  color?: string;
  values: number[];
}

export interface QuestionChart {
  type: 'bar' | 'grouped_bar' | 'line' | 'donut';
  title: string;
  subtitle?: string;
  unit?: string;
  labels: string[];
  series: QuestionChartSeries[];
}

export interface QuestionTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface QuestionStimulus {
  kind: 'texto_continuo' | 'texto_discontinuo' | 'caso_cuantitativo' | 'caso_situacional';
  title?: string;
  source?: string;
  paragraphs?: string[];
  image?: QuestionImage;
  chart?: QuestionChart;
  table?: QuestionTable;
}

export interface DistractorReason {
  optionIndex: number;
  reason: string;
}

export interface QuestionExplanation {
  correctRationale: string;
  distractorAnalysis: DistractorReason[];
  competencyTested: string;
  normativeReference?: string;
}

export interface QuestionItem {
  id: string;
  familyId: string;
  axis: QuestionAxis;
  difficulty?: DifficultyTier;
  targetCategories: Array<CargoCategory | 'ALL'>;
  specificCargos?: CargoId[];
  cognitiveLevel: string;
  isParametric: boolean;
  stimulus: QuestionStimulus;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: QuestionExplanation;
  normativeRef: string;
}

export interface SimulacroAttemptItem {
  questionId: string;
  familyId: string;
  axis: QuestionAxis;
  difficulty?: DifficultyTier;
  cognitiveLevel: string;
  isParametric: boolean;
  stimulus: QuestionStimulus;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  selectedIndex: number | null;
  flagged: boolean;
  explanation: QuestionExplanation;
  normativeRef: string;
}

export interface AxisBreakdown {
  axis: QuestionAxis;
  label: string;
  total: number;
  correct: number;
  percentage: number;
}

export interface LevelBreakdown {
  level: DifficultyTier;
  label: string;
  total: number;
  correct: number;
  percentage: number;
}

export interface SimulacroRecord {
  id: string;
  evaluadoId: string;
  cargoId: CargoId;
  cargoTitle: string;
  cargoCategory: CargoCategory;
  thresholdScore: 60 | 70;
  questionCount: QuestionCountOption;
  testFocus?: TestFocusMode;
  testFocusLabel?: string;
  difficultyMode?: DifficultyMode;
  difficultyLabel?: string;
  startedAt: string;
  completedAt: string;
  durationSeconds: number;
  score: number;
  correctCount: number;
  passed: boolean;
  axisBreakdown: AxisBreakdown[];
  levelBreakdown?: LevelBreakdown[];
  items: SimulacroAttemptItem[];
}

export interface Evaluado {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  cohort: string;
  targetCargoId: CargoId;
  notes: string;
  status: 'activo' | 'inactivo';
  createdAt: string;
  updatedAt: string;
  profileUpdatedAt?: string;
  historyClearedAt?: string;
  seenQuestionIds: string[];
  seenFamilyIds: string[];
}

export interface AppDatabaseState {
  evaluados: Evaluado[];
  simulacros: SimulacroRecord[];
  deletedEvaluados?: Record<string, string>;
  deletedSimulacros?: Record<string, string>;
  savedAt?: string;
  version?: number;
  updatedAt?: string;
}

export interface SyncDatabasePayload {
  evaluados: Evaluado[];
  simulacros: SimulacroRecord[];
  deletedEvaluados: Record<string, string>;
  deletedSimulacros: Record<string, string>;
  savedAt?: string;
}
