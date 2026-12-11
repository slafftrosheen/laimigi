-- Keep the existing journal keys valid, including marks uploaded by older clients.
alter table public.atlas_marks
  drop constraint atlas_marks_known_mark,
  add constraint atlas_marks_known_mark check (
    mark ~ '^field-journal/(school|observatory|workshop|library|garden|tree)$'
    or mark ~ '^field-mastery/(school|observatory|workshop|library|garden|tree)/(4-6|7-9|10-12)$'
    or mark in ('river-beacon/lit', 'moon-garden/bloomed')
    or mark ~ '^(night-crossing|signal-workshop|river-archive)/(4-6|7-9|10-12)$'
    or mark ~ '^ranger-camp/(4-6|7-9|10-12)/(scout|keeper|botanist)$'
    or mark ~ '^mail-run/(4-6|7-9|10-12)/(reed|mist|arch|orchard|stars)(-precise)?$'
    or mark ~ '^river-survey/(4-6|7-9|10-12)/[012]$'
  );

-- Match the studio's author scope even for published lessons visible in the library.
create view public.studio_coverage with (security_invoker = true) as
select locale, age_band,
       count(*) filter (where status = 'published') as published,
       count(*) filter (where status = 'draft') as drafts
from public.lessons
where (select public.current_app_role()) in ('admin', 'root_admin')
   or ((select public.current_app_role()) = 'teacher' and author_id = (select auth.uid()))
group by locale, age_band;

revoke all on public.studio_coverage from public, anon, authenticated, service_role;
grant select on public.studio_coverage to authenticated;
