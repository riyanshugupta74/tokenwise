-- TokenWise Initial Schema
-- Enables pgcrypto for gen_random_uuid()
create extension if not exists "pgcrypto";

-- 1. workloads
create table if not exists public.workloads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  provider text not null,
  model text not null,
  monthly_requests integer not null check (monthly_requests >= 0),
  input_tokens integer not null check (input_tokens >= 0),
  output_tokens integer not null check (output_tokens >= 0),
  task_type text not null,
  quality_requirement text not null,
  repeated_prefix_share numeric(5,2) not null check (repeated_prefix_share >= 0 and repeated_prefix_share <= 100),
  batch_eligible_share numeric(5,2) not null check (batch_eligible_share >= 0 and batch_eligible_share <= 100),
  created_at timestamptz not null default now()
);

-- 2. reports (stores only sanitized public_report_data, never lead/PII)
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  public_report_data jsonb not null,
  current_monthly_cost numeric(12,2) not null check (current_monthly_cost >= 0),
  optimized_monthly_cost numeric(12,2) not null check (optimized_monthly_cost >= 0),
  monthly_savings numeric(12,2) not null check (monthly_savings >= 0),
  annual_savings numeric(12,2) not null check (annual_savings >= 0),
  created_at timestamptz not null default now()
);

-- 3. leads (private lead capture; never publicly readable)
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  company_name text,
  role text,
  monthly_spend_range text,
  report_id uuid references public.reports(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 4. pricing_models (reference rate card)
create table if not exists public.pricing_models (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  model_name text not null,
  input_price_per_million numeric(10,6),
  output_price_per_million numeric(10,6),
  cached_input_price numeric(10,6),
  pricing_source_url text not null,
  last_verified_at date not null
);

-- Enable Row Level Security on every table
alter table public.workloads enable row level security;
alter table public.reports enable row level security;
alter table public.leads enable row level security;
alter table public.pricing_models enable row level security;

-- RLS Policies
-- pricing_models: public read-only reference data
create policy "Public read pricing_models"
  on public.pricing_models for select
  using (true);

-- reports: public read-only for sanitized reports, insert allowed for report generation
create policy "Public read reports"
  on public.reports for select
  using (true);

create policy "Allow insert reports"
  on public.reports for insert
  with check (true);

-- leads: insert-only from public lead form; NEVER allow public SELECT/UPDATE/DELETE
create policy "Allow insert leads"
  on public.leads for insert
  with check (true);

-- workloads: allow insert/select for anonymous session MVP;
-- in production with Supabase Auth, restrict to auth.uid() = user_id
create policy "Allow select workloads"
  on public.workloads for select
  using (true);

create policy "Allow insert workloads"
  on public.workloads for insert
  with check (true);
