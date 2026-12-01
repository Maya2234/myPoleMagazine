-- Notepads: the Warm-up and Conditioning notes (run 3).
--
-- Run this once in the Supabase SQL editor. It is safe to run again: the table is created only if it
-- is missing, and the policies are dropped and recreated with the same owner-only rule.
--
-- One row per dancer per kind ('warmup' or 'conditioning'): a free-text note the dancer reads before
-- or while training and edits in place. The app upserts on (user_id, kind). Like the journal, a
-- notepad is private: no other member can read it, whatever their account privacy is.

create table if not exists public.notepads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('warmup', 'conditioning')),
  body text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint notepads_body_len check (char_length(body) <= 20000),
  constraint notepads_one_per_kind unique (user_id, kind)
);

/* A notepad holds several boxes (stored together in body), so the limit is 20,000 characters.
   Re-running this file lifts the older 5,000 limit on a table made by the first version. */
alter table public.notepads drop constraint if exists notepads_body_len;
alter table public.notepads add constraint notepads_body_len check (char_length(body) <= 20000);

/* updated_at is set on every change, whatever the client sends. */
create or replace function public.notepads_touch()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists notepads_touch on public.notepads;
create trigger notepads_touch before update on public.notepads
  for each row execute function public.notepads_touch();

grant select, insert, update, delete on public.notepads to authenticated;
alter table public.notepads enable row level security;

drop policy if exists notepads_read_own on public.notepads;
create policy notepads_read_own on public.notepads for select to authenticated
  using (user_id = auth.uid());

drop policy if exists notepads_insert_own on public.notepads;
create policy notepads_insert_own on public.notepads for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists notepads_update_own on public.notepads;
create policy notepads_update_own on public.notepads for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists notepads_delete_own on public.notepads;
create policy notepads_delete_own on public.notepads for delete to authenticated
  using (user_id = auth.uid());

-- Checking it afterwards
--   select kind, char_length(body), updated_at from public.notepads;
--   select policyname, cmd from pg_policies where tablename = 'notepads' order by policyname;
--
-- If the Warm-up or Conditioning drawer still says "Notepads aren't switched on yet", this file has
-- not been run (or the API schema cache has not refreshed yet: wait a minute and reload).
