-- Atlas marks represent game progress remembered by the browser. The lesson XP
-- ledger and its server-side completion rules have their own tables.
create table public.atlas_marks (
  child_profile_id uuid not null references public.child_profiles(id) on delete cascade,
  mark text not null,
  primary key (child_profile_id, mark),
  constraint atlas_marks_known_mark check (
    mark ~ '^field-journal/(school|observatory|workshop|library|garden|tree)$'
    or mark ~ '^field-mastery/(school|observatory|workshop|library|garden|tree)/(4-6|7-9|10-12)$'
    or mark in ('river-beacon/lit', 'moon-garden/bloomed')
    or mark ~ '^(night-crossing|signal-workshop)/(4-6|7-9|10-12)$'
  )
);

alter table public.atlas_marks enable row level security;
revoke all on table public.atlas_marks from public, anon, authenticated;
grant select, insert on table public.atlas_marks to authenticated;

create policy atlas_marks_read_owner on public.atlas_marks for select to authenticated
using (private.owns_child(child_profile_id));

-- owns_child checks this hero's family and the active session lock. An adult can
-- read the family overview but the journal is written from the active hero route.
create policy atlas_marks_insert_active_hero on public.atlas_marks for insert to authenticated
with check (private.owns_child(child_profile_id) and not (select private.is_adult_session()));

comment on table public.atlas_marks is
  'Append-only browser game milestones for a family-owned hero. No scores, lesson XP, answer history, or child names.';
