-- Keep the existing atlas ledger and allow the new age-specific archive marks.
alter table public.atlas_marks
  drop constraint atlas_marks_known_mark,
  add constraint atlas_marks_known_mark check (
    mark ~ '^field-journal/(school|observatory|workshop|library|garden|tree)$'
    or mark ~ '^field-mastery/(school|observatory|workshop|library|garden|tree)/(4-6|7-9|10-12)$'
    or mark in ('river-beacon/lit', 'moon-garden/bloomed')
    or mark ~ '^(night-crossing|signal-workshop|river-archive)/(4-6|7-9|10-12)$'
  );
