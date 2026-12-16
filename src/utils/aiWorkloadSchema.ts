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
  modelId: z.string().nullable().optional().default(null),
  requestsPerMonth: z.number().int().positive().nullable().optional().default(null),
  avgInputTokens: z.number().int().positive().nullable().optional().default(null),
  avgOutputTokens: z.number().int().positive().nullable().optional().default(null),
  taskType: TaskTypeSchema.optional().default('Other'),
  qualityRequirement: QualityRequirementSchema.optional().default('Balanced'),
  repeatedPrefixPct: z.number().min(0).max(100).nullable().optional().default(null),
  batchEligiblePct: z.number().min(0).max(100).nullable().optional().default(null),
  inferredFields: z.array(z.string()).optional().default([]),
});

export const ParsedWorkloadsResponseSchema = z.object({
  workloads: z.array(ExtractedWorkloadSchema).min(1).max(10),
  clarificationQuestions: z.array(z.string()).default([]),
});

export type ExtractedWorkload = z.infer<typeof ExtractedWorkloadSchema>;
export type ParsedWorkloadsResponse = z.infer<typeof ParsedWorkloadsResponseSchema>;
