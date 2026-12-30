-- ======================================================================
-- setup.sql - the CATastrophe database (like the tables in your NEA's SQL database)
-- Paste ALL of this into Supabase: SQL Editor -> New query -> Run. You only do this once.
-- ======================================================================

-- One row per player. "id" is the account Supabase makes when you sign up.
create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  username   text not null unique
             check (char_length(username) between 3 and 16 and username ~ '^[A-Za-z0-9_]+$'),
  best_score integer not null default 0 check (best_score >= 0),
  skin       text    not null default 'White',
  unlocked   integer not null default 1 check (unlocked >= 1),   -- how many levels are open
  created_at timestamptz not null default now()
);

-- Row Level Security: the table is locked, and these rules are the only ways in.
alter table public.profiles enable row level security;

-- Anyone (even when not logged in) can READ usernames and scores: that's the leaderboard.
drop policy if exists "Anyone can read profiles" on public.profiles;
create policy "Anyone can read profiles" on public.profiles
  for select using (true);

-- You can only CHANGE your own row (your best score, skin and levels).
drop policy if exists "You can update your own profile" on public.profiles;
create policy "You can update your own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

revoke insert, update, delete on public.profiles from anon, authenticated;   -- take away everything first
grant select on public.profiles to anon, authenticated;
grant update (best_score, skin, unlocked) on public.profiles to authenticated;   -- not the username or id

-- When someone signs up, make their profile row for them, with the username they chose.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, username)
  values (new.id, new.raw_user_meta_data ->> 'username');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
