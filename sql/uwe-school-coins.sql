-- UNITED WORLD EARTH — SCHOOL COINS (Trevor's order, Dec 11, 2026)
-- Run AFTER uwe-members.sql, in the same Supabase project (SQL Editor → paste → Run).
-- Lets a signed-in member earn United World Earth Coins for school work:
--   · 10 coins for finishing and filling out a Learn workbook
--   · 10 coins for a day's submitted School assignments
-- Each reward is a 'school' entry of exactly 10 coins in the same hash-chained
-- ledger, payable ONCE per label (one reward per workbook, one per school day).
-- Idempotent: safe to run more than once.

create or replace function public.uwe_append_reward(
  p_label         text,
  p_entry_hash    text,
  p_prev_hash     text,
  p_balance_after bigint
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
  lbl       text := btrim(coalesce(p_label, ''));
begin
  if uid is null then raise exception 'not signed in'; end if;
  if lbl = '' then raise exception 'a reward needs its label'; end if;
  if exists (
    select 1 from public.uwe_ledger l
    where l.user_id = uid and l.kind = 'school' and l.counterparty = lbl
  ) then raise exception 'already earned'; end if;

  insert into public.uwe_wallets (user_id, balance) values (uid, 0)
    on conflict (user_id) do nothing;
  select balance into bal from public.uwe_wallets where user_id = uid for update;

  select entry_hash, l.seq into head_hash, head_seq
    from public.uwe_ledger l where l.user_id = uid order by l.seq desc limit 1;
  head_hash := coalesce(head_hash, 'UWE-GENESIS');
  head_seq  := coalesce(head_seq, 0);

  if p_prev_hash <> head_hash then raise exception 'chain head moved — refresh and retry'; end if;
  if p_balance_after <> bal + 10 then raise exception 'balance mismatch'; end if;

  insert into public.uwe_ledger
    (user_id, seq, kind, amount, balance_after, transfer_id, counterparty, seal_hash, seal_kind, prev_hash, entry_hash)
  values
    (uid, head_seq + 1, 'school', 10, p_balance_after, null,
     lbl, null, null, p_prev_hash, p_entry_hash);

  update public.uwe_wallets set balance = p_balance_after, updated_at = now()
    where user_id = uid;
  return query select head_seq + 1, p_balance_after;
end;
$$;
revoke all on function public.uwe_append_reward(text,text,text,bigint) from public, anon;
grant execute on function public.uwe_append_reward(text,text,text,bigint) to authenticated;
