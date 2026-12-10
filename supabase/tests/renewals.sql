begin;
-- Terms are per semester and named from school year + semester; two per school year.
insert into academic_terms(id,school_year,semester,starts_on,ends_on,is_current) values
 ('30000000-0000-0000-0000-000000000001','2026–2027',1,'2026-08-01','2026-12-31',true),
 ('30000000-0000-0000-0000-000000000002','2026–2027',2,'2027-01-01','2027-05-31',false);
do $$begin
 if (select name from academic_terms where id='30000000-0000-0000-0000-000000000002')<>'2026–2027 · 2nd Semester' then raise exception 'Term name not built'; end if;
 begin insert into academic_terms(school_year,semester,starts_on,ends_on) values('2026–2027',2,'2027-01-01','2027-05-31'); raise exception 'Third term in a school year accepted';
 exception when unique_violation then null; end;
end$$;
update academic_terms set semester=2, school_year='2027–2028' where id='30000000-0000-0000-0000-000000000001';
do $$begin
 if (select name from academic_terms where id='30000000-0000-0000-0000-000000000001')<>'2027–2028 · 2nd Semester' then raise exception 'Term name not rebuilt'; end if;
end$$;

-- A scholar not renewed for a term cannot hold a seat in it.
insert into people(id,name,status) values('40000000-0000-0000-0000-000000000001','Scholar','published');
do $$begin
 begin insert into officer_assignments(person_id,term_id,position_id) values('40000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000002',1);
  raise exception 'Unrenewed officer accepted';
 exception when raise_exception then if SQLERRM not like 'This scholar is not renewed%' then raise; end if; end;
 begin insert into committee_memberships(person_id,term_id,committee_id,role) values('40000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000002',1,'member');
  raise exception 'Unrenewed committee member accepted';
 exception when raise_exception then if SQLERRM not like 'This scholar is not renewed%' then raise; end if; end;
end$$;
insert into scholar_renewals(person_id,term_id) values('40000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000002');
insert into committee_memberships(person_id,term_id,committee_id,role) values('40000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000002',1,'member');

-- The renewal cannot be withdrawn while the seat remains; after the seat goes, it can.
do $$begin
 begin delete from scholar_renewals where person_id='40000000-0000-0000-0000-000000000001'; raise exception 'Renewal removed under a seat';
 exception when raise_exception then if SQLERRM not like 'Remove this scholar%' then raise; end if; end;
end$$;
delete from committee_memberships where person_id='40000000-0000-0000-0000-000000000001';
delete from scholar_renewals where person_id='40000000-0000-0000-0000-000000000001';
rollback;
