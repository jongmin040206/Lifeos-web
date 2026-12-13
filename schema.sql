-- ============================================================================
-- LifeOS PostgreSQL Schema (Supabase + Row Level Security)
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. 가계부 (Budget & Assets)
-- ----------------------------------------------------------------------------
create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  account_type text not null check (account_type in ('checking', 'savings', 'stock', 'crypto', 'card')),
  balance numeric(14, 2) not null default 0,
  ticker text,
  quantity numeric(14, 4) default 0,
  avg_price numeric(14, 2) default 0,
  current_price numeric(14, 2) default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.budget_categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('income', 'expense')),
  main_category text not null,
  sub_category text not null,
  monthly_budget numeric(14, 2) default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tx_date date not null,
  budget_month text not null, -- YYYY-MM
  type text not null check (type in ('income', 'expense', 'transfer', 'asset_sell')),
  amount numeric(14, 2) not null check (amount >= 0),
  title text not null,
  memo text,
  account_id uuid references public.accounts(id) on delete set null,
  to_account_id uuid references public.accounts(id) on delete set null,
  category_id uuid references public.budget_categories(id) on delete set null,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. 아카이브 (News Scrap, Recommended News, AI Feedback, Vocab)
-- ----------------------------------------------------------------------------
create table if not exists public.daily_news_recommendations (
  id uuid primary key default gen_random_uuid(),
  recommend_date date not null unique,
  title text not null,
  source text not null,
  url text,
  summary text not null,
  topic text not null default '거시경제',
  created_at timestamptz not null default now()
);

create table if not exists public.news_scraps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  source text,
  url text,
  body_text text,
  highlights jsonb not null default '[]'::jsonb,
  my_opinion text,
  ai_feedback jsonb,
  tags text[] not null default '{}',
  scraped_date date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.vocab_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  word text not null,
  meaning text not null,
  example text,
  status text not null default 'learning' check (status in ('learning', 'memorized')),
  source_scrap_id uuid references public.news_scraps(id) on delete set null,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. 루틴 & 회고 (24h Circular Schedule, Todos, Habits, Reflections)
-- ----------------------------------------------------------------------------
create table if not exists public.schedule_blocks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  schedule_date date not null default current_date,
  title text not null,
  start_hour numeric(4, 2) not null check (start_hour >= 0 and start_hour < 24),
  end_hour numeric(4, 2) not null check (end_hour > 0 and end_hour <= 24),
  color text not null default '#2563eb',
  done boolean not null default false,
  linked_module text check (linked_module in ('workout', 'reading', 'archive', 'budget')),
  created_at timestamptz not null default now()
);

create table if not exists public.schedule_subtasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  block_id uuid not null references public.schedule_blocks(id) on delete cascade,
  title text not null,
  done boolean not null default false,
  external_ref_id text,
  created_at timestamptz not null default now()
);

create table if not exists public.todos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  due_date date not null,
  tag text not null default '개인',
  done boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  linked_module text check (linked_module in ('workout', 'reading', 'archive', 'budget')),
  created_at timestamptz not null default now()
);

create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  habit_id uuid not null references public.habits(id) on delete cascade,
  log_date date not null default current_date,
  done boolean not null default true,
  unique (habit_id, log_date)
);

create table if not exists public.reflections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  reflection_date date not null default current_date,
  mood text not null default '😊 만족',
  content text not null,
  created_at timestamptz not null default now(),
  unique (user_id, reflection_date)
);

-- ----------------------------------------------------------------------------
-- 4. 운동 (Workouts, Focus Mode, InBody)
-- ----------------------------------------------------------------------------
create table if not exists public.workout_routines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  split_name text not null,
  exercises jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.workout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  workout_date date not null default current_date,
  title text not null,
  exercises jsonb not null default '[]'::jsonb,
  total_volume numeric(12, 2) not null default 0,
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, workout_date)
);

create table if not exists public.inbody_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  measured_date date not null,
  weight_kg numeric(5, 2) not null,
  muscle_mass_kg numeric(5, 2) not null,
  body_fat_pct numeric(4, 1) not null,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 5. 독서 (Library, Reading Logs, Highlights)
-- ----------------------------------------------------------------------------
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  author text not null,
  category text not null default '경제/투자',
  status text not null default 'reading' check (status in ('wishlist', 'reading', 'completed')),
  current_page integer not null default 0,
  total_pages integer not null check (total_pages > 0),
  rating integer check (rating between 1 and 5),
  review text,
  ai_feedback jsonb,
  started_date date,
  finished_date date,
  created_at timestamptz not null default now()
);

create table if not exists public.reading_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  log_date date not null default current_date,
  pages_read integer not null check (pages_read > 0),
  created_at timestamptz not null default now()
);

create table if not exists public.book_highlights (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  page_number integer,
  quote text not null,
  note text,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Row Level Security (RLS) Policies
-- ----------------------------------------------------------------------------
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'accounts','budget_categories','transactions',
    'news_scraps','vocab_notes',
    'schedule_blocks','schedule_subtasks','todos','habits','habit_logs','reflections',
    'workout_routines','workout_sessions','inbody_records',
    'books','reading_logs','book_highlights'
  ] loop
    execute format('alter table public.%I enable row level security;', tbl);
    execute format(
      'create policy "Users manage own %I" on public.%I for all using (auth.uid() = user_id) with check (auth.uid() = user_id);',
      tbl, tbl
    );
  end loop;
end $$;

alter table public.daily_news_recommendations enable row level security;
create policy "Authenticated users read daily news"
  on public.daily_news_recommendations for select
  using (auth.role() = 'authenticated' or auth.role() = 'anon');
