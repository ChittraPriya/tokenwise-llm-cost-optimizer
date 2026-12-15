export type ProviderId =
  | 'openai'
  | 'anthropic'
  | 'google'
  | 'deepseek'
  | 'mistral'
  | 'groq';

export type TaskType =
  | 'chat'
  | 'classification'
  | 'summarization'
  | 'code'
  | 'rag'
  | 'agentic';

export type QualityRequirement = 'frontier' | 'balanced' | 'cheapest';

export type QualityTier = 'frontier' | 'high' | 'efficient' | 'economy';

export interface LLMModel {
  id: string;
  provider: ProviderId;
  providerName: string;
  name: string;
  inputPricePer1M: number;
  outputPricePer1M: number;
  cachedInputDiscount: number; // 0 to 0.9
  batchDiscount: number; // 0 to 0.5
  supportsBatch: boolean;
  supportsCaching: boolean;
  qualityTier: QualityTier;
  qualityScore: number; // 1 to 100
  contextWindow: string;
  latencyTier: 'ultra-fast' | 'fast' | 'standard' | 'reasoning';
  bestFor: TaskType[];
  tradeOffNote: string;
  strengths: string[];
}

export interface WorkloadInput {
  id: string;
  name: string;
  provider: ProviderId;
  modelId: string;
  monthlyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixPct: number; // 0 - 100
  batchEligiblePct: number; // 0 - 100
}

export interface WorkloadOptimizationResult {
  workloadId: string;
  workloadName: string;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  monthlyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  repeatedPrefixPct: number;
  batchEligiblePct: number;
  currentModel: LLMModel;
  recommendedModel: LLMModel;
  currentMonthlyCost: number;
  optimizedMonthlyCost: number;
  monthlySavings: number;
  annualSavings: number;
  savingsPct: number;
  leverBreakdown: {
    modelSwitchSavings: number;
    cachingSavings: number;
    batchSavings: number;
  };
  explanation: string;
  alreadyOptimal: boolean;
}

export interface ModelComparisonRow {
  model: LLMModel;
  estimatedMonthlyCost: number;
  potentialSavings: number;
  savingsPct: number;
  isCurrent: boolean;
  isRecommended: boolean;
  recommendationStatus: 'recommended' | 'current' | 'alternative' | 'not-ideal';
  tradeOffSummary: string;
}

export interface OptimizationReport {
  id: string;
  reportName: string;
  createdAt: string;
  summary: {
    currentMonthlySpend: number;
    optimizedMonthlySpend: number;
    monthlySavings: number;
    annualSavings: number;
    savingsPct: number;
    totalMonthlyRequests: number;
    totalMonthlyTokens: number;
    meterlineEligible: boolean;
    lowSavingsNotice: boolean;
  };
  leverTotals: {
    modelSwitchSavings: number;
    cachingSavings: number;
    batchSavings: number;
  };
  workloads: WorkloadOptimizationResult[];
  modelComparison: ModelComparisonRow[];
  source: 'backend' | 'local-engine';
}

export interface ExtractedWorkloadDraft {
  name: string;
  provider: ProviderId;
  modelId: string;
  monthlyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixPct: number;
  batchEligiblePct: number;
  inferredFields: string[];
  confidenceNotes: string;
}
