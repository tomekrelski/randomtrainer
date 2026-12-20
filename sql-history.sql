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
-- STEP 17  (20 Dec 2026)  STATUS: NOT RUN  (write the date here when done)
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
