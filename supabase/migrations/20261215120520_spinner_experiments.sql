-- Store spinner settings on versioned reflection blocks. One character per
-- equal sector draw keeps even partial trials resumable without new grants.
create or replace function public.save_lesson(
  p_lesson_id uuid, p_content jsonb, p_expected_updated_at timestamptz default null
)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
  v_previous public.lessons;
  v_version integer := 1;
  v_title text;
  v_blocks jsonb := '[]'::jsonb;
  v_keys jsonb := '{}'::jsonb;
  v_old_keys jsonb;
  v_block jsonb;
  v_option jsonb;
  v_options jsonb;
  v_block_id uuid;
  v_option_id uuid;
  v_correct_id uuid;
  v_seen_blocks uuid[] := '{}'::uuid[];
  v_seen_options uuid[];
  v_uuid_pattern constant text := '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';
begin
  if auth.uid() is null or not public.is_staff() then
    raise exception 'Staff access required' using errcode = '42501';
  end if;
  if jsonb_typeof(p_content) is distinct from 'object' then
    raise exception 'Invalid lesson content' using errcode = '22023';
  end if;
  if octet_length(p_content::text) > 524288
    or not (p_content ?& array['title', 'description', 'body', 'locale', 'age_band', 'location', 'status', 'blocks'])
    or exists (select 1 from jsonb_object_keys(p_content) k
      where k not in ('title', 'description', 'body', 'locale', 'age_band', 'location', 'status', 'blocks')) then
    raise exception 'Invalid lesson content' using errcode = '22023';
  end if;
  if jsonb_typeof(p_content -> 'title') is distinct from 'string'
    or jsonb_typeof(p_content -> 'description') is distinct from 'string'
    or jsonb_typeof(p_content -> 'body') is distinct from 'string'
    or jsonb_typeof(p_content -> 'locale') is distinct from 'string'
    or jsonb_typeof(p_content -> 'age_band') is distinct from 'string'
    or jsonb_typeof(p_content -> 'location') is distinct from 'string'
    or jsonb_typeof(p_content -> 'status') is distinct from 'string'
    or jsonb_typeof(p_content -> 'blocks') is distinct from 'array' then
    raise exception 'Invalid lesson content' using errcode = '22023';
  end if;
  v_title := btrim(p_content ->> 'title');
  if char_length(v_title) not between 3 and 120
    or char_length(p_content ->> 'description') > 400
    or char_length(p_content ->> 'body') > 20000
    or p_content ->> 'locale' not in ('lv', 'ru', 'en')
    or p_content ->> 'age_band' not in ('4-6', '7-9', '10-12')
    or p_content ->> 'location' not in ('school', 'observatory', 'workshop', 'library', 'garden', 'tree')
    or p_content ->> 'status' not in ('draft', 'published')
    or jsonb_array_length(p_content -> 'blocks') > 12
    or (jsonb_array_length(p_content -> 'blocks') = 0 and char_length(btrim(p_content ->> 'body')) < 10) then
    raise exception 'Invalid lesson content' using errcode = '22023';
  end if;

  for v_block in select value from jsonb_array_elements(p_content -> 'blocks') loop
    if jsonb_typeof(v_block) is distinct from 'object' then
      raise exception 'Invalid lesson block' using errcode = '22023';
    end if;
    if jsonb_typeof(v_block -> 'id') is distinct from 'string'
      or coalesce(v_block ->> 'id', '') !~* v_uuid_pattern
      or jsonb_typeof(v_block -> 'type') is distinct from 'string'
      or v_block ->> 'type' not in ('reading', 'choice', 'reflection') then
      raise exception 'Invalid lesson block' using errcode = '22023';
    end if;
    v_block_id := (v_block ->> 'id')::uuid;
    if v_block_id = any(v_seen_blocks) then
      raise exception 'Duplicate lesson block' using errcode = '22023';
    end if;
    v_seen_blocks := array_append(v_seen_blocks, v_block_id);

    if v_block ->> 'type' = 'reading' then
      if jsonb_typeof(v_block -> 'title') is distinct from 'string'
        or jsonb_typeof(v_block -> 'body') is distinct from 'string'
        or char_length(btrim(v_block ->> 'title')) not between 1 and 160
        or char_length(btrim(v_block ->> 'body')) not between 1 and 6000
        or char_length(v_block ->> 'body') > 6000
        or exists (select 1 from jsonb_object_keys(v_block) k where k not in ('id', 'type', 'title', 'body')) then
        raise exception 'Invalid reading block' using errcode = '22023';
      end if;
      v_blocks := v_blocks || jsonb_build_array(jsonb_build_object(
        'id', v_block_id, 'type', 'reading', 'title', btrim(v_block ->> 'title'), 'body', v_block ->> 'body'));
    elsif v_block ->> 'type' = 'reflection' then
      if jsonb_typeof(v_block -> 'prompt') is distinct from 'string'
        or char_length(btrim(v_block ->> 'prompt')) not between 1 and 1200
        or exists (select 1 from jsonb_object_keys(v_block) k where k not in ('id', 'type', 'prompt', 'unit', 'labelA', 'labelB', 'chart', 'reach', 'sunsA', 'sunsB', 'spins'))
        or exists (select 1 from jsonb_each(v_block) f where f.key in ('sunsA','sunsB')
          and (jsonb_typeof(f.value) <> 'number' or (v_block ->> f.key) not in ('0','1','2','3','4','5','6','7','8')))
        or (v_block ? 'spins' and (jsonb_typeof(v_block -> 'spins') <> 'number'
          or v_block ->> 'spins' not in ('4','8','16')))
        or (v_block ? 'reach' and (jsonb_typeof(v_block -> 'reach') <> 'number'
          or v_block ->> 'reach' not in ('2','3','4','5')))
        or (v_block ? 'chart' and (jsonb_typeof(v_block -> 'chart') <> 'string'
          or v_block ->> 'chart' not in ('bars','gap')))
        or exists (select 1 from jsonb_each(v_block) f where f.key in ('labelA','labelB')
          and (jsonb_typeof(f.value) <> 'string' or char_length(v_block ->> f.key) > 40))
        or (v_block ? 'unit' and (jsonb_typeof(v_block -> 'unit') <> 'string'
          or v_block ->> 'unit' not in ('off','count','cm','s','ml','tiles','fence','balance','spinner'))) then
        raise exception 'Invalid reflection block' using errcode = '22023';
      end if;
      v_blocks := v_blocks || jsonb_build_array(jsonb_build_object(
        'id', v_block_id, 'type', 'reflection', 'prompt', btrim(v_block ->> 'prompt'))
        || jsonb_strip_nulls(jsonb_build_object(
          'labelA', v_block -> 'labelA', 'labelB', v_block -> 'labelB', 'chart', v_block -> 'chart', 'reach', v_block -> 'reach',
          'sunsA', v_block -> 'sunsA', 'sunsB', v_block -> 'sunsB', 'spins', v_block -> 'spins'))
        || case when v_block ? 'unit' then jsonb_build_object('unit', v_block -> 'unit') else '{}'::jsonb end);
    else
      if jsonb_typeof(v_block -> 'prompt') is distinct from 'string'
        or char_length(btrim(v_block ->> 'prompt')) not between 1 and 1200
        or jsonb_typeof(v_block -> 'correct_option_id') is distinct from 'string'
        or coalesce(v_block ->> 'correct_option_id', '') !~* v_uuid_pattern
        or jsonb_typeof(v_block -> 'options') is distinct from 'array'
        or exists (select 1 from jsonb_object_keys(v_block) k
          where k not in ('id', 'type', 'prompt', 'options', 'correct_option_id')) then
        raise exception 'Invalid choice block' using errcode = '22023';
      end if;
      if jsonb_array_length(v_block -> 'options') not between 2 and 4 then
        raise exception 'Invalid choice options' using errcode = '22023';
      end if;
      v_correct_id := (v_block ->> 'correct_option_id')::uuid;
      v_seen_options := '{}'::uuid[];
      v_options := '[]'::jsonb;
      for v_option in select value from jsonb_array_elements(v_block -> 'options') loop
        if jsonb_typeof(v_option) is distinct from 'object' then
          raise exception 'Invalid choice option' using errcode = '22023';
        end if;
        if jsonb_typeof(v_option -> 'id') is distinct from 'string'
          or coalesce(v_option ->> 'id', '') !~* v_uuid_pattern
          or jsonb_typeof(v_option -> 'label') is distinct from 'string'
          or char_length(btrim(v_option ->> 'label')) not between 1 and 400
          or exists (select 1 from jsonb_object_keys(v_option) k where k not in ('id', 'label')) then
          raise exception 'Invalid choice option' using errcode = '22023';
        end if;
        v_option_id := (v_option ->> 'id')::uuid;
        if v_option_id = any(v_seen_options) then
          raise exception 'Duplicate choice option' using errcode = '22023';
        end if;
        v_seen_options := array_append(v_seen_options, v_option_id);
        v_options := v_options || jsonb_build_array(jsonb_build_object(
          'id', v_option_id, 'label', btrim(v_option ->> 'label')));
      end loop;
      if not (v_correct_id = any(v_seen_options)) then
        raise exception 'Choice answer must match an option' using errcode = '22023';
      end if;
      v_keys := v_keys || jsonb_build_object(v_block_id::text, v_correct_id::text);
      v_blocks := v_blocks || jsonb_build_array(jsonb_build_object(
        'id', v_block_id, 'type', 'choice', 'prompt', btrim(v_block ->> 'prompt'), 'options', v_options));
    end if;
  end loop;

  if p_lesson_id is null then
    insert into public.lessons (author_id, title, description, body, locale, age_band, location, status, blocks)
    values (auth.uid(), v_title, p_content ->> 'description', p_content ->> 'body',
      p_content ->> 'locale', p_content ->> 'age_band', p_content ->> 'location', p_content ->> 'status', v_blocks)
    returning id into v_id;
  else
    select * into v_previous from public.lessons where id = p_lesson_id for update;
    if not found or not public.is_staff()
      or (v_previous.author_id <> auth.uid() and public.current_app_role() not in ('admin', 'root_admin')) then
      raise exception 'Lesson editing is not allowed' using errcode = '42501';
    end if;
    if p_expected_updated_at is distinct from v_previous.updated_at then
      raise exception 'lesson_conflict' using errcode = '22023';
    end if;
    v_id := v_previous.id;
    select coalesce(jsonb_object_agg(block_id::text, correct_option_id::text), '{}'::jsonb)
      into v_old_keys from private.lesson_answer_keys where lesson_id = v_id;
    v_version := v_previous.content_version;
    if v_previous.body is distinct from p_content ->> 'body'
      or v_previous.locale is distinct from p_content ->> 'locale'
      or v_previous.age_band is distinct from p_content ->> 'age_band'
      or v_previous.blocks is distinct from v_blocks
      or v_old_keys is distinct from v_keys then
      v_version := v_version + 1;
    end if;
    update public.lessons set title = v_title, description = p_content ->> 'description',
      body = p_content ->> 'body', locale = p_content ->> 'locale', age_band = p_content ->> 'age_band',
      location = p_content ->> 'location', status = p_content ->> 'status', blocks = v_blocks,
      content_version = v_version where id = v_id;
  end if;

  delete from private.lesson_answer_keys where lesson_id = v_id;
  insert into private.lesson_answer_keys (lesson_id, block_id, correct_option_id)
  select v_id, key::uuid, value::uuid from jsonb_each_text(v_keys);
  return v_id;
end;
$$;

create or replace function private.save_measurements(
  p_child_profile_id uuid, p_lesson_id uuid, p_block_id uuid, p_content_version integer,
  p_readings jsonb, p_revision integer, p_finish boolean
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  l public.lessons;
  b jsonb;
  pos bigint;
  n jsonb;
  v_revision integer;
  result jsonb := '{}'::jsonb;
begin
  if auth.uid() is null or not private.owns_child(p_child_profile_id) then
    raise exception 'Hero unavailable' using errcode = '42501';
  end if;
  select * into l from public.lessons where id = p_lesson_id for share;
  if not found or l.status <> 'published' or not exists (
    select 1 from public.child_profiles where id = p_child_profile_id
      and locale = l.locale and age_band = l.age_band
  ) then raise exception 'Unavailable' using errcode = '22023'; end if;
  if l.content_version is distinct from p_content_version then
    raise exception 'lesson_changed' using errcode = '22023';
  end if;
  select value, ordinality into b, pos from jsonb_array_elements(l.blocks) with ordinality
    where value ->> 'id' = p_block_id::text;
  if not found or b ->> 'type' <> 'reflection'
    or coalesce(b ->> 'unit', case when l.location = 'workshop' then 'auto' else 'off' end) = 'off'
    or p_finish is null or p_revision is null or p_revision < 0
    or jsonb_typeof(p_readings) is distinct from 'array' or octet_length(p_readings::text) > 256 then
    raise exception 'Invalid experiment' using errcode = '22023';
  end if;
  if jsonb_array_length(p_readings) <> (case when l.age_band = '4-6' then 2 else 6 end) then
    raise exception 'Invalid trial count' using errcode = '22023';
  end if;
  for n in select value from jsonb_array_elements(p_readings) loop
    if n = 'null'::jsonb then continue; end if;
    if b ->> 'unit' = 'spinner' then
      if jsonb_typeof(n) <> 'string' or (n #>> '{}') !~ '^s[0-7]{1,16}$'
        or char_length(n #>> '{}') - 1 > coalesce((b->>'spins')::int,8) then
        raise exception 'Invalid spinner history' using errcode = '22023';
      end if;
      continue;
    end if;
    if b ->> 'unit' = 'balance' then
      if jsonb_typeof(n) <> 'string' or (n #>> '{}') !~ '^[0-6]x[1-5]$' then
        raise exception 'Invalid balance setting' using errcode = '22023';
      end if;
      if right(n #>> '{}',1)::int > (case when l.age_band='4-6' then 1 else coalesce((b->>'reach')::int,5) end) then
        raise exception 'Distance out of range' using errcode = '22023';
      end if;
      continue;
    end if;
    if b ->> 'unit' in ('tiles','fence') then
      if jsonb_typeof(n) <> 'string' or (n #>> '{}') !~ '^[01]{36}$' then
        raise exception 'Invalid grid design' using errcode = '22023';
      end if;
      continue;
    end if;
    if jsonb_typeof(n) <> 'number' or n::numeric not between 0 and 9999
      or round(n::numeric, 3) <> n::numeric
      or (b ->> 'unit' = 'count' and trunc(n::numeric) <> n::numeric) then
      raise exception 'Invalid reading' using errcode = '22023';
    end if;
  end loop;
  perform pg_advisory_xact_lock(hashtextextended('laimigi.learning.' || p_child_profile_id::text || '.' || p_lesson_id::text, 0));
  if exists (
    select 1 from jsonb_array_elements(l.blocks) with ordinality earlier
    where earlier.ordinality < pos and not exists (
      select 1 from public.lesson_block_progress p where p.child_profile_id = p_child_profile_id
      and p.lesson_id = p_lesson_id and p.content_version = p_content_version
      and p.block_id = (earlier.value ->> 'id')::uuid
    )
  ) then raise exception 'previous_steps_required' using errcode = '22023'; end if;
  select revision into v_revision from public.lesson_measurements
    where child_profile_id = p_child_profile_id and lesson_id = p_lesson_id
      and content_version = p_content_version and block_id = p_block_id;
  if coalesce(v_revision,0) <> p_revision then
    raise exception 'measurement_conflict' using errcode = '22023';
  end if;
  insert into public.lesson_measurements(child_profile_id,lesson_id,content_version,block_id,readings)
    values (p_child_profile_id,p_lesson_id,p_content_version,p_block_id,p_readings)
    on conflict (child_profile_id,lesson_id,content_version,block_id) do update
      set readings = excluded.readings, revision = public.lesson_measurements.revision + 1
    returning revision into v_revision;
  if p_finish then
    result := public.submit_lesson_block(p_child_profile_id,p_lesson_id,p_block_id,p_content_version,null);
  else
    insert into public.lesson_progress(child_profile_id,lesson_id,status,last_step,content_version)
      values (p_child_profile_id,p_lesson_id,'in_progress',0,p_content_version)
      on conflict (child_profile_id, lesson_id) do update set
        status = 'in_progress', last_step = 0, content_version = p_content_version, completed_at = null
      where public.lesson_progress.content_version <> p_content_version;
  end if;
  return result || jsonb_build_object('revision',v_revision);
end;
$$;
