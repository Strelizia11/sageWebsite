-- An optional message in the person's own words, shown on the homepage cards of
-- the President and the Executive Vice President. Null means no message. The
-- table's existing grants and row-level policies cover the new column as well.
alter table public.people add column message text;
