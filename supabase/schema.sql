-- Run this in your Supabase SQL editor

-- Profiles (extend auth.users)
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text,
  plan text default 'free' check (plan in ('free', 'pro')),
  stripe_customer_id text,
  stripe_subscription_id text,
  created_at timestamptz default now()
);
alter table public.profiles enable row level security;
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

-- Folders
create table public.folders (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  icon text default '📁',
  color text default '#7c6af7',
  created_at timestamptz default now()
);
alter table public.folders enable row level security;
create policy "Users can manage own folders" on public.folders using (auth.uid() = user_id);

-- Papers
create table public.papers (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  folder_id uuid references public.folders(id) on delete set null,
  name text not null,
  subject text,
  year text,
  file_url text,
  completed boolean default false,
  score integer,
  created_at timestamptz default now()
);
alter table public.papers enable row level security;
create policy "Users can manage own papers" on public.papers using (auth.uid() = user_id);

-- Sessions
create table public.sessions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  paper_id uuid references public.papers(id) on delete set null,
  paper_name text,
  score integer,
  total_marks integer,
  created_at timestamptz default now()
);
alter table public.sessions enable row level security;
create policy "Users can manage own sessions" on public.sessions using (auth.uid() = user_id);

-- Session answers
create table public.session_answers (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  session_id uuid not null,
  question text,
  answer text,
  grade text,
  score integer,
  max_score integer,
  feedback text,
  model_answer text,
  created_at timestamptz default now()
);
alter table public.session_answers enable row level security;
create policy "Users can manage own answers" on public.session_answers using (auth.uid() = user_id);

-- Daily usage tracking
create table public.usage (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  date date not null,
  count integer default 0,
  unique(user_id, date)
);
alter table public.usage enable row level security;
create policy "Users can manage own usage" on public.usage using (auth.uid() = user_id);

-- Storage bucket for papers
insert into storage.buckets (id, name, public) values ('papers', 'papers', false);
create policy "Users can upload own papers" on storage.objects for insert with check (bucket_id = 'papers' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "Users can view own papers" on storage.objects for select using (bucket_id = 'papers' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "Users can delete own papers" on storage.objects for delete using (bucket_id = 'papers' and auth.uid()::text = (storage.foldername(name))[1]);
