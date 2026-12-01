-- Let a move be saved "not rated": personal difficulty becomes optional.
--
-- Run once in the Supabase SQL editor. Safe to run again.
--
-- Before this runs, the app still works: when a move is saved with no difficulty and the column
-- refuses null, js/store.js saveMove() retries once - a new move is saved as 3 (Challenging, the old
-- default) and an edit keeps the rating it already had.
--
-- An existing `check (difficulty between 1 and 5)` still accepts null, so it does not need changing.

alter table public.moves alter column difficulty drop not null;
alter table public.moves alter column difficulty drop default;
