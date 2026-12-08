-- Admin access (including media uploads) is limited to current-term executives.
-- An account must be on the admin_users allowlist AND be linked to a person who
-- holds one of the eight officer positions in the current academic term.
-- Committee co-heads and members are not executives and get no admin access.

alter table public.admin_users
  add column person_id uuid unique references public.people(id) on delete set null;

-- If no term is marked current (a fresh install, or mid-way through switching
-- terms inside one save), allowlisted accounts keep access so the switch can
-- finish. A signed-in user cannot leave the site without a current term
-- (see prevent_self_lockout), so this never persists.
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path=public as $$
  select exists(select 1 from admin_users where user_id = auth.uid())
    and (
      not exists(select 1 from academic_terms where is_current)
      or exists(
        select 1
        from admin_users a
        join officer_assignments o on o.person_id = a.person_id
        join academic_terms t on t.id = o.term_id and t.is_current
        where a.user_id = auth.uid()
      )
    )
$$;

-- Lets the dashboard tell a signed-in but non-executive account why it is locked out.
create or replace function public.is_allowlisted() returns boolean
language sql stable security definer set search_path=public as $$
  select exists(select 1 from admin_users where user_id = auth.uid())
$$;

-- Lockout guard: an executive cannot save a change (switching the current term,
-- removing or moving their own officer assignment) that would remove their own
-- admin access. Changes made from the Supabase SQL Editor (no signed-in user)
-- are not affected, so the owner can always fix things there.
create function public.prevent_self_lockout() returns trigger
language plpgsql security definer set search_path=public as $$
begin
  if auth.uid() is null or not public.is_allowlisted() then return null; end if;
  if TG_TABLE_NAME = 'academic_terms'
     and exists(select 1 from academic_terms)
     and not exists(select 1 from academic_terms where is_current) then
    raise exception 'Keep one academic term marked as current.' using errcode = '42501';
  end if;
  if not public.is_admin() then
    raise exception 'This change would remove your own admin access. Assign yourself to an officer position in the current term first.'
      using errcode = '42501';
  end if;
  return null;
end$$;

create constraint trigger self_lockout after insert or update or delete on public.academic_terms
  deferrable initially deferred for each row execute function public.prevent_self_lockout();
create constraint trigger self_lockout after insert or update or delete on public.officer_assignments
  deferrable initially deferred for each row execute function public.prevent_self_lockout();
