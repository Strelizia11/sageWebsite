-- The organization's final committee names. Ids stay the same, so existing
-- officer assignments and committee memberships keep their meaning.
update public.committees set name = 'Business and Finance' where id = 2;
update public.committees set name = 'Information and Graphics' where id = 3;
update public.positions set name = 'VP for Business and Finance' where id = 6;
update public.positions set name = 'VP for Information and Graphics' where id = 7;
