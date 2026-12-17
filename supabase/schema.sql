-- اجرا در Supabase SQL Editor
create extension if not exists pgcrypto;

create table if not exists public.teacher_accounts (
  email text primary key,
  created_at timestamptz not null default now()
);

create table if not exists public.game_results (
  id uuid primary key default gen_random_uuid(),
  run_id text not null unique,
  first_name text not null check (char_length(first_name) between 1 and 60),
  last_name text not null check (char_length(last_name) between 1 and 80),
  school_name text not null check (char_length(school_name) between 1 and 120),
  started_at timestamptz not null,
  finished_at timestamptz not null,
  duration_ms bigint not null check (duration_ms >= 0),
  score_total integer not null check (score_total between 0 and 35),
  score_construction integer not null,
  score_decisions integer not null,
  score_penalties integer not null,
  score_speed_bonus integer not null,
  stages jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.teacher_accounts enable row level security;
alter table public.game_results enable row level security;

-- فقط ایمیل‌هایی که صریحاً در teacher_accounts ثبت شده‌اند می‌توانند نتایج را بخوانند.
create policy "teachers read own allowlist row" on public.teacher_accounts
for select to authenticated
using (lower(email) = lower(coalesce(auth.jwt()->>'email','')));

create policy "authorized teachers read results" on public.game_results
for select to authenticated
using (exists (
  select 1 from public.teacher_accounts t
  where lower(t.email) = lower(coalesce(auth.jwt()->>'email',''))
));

-- هیچ دسترسی مستقیم عمومی به جدول نتایج داده نمی‌شود؛ ثبت فقط از Edge Function انجام می‌شود.
revoke all on public.game_results from anon, authenticated;
grant select on public.game_results to authenticated;
revoke all on public.teacher_accounts from anon, authenticated;
grant select on public.teacher_accounts to authenticated;

-- بعد از اجرای SQL، این خط را با ایمیل واقعی معلم جایگزین و اجرا کن:
-- insert into public.teacher_accounts(email) values ('teacher@example.com') on conflict do nothing;
