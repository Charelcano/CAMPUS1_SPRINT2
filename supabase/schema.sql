-- ============================================================
-- CAMPUS Portal — Admissions Module — Full Schema
-- Run in Supabase SQL Editor
-- ============================================================

-- 1. Admissions Activity Logs
create table if not exists public."Admissions_Activity_Logs" (
  id            uuid        primary key default gen_random_uuid(),
  event_type    text        not null,
  applicant_type text       not null,
  school_level  text        not null,
  timestamp     timestamptz not null default now(),
  metadata      jsonb       not null default '{}'::jsonb
);
create index if not exists idx_aal_event_type on public."Admissions_Activity_Logs" (event_type);
create index if not exists idx_aal_school_level on public."Admissions_Activity_Logs" (school_level);

-- 2. Applicant Profiles
create table if not exists public.applicant_profiles (
  id            uuid        primary key default gen_random_uuid(),
  email         text        not null default '',
  first_name    text        not null default '',
  last_name     text        not null default '',
  middle_name   text        not null default '',
  full_name     text        not null default '',
  birthdate     date,
  mobile_number text        not null default '',
  address       text        not null default '',
  school_level  text        not null,
  applicant_type text       not null,
  program       text        not null default '',
  status        text        not null default 'Under Review'
                check (status in ('Under Review', 'Passed', 'Not Accepted')),
  created_at    timestamptz not null default now()
);
create index if not exists idx_ap_email on public.applicant_profiles (email);
create index if not exists idx_ap_status on public.applicant_profiles (status);

-- 3. Applicant Documents
create table if not exists public.applicant_documents (
  id            uuid        primary key default gen_random_uuid(),
  applicant_id  uuid        not null references public.applicant_profiles(id) on delete cascade,
  document_name text        not null,
  file_name     text        not null,
  file_url      text        not null,
  status        text        not null default 'submitted'
                check (status in ('not_uploaded', 'submitted', 'approved', 'rejected')),
  submitted_at  timestamptz not null default now(),
  school_level  text        not null,
  applicant_type text       not null
);
create index if not exists idx_ad_applicant_id on public.applicant_documents (applicant_id);

-- 4. Admissions Results
create table if not exists public.admissions_results (
  id              uuid        primary key default gen_random_uuid(),
  applicant_id    uuid        not null references public.applicant_profiles(id) on delete cascade,
  status          text        not null default 'Under Review'
                  check (status in ('Under Review', 'Passed', 'Not Accepted')),
  noa_url         text,
  exam_permit_url text,
  exam_date       date,
  exam_time       text,
  exam_venue      text,
  permit_number   text,
  date_issued     timestamptz default now(),
  created_at      timestamptz not null default now()
);
create unique index if not exists idx_ar_applicant_unique on public.admissions_results (applicant_id);

-- ─── Row Level Security ───────────────────────────────────────────────────────
alter table public."Admissions_Activity_Logs" enable row level security;
create policy "insert_own_log" on public."Admissions_Activity_Logs" for insert to authenticated with check (true);
create policy "read_own_log" on public."Admissions_Activity_Logs" for select to authenticated using (true);

alter table public.applicant_profiles enable row level security;
create policy "own_profile_select" on public.applicant_profiles for select to authenticated using (auth.uid() = id);
create policy "own_profile_all" on public.applicant_profiles for all to authenticated with check (auth.uid() = id);

alter table public.applicant_documents enable row level security;
create policy "own_docs_select" on public.applicant_documents for select to authenticated using (applicant_id = auth.uid());
create policy "own_docs_insert" on public.applicant_documents for insert to authenticated with check (applicant_id = auth.uid());
create policy "own_docs_update" on public.applicant_documents for update to authenticated using (applicant_id = auth.uid());

alter table public.admissions_results enable row level security;
create policy "own_result_select" on public.admissions_results for select to authenticated using (applicant_id = auth.uid());

-- ─── Storage bucket (run via Supabase Dashboard or JS client) ─────────────────
-- insert into storage.buckets (id, name, public) values ('applicant-documents', 'applicant-documents', false);
