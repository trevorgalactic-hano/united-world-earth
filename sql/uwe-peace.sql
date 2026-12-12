-- United World Earth — Peace desk submissions (Trevor's dashboard step #3)
-- Run in the Supabase dashboard for project ybfqhbbpntfsvzkixrmd:
-- SQL Editor → New query → paste this whole file → Run.
-- Safe to run more than once. Touches nothing else.
-- Creates uwe_peace_submissions: INSERT-ONLY for the public site
-- (the Peace page can send initiatives and peace news in; nobody can
-- read them back through the site — the desk reads them here).

create table if not exists public.uwe_peace_submissions (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('initiative','news')),
  display_name text,
  email text,
  title text not null,
  place text,
  body text not null,
  why text,
  source_url text
);

alter table public.uwe_peace_submissions enable row level security;

drop policy if exists uwe_peace_insert on public.uwe_peace_submissions;
create policy uwe_peace_insert on public.uwe_peace_submissions
  for insert to anon, authenticated
  with check (true);

-- No SELECT / UPDATE / DELETE policies: the site can never read the desk's mail.
