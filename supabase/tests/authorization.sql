begin;
insert into auth.users(id) values ('00000000-0000-0000-0000-000000000001') on conflict do nothing;
insert into public.people(id,name) values ('10000000-0000-0000-0000-000000000001','Test Executive');
insert into public.academic_terms(id,name,starts_on,ends_on,is_current) values ('20000000-0000-0000-0000-000000000001','Test term','2026-06-01','2027-05-31',true);
insert into public.scholar_renewals(person_id,term_id) values ('10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001');
insert into public.officer_assignments(person_id,term_id,position_id) values ('10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001',1);
insert into public.admin_users(user_id,person_id) values ('00000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001');
insert into public.posts(title,slug,status) values ('Visible','visible','published'),('Private','private','draft'),('Archive','archive','archived');
set local role anon;
do $$ begin
 if (select count(*) from public.posts)<>2 then raise exception 'Anonymous content visibility failed'; end if;
 begin insert into public.posts(title,slug) values ('Attack','attack'); raise exception 'Unauthorized write succeeded'; exception when insufficient_privilege then null; end;
end $$;
reset role;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',true);
set local role authenticated;
do $$ begin
 begin insert into public.admin_users(user_id) values ('00000000-0000-0000-0000-000000000002'); raise exception 'Self promotion succeeded'; exception when insufficient_privilege then null; end;
 begin insert into public.posts(title,slug) values ('Attack','attack'); raise exception 'Non-admin write succeeded'; exception when insufficient_privilege then null; end;
end $$;
reset role;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
set local role authenticated;
insert into public.posts(title,slug,status) values ('Admin draft','admin-draft','draft');
do $$ begin if (select count(*) from public.posts)<>4 then raise exception 'Admin read failed'; end if; end $$;
rollback;
