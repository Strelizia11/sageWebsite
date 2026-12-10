-- Terms are per semester: two per school year. Scholars are renewed every
-- semester, and a scholar who is not renewed for a term is no longer part of
-- the organization in that term: they cannot hold an office or committee seat.

-- name stays the display label everywhere ("2026–2027 · 1st Semester"); it is
-- built from school_year and semester so the two can never disagree.
alter table public.academic_terms
  add column school_year text,
  add column semester smallint not null default 1 check (semester in (1, 2));
create function public.name_term() returns trigger language plpgsql set search_path=public as $$begin
  new.school_year := trim(coalesce(new.school_year, new.name));
  if new.school_year = '' then raise exception 'Enter the school year.'; end if;
  new.name := new.school_year || ' · ' || case new.semester when 1 then '1st' else '2nd' end || ' Semester';
  return new;
end$$;
create trigger name_term before insert or update on public.academic_terms
  for each row execute function public.name_term();
update public.academic_terms set school_year = name; -- existing terms become 1st semester
set constraints all immediate; -- run the deferred lockout check now, or the alter below is refused
alter table public.academic_terms alter column school_year set not null,
  add constraint one_term_per_semester unique (school_year, semester);

-- Scholars renewed for a term. Being on this list is what keeps a scholar in the organization.
create table public.scholar_renewals(
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references public.people,
  term_id uuid not null references public.academic_terms,
  updated_at timestamptz not null default now(),
  unique (person_id, term_id));
create trigger touch before update on public.scholar_renewals for each row execute function public.touch_record();
alter table public.scholar_renewals enable row level security;
grant select on public.scholar_renewals to anon, authenticated;
grant insert, update, delete on public.scholar_renewals to authenticated;
create policy admin_all on public.scholar_renewals for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy public_read on public.scholar_renewals for select to anon, authenticated
  using (exists (select 1 from public.people where id = person_id and status in ('published', 'archived')));

-- Everyone who already holds a seat, and every published scholar, is renewed
-- for the term they are in, so the live site keeps its current members.
insert into public.scholar_renewals(person_id, term_id)
  select person_id, term_id from public.officer_assignments
  union select person_id, term_id from public.committee_memberships
  union select p.id, t.id from public.people p, public.academic_terms t where p.status = 'published' and t.is_current
  on conflict do nothing;

-- Office and committee seats require a renewal for that term; a renewal
-- cannot be withdrawn while the scholar still holds a seat in that term.
create function public.check_renewed() returns trigger language plpgsql security definer set search_path=public as $$begin
  if TG_TABLE_NAME = 'scholar_renewals' then
    if exists (select 1 from officer_assignments where person_id = old.person_id and term_id = old.term_id)
       or exists (select 1 from committee_memberships where person_id = old.person_id and term_id = old.term_id) then
      raise exception 'Remove this scholar''s officer and committee assignments for this term first.';
    end if;
    return null;
  end if;
  if not exists (select 1 from scholar_renewals where person_id = new.person_id and term_id = new.term_id) then
    raise exception 'This scholar is not renewed for this term. Add them under Scholar renewals first.';
  end if;
  return new;
end$$;
create trigger renewed before insert or update on public.officer_assignments for each row execute function public.check_renewed();
create trigger renewed before insert or update on public.committee_memberships for each row execute function public.check_renewed();
create trigger renewed after delete or update on public.scholar_renewals for each row execute function public.check_renewed();

-- save_content: same as 0001, with scholar_renewals added to the modules it saves.
create or replace function public.save_content(target text,record_id uuid,payload jsonb,expected_updated timestamptz default null,attachments jsonb default null) returns uuid language plpgsql set search_path=public as $$
declare result_id uuid; cols text; vals text; assigns text; attachment_table text; item jsonb; current_updated timestamptz;
begin
 if not public.is_admin() then raise exception 'Administrator access required' using errcode='42501';end if;
 if target not in ('posts','examinations','results','activities','people','site_settings','academic_terms','officer_assignments','committee_memberships','scholar_renewals') then raise exception 'Invalid module';end if;
 payload=payload-'id'-'created_at'-'updated_at'-'created_by'-'updated_by'-'published_at'-'singleton';
 if record_id is not null then
 execute format('select updated_at from public.%I where id=$1 for update',target) into current_updated using record_id;
 if current_updated is null or expected_updated is null or current_updated<>expected_updated then raise exception 'This record changed. Reload it before saving.';end if;
 end if;
 if target='academic_terms' and (payload->>'is_current')::boolean then perform pg_advisory_xact_lock(73148);update public.academic_terms set is_current=false where is_current and id is distinct from record_id;end if;
 select string_agg(format('%I',key),','),string_agg(format('r.%I',key),','),string_agg(format('%I=r.%I',key,key),',') into cols,vals,assigns from jsonb_object_keys(payload) key;
 if cols is null then raise exception 'Empty record';end if;
 if record_id is null then
 execute format('insert into public.%I(%s) select %s from jsonb_populate_record(null::public.%I,$1) r returning id',target,cols,vals,target) into result_id using payload;
 else
 execute format('update public.%I t set %s from jsonb_populate_record(null::public.%I,$1) r where t.id=$2 returning t.id',target,assigns,target) into result_id using payload,record_id;
 end if;
 attachment_table=case target when 'posts' then 'post_attachments' when 'results' then 'result_attachments' when 'activities' then 'activity_media' else null end;
 if attachments is not null and attachment_table is not null then
 execute format('delete from public.%I where parent_id=$1',attachment_table) using result_id;
 for item in select * from jsonb_array_elements(attachments) loop
 if not exists(select 1 from media_assets where id=(item->>'asset_id')::uuid and state='ready') then raise exception 'Attachment is not ready';end if;
 if target='results' and not exists(select 1 from media_assets where id=(item->>'asset_id')::uuid and mime='application/pdf') then raise exception 'Results require PDF files';end if;
 execute format('insert into public.%I(parent_id,asset_id,caption,sort_order) values($1,$2,$3,$4)',attachment_table) using result_id,(item->>'asset_id')::uuid,coalesce(item->>'caption',''),coalesce((item->>'sort_order')::int,0);
 end loop;end if;
 return result_id;
end$$;
