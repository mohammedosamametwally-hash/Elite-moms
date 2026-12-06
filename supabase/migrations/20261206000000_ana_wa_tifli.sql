-- «أنا وطفلي» — offline-first sync tables. Each row stores the client record in `data`.
-- Every row belongs to a family; members see and write only their family's rows (RLS).

create table if not exists public.families (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now()
);
create table if not exists public.family_members (
  family_id uuid not null references public.families(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (family_id, user_id)
);
create index if not exists family_members_user_idx on public.family_members (user_id);
alter table public.families enable row level security;
alter table public.family_members enable row level security;

-- The caller's family (first membership). SECURITY DEFINER avoids RLS recursion.
create or replace function public.current_family_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select family_id from public.family_members where user_id = (select auth.uid()) limit 1
$$;
revoke all on function public.current_family_id() from public;
grant execute on function public.current_family_id() to authenticated;

create policy "members read their memberships" on public.family_members for select to authenticated using (user_id = (select auth.uid()));
create policy "members read their family" on public.families for select to authenticated using (id = (select public.current_family_id()));

do $$
declare t text;
begin
  foreach t in array array['children','favorites','album','calendar_events','child_schedules','lesson_progress','quran_progress',
    'program_enrollment','program_weeks','reward_agreements','kid_videos','family_traditions','child_growth','child_vaccines'] loop
    execute format($f$
      create table if not exists public.%1$I (
        family_id uuid not null default public.current_family_id() references public.families(id) on delete cascade,
        id text not null,
        updated_at timestamptz not null,
        deleted boolean not null default false,
        data jsonb not null,
        primary key (family_id, id)
      );
      alter table public.%1$I enable row level security;
      create policy "family select" on public.%1$I for select to authenticated using (family_id = (select public.current_family_id()));
      create policy "family insert" on public.%1$I for insert to authenticated with check (family_id = (select public.current_family_id()));
      create policy "family update" on public.%1$I for update to authenticated using (family_id = (select public.current_family_id())) with check (family_id = (select public.current_family_id()));
    $f$, t);
  end loop;
end $$;
-- Photos stay on the device (IndexedDB). Deletes are soft (deleted = true), so no delete policy is granted.
