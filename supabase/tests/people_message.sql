begin;
-- people.message is optional and follows the people table's existing access rules:
-- administrators write it, visitors read it on published profiles only.
-- Users: 1 = current executive (administrator), 2 = signed in but not an administrator.
insert into auth.users(id) values
 ('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002')
 on conflict do nothing;
insert into public.people(id,name,status) values
 ('10000000-0000-0000-0000-000000000001','Test President','published'),
 ('10000000-0000-0000-0000-000000000002','Draft Profile','draft');
insert into public.academic_terms(id,name,starts_on,ends_on,is_current) values
 ('20000000-0000-0000-0000-000000000001','Test term','2026-06-01','2027-05-31',true);
insert into public.scholar_renewals(person_id,term_id) values ('10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001');
insert into public.officer_assignments(person_id,term_id,position_id) values
 ('10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001',1);
insert into public.admin_users(user_id,person_id) values
 ('00000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001');
do $$begin
 if (select message from public.people where id='10000000-0000-0000-0000-000000000001') is not null then
  raise exception 'A new profile should have no message'; end if;
end$$;
update public.people set message='Draft message' where id='10000000-0000-0000-0000-000000000002';

-- An administrator saves the message through save_content, like any other people field.
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
set local role authenticated;
do $$declare stamp timestamptz; begin
 select updated_at into stamp from public.people where id='10000000-0000-0000-0000-000000000001';
 perform public.save_content('people','10000000-0000-0000-0000-000000000001','{"message":"Welcome, scholars."}',stamp);
end$$;
reset role;

-- Visitors read it on published profiles only, and cannot write it.
set local role anon;
do $$begin
 if (select string_agg(coalesce(message,'(none)'),', ') from public.people)<>'Welcome, scholars.' then
  raise exception 'Anonymous message visibility failed'; end if;
 begin update public.people set message='Defaced'; raise exception 'Anonymous write succeeded';
 exception when insufficient_privilege then null; end;
end$$;
reset role;

-- A signed-in non-administrator cannot change it either.
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',true);
set local role authenticated;
do $$begin
 update public.people set message='Defaced';
 begin perform public.save_content('people','10000000-0000-0000-0000-000000000001','{"message":"Defaced"}',now());
  raise exception 'Non-admin save succeeded';
 exception when insufficient_privilege then null; end;
end$$;
reset role;
do $$begin
 if (select message from public.people where id='10000000-0000-0000-0000-000000000001') is distinct from 'Welcome, scholars.' then
  raise exception 'Non-admin changed the message'; end if;
end$$;
rollback;
