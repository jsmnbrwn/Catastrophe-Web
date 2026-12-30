-- CATastrophe database schema.
-- Run once in the Supabase SQL editor.

-- One row per player, keyed by their Supabase Auth user id.
create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  username   text not null unique
             check (char_length(username) between 3 and 16 and username ~ '^[A-Za-z0-9_]+$'),
  best_score integer not null default 0 check (best_score >= 0),
  skin       text    not null default 'White',
  unlocked   integer not null default 1 check (unlocked >= 1),   -- number of playable levels
  created_at timestamptz not null default now()
);

-- Row Level Security: only the policies below allow access.
alter table public.profiles enable row level security;

-- Public read access for the leaderboard.
drop policy if exists "Anyone can read profiles" on public.profiles;
create policy "Anyone can read profiles" on public.profiles
  for select using (true);

-- Players can only update their own row.
drop policy if exists "You can update your own profile" on public.profiles;
create policy "You can update your own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

revoke insert, update, delete on public.profiles from anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant update (best_score, skin, unlocked) on public.profiles to authenticated;   -- usernames are fixed

-- Create the profile row on sign-up, using the username passed in the sign-up metadata.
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
