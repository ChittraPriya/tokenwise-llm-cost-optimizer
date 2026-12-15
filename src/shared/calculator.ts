import { LLM_MODELS, TASK_TYPE_META, getModelById } from './models';
import type {
  LLMModel,
  ModelComparisonRow,
  OptimizationReport,
  WorkloadInput,
  WorkloadOptimizationResult,
} from './types';

function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

export function calculateRawMonthlyCost(
  model: LLMModel,
  monthlyRequests: number,
  avgInputTokens: number,
  avgOutputTokens: number
): { inputCost: number; outputCost: number; totalCost: number } {
  const totalInputMillions = (monthlyRequests * avgInputTokens) / 1_000_000;
  const totalOutputMillions = (monthlyRequests * avgOutputTokens) / 1_000_000;
  const inputCost = totalInputMillions * model.inputPricePer1M;
  const outputCost = totalOutputMillions * model.outputPricePer1M;
  return {
    inputCost,
    outputCost,
    totalCost: inputCost + outputCost,
  };
}

export function calculateOptimizedCostForModel(
  model: LLMModel,
  workload: WorkloadInput
): {
  baseCost: number;
  cachingSavings: number;
  batchSavings: number;
  finalCost: number;
} {
  const { inputCost, outputCost, totalCost } = calculateRawMonthlyCost(
    model,
    workload.monthlyRequests,
    workload.avgInputTokens,
    workload.avgOutputTokens
  );

  const cachingRatio = model.supportsCaching
    ? Math.max(0, Math.min(100, workload.repeatedPrefixPct)) / 100
    : 0;
  const cachingSavings = inputCost * cachingRatio * model.cachedInputDiscount;

  const postCachingCost = inputCost - cachingSavings + outputCost;
  const batchRatio = model.supportsBatch
    ? Math.max(0, Math.min(100, workload.batchEligiblePct)) / 100
    : 0;
  const batchSavings = postCachingCost * batchRatio * model.batchDiscount;

  const finalCost = Math.max(0, postCachingCost - batchSavings);

  return {
    baseCost: totalCost,
    cachingSavings,
    batchSavings,
    finalCost,
  };
}

function getMinimumQualityScore(workload: WorkloadInput): number {
  const taskMeta = TASK_TYPE_META.find((t) => t.id === workload.taskType);
  if (workload.qualityRequirement === 'frontier') {
    return 94;
  }
  if (workload.qualityRequirement === 'balanced') {
    return taskMeta?.minScoreForBalanced ?? 85;
  }
  return taskMeta?.minScoreForCheapest ?? 72;
}

function isModelEligibleForWorkload(model: LLMModel, workload: WorkloadInput): boolean {
  const minScore = getMinimumQualityScore(workload);
  if (workload.qualityRequirement === 'frontier' && model.qualityTier !== 'frontier') {
    return false;
  }
  if (model.qualityScore < minScore) {
    return false;
  }
  // For code and agentic tasks, ensure the model lists it or has high quality score
  if (
    (workload.taskType === 'code' || workload.taskType === 'agentic') &&
    !model.bestFor.includes(workload.taskType) &&
    model.qualityScore < 90
  ) {
    return false;
  }
  return true;
}

function selectBestModel(currentModel: LLMModel, workload: WorkloadInput): LLMModel {
  const candidates = LLM_MODELS.filter((m) => isModelEligibleForWorkload(m, workload));
  if (candidates.length === 0) {
    return currentModel;
  }

  let bestModel = currentModel;
  let bestFinalCost = calculateOptimizedCostForModel(currentModel, workload).finalCost;

  for (const candidate of candidates) {
    const candidateEval = calculateOptimizedCostForModel(candidate, workload);
    // Switch only if candidate is strictly cheaper or equal cost with higher quality
    if (
      candidateEval.finalCost < bestFinalCost - 0.01 ||
      (Math.abs(candidateEval.finalCost - bestFinalCost) <= 0.01 &&
        candidate.qualityScore > bestModel.qualityScore)
    ) {
      bestFinalCost = candidateEval.finalCost;
      bestModel = candidate;
    }
  }

  return bestModel;
}

function buildExplanation(
  workload: WorkloadInput,
  currentModel: LLMModel,
  recommendedModel: LLMModel,
  modelSwitchSavings: number,
  cachingSavings: number,
  batchSavings: number,
  alreadyOptimal: boolean
): string {
  if (alreadyOptimal) {
    return `${currentModel.name} is already the lowest-cost model meeting your "${
      workload.qualityRequirement === 'frontier'
        ? 'Must stay frontier'
        : workload.qualityRequirement === 'balanced'
          ? 'Good enough is fine'
          : 'Cheapest that works'
    }" threshold for ${workload.taskType} workloads.`;
  }

  const parts: string[] = [];
  if (recommendedModel.id !== currentModel.id && modelSwitchSavings > 0.5) {
    parts.push(
      `Routing from ${currentModel.name} to ${recommendedModel.name} reduces base token spend by $${roundCurrency(modelSwitchSavings).toLocaleString()}/mo`
    );
  }
  if (cachingSavings > 0.5) {
    parts.push(
      `prompt caching on ${workload.repeatedPrefixPct}% repeated prefix saves $${roundCurrency(cachingSavings).toLocaleString()}/mo`
    );
  }
  if (batchSavings > 0.5) {
    parts.push(
      `batch API execution on ${workload.batchEligiblePct}% async traffic saves $${roundCurrency(batchSavings).toLocaleString()}/mo`
    );
  }

  if (parts.length === 0) {
    return `Minor routing efficiencies available via ${recommendedModel.name}.`;
  }
  return `${parts[0].charAt(0).toUpperCase() + parts[0].slice(1)}${parts.length > 1 ? `, while ${parts.slice(1).join(' and ')}` : ''}.`;
}

export function estimateWorkloadQuick(workload: WorkloadInput): {
  currentMonthlyCost: number;
  estimatedOptimizedCost: number;
  estimatedSavings: number;
} {
  const currentModel = getModelById(workload.modelId) ?? LLM_MODELS[0];
  const current = calculateRawMonthlyCost(
    currentModel,
    workload.monthlyRequests,
    workload.avgInputTokens,
    workload.avgOutputTokens
  ).totalCost;
  const best = selectBestModel(currentModel, workload);
  const opt = calculateOptimizedCostForModel(best, workload).finalCost;
  const finalOpt = Math.min(current, opt);
  return {
    currentMonthlyCost: roundCurrency(current),
    estimatedOptimizedCost: roundCurrency(finalOpt),
    estimatedSavings: roundCurrency(Math.max(0, current - finalOpt)),
  };
}

export function calculateOptimizationReport(
  workloads: WorkloadInput[],
  reportName = 'LLM Cost Optimization Report',
  reportId = 'opt-live',
  source: 'backend' | 'local-engine' = 'backend'
): OptimizationReport {
  const workloadResults: WorkloadOptimizationResult[] = workloads.map((w) => {
    const currentModel = getModelById(w.modelId) ?? LLM_MODELS[0];
    const currentRaw = calculateRawMonthlyCost(
      currentModel,
      w.monthlyRequests,
      w.avgInputTokens,
      w.avgOutputTokens
    );

    const recommendedModel = selectBestModel(currentModel, w);
    const optimizedEval = calculateOptimizedCostForModel(recommendedModel, w);

    const rawModelSwitchSavings = Math.max(0, currentRaw.totalCost - optimizedEval.baseCost);
    const finalOptimizedCost = Math.min(currentRaw.totalCost, optimizedEval.finalCost);
    const totalSavings = Math.max(0, currentRaw.totalCost - finalOptimizedCost);

    // Ensure lever breakdown sums cleanly to totalSavings
    const rawLeverSum =
      rawModelSwitchSavings + optimizedEval.cachingSavings + optimizedEval.batchSavings;
    const scale = rawLeverSum > 0 ? totalSavings / rawLeverSum : 0;

    const modelSwitchSavings = roundCurrency(rawModelSwitchSavings * scale);
    const cachingSavings = roundCurrency(optimizedEval.cachingSavings * scale);
    const batchSavings = roundCurrency(
      Math.max(0, totalSavings - modelSwitchSavings - cachingSavings)
    );

    const savingsPct =
      currentRaw.totalCost > 0 ? Math.round((totalSavings / currentRaw.totalCost) * 1000) / 10 : 0;
    const alreadyOptimal = totalSavings < 0.5 && recommendedModel.id === currentModel.id;

    return {
      workloadId: w.id,
      workloadName: w.name,
      taskType: w.taskType,
      qualityRequirement: w.qualityRequirement,
      monthlyRequests: w.monthlyRequests,
      avgInputTokens: w.avgInputTokens,
      avgOutputTokens: w.avgOutputTokens,
      repeatedPrefixPct: w.repeatedPrefixPct,
      batchEligiblePct: w.batchEligiblePct,
      currentModel,
      recommendedModel,
      currentMonthlyCost: roundCurrency(currentRaw.totalCost),
      optimizedMonthlyCost: roundCurrency(finalOptimizedCost),
      monthlySavings: roundCurrency(totalSavings),
      annualSavings: roundCurrency(totalSavings * 12),
      savingsPct,
      leverBreakdown: {
        modelSwitchSavings,
        cachingSavings,
        batchSavings,
      },
      explanation: buildExplanation(
        w,
        currentModel,
        recommendedModel,
        modelSwitchSavings,
        cachingSavings,
        batchSavings,
        alreadyOptimal
      ),
      alreadyOptimal,
    };
  });

  const currentMonthlySpend = roundCurrency(
    workloadResults.reduce((acc, r) => acc + r.currentMonthlyCost, 0)
  );
  const optimizedMonthlySpend = roundCurrency(
    workloadResults.reduce((acc, r) => acc + r.optimizedMonthlyCost, 0)
  );
  const monthlySavings = roundCurrency(Math.max(0, currentMonthlySpend - optimizedMonthlySpend));
  const annualSavings = roundCurrency(monthlySavings * 12);
  const savingsPct =
    currentMonthlySpend > 0
      ? Math.round((monthlySavings / currentMonthlySpend) * 1000) / 10
      : 0;

  const leverTotals = {
    modelSwitchSavings: roundCurrency(
      workloadResults.reduce((acc, r) => acc + r.leverBreakdown.modelSwitchSavings, 0)
    ),
    cachingSavings: roundCurrency(
      workloadResults.reduce((acc, r) => acc + r.leverBreakdown.cachingSavings, 0)
    ),
    batchSavings: roundCurrency(
      workloadResults.reduce((acc, r) => acc + r.leverBreakdown.batchSavings, 0)
    ),
  };

  const totalMonthlyRequests = workloads.reduce((acc, w) => acc + w.monthlyRequests, 0);
  const totalMonthlyTokens = workloads.reduce(
    (acc, w) => acc + w.monthlyRequests * (w.avgInputTokens + w.avgOutputTokens),
    0
  );

  // Build aggregate model comparison table across all workloads
  const primaryWorkload = workloads[0];
  const currentIds = new Set(workloadResults.map((r) => r.currentModel.id));
  const recommendedIds = new Set(workloadResults.map((r) => r.recommendedModel.id));

  const modelComparison: ModelComparisonRow[] = LLM_MODELS.map((model) => {
    const estimatedMonthlyCost = roundCurrency(
      workloads.reduce((sum, w) => sum + calculateOptimizedCostForModel(model, w).finalCost, 0)
    );
    const potentialSavings = roundCurrency(currentMonthlySpend - estimatedMonthlyCost);
    const rowSavingsPct =
      currentMonthlySpend > 0
        ? Math.round((potentialSavings / currentMonthlySpend) * 1000) / 10
        : 0;
    const isCurrent = currentIds.has(model.id);
    const isRecommended = recommendedIds.has(model.id);
    const eligiblePrimary = primaryWorkload
      ? isModelEligibleForWorkload(model, primaryWorkload)
      : true;

    let recommendationStatus: ModelComparisonRow['recommendationStatus'] = 'alternative';
    if (isRecommended) recommendationStatus = 'recommended';
    else if (isCurrent) recommendationStatus = 'current';
    else if (!eligiblePrimary) recommendationStatus = 'not-ideal';

    return {
      model,
      estimatedMonthlyCost,
      potentialSavings,
      savingsPct: rowSavingsPct,
      isCurrent,
      isRecommended,
      recommendationStatus,
      tradeOffSummary: model.tradeOffNote,
    };
  }).sort((a, b) => {
    if (a.isRecommended && !b.isRecommended) return -1;
    if (!a.isRecommended && b.isRecommended) return 1;
    return a.estimatedMonthlyCost - b.estimatedMonthlyCost;
  });

  return {
    id: reportId,
    reportName,
    createdAt: new Date().toISOString(),
    summary: {
      currentMonthlySpend,
      optimizedMonthlySpend,
      monthlySavings,
      annualSavings,
      savingsPct,
      totalMonthlyRequests,
      totalMonthlyTokens,
      meterlineEligible: monthlySavings >= 1000,
      lowSavingsNotice: monthlySavings < 50,
    },
    leverTotals,
    workloads: workloadResults,
    modelComparison,
    source,
  };
}
