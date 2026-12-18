import { z } from 'zod';
import { generateAdvisorRecommendation } from '../../src/services/advisor/recommendationService.ts';

const AdviseRequestSchema = z.object({
  description: z.string().trim().min(5, 'Please describe your AI requirements.').max(10_000),
  mode: z.enum(['quality', 'cost']).default('quality'),
  usage: z
    .object({
      monthlyRequests: z.number().int().positive().optional(),
      avgInputTokens: z.number().int().positive().optional(),
      avgOutputTokens: z.number().int().positive().optional(),
    })
    .optional(),
});

export interface ApiRequest {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
}

export interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (body: unknown) => void;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const contentLength = Number(req.headers?.['content-length'] ?? 0);
  if (contentLength > 32_768) {
    return res.status(413).json({ error: 'Request body too large.' });
  }

  const parsed = AdviseRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid advisor request.',
    });
  }

  const { description, mode, usage } = parsed.data;
  const recommendation = generateAdvisorRecommendation(description, mode, usage);
  return res.status(200).json(recommendation);
}
