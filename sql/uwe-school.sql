-- United World Earth — School submissions table (Trevor's one dashboard step #2)
-- Run in the Supabase dashboard for project ybfqhbbpntfsvzkixrmd:
-- SQL Editor → New query → paste this whole file → Run.
-- Safe to run more than once. Touches nothing else.
-- Creates uwe_school_submissions: INSERT-ONLY for the public site
-- (the school page can send assignments in; nobody can read them back
-- through the site — the desk reads them in the dashboard).

create table if not exists public.uwe_school_submissions (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  country text not null,
  region text,
  seeing text not null,
  wanting text not null,
  reflection text,
  source_url text,
  display_name text,
  attachment_path text
);

alter table public.uwe_school_submissions enable row level security;

drop policy if exists uwe_school_insert on public.uwe_school_submissions;
create policy uwe_school_insert on public.uwe_school_submissions
  for insert to anon, authenticated
  with check (true);

-- No SELECT / UPDATE / DELETE policies: the site can never read the desk's mail.

-- Photo / PDF attachments: a private storage bucket the site can only
-- upload into (students photograph a printed page, or send a PDF).
insert into storage.buckets (id, name, public)
values ('uwe-school-uploads', 'uwe-school-uploads', false)
on conflict (id) do nothing;

drop policy if exists uwe_school_uploads_insert on storage.objects;
create policy uwe_school_uploads_insert on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'uwe-school-uploads');

-- No storage SELECT policy: uploads go in; only the dashboard can open them.
