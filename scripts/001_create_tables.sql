-- Create profiles table for user data
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  onboarding_completed boolean default false
);

-- Create questionnaire_responses table
create table if not exists public.questionnaire_responses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade unique,
  education_level text,
  domain_of_interest text,
  learning_goal text,
  skill_level text,
  learning_style text,
  weekly_hours text,
  challenges text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create ai_insights table for storing AI-generated insights
create table if not exists public.ai_insights (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade unique,
  learning_style jsonb,
  study_recommendations text[],
  resource_suggestions jsonb,
  career_paths jsonb,
  strengths text[],
  weaknesses text[],
  summary text,
  recommendations text[],
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.questionnaire_responses enable row level security;
alter table public.ai_insights enable row level security;

-- RLS policies for profiles
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);
create policy "profiles_delete_own" on public.profiles for delete using (auth.uid() = id);

-- RLS policies for questionnaire_responses
create policy "questionnaire_select_own" on public.questionnaire_responses for select using (auth.uid() = user_id);
create policy "questionnaire_insert_own" on public.questionnaire_responses for insert with check (auth.uid() = user_id);
create policy "questionnaire_update_own" on public.questionnaire_responses for update using (auth.uid() = user_id);
create policy "questionnaire_delete_own" on public.questionnaire_responses for delete using (auth.uid() = user_id);

-- RLS policies for ai_insights
create policy "insights_select_own" on public.ai_insights for select using (auth.uid() = user_id);
create policy "insights_insert_own" on public.ai_insights for insert with check (auth.uid() = user_id);
create policy "insights_update_own" on public.ai_insights for update using (auth.uid() = user_id);
create policy "insights_delete_own" on public.ai_insights for delete using (auth.uid() = user_id);

-- Trigger to auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', null)
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();
