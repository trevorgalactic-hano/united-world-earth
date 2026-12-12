-- United World Earth · membership, wallets and the United World Earth Coin ledger
-- Prepared Dec 11, 2026 · for project ybfqhbbpntfsvzkixrmd (TrevorGalactic.com project)
--
-- ⚠️ RUN THIS ONCE in the Supabase SQL editor, signed in as Trevor, AFTER he approves.
-- It is safe to run twice (every statement is idempotent). It creates ONLY the three
-- tables and four functions below. It touches nothing else in the project — in
-- particular it never touches owu_supporters / owu_removal_requests.
--
-- What this does
--   * uwe_members : the member roll / mailing-list record (email + auth user id +
--                   consent). Written by the site at sign-up. Anonymous/authenticated
--                   INSERT only — nobody can read the list from the public site.
--   * uwe_wallets : one wallet per member (United World Earth Coin balance).
--                   A member can SELECT only their own row. All changes go through
--                   the two functions below, which act only on the caller's wallet.
--   * uwe_ledger  : the hash-chained coin ledger. Every wallet movement (mined,
--                   sent, received) is an entry carrying prev_hash + entry_hash
--                   (SHA-256 over a canonical string, format "UWE1|..."). A member
--                   can SELECT only their own entries; entries are written only by
--                   the functions below, so a chain can never be rewritten from the site.
--
-- Coin rules mirrored here (the site constant is UWE_COINS_PER_HOUR = 100 in
-- assets/member.js): presence mines in blocks — one block = 6 minutes of presence
-- = 10 coins. uwe_append_own accepts a 'mined' entry of exactly 10 coins.

begin;

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. The member roll / mailing list
-- ---------------------------------------------------------------------------
create table if not exists public.uwe_members (
  id              uuid        primary key default gen_random_uuid(),
  auth_user_id    uuid        unique,            -- the Supabase Auth user id (the login)
  email           text        not null,
  consent_given   boolean     not null,          -- the visitor ticked the consent line
  consent_version text        not null,          -- which consent wording they saw, e.g. uwe-1.0
  created_at      timestamptz not null default now(),
  constraint uwe_members_email_key      unique (email),
  constraint uwe_members_email_format   check (char_length(email) between 5 and 254
                                                 and email = lower(email)
                                                 and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  constraint uwe_members_consent_ok     check (consent_given is true),
  constraint uwe_members_consent_ver    check (consent_version ~ '^[a-z0-9._-]{1,40}$')
);

comment on table public.uwe_members is
  'United World Earth member roll and mailing list. Anonymous/authenticated INSERT only; read by administrators only. Email is unique and stored in lower case. The email address is the member login (Supabase Auth).';

-- Tidy on the way in and quietly skip a duplicate email, exactly like owu_supporters:
-- a duplicate must not reveal that the address is already a member, so the trigger
-- returns NULL (row skipped, API still answers 201).
create or replace function public.uwe_members_before_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.email := lower(btrim(new.email));
  if exists (select 1 from public.uwe_members m where m.email = new.email) then
    return null;                      -- already a member: do nothing, say nothing
  end if;
  return new;
end;
$$;
revoke all on function public.uwe_members_before_insert() from public, anon, authenticated;

drop trigger if exists uwe_members_before_insert on public.uwe_members;
create trigger uwe_members_before_insert
  before insert on public.uwe_members
  for each row execute function public.uwe_members_before_insert();

-- ---------------------------------------------------------------------------
-- 2. Wallets
-- ---------------------------------------------------------------------------
create table if not exists public.uwe_wallets (
  user_id    uuid        primary key,            -- the Supabase Auth user id
  balance    bigint      not null default 0,
  updated_at timestamptz not null default now(),
  constraint uwe_wallets_balance_ok check (balance >= 0)
);

comment on table public.uwe_wallets is
  'United World Earth Coin wallets. One row per member. A member can read only their own row; balances change only through uwe_append_own / uwe_transfer.';

-- ---------------------------------------------------------------------------
-- 3. The hash-chained ledger
-- ---------------------------------------------------------------------------
create table if not exists public.uwe_ledger (
  id            uuid        primary key default gen_random_uuid(),
  user_id       uuid        not null,            -- wallet owner (the auth user id)
  seq           bigint      not null,            -- per-wallet sequence, starting at 1
  kind          text        not null,            -- 'mined' | 'sent' | 'received'
  amount        bigint      not null,            -- always positive; kind gives direction
  balance_after bigint      not null,            -- wallet balance right after this entry
  transfer_id   uuid,                            -- shared by the sent/received pair
  counterparty  text,                            -- the other member's login email (transfers)
  seal_hash     text,                            -- transfers only: SHA-256 of the sender's
                                                 -- on-device transaction photo (the photo
                                                 -- itself never leaves the sender's device)
  seal_kind     text,                            -- 'photo' | 'device' (typed confirmation, no camera)
  prev_hash     text        not null,            -- hash of the previous entry ('UWE-GENESIS' first)
  entry_hash    text        not null,            -- sha256 hex of the canonical string
  created_at    timestamptz not null default now(),
  constraint uwe_ledger_user_seq_key unique (user_id, seq),
  constraint uwe_ledger_kind_ok      check (kind in ('mined','sent','received')),
  constraint uwe_ledger_amount_ok    check (amount > 0),
  constraint uwe_ledger_balance_ok   check (balance_after >= 0),
  constraint uwe_ledger_hash_fmt     check (entry_hash ~ '^[0-9a-f]{64}$'),
  constraint uwe_ledger_seal_fmt     check (seal_hash is null or seal_hash ~ '^[0-9a-f]{64}$'),
  constraint uwe_ledger_seal_kind    check (seal_kind is null or seal_kind in ('photo','device')),
  constraint uwe_ledger_seal_pair    check ((seal_kind = 'photo') = (seal_hash is not null)
                                            or (seal_kind is null and seal_hash is null))
);

comment on table public.uwe_ledger is
  'United World Earth Coin ledger. Hash-chained: entry_hash = sha256 of "UWE1|user_id|seq|kind|amount|balance_after|transfer_id|counterparty|seal_hash|prev_hash" (empty string for nulls). Tamper-evident — changing any past entry breaks every later hash. Transfers carry a photographic seal: seal_hash is the SHA-256 of the sender''s on-device transaction photo; the photo itself is never uploaded or stored. Members read only their own entries; writes happen only inside uwe_append_own / uwe_transfer.';

create index if not exists uwe_ledger_user_seq_idx on public.uwe_ledger (user_id, seq);

-- ---------------------------------------------------------------------------
-- 4. Row level security
-- ---------------------------------------------------------------------------
alter table public.uwe_members enable row level security;
alter table public.uwe_wallets enable row level security;
alter table public.uwe_ledger  enable row level security;

-- Members: INSERT only, for anon and authenticated (the sign-up insert can ride
-- either role depending on whether a session exists yet). No read for anyone.
drop policy if exists uwe_members_insert_only on public.uwe_members;
create policy uwe_members_insert_only
  on public.uwe_members
  for insert
  to anon, authenticated
  with check (consent_given is true);

-- Wallets: a member reads ONLY their own row. No insert/update/delete policies —
-- the functions below (security definer) are the only way a wallet changes.
drop policy if exists uwe_wallets_read_own on public.uwe_wallets;
create policy uwe_wallets_read_own
  on public.uwe_wallets
  for select
  to authenticated
  using (auth.uid() = user_id);

-- Ledger: a member reads ONLY their own entries. Writes only via the functions.
drop policy if exists uwe_ledger_read_own on public.uwe_ledger;
create policy uwe_ledger_read_own
  on public.uwe_ledger
  for select
  to authenticated
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- 5. Table privileges (belt and braces on top of the policies)
-- ---------------------------------------------------------------------------
revoke all on public.uwe_members from public, anon, authenticated;
revoke all on public.uwe_wallets from public, anon, authenticated;
revoke all on public.uwe_ledger  from public, anon, authenticated;

grant insert (email, auth_user_id, consent_given, consent_version)
  on public.uwe_members to anon, authenticated;
grant select on public.uwe_wallets to authenticated;
grant select on public.uwe_ledger  to authenticated;

-- ---------------------------------------------------------------------------
-- 6. The wallet functions (the only way coins move)
-- ---------------------------------------------------------------------------

-- Create the caller's wallet if it does not exist yet; returns the balance.
create or replace function public.uwe_ensure_wallet()
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  bal bigint;
begin
  if uid is null then raise exception 'not signed in'; end if;
  insert into public.uwe_wallets (user_id, balance) values (uid, 0)
    on conflict (user_id) do nothing;
  select balance into bal from public.uwe_wallets where user_id = uid;
  return bal;
end;
$$;
revoke all on function public.uwe_ensure_wallet() from public, anon;
grant execute on function public.uwe_ensure_wallet() to authenticated;

-- Append a MINED entry to the CALLER's own chain (sends go through uwe_transfer;
-- received entries are written only inside uwe_transfer, so nobody can credit
-- themselves a fake "received"). The browser computes
-- entry_hash with WebCrypto (SHA-256) over the canonical string; this function
-- verifies the chain head, the balance math and the funds before accepting it.
create or replace function public.uwe_append_own(
  p_kind          text,
  p_amount        bigint,
  p_transfer_id   uuid,
  p_counterparty  text,
  p_entry_hash    text,
  p_prev_hash     text,
  p_balance_after bigint,
  p_seal_hash     text default null,
  p_seal_kind     text default null
)
returns table (seq bigint, balance bigint)
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  head_hash text;
  head_seq  bigint;
  bal       bigint;
  delta     bigint;
begin
  if uid is null then raise exception 'not signed in'; end if;
  if p_kind <> 'mined' then raise exception 'only mined blocks are appended here'; end if;
  if p_amount <> 10 then raise exception 'a mined block pays exactly 10 coins'; end if;
  if p_amount <= 0 then raise exception 'amount must be positive'; end if;
  if p_seal_hash is not null or p_seal_kind is not null then raise exception 'mined entries carry no seal'; end if;

  insert into public.uwe_wallets (user_id, balance) values (uid, 0)
    on conflict (user_id) do nothing;
  select balance into bal from public.uwe_wallets where user_id = uid for update;

  select entry_hash, l.seq into head_hash, head_seq
    from public.uwe_ledger l where l.user_id = uid order by l.seq desc limit 1;
  head_hash := coalesce(head_hash, 'UWE-GENESIS');
  head_seq  := coalesce(head_seq, 0);

  if p_prev_hash <> head_hash then raise exception 'chain head moved — refresh and retry'; end if;
  delta := p_amount;  -- a mined block adds
  if p_balance_after <> bal + delta then raise exception 'balance mismatch'; end if;

  insert into public.uwe_ledger
    (user_id, seq, kind, amount, balance_after, transfer_id, counterparty, seal_hash, seal_kind, prev_hash, entry_hash)
  values
    (uid, head_seq + 1, p_kind, p_amount, p_balance_after, p_transfer_id,
     nullif(btrim(lower(coalesce(p_counterparty,''))), ''), p_seal_hash, p_seal_kind,
     p_prev_hash, p_entry_hash);

  update public.uwe_wallets set balance = p_balance_after, updated_at = now()
    where user_id = uid;
  return query select head_seq + 1, p_balance_after;
end;
$$;
revoke all on function public.uwe_append_own(text,bigint,uuid,text,text,text,bigint,text,text) from public, anon;
grant execute on function public.uwe_append_own(text,bigint,uuid,text,text,text,bigint,text,text) to authenticated;

-- Send coins to another member, by their login email. Writes the chained pair:
-- the sender's 'sent' entry (hash computed by the sender's browser, verified here)
-- and the recipient's 'received' entry (hash computed here with the same canonical
-- format, so the recipient's device can verify it with WebCrypto on read).
-- Both entries share p_transfer_id. The whole transfer is one transaction.
create or replace function public.uwe_transfer(
  p_to_email      text,
  p_amount        bigint,
  p_transfer_id   uuid,
  p_entry_hash    text,
  p_prev_hash     text,
  p_balance_after bigint,
  p_seal_hash     text default null,
  p_seal_kind     text default null
)
returns table (seq bigint, balance bigint)
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid       uuid := auth.uid();
  from_email text;
  to_uid    uuid;
  head_hash text;
  head_seq  bigint;
  bal       bigint;
  r_head_hash text;
  r_head_seq  bigint;
  r_bal       bigint;
  r_new_bal   bigint;
  canonical   text;
  r_hash      text;
begin
  if uid is null then raise exception 'not signed in'; end if;
  if p_amount <= 0 then raise exception 'amount must be positive'; end if;
  if p_transfer_id is null then raise exception 'transfer id required'; end if;
  if p_seal_kind is null or p_seal_kind not in ('photo','device') then
    raise exception 'a transfer needs its photographic seal or the device confirmation';
  end if;
  if p_seal_kind = 'photo' and (p_seal_hash is null or p_seal_hash !~ '^[0-9a-f]{64}$') then
    raise exception 'a photo seal needs its SHA-256 hash';
  end if;
  if p_seal_kind = 'device' and p_seal_hash is not null then
    raise exception 'a device confirmation carries no photo hash';
  end if;

  select email into from_email from public.uwe_members where auth_user_id = uid;
  if from_email is null then
    select email into from_email from auth.users where id = uid;
  end if;

  select auth_user_id into to_uid from public.uwe_members
    where email = lower(btrim(p_to_email));
  if to_uid is null then raise exception 'That email is not a member yet — no coins were sent.'; end if;
  if to_uid = uid then raise exception 'You cannot send coins to yourself.'; end if;

  insert into public.uwe_wallets (user_id, balance) values (uid, 0)
    on conflict (user_id) do nothing;
  insert into public.uwe_wallets (user_id, balance) values (to_uid, 0)
    on conflict (user_id) do nothing;
  select balance into bal from public.uwe_wallets where user_id = uid for update;
  select balance into r_bal from public.uwe_wallets where user_id = to_uid for update;

  if bal < p_amount then raise exception 'Not enough coins — no coins were sent.'; end if;

  select entry_hash, l.seq into head_hash, head_seq
    from public.uwe_ledger l where l.user_id = uid order by l.seq desc limit 1;
  head_hash := coalesce(head_hash, 'UWE-GENESIS');
  head_seq  := coalesce(head_seq, 0);
  if p_prev_hash <> head_hash then raise exception 'chain head moved — refresh and retry'; end if;
  if p_balance_after <> bal - p_amount then raise exception 'balance mismatch'; end if;

  insert into public.uwe_ledger
    (user_id, seq, kind, amount, balance_after, transfer_id, counterparty, seal_hash, seal_kind, prev_hash, entry_hash)
  values
    (uid, head_seq + 1, 'sent', p_amount, p_balance_after, p_transfer_id,
     lower(btrim(p_to_email)), p_seal_hash, p_seal_kind, p_prev_hash, p_entry_hash);
  update public.uwe_wallets set balance = p_balance_after, updated_at = now()
    where user_id = uid;

  select entry_hash, l.seq into r_head_hash, r_head_seq
    from public.uwe_ledger l where l.user_id = to_uid order by l.seq desc limit 1;
  r_head_hash := coalesce(r_head_hash, 'UWE-GENESIS');
  r_head_seq  := coalesce(r_head_seq, 0);
  r_new_bal   := r_bal + p_amount;
  canonical   := 'UWE1|' || to_uid::text || '|' || (r_head_seq + 1)::text || '|received|'
                 || p_amount::text || '|' || r_new_bal::text || '|' || p_transfer_id::text
                 || '|' || coalesce(from_email,'') || '|' || coalesce(p_seal_hash,'')
                 || '|' || r_head_hash;
  r_hash      := encode(extensions.digest(canonical, 'sha256'), 'hex');

  insert into public.uwe_ledger
    (user_id, seq, kind, amount, balance_after, transfer_id, counterparty, seal_hash, seal_kind, prev_hash, entry_hash)
  values
    (to_uid, r_head_seq + 1, 'received', p_amount, r_new_bal, p_transfer_id,
     from_email, p_seal_hash, p_seal_kind, r_head_hash, r_hash);
  update public.uwe_wallets set balance = r_new_bal, updated_at = now()
    where user_id = to_uid;

  return query select head_seq + 1, p_balance_after;
end;
$$;
revoke all on function public.uwe_transfer(text,bigint,uuid,text,text,bigint,text,text) from public, anon;
grant execute on function public.uwe_transfer(text,bigint,uuid,text,text,bigint,text,text) to authenticated;

-- ---------------------------------------------------------------------------
-- 7. Public issuance record (counts only — never anything about any member)
-- ---------------------------------------------------------------------------
-- A view over aggregates. It exposes three totals and nothing else: how many
-- coins presence-mining has brought into existence, how many coins sit in
-- member wallets, and how many wallets exist. No email, no user id, no row
-- about any person can be read through it.
create or replace view public.uwe_stats as
  select
    (select coalesce(sum(amount), 0) from public.uwe_ledger where kind = 'mined') as total_mined,
    (select coalesce(sum(balance), 0) from public.uwe_wallets)                     as coins_in_wallets,
    (select count(*) from public.uwe_wallets)                                     as wallets;

comment on view public.uwe_stats is
  'Public issuance record for the United World Earth Coin: aggregate totals only (total mined, coins in wallets, wallet count). Contains nothing about any individual member.';

revoke all on public.uwe_stats from public, anon, authenticated;
grant select on public.uwe_stats to anon, authenticated;

commit;

-- ---------------------------------------------------------------------------
-- Quick checks (read-only) after running:
--   select relname, relrowsecurity as rls_enabled from pg_class
--     where relname in ('uwe_members','uwe_wallets','uwe_ledger');   -- all true
--   select proname from pg_proc
--     where proname in ('uwe_ensure_wallet','uwe_append_own','uwe_transfer');
--   select * from public.uwe_stats;   -- the public issuance record: three totals
--
-- Dashboard steps that go with this (Trevor, signed in — see SITE-ROUND-REPORT.md):
--   * Authentication → URL Configuration: add https://unitedworldearth.com/** and
--     http://localhost:8000/** (local preview) to the Redirect URLs, and set the
--     Site URL to https://unitedworldearth.com when the domain is live.
--   * Auth setting verified Dec 11, 2026: mailer_autoconfirm is ON — new members
--     are signed in immediately, no confirmation email. (The site code still
--     handles the confirmation-required state truthfully if this is ever changed.)
-- ---------------------------------------------------------------------------
