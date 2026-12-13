import {AXIS_META, DIFFICULTY_TIER_META, getCargoById} from '../data/normativa';
import {CURATED_QUESTION_BANK} from '../data/questionBank';
import type {
  AxisBreakdown,
  CargoId,
  DifficultyMode,
  DifficultyTier,
  Evaluado,
  LevelBreakdown,
  QuestionAxis,
  QuestionCountOption,
  QuestionItem,
  SimulacroAttemptItem,
  TestFocusMode,
} from '../types/domain';
import {generateParametricQuestion} from './parametricGenerators';

function getAxisBlueprint(
  count: QuestionCountOption,
  priorSimCount: number,
  testFocus: TestFocusMode = 'integral'
): Record<QuestionAxis, number> {
  if (testFocus !== 'integral') {
    return {
      lectura_critica: testFocus === 'lectura_critica' ? count : 0,
      razonamiento_cuantitativo: testFocus === 'razonamiento_cuantitativo' ? count : 0,
      competencias_ciudadanas: testFocus === 'competencias_ciudadanas' ? count : 0,
      pedagogia_gestion: testFocus === 'pedagogia_gestion' ? count : 0,
    };
  }

  if (count === 5) {
    return {
      lectura_critica: 2,
      razonamiento_cuantitativo: 2,
      competencias_ciudadanas: priorSimCount % 2 === 1 ? 1 : 0,
      pedagogia_gestion: priorSimCount % 2 === 1 ? 0 : 1,
    };
  }
  if (count === 10) {
    return {
      lectura_critica: 4,
      razonamiento_cuantitativo: 3,
      competencias_ciudadanas: 1,
      pedagogia_gestion: 2,
    };
  }
  if (count === 15) {
    return {
      lectura_critica: 5,
      razonamiento_cuantitativo: 5,
      competencias_ciudadanas: 2,
      pedagogia_gestion: 3,
    };
  }
  if (count === 20) {
    return {
      lectura_critica: 7,
      razonamiento_cuantitativo: 7,
      competencias_ciudadanas: 3,
      pedagogia_gestion: 3,
    };
  }
  if (count === 25) {
    return {
      lectura_critica: 9,
      razonamiento_cuantitativo: 8,
      competencias_ciudadanas: 4,
      pedagogia_gestion: 4,
    };
  }
  return {
    lectura_critica: 10,
    razonamiento_cuantitativo: 10,
    competencias_ciudadanas: 5,
    pedagogia_gestion: 5,
  };
}

function buildTierSequenceForSlots(
  totalCount: number,
  difficultyMode: DifficultyMode
): DifficultyTier[] {
  if (difficultyMode !== 'progresivo') {
    return Array.from({length: totalCount}, () => difficultyMode);
  }

  // Gradual progression: ~35% Básico, ~35% Medio, ~30% Alto
  const basicoCount = Math.max(1, Math.round(totalCount * 0.34));
  const medioCount = Math.max(1, Math.round(totalCount * 0.34));
  const altoCount = Math.max(1, totalCount - basicoCount - medioCount);

  const list: DifficultyTier[] = [];
  for (let i = 0; i < basicoCount; i++) list.push('basico');
  for (let i = 0; i < medioCount; i++) list.push('medio');
  for (let i = 0; i < altoCount; i++) list.push('alto');
  return list.slice(0, totalCount);
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function shuffleOptions(item: QuestionItem, salt: string): QuestionItem {
  const indices: Array<0 | 1 | 2 | 3> = [0, 1, 2, 3];
  let seed = hashString(item.id + '|' + salt);

  for (let i = indices.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = indices[i];
    indices[i] = indices[j];
    indices[j] = tmp;
  }

  const newOptions: [string, string, string, string] = [
    item.options[indices[0]],
    item.options[indices[1]],
    item.options[indices[2]],
    item.options[indices[3]],
  ];

  const newCorrectIndex = indices.indexOf(item.correctIndex) as 0 | 1 | 2 | 3;

  const newDistractorAnalysis = indices.map((origIdx, newPos) => {
    const found = item.explanation.distractorAnalysis.find((d) => d.optionIndex === origIdx);
    return {
      optionIndex: newPos,
      reason: found ? found.reason : '',
    };
  });

  return {
    ...item,
    options: newOptions,
    correctIndex: newCorrectIndex,
    explanation: {
      ...item.explanation,
      distractorAnalysis: newDistractorAnalysis,
    },
  };
}

export interface GeneratedSimulacroPlan {
  items: SimulacroAttemptItem[];
  excludedHistoryCount: number;
  curatedUsedCount: number;
  parametricUsedCount: number;
}

export function generateNonRepeatingSimulacro(
  evaluado: Evaluado,
  cargoId: CargoId,
  questionCount: QuestionCountOption,
  priorSimCount: number,
  testFocus: TestFocusMode = 'integral',
  difficultyMode: DifficultyMode = 'progresivo'
): GeneratedSimulacroPlan {
  const cargo = getCargoById(cargoId);
  const seenSet = new Set(evaluado.seenQuestionIds);
  const seenFamilySet = new Set(evaluado.seenFamilyIds);
  const sessionPickedIds = new Set<string>();
  const sessionPickedFamilies = new Set<string>();
  const sessionUsedPromptKeys = new Set<string>();

  const blueprint = getAxisBlueprint(questionCount, priorSimCount, testFocus);
  const axesOrder: QuestionAxis[] = [
    'lectura_critica',
    'razonamiento_cuantitativo',
    'competencias_ciudadanas',
    'pedagogia_gestion',
  ];

  // Build ordered slots (axis + targetDifficulty) interleaved across axes
  const axisRemaining: Record<QuestionAxis, number> = {...blueprint};
  const orderedAxisSlots: QuestionAxis[] = [];
  while (orderedAxisSlots.length < questionCount) {
    let addedInRound = false;
    for (const axis of axesOrder) {
      if (axisRemaining[axis] > 0) {
        orderedAxisSlots.push(axis);
        axisRemaining[axis]--;
        addedInRound = true;
      }
    }
    if (!addedInRound) break;
  }

  const tierSequence = buildTierSequenceForSlots(orderedAxisSlots.length, difficultyMode);
  const slots = orderedAxisSlots.map((axis, idx) => ({
    axis,
    targetDifficulty: tierSequence[idx] || 'medio',
  }));

  const chosenQuestions: QuestionItem[] = [];
  let curatedUsedCount = 0;
  let parametricUsedCount = 0;
  let parametricSeedCursor =
    evaluado.seenQuestionIds.length * 13 + priorSimCount * 37 + (hashString(evaluado.id) % 997);

  for (const slot of slots) {
    const {axis, targetDifficulty} = slot;

    // 1. Eligible unseen curated items matching axis, cargo AND exact targetDifficulty
    const curatedMatches = CURATED_QUESTION_BANK.filter((q) => {
      if (q.axis !== axis) return false;
      if ((q.difficulty || 'medio') !== targetDifficulty) return false;
      if (seenSet.has(q.id) || sessionPickedIds.has(q.id)) return false;
      if (q.specificCargos && q.specificCargos.length > 0) {
        return q.specificCargos.includes(cargoId);
      }
      return q.targetCategories.includes('ALL') || q.targetCategories.includes(cargo.category);
    });

    curatedMatches.sort((a, b) => {
      const aSpec = a.specificCargos?.includes(cargoId) ? 2 : 0;
      const bSpec = b.specificCargos?.includes(cargoId) ? 2 : 0;
      if (aSpec !== bSpec) return bSpec - aSpec;

      const aVisual = a.stimulus.chart || a.stimulus.image || a.stimulus.table ? 1 : 0;
      const bVisual = b.stimulus.chart || b.stimulus.image || b.stimulus.table ? 1 : 0;
      if (aVisual !== bVisual) return bVisual - aVisual;

      const aFamPenalty =
        (seenFamilySet.has(a.familyId) ? 1 : 0) + (sessionPickedFamilies.has(a.familyId) ? 3 : 0);
      const bFamPenalty =
        (seenFamilySet.has(b.familyId) ? 1 : 0) + (sessionPickedFamilies.has(b.familyId) ? 3 : 0);
      if (aFamPenalty !== bFamPenalty) return aFamPenalty - bFamPenalty;

      return hashString(a.id + evaluado.id) - hashString(b.id + evaluado.id);
    });

    if (curatedMatches.length > 0) {
      const candidate = curatedMatches[0];
      chosenQuestions.push(candidate);
      sessionPickedIds.add(candidate.id);
      sessionPickedFamilies.add(candidate.familyId);
      sessionUsedPromptKeys.add(`${candidate.axis}|${candidate.prompt}`);
      curatedUsedCount++;
      continue;
    }

    // 2. Synthesize unique unseen parametric item matching targetDifficulty
    let attempt = 0;
    let generated: QuestionItem | null = null;
    while (attempt < 160) {
      parametricSeedCursor++;
      const candidate = generateParametricQuestion(
        axis,
        parametricSeedCursor,
        cargoId,
        targetDifficulty
      );
      const promptKey = `${candidate.axis}|${candidate.prompt}`;
      const isMathDynamic = axis === 'razonamiento_cuantitativo';
      if (
        !seenSet.has(candidate.id) &&
        !sessionPickedIds.has(candidate.id) &&
        (isMathDynamic ||
          (!seenFamilySet.has(candidate.familyId) &&
            !sessionPickedFamilies.has(candidate.familyId) &&
            !sessionUsedPromptKeys.has(promptKey)))
      ) {
        generated = candidate;
        break;
      }
      attempt++;
    }

    // Pass 2: allow previously seen family from prior sessions, still guarantee unique prompt in session
    if (!generated) {
      let fallbackAttempt = 0;
      while (fallbackAttempt < 220) {
        parametricSeedCursor++;
        const candidate = generateParametricQuestion(
          axis,
          parametricSeedCursor,
          cargoId,
          targetDifficulty
        );
        const promptKey = `${candidate.axis}|${candidate.prompt}`;
        const isMathDynamic = axis === 'razonamiento_cuantitativo';
        if (
          !seenSet.has(candidate.id) &&
          !sessionPickedIds.has(candidate.id) &&
          (isMathDynamic || !sessionUsedPromptKeys.has(promptKey))
        ) {
          generated = candidate;
          break;
        }
        fallbackAttempt++;
      }
    }

    // Pass 3: absolute safety fallback keeping targetDifficulty
    if (!generated) {
      parametricSeedCursor++;
      generated = generateParametricQuestion(axis, parametricSeedCursor, cargoId, targetDifficulty);
    }

    chosenQuestions.push(generated);
    sessionPickedIds.add(generated.id);
    sessionPickedFamilies.add(generated.familyId);
    sessionUsedPromptKeys.add(`${generated.axis}|${generated.prompt}`);
    parametricUsedCount++;
  }

  // If progresivo mode, ensure strict progressive ordering: Básico -> Medio -> Alto
  const tierOrder: Record<DifficultyTier, number> = {basico: 0, medio: 1, alto: 2};
  const finalOrdered =
    difficultyMode === 'progresivo'
      ? [...chosenQuestions].sort(
          (a, b) => tierOrder[a.difficulty || 'medio'] - tierOrder[b.difficulty || 'medio']
        )
      : chosenQuestions;

  const salt = `${evaluado.id}-${Date.now()}-${priorSimCount}`;
  const attemptItems: SimulacroAttemptItem[] = finalOrdered.map((q) => {
    const shuffled = shuffleOptions(q, salt);
    return {
      questionId: shuffled.id,
      familyId: shuffled.familyId,
      axis: shuffled.axis,
      difficulty: shuffled.difficulty || 'medio',
      cognitiveLevel: shuffled.cognitiveLevel,
      isParametric: shuffled.isParametric,
      stimulus: shuffled.stimulus,
      prompt: shuffled.prompt,
      options: shuffled.options,
      correctIndex: shuffled.correctIndex,
      selectedIndex: null,
      flagged: false,
      explanation: shuffled.explanation,
      normativeRef: shuffled.normativeRef,
    };
  });

  return {
    items: attemptItems,
    excludedHistoryCount: evaluado.seenQuestionIds.length,
    curatedUsedCount,
    parametricUsedCount,
  };
}

export function scoreSimulacro(items: SimulacroAttemptItem[]): {
  correctCount: number;
  score: number;
  axisBreakdown: AxisBreakdown[];
  levelBreakdown: LevelBreakdown[];
} {
  const total = items.length;
  let correctCount = 0;

  const axisMap = new Map<QuestionAxis, {total: number; correct: number}>();
  const levelMap = new Map<DifficultyTier, {total: number; correct: number}>();

  for (const item of items) {
    const isCorrect = item.selectedIndex === item.correctIndex;
    if (isCorrect) correctCount++;

    const currentAxis = axisMap.get(item.axis) || {total: 0, correct: 0};
    currentAxis.total += 1;
    if (isCorrect) currentAxis.correct += 1;
    axisMap.set(item.axis, currentAxis);

    const tier: DifficultyTier = item.difficulty || 'medio';
    const currentLevel = levelMap.get(tier) || {total: 0, correct: 0};
    currentLevel.total += 1;
    if (isCorrect) currentLevel.correct += 1;
    levelMap.set(tier, currentLevel);
  }

  const score = total > 0 ? Math.round((correctCount / total) * 10000) / 100 : 0;

  const axisOrder: QuestionAxis[] = [
    'lectura_critica',
    'razonamiento_cuantitativo',
    'competencias_ciudadanas',
    'pedagogia_gestion',
  ];

  const axisBreakdown: AxisBreakdown[] = [];
  for (const axis of axisOrder) {
    const stats = axisMap.get(axis);
    if (!stats || stats.total === 0) continue;
    axisBreakdown.push({
      axis,
      label: AXIS_META[axis].label,
      total: stats.total,
      correct: stats.correct,
      percentage: Math.round((stats.correct / stats.total) * 1000) / 10,
    });
  }

  const levelOrder: DifficultyTier[] = ['basico', 'medio', 'alto'];
  const levelBreakdown: LevelBreakdown[] = [];
  for (const level of levelOrder) {
    const stats = levelMap.get(level);
    if (!stats || stats.total === 0) continue;
    levelBreakdown.push({
      level,
      label: DIFFICULTY_TIER_META[level].label,
      total: stats.total,
      correct: stats.correct,
      percentage: Math.round((stats.correct / stats.total) * 1000) / 10,
    });
  }

  return {correctCount, score, axisBreakdown, levelBreakdown};
}

export function getBankCoverageStats(evaluado: Evaluado) {
  const totalCurated = CURATED_QUESTION_BANK.length;
  const seenSet = new Set(evaluado.seenQuestionIds);
  const curatedSeen = CURATED_QUESTION_BANK.filter((q) => seenSet.has(q.id)).length;
  const curatedRemaining = Math.max(0, totalCurated - curatedSeen);

  return {
    totalUniqueSolved: evaluado.seenQuestionIds.length,
    curatedSeen,
    curatedRemaining,
    totalCurated,
  };
}
