begin;
-- Users: 1 = current executive, 3 = allowlisted but unlinked,
--        4 = committee co-head only, 5 = executive of a past term.
insert into auth.users(id) values
 ('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000003'),
 ('00000000-0000-0000-0000-000000000004'),('00000000-0000-0000-0000-000000000005')
 on conflict do nothing;
insert into public.people(id,name) values
 ('10000000-0000-0000-0000-000000000001','Current Executive'),
 ('10000000-0000-0000-0000-000000000004','Co-head'),
 ('10000000-0000-0000-0000-000000000005','Past Executive');
insert into public.academic_terms(id,name,starts_on,ends_on,is_current) values
 ('20000000-0000-0000-0000-000000000001','Current','2026-06-01','2027-05-31',true),
 ('20000000-0000-0000-0000-000000000002','Past','2025-06-01','2026-05-31',false),
 ('20000000-0000-0000-0000-000000000003','Next','2027-06-01','2028-05-31',false);
insert into public.scholar_renewals(person_id,term_id) select p.id,t.id from public.people p,public.academic_terms t;
insert into public.officer_assignments(person_id,term_id,position_id) values
 ('10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001',2),
 ('10000000-0000-0000-0000-000000000005','20000000-0000-0000-0000-000000000002',1);
insert into public.committee_memberships(person_id,term_id,committee_id,role) values
 ('10000000-0000-0000-0000-000000000004','20000000-0000-0000-0000-000000000001',1,'co_head');
insert into public.admin_users(user_id,person_id) values
 ('00000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001'),
 ('00000000-0000-0000-0000-000000000003',null),
 ('00000000-0000-0000-0000-000000000004','10000000-0000-0000-0000-000000000004'),
 ('00000000-0000-0000-0000-000000000005','10000000-0000-0000-0000-000000000005');
set constraints self_lockout immediate;

-- Non-executives cannot upload, even though they are on the allowlist.
set local role authenticated;
do $$declare u text; begin
 foreach u in array array['00000000-0000-0000-0000-000000000003','00000000-0000-0000-0000-000000000004','00000000-0000-0000-0000-000000000005'] loop
  perform set_config('request.jwt.claim.sub',u,true);
  if public.is_admin() then raise exception 'Non-executive % treated as admin',u; end if;
  begin insert into storage.objects(bucket_id,name) values ('sage-media','x/'||u); raise exception 'Non-executive % uploaded a file',u; exception when insufficient_privilege then null; end;
  begin insert into public.media_assets(path,name,mime,size) values ('y/'||u,'a.png','image/png',10); raise exception 'Non-executive % created media',u; exception when insufficient_privilege then null; end;
 end loop;
end$$;

-- The current executive can upload.
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
do $$begin
 if not public.is_admin() then raise exception 'Current executive denied'; end if;
 insert into storage.objects(bucket_id,name) values ('sage-media','exec/file.png');
 insert into public.media_assets(path,name,mime,size) values ('exec/file.png','file.png','image/png',10);
end$$;

-- Lockout guard: an executive cannot cut off their own access.
-- Guards run at commit; "set constraints ... immediate" fires them inside the test.
do $$declare stamp timestamptz; begin
 set constraints self_lockout deferred;
 begin
  select updated_at into stamp from public.academic_terms where id='20000000-0000-0000-0000-000000000003';
  perform public.save_content('academic_terms','20000000-0000-0000-0000-000000000003','{"is_current":true}',stamp);
  set constraints self_lockout immediate;
  raise exception 'Self lockout via term switch succeeded';
 exception when insufficient_privilege then
  if SQLERRM not like 'This change would remove your own admin access%' then raise; end if;
 end;
 set constraints self_lockout immediate;
 begin
  delete from public.officer_assignments where person_id='10000000-0000-0000-0000-000000000001';
  raise exception 'Self lockout via assignment removal succeeded';
 exception when insufficient_privilege then null; end;
 begin
  update public.academic_terms set is_current=false where is_current;
  raise exception 'Clearing the current term succeeded';
 exception when insufficient_privilege then
  if SQLERRM<>'Keep one academic term marked as current.' then raise; end if;
 end;
 -- A proper handover (assign yourself to the next term, then make it current) works.
 set constraints self_lockout deferred;
 insert into public.officer_assignments(person_id,term_id,position_id) values ('10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000003',1);
 select updated_at into stamp from public.academic_terms where id='20000000-0000-0000-0000-000000000003';
 perform public.save_content('academic_terms','20000000-0000-0000-0000-000000000003','{"is_current":true}',stamp);
 set constraints self_lockout immediate;
 if not (select is_current from public.academic_terms where id='20000000-0000-0000-0000-000000000003') then raise exception 'Term switch did not apply'; end if;
 if not public.is_admin() then raise exception 'Executive lost access after a valid handover'; end if;
end$$;
reset role;

-- Fresh install: with no current term, allowlisted accounts can set things up.
select set_config('request.jwt.claim.sub','',true);
update public.academic_terms set is_current=false;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',true);
set local role authenticated;
do $$begin if not public.is_admin() then raise exception 'Bootstrap admin denied'; end if; end$$;
reset role;
rollback;
