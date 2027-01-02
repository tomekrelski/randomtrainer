-- =====================================================================
-- Random Trainer: ALL SQL STEPS IN ONE FILE (sql-history.sql)
-- Not used by the website. It is only your notebook for Supabase.
--
-- HOW TO USE
--  * Supabase > SQL Editor (Polish: Edytor SQL) > paste ONE step block > Run.
--  * Every new step goes at the BOTTOM of this file, with its number and date.
--  * After running a step, change "NOT RUN" to "RUN" and write the date.
--  * Never run the whole file at once. Run one block at a time.
--
-- STEPS ALREADY RUN IN SUPABASE (the code of these is still in the old
-- separate files on your computer; paste each one here when you have time,
-- or upload them to Claude and ask to merge them into this file):
--   step8-details.sql        RUN  (phone, city, about in profiles)
--   step9-points.sql         RUN  (points_log)
--   step10-users.sql         RUN  (admin_users, admin_user_detail)
--   step11-streak.sql        RUN  (admin_user_days)
--   step12-marketing.sql     RUN  (site_visits, marketing_links, src/ref)
--   step13-progress.sql      RUN  (unit and amount for progress)
--   step14-reports.sql       RUN  (training_reports, can_report)
--   step16-reviews.sql       RUN  (training_reviews and review functions)
--   step16b-reviews-1to5.sql RUN  (ratings 1 to 5 only)
-- =====================================================================


-- =====================================================================
-- USEFUL CHECKS (safe, only read; run any time)
-- =====================================================================

-- A) All columns of all tables (to refresh database.txt)
-- select table_name, column_name, data_type from information_schema.columns where table_schema = 'public' order by table_name, ordinal_position;

-- B) Code of a function (change the name)
-- select pg_get_functiondef(p.oid) from pg_proc p where p.proname in ('admin_users', 'admin_user_detail', 'admin_today');

-- C) Code of a view (change the name)
-- select pg_get_viewdef('public.today_activity'::regclass, true);


-- =====================================================================
-- STEP 17  (20 Dec 2026)  STATUS: RUN  (20 Dec 2026)
-- Admin sees who did a training today together with the person's id,
-- so admin.js can show phone, city and "about me" in the Today block.
-- Admin only. The old view today_activity stays untouched.
-- =====================================================================
create or replace function public.admin_today()
returns table(day date, display_name text, contact text, training text, created_at timestamptz, user_id uuid)
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  return query
  select c.day, p.display_name::text, p.contact::text, (t.en ->> 0)::text, c.created_at, c.user_id
  from public.check_ins c
  join public.profiles p on p.id = c.user_id
  join public.enrollments en on en.id = c.enrollment_id
  join public.trainings t on t.id = en.training_id
  where c.day = (now() at time zone 'Europe/Madrid')::date
  order by c.created_at;
end $$;

revoke all on function public.admin_today() from public;
grant execute on function public.admin_today() to authenticated;


-- =====================================================================
-- NEXT STEP GOES HERE (copy this header, change the number and date)
-- =====================================================================

-- =====================================================================
-- STEP 18  (21 Dec 2026)  STATUS: RUN
-- Calendar: free times, blocks, instant bookings.
-- =====================================================================
create table if not exists public.cal_bookings (id uuid primary key default gen_random_uuid(), created_at timestamptz default now(),
  day date not null, hours int[] not null, name text not null, contact text not null, user_id uuid, seen boolean not null default false);
create table if not exists public.cal_slots (day date, hour int check (hour between 0 and 23),
  booking_id uuid references public.cal_bookings on delete set null, primary key (day, hour));
create table if not exists public.cal_blocks (id uuid primary key default gen_random_uuid(), from_date date not null, to_date date not null,
  from_hour int not null, to_hour int not null);
alter table public.cal_bookings enable row level security;
alter table public.cal_slots enable row level security;
alter table public.cal_blocks enable row level security;
drop policy if exists "admin only" on public.cal_bookings;
create policy "admin only" on public.cal_bookings for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin only" on public.cal_slots;
create policy "admin only" on public.cal_slots for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin only" on public.cal_blocks;
create policy "admin only" on public.cal_blocks for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.cal_bookings, public.cal_slots, public.cal_blocks to authenticated;

create or replace function public.cal_month(p_from date, p_to date)
returns table(day date, hour int, state text) language sql security definer set search_path to 'public' as $$
  select s.day, s.hour, case when s.booking_id is not null then 'booked'
    when exists (select 1 from cal_blocks b where s.day between b.from_date and b.to_date and s.hour >= b.from_hour and s.hour < b.to_hour) then 'blocked'
    else 'free' end
  from cal_slots s
  where s.day between p_from and p_to and s.day + make_time(s.hour, 0, 0) > (now() at time zone 'Europe/Madrid')
  order by 1, 2;
$$;

create or replace function public.cal_book(p_day date, p_hours int[], p_name text, p_contact text, p_user uuid)
returns void language plpgsql security definer set search_path to 'public' as $$
declare v uuid; n int;
begin
  if coalesce(length(trim(p_name)), 0) not between 1 and 80 or coalesce(length(trim(p_contact)), 0) not between 3 and 120
     or coalesce(cardinality(p_hours), 0) not between 1 and 24 then raise exception 'bad input'; end if;
  insert into cal_bookings(day, hours, name, contact, user_id) values (p_day, p_hours, trim(p_name), trim(p_contact), auth.uid()) returning id into v;
  update cal_slots s set booking_id = v
  where s.day = p_day and s.hour = any(p_hours) and s.booking_id is null
    and exists (select 1 from cal_month(p_day, p_day) m where m.hour = s.hour and m.state = 'free');
  get diagnostics n = row_count;
  if n <> cardinality(p_hours) then raise exception 'taken'; end if;
end $$;
grant execute on function public.cal_month(date, date), public.cal_book(date, int[], text, text, uuid) to anon, authenticated;

-- check: should show one row: 3 tables, 2 functions
select (select count(*) from information_schema.tables where table_schema = 'public' and table_name in ('cal_bookings','cal_slots','cal_blocks')) as tables,
       (select count(*) from pg_proc where proname in ('cal_month','cal_book')) as functions;


-- =====================================================================
-- STEP 20  (31 Dec 2026)  STATUS: RUN
-- Suggestions and requests from contribute.html.
-- =====================================================================
create table if not exists public.suggestions (
  id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
  user_id uuid not null default auth.uid(),
  kind text not null check (kind in ('training','request','website')),
  message text not null check (length(trim(message)) between 1 and 1000),
  lang text, status text not null default 'new' check (status in ('new','seen','done')),
  answer text);
alter table public.suggestions enable row level security;

create or replace function public.can_suggest() returns boolean language sql security definer set search_path to 'public' as $$
  select count(*) < 10 from suggestions where user_id = auth.uid() and created_at > now() - interval '1 day';
$$;

drop policy if exists "send own" on public.suggestions;
create policy "send own" on public.suggestions for insert to authenticated
  with check (user_id = auth.uid() and status = 'new' and answer is null and public.can_suggest());
drop policy if exists "admin all" on public.suggestions;
create policy "admin all" on public.suggestions for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.suggestions to authenticated;

create or replace function public.admin_suggestions()
returns table(id uuid, created_at timestamptz, kind text, message text, lang text, status text, email text, display_name text, contact text, phone text)
language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  return query select s.id, s.created_at, s.kind, s.message, s.lang, s.status, u.email::text, p.display_name::text, p.contact::text, p.phone::text
  from suggestions s left join auth.users u on u.id = s.user_id left join profiles p on p.id = s.user_id
  order by s.created_at desc;
end $$;
revoke all on function public.admin_suggestions() from public;
grant execute on function public.admin_suggestions() to authenticated;


-- =====================================================================
-- STEP 21  (1 Jan 2027)  STATUS: RUN
-- A hidden training stays visible to the people who already accepted it.
-- =====================================================================
drop policy if exists "read my accepted" on public.trainings;
create policy "read my accepted" on public.trainings for select to authenticated
  using (exists (select 1 from public.enrollments e where e.training_id = trainings.id and e.user_id = auth.uid()));

-- check: should show one row
select policyname from pg_policies where tablename = 'trainings' and policyname = 'read my accepted';


-- =====================================================================
-- STEP 22  (1 Jan 2027)  STATUS: NOT RUN
-- Average review score per training (hidden reviews do not count).
-- Everybody can read it, guests too. Gives only numbers, no names.
-- =====================================================================
create or replace function public.review_scores()
returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_object_agg(x.tid, jsonb_build_array(x.a, x.n)), '{}'::jsonb)
  from (select training_id::text as tid, round(avg(rating)::numeric, 1) as a, count(*) as n
        from public.training_reviews where not coalesce(hidden, false) group by training_id) x;
$$;
grant execute on function public.review_scores() to anon, authenticated;

-- check: shows {} or the scores, e.g. {"12": [4.5, 2]}
select public.review_scores();


-- =====================================================================
-- STEP 23  (2 Jan 2027)  STATUS: NOT RUN
-- Build with me: people see their own ideas, with status and answer.
-- =====================================================================
alter table public.suggestions drop constraint if exists suggestions_status_check;
alter table public.suggestions add constraint suggestions_status_check
  check (status in ('new','seen','planned','done','notnow'));

drop policy if exists "read own" on public.suggestions;
create policy "read own" on public.suggestions for select to authenticated
  using (user_id = auth.uid());

drop function if exists public.admin_suggestions();
create function public.admin_suggestions()
returns table(id uuid, created_at timestamptz, kind text, message text, lang text, status text, email text, display_name text, contact text, phone text, answer text)
language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  return query select s.id, s.created_at, s.kind, s.message, s.lang, s.status, u.email::text, p.display_name::text, p.contact::text, p.phone::text, s.answer
  from suggestions s left join auth.users u on u.id = s.user_id left join profiles p on p.id = s.user_id
  order by s.created_at desc;
end $$;
revoke all on function public.admin_suggestions() from public;
grant execute on function public.admin_suggestions() to authenticated;

-- check: should show one row: read own
select policyname from pg_policies where tablename = 'suggestions' and policyname = 'read own';
