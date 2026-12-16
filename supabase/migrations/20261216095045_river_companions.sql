-- Expand the existing allowlist without rewriting family profiles.
alter table public.child_profiles
  drop constraint child_profiles_avatar_check,
  add constraint child_profiles_avatar_check
    check (avatar in ('leaf', 'compass', 'crystal', 'otter', 'owl', 'hare'));
