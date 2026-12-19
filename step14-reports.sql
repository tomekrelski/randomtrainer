-- Step 14: reports (a logged-in person reports a problem with a rolled training)
-- Run once in Supabase: SQL Editor > New query > paste > Run.

create table if not exists public.training_reports (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid not null references auth.users(id) on delete cascade,
  training_id integer,
  training_title text,
  lang text,
  message text not null check (char_length(btrim(message)) between 1 and 1000),
  status text not null default 'new' check (status in ('new', 'seen', 'done'))
);

alter table public.training_reports enable row level security;

-- spam limit: at most 10 reports per person per day
create or replace function public.can_report()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select count(*) < 10
  from public.training_reports
  where user_id = auth.uid() and created_at > now() - interval '1 day';
$$;
grant execute on function public.can_report() to authenticated;

drop policy if exists "reports insert own" on public.training_reports;
create policy "reports insert own" on public.training_reports
  for insert to authenticated
  with check (user_id = auth.uid() and public.can_report());

drop policy if exists "reports admin read" on public.training_reports;
create policy "reports admin read" on public.training_reports
  for select to authenticated
  using (public.is_admin());

drop policy if exists "reports admin update" on public.training_reports;
create policy "reports admin update" on public.training_reports
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant insert, select, update on public.training_reports to authenticated;

-- the admin list, with the person's email and details (admin only)
create or replace function public.admin_reports()
returns table (
  id uuid, created_at timestamptz, status text,
  training_id integer, training_title text, lang text, message text,
  user_id uuid, email text, display_name text, contact text, phone text
)
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.is_admin() then
    raise exception 'not allowed';
  end if;
  return query
    select r.id, r.created_at, r.status,
           r.training_id, r.training_title, r.lang, r.message,
           r.user_id, u.email::text, p.display_name, p.contact, p.phone
    from public.training_reports r
    left join auth.users u on u.id = r.user_id
    left join public.profiles p on p.id = r.user_id
    order by r.created_at desc;
end;
$$;
revoke all on function public.admin_reports() from public, anon;
grant execute on function public.admin_reports() to authenticated;
