-- The "Needs review" status on a move.
--
-- A move's status column was made with a check that only allows the first three answers - goal (shown
-- as Not started), progress and achieved. The app now offers a fourth, Needs review, stored as
-- 'review', and until this file is run choosing it fails with:
--
--   new row for relation "moves" violates check constraint "moves_status_check"
--
-- Run this once in the Supabase SQL editor. It is safe to run again: the old check is dropped if it is
-- there and the new one is added in its place. Nothing is deleted, and every existing move already
-- holds one of the allowed values.

alter table public.moves drop constraint if exists moves_status_check;
alter table public.moves add constraint moves_status_check
  check (status in ('goal', 'progress', 'achieved', 'review'));
