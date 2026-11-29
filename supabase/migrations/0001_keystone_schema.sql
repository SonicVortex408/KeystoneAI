-- KEYSTONE AI schema. Run in the Supabase SQL editor (or `supabase db push`).
-- Every table is private to its owner through row-level security.

-- ───────────── profiles ─────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  role_id text,
  github text not null default '',
  codeforces text not null default '',
  hours_per_week smallint not null default 8 check (hours_per_week between 1 and 60),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ───────────── evidence ─────────────
-- One row per piece of evidence behind a skill status. Self-reported rows are stored
-- but never count toward mastery (see lib/mastery.ts).
create table if not exists public.evidence (
  user_id uuid not null references auth.users (id) on delete cascade,
  id text not null,
  skill_id text not null,
  source text not null check (source in ('github', 'codeforces', 'assessment', 'project', 'self')),
  strength smallint not null check (strength between 1 and 3),
  label text not null,
  detail text,
  url text,
  at timestamptz not null default now(),
  primary key (user_id, id)
);
create index if not exists evidence_user_skill on public.evidence (user_id, skill_id);

-- ───────────── project build steps ─────────────
create table if not exists public.project_steps (
  user_id uuid not null references auth.users (id) on delete cascade,
  project_id text not null,
  step_id text not null,
  done_at timestamptz not null default now(),
  primary key (user_id, project_id, step_id)
);

-- ───────────── saved opportunities ─────────────
create table if not exists public.saved_opportunities (
  user_id uuid not null references auth.users (id) on delete cascade,
  opportunity_id text not null,
  saved_at timestamptz not null default now(),
  primary key (user_id, opportunity_id)
);

-- ───────────── roadmaps (latest per user) ─────────────
create table if not exists public.roadmaps (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role_id text not null,
  summary text not null,
  phases jsonb not null,
  source text not null,
  created_at timestamptz not null default now()
);

-- ───────────── row-level security ─────────────
alter table public.profiles enable row level security;
alter table public.evidence enable row level security;
alter table public.project_steps enable row level security;
alter table public.saved_opportunities enable row level security;
alter table public.roadmaps enable row level security;

drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles for all
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

drop policy if exists "own evidence" on public.evidence;
create policy "own evidence" on public.evidence for all
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "own steps" on public.project_steps;
create policy "own steps" on public.project_steps for all
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "own saved" on public.saved_opportunities;
create policy "own saved" on public.saved_opportunities for all
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "own roadmap" on public.roadmaps;
create policy "own roadmap" on public.roadmaps for all
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- ───────────── profile on sign-up ─────────────
-- GitHub sign-ins pre-fill the GitHub handle, so evidence can be imported right away.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, name, github)
  values (
    new.id,
    coalesce(split_part(new.raw_user_meta_data ->> 'full_name', ' ', 1), split_part(new.raw_user_meta_data ->> 'name', ' ', 1), ''),
    coalesce(new.raw_user_meta_data ->> 'user_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end; $$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();
