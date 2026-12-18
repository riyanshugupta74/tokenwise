export type ProviderId =
  | 'openai'
  | 'anthropic'
  | 'google'
  | 'mistral'
  | 'deepseek'
  | 'groq'
  | 'hosted';

export type TaskType =
  | 'Chat'
  | 'Code Generation'
  | 'Summarization'
  | 'Classification'
  | 'Extraction'
  | 'Other'
  | 'Classification/Extraction'
  | 'RAG/Q&A'
  | 'Agentic/Multi-step';

export type QualityRequirement =
  | 'Basic'
  | 'Balanced'
  | 'High'
  | 'Must Stay Frontier'
  | 'Good Enough Is Fine'
  | 'Cheapest That Works';

export type QualityTier = 'Frontier' | 'Balanced' | 'Fast / Economy';

export interface LLMModel {
  id: string;
  name: string;
  provider: ProviderId;
  providerName: string;
  inputPricePer1M: number | null; // USD per 1M input tokens (null if unavailable)
  outputPricePer1M: number | null; // USD per 1M output tokens (null if unavailable)
  cachedInputPricePer1M?: number | null; // Official cached input price per 1M tokens
  batchDiscountPct?: number | null; // Official batch discount (e.g. 50 for 50% off)
  pricingAvailable: boolean;
  pricingSourceUrl: string;
  lastVerifiedDate: string;
  status?: 'active' | 'deprecated';
  contextWindowTokens?: number;
  maxOutputTokens?: number;
  qualityTier: QualityTier;
  supportsCaching: boolean;
  supportsBatch: boolean;
  strengths: TaskType[];
  contextWindow?: string;
  responseQuality?: string;
  speed?: string;
  codingAbility?: string;
  reasoning?: string;
  multimodalSupport?: string;
  structuredOutput?: boolean;
  toolCalling?: boolean;
}

export interface WorkloadLine {
  id: string;
  label: string;
  provider: ProviderId;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixPct: number; // 0-100
  batchEligiblePct: number; // 0-100
  requiresMultimodal?: boolean;
  inferredFields?: (keyof WorkloadLine)[];
}

export interface ModelRecommendationOption {
  model: LLMModel;
  estimatedMonthlyCost: number;
  estimatedSavings: number;
  savingsPct: number;
  reason: string;
  isTopPick: boolean;
}

export interface WorkloadAnalysisLine {
  workloadId: string;
  workloadLabel: string;
  taskType: TaskType;
  currentModel: LLMModel;
  recommendedModel: LLMModel;
  currentMonthlyCost: number;
  optimizedMonthlyCost: number;
  monthlySavings: number;
  shortExplanation: string;
  topOptions: ModelRecommendationOption[];
}

export interface OptimizationBreakdownData {
  modelDowngrade: number;
  promptCaching: number;
  batchPricing: number;
  intelligentRouting: number;
  committedCapacity: number;
}

export interface AnalysisResult {
  id: string;
  analyzedAt: string;
  isIllustrativeMock: true;
  currentMonthlySpend: number;
  optimizedMonthlySpend: number;
  potentialMonthlySavings: number;
  annualSavings: number;
  savingsPercentage: number;
  breakdown: OptimizationBreakdownData;
  workloadResults: WorkloadAnalysisLine[];
}

export interface LeadCaptureData {
  email: string;
  phone?: string;
  companyName?: string;
  jobRole?: string;
  monthlySpendRange?: string;
}

// Public-safe report type that strictly excludes all private lead fields
export interface PublicReportData {
  id: string;
  analyzedAt: string;
  isPublicReport: true;
  analysis: AnalysisResult;
}
