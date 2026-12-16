-- Step 10: Security Hardening
-- Remove public SELECT on workloads so anonymous users cannot read other users' private workloads.
-- Public access is restricted to sanitized reports and pricing_models only.
drop policy if exists "Allow select workloads" on public.workloads;
