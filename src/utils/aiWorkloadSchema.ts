import { z } from 'zod';

export const SupportedProviderSchema = z.enum([
  'openai',
  'anthropic',
  'google',
  'mistral',
  'deepseek',
  'groq',
  'hosted',
]);

export const TaskTypeSchema = z.enum([
  'Chat',
  'Code Generation',
  'Summarization',
  'Classification',
  'Extraction',
  'Other',
]);

export const QualityRequirementSchema = z.enum(['Basic', 'Balanced', 'High']);

export const ExtractedWorkloadSchema = z.object({
  label: z.string().min(1).max(120),
  provider: SupportedProviderSchema,
  modelId: z.string().nullable(),
  requestsPerMonth: z.number().int().positive().nullable(),
  avgInputTokens: z.number().int().positive().nullable(),
  avgOutputTokens: z.number().int().positive().nullable(),
  taskType: TaskTypeSchema,
  qualityRequirement: QualityRequirementSchema,
  repeatedPrefixPct: z.number().min(0).max(100).nullable(),
  batchEligiblePct: z.number().min(0).max(100).nullable(),
  inferredFields: z.array(z.string()),
});

export const ParsedWorkloadsResponseSchema = z.object({
  workloads: z.array(ExtractedWorkloadSchema).min(1).max(10),
  clarificationQuestions: z.array(z.string()).default([]),
});

export type ExtractedWorkload = z.infer<typeof ExtractedWorkloadSchema>;
export type ParsedWorkloadsResponse = z.infer<typeof ParsedWorkloadsResponseSchema>;
