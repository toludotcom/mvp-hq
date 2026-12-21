-- MVP HQ · Supabase setup
-- Paste all of this into Supabase → SQL Editor → New query, then press Run. Run it once.

-- One private row per person holds all their tracker data.
create table if not exists public.mvp_data (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- Lock it: each signed-in person can only ever see and change their own row.
alter table public.mvp_data enable row level security;

drop policy if exists "owner can read" on public.mvp_data;
drop policy if exists "owner can insert" on public.mvp_data;
drop policy if exists "owner can update" on public.mvp_data;
drop policy if exists "owner can delete" on public.mvp_data;

create policy "owner can read"   on public.mvp_data for select to authenticated using ((select auth.uid()) = user_id);
create policy "owner can insert" on public.mvp_data for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "owner can update" on public.mvp_data for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "owner can delete" on public.mvp_data for delete to authenticated using ((select auth.uid()) = user_id);

-- Nobody signed out can touch it.
revoke all on public.mvp_data from anon;
grant select, insert, update, delete on public.mvp_data to authenticated;
