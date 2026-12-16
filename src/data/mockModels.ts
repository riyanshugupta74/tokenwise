import { MODEL_PRICING } from './pricing';
import type { ProviderId, TaskType, QualityRequirement, WorkloadLine } from '../types';

export const MOCK_MODELS = MODEL_PRICING;

export const PROVIDERS: { id: ProviderId; name: string }[] = [
  { id: 'openai', name: 'OpenAI' },
  { id: 'anthropic', name: 'Anthropic' },
  { id: 'google', name: 'Google Gemini' },
  { id: 'mistral', name: 'Mistral' },
  { id: 'deepseek', name: 'DeepSeek' },
  { id: 'groq', name: 'Groq' },
  { id: 'hosted', name: 'Hosted Open-Weight Model' },
];

export const TASK_TYPES: TaskType[] = [
  'Chat',
  'Code Generation',
  'Summarization',
  'Classification',
  'Extraction',
  'Other',
];

export const QUALITY_REQUIREMENTS: QualityRequirement[] = [
  'Basic',
  'Balanced',
  'High',
];

export const DEFAULT_WORKLOAD_LINE: WorkloadLine = {
  id: 'wl-1',
  label: 'Customer Support Chatbot',
  provider: 'openai',
  modelId: 'gpt-4o',
  requestsPerMonth: 50000,
  avgInputTokens: 1800,
  avgOutputTokens: 450,
  taskType: 'Chat',
  qualityRequirement: 'Balanced',
  repeatedPrefixPct: 65,
  batchEligiblePct: 10,
};

export const SAMPLE_WORKLOADS: WorkloadLine[] = [
  {
    id: 'sample-1',
    label: 'Customer Support Chatbot',
    provider: 'openai',
    modelId: 'gpt-4o',
    requestsPerMonth: 50000,
    avgInputTokens: 1800,
    avgOutputTokens: 450,
    taskType: 'Chat',
    qualityRequirement: 'Balanced',
    repeatedPrefixPct: 65,
    batchEligiblePct: 10,
  },
  {
    id: 'sample-2',
    label: 'Nightly Ticket Classification',
    provider: 'anthropic',
    modelId: 'claude-3-5-sonnet',
    requestsPerMonth: 120000,
    avgInputTokens: 900,
    avgOutputTokens: 120,
    taskType: 'Classification',
    qualityRequirement: 'Basic',
    repeatedPrefixPct: 50,
    batchEligiblePct: 95,
  },
  {
    id: 'sample-3',
    label: 'PR Code Review Assistant',
    provider: 'anthropic',
    modelId: 'claude-3-5-sonnet',
    requestsPerMonth: 25000,
    avgInputTokens: 3200,
    avgOutputTokens: 800,
    taskType: 'Code Generation',
    qualityRequirement: 'High',
    repeatedPrefixPct: 40,
    batchEligiblePct: 5,
  },
];

export const AI_EXTRACTION_EXAMPLE_PROMPT =
  'We process 50,000 customer support requests monthly using GPT models, with a long system prompt and nightly ticket classification.';

export const FAQS = [
  {
    question: 'How does TokenWise work?',
    answer:
      'You describe your AI workloads or enter your current model usage, token volumes, and quality requirements. TokenWise models your monthly spend and identifies savings across model right-sizing, prompt caching, batch processing, intelligent routing, and committed capacity.',
  },
  {
    question: 'Is the analysis free?',
    answer:
      'Yes. Running a workload cost analysis and viewing your optimization breakdown is completely free.',
  },
  {
    question: 'How accurate are the savings estimates?',
    answer:
      'In this frontend preview, all figures are illustrative mock estimates. In production, TokenWise uses live provider rate cards and empirical quality benchmarks tailored to your task type.',
  },
  {
    question: 'Is my workload data stored?',
    answer:
      'In this preview, your workload configuration is stored only in your browser’s localStorage. Publicly shared reports never include email addresses or company names.',
  },
  {
    question: 'Which LLM providers are supported?',
    answer:
      'TokenWise models workloads across OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq.',
  },
];
