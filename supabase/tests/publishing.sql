begin;
insert into auth.users(id) values ('00000000-0000-0000-0000-000000000001') on conflict do nothing;
insert into public.people(id,name) values ('10000000-0000-0000-0000-000000000001','Test Executive');
insert into public.academic_terms(id,name,starts_on,ends_on,is_current) values ('20000000-0000-0000-0000-000000000001','Test term','2026-06-01','2027-05-31',true);
insert into public.scholar_renewals(person_id,term_id) values ('10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001');
insert into public.officer_assignments(person_id,term_id,position_id) values ('10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001',1);
insert into public.admin_users(user_id,person_id) values ('00000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001');
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
set local role authenticated;
do $$declare record_uuid uuid;stamp timestamptz;begin
 record_uuid=save_content('posts',null,'{"title":"Test","slug":"test","status":"published"}'::jsonb);
 select updated_at into stamp from posts where posts.id=record_uuid;
 perform save_content('posts',record_uuid,'{"title":"Edited"}',stamp);
 begin perform save_content('posts',record_uuid,'{"title":"Stale"}',stamp);raise exception 'Stale edit accepted';exception when raise_exception then if SQLERRM<>'This record changed. Reload it before saving.' then raise;end if;end;
 begin update posts set slug='changed' where posts.id=record_uuid;raise exception 'Published slug changed';exception when raise_exception then if SQLERRM<>'Published slugs cannot be changed' then raise;end if;end;
end$$;
rollback;

