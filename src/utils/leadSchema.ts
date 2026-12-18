import { z } from 'zod';

export const LeadCaptureSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please enter a valid work email address.')
    .max(254),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
  companyName: z.string().trim().max(120).optional().or(z.literal('')),
  jobRole: z.string().trim().max(100).optional().or(z.literal('')),
  monthlySpendRange: z.string().trim().max(50).optional().or(z.literal('')),
  reportId: z.string().trim().max(100).optional().or(z.literal('')),
  origin: z.string().url().optional(),
  reportCsv: z.string().max(100_000).optional(),
});

export type LeadCaptureInput = z.infer<typeof LeadCaptureSchema>;
