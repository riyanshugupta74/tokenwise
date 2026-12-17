-- Add optional phone number column to leads table
alter table public.leads
  add column if not exists phone text;
