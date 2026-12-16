import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  AnalysisResult,
  LeadCaptureData,
  PublicReportData,
  WorkloadLine,
} from '../types';

export interface DbResult<T> {
  data: T | null;
  error: string | null;
  isConfigured: boolean;
}

export async function saveWorkload(
  workload: WorkloadLine
): Promise<DbResult<{ id: string }>> {
  if (!isSupabaseConfigured() || !supabase) {
    return {
      data: null,
      error: 'Supabase is not configured. Saved locally in browser storage.',
      isConfigured: false,
    };
  }

  const { data, error } = await supabase
    .from('workloads')
    .insert({
      name: workload.label,
      provider: workload.provider,
      model: workload.modelId,
      monthly_requests: workload.requestsPerMonth,
      input_tokens: workload.avgInputTokens,
      output_tokens: workload.avgOutputTokens,
      task_type: workload.taskType,
      quality_requirement: workload.qualityRequirement,
      repeated_prefix_share: workload.repeatedPrefixPct,
      batch_eligible_share: workload.batchEligiblePct,
    })
    .select('id')
    .single();

  if (error) {
    return { data: null, error: error.message, isConfigured: true };
  }
  return { data: { id: data.id }, error: null, isConfigured: true };
}

export async function getWorkloads(): Promise<DbResult<WorkloadLine[]>> {
  if (!isSupabaseConfigured() || !supabase) {
    return {
      data: null,
      error: 'Supabase is not configured. Using localStorage workloads.',
      isConfigured: false,
    };
  }

  const { data, error } = await supabase
    .from('workloads')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return { data: null, error: error.message, isConfigured: true };
  }

  const mapped: WorkloadLine[] = (data ?? []).map((row) => ({
    id: row.id,
    label: row.name,
    provider: row.provider,
    modelId: row.model,
    requestsPerMonth: row.monthly_requests,
    avgInputTokens: row.input_tokens,
    avgOutputTokens: row.output_tokens,
    taskType: row.task_type,
    qualityRequirement: row.quality_requirement,
    repeatedPrefixPct: Number(row.repeated_prefix_share),
    batchEligiblePct: Number(row.batch_eligible_share),
  }));

  return { data: mapped, error: null, isConfigured: true };
}

export async function saveReport(
  analysis: AnalysisResult
): Promise<DbResult<{ id: string }>> {
  if (!isSupabaseConfigured() || !supabase) {
    return {
      data: null,
      error: 'Supabase is not configured. Report saved locally only.',
      isConfigured: false,
    };
  }

  // Strictly sanitize: store only public_report_data, never lead/PII
  const publicPayload: PublicReportData = {
    id: analysis.id,
    analyzedAt: analysis.analyzedAt,
    isPublicReport: true,
    analysis,
  };

  const { data, error } = await supabase
    .from('reports')
    .insert({
      public_report_data: publicPayload,
      current_monthly_cost: analysis.currentMonthlySpend,
      optimized_monthly_cost: analysis.optimizedMonthlySpend,
      monthly_savings: analysis.potentialMonthlySavings,
      annual_savings: analysis.annualSavings,
    })
    .select('id')
    .single();

  if (error) {
    return { data: null, error: error.message, isConfigured: true };
  }
  return { data: { id: data.id }, error: null, isConfigured: true };
}

export async function getPublicReport(
  id: string
): Promise<DbResult<PublicReportData>> {
  if (!isSupabaseConfigured() || !supabase) {
    return {
      data: null,
      error: 'Supabase is not configured.',
      isConfigured: false,
    };
  }

  const { data, error } = await supabase
    .from('reports')
    .select('id, public_report_data, created_at')
    .eq('id', id)
    .single();

  if (error) {
    return { data: null, error: error.message, isConfigured: true };
  }

  const payload = data.public_report_data as PublicReportData;
  return {
    data: { ...payload, id: data.id },
    error: null,
    isConfigured: true,
  };
}

export async function saveLead(
  lead: LeadCaptureData,
  reportId?: string
): Promise<DbResult<{ id: string }>> {
  if (!isSupabaseConfigured() || !supabase) {
    return {
      data: null,
      error: 'Supabase is not configured. Lead submission not persisted to database.',
      isConfigured: false,
    };
  }

  const { data, error } = await supabase
    .from('leads')
    .insert({
      email: lead.email,
      company_name: lead.companyName || null,
      role: lead.jobRole || null,
      monthly_spend_range: lead.monthlySpendRange || null,
      report_id: reportId || null,
    })
    .select('id')
    .single();

  if (error) {
    return { data: null, error: error.message, isConfigured: true };
  }
  return { data: { id: data.id }, error: null, isConfigured: true };
}

export async function getPricingModels() {
  if (!isSupabaseConfigured() || !supabase) {
    return {
      data: null,
      error: 'Supabase is not configured. Using local pricing configuration.',
      isConfigured: false,
    };
  }

  const { data, error } = await supabase.from('pricing_models').select('*');
  if (error) {
    return { data: null, error: error.message, isConfigured: true };
  }
  return { data, error: null, isConfigured: true };
}
