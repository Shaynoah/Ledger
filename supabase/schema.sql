-- Run once in Supabase Dashboard → SQL Editor → New query → Run

create table if not exists public.months (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  month_key text not null,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint months_month_key_format check (month_key ~ '^\d{4}-\d{2}$'),
  constraint months_user_month_unique unique (user_id, month_key)
);

create index if not exists months_user_id_idx on public.months (user_id);
create index if not exists months_user_month_idx on public.months (user_id, month_key desc);

alter table public.months enable row level security;

drop policy if exists "months_select_own" on public.months;
drop policy if exists "months_insert_own" on public.months;
drop policy if exists "months_update_own" on public.months;
drop policy if exists "months_delete_own" on public.months;

create policy "months_select_own"
  on public.months for select
  using (auth.uid() = user_id);

create policy "months_insert_own"
  on public.months for insert
  with check (auth.uid() = user_id);

create policy "months_update_own"
  on public.months for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "months_delete_own"
  on public.months for delete
  using (auth.uid() = user_id);
