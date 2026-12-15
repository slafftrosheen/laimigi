-- Add display settings to the existing validated reflection block.
-- No changes to grants, role checks or learner data.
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
        or exists (select 1 from jsonb_object_keys(v_block) k where k not in ('id', 'type', 'prompt', 'unit', 'labelA', 'labelB', 'chart'))
        or (v_block ? 'chart' and (jsonb_typeof(v_block -> 'chart') <> 'string'
          or v_block ->> 'chart' not in ('bars','gap')))
        or exists (select 1 from jsonb_each(v_block) f where f.key in ('labelA','labelB')
          and (jsonb_typeof(f.value) <> 'string' or char_length(v_block ->> f.key) > 40))
        or (v_block ? 'unit' and (jsonb_typeof(v_block -> 'unit') <> 'string'
          or v_block ->> 'unit' not in ('off','count','cm','s','ml','tiles','fence'))) then
        raise exception 'Invalid reflection block' using errcode = '22023';
      end if;
      v_blocks := v_blocks || jsonb_build_array(jsonb_build_object(
        'id', v_block_id, 'type', 'reflection', 'prompt', btrim(v_block ->> 'prompt'))
        || jsonb_strip_nulls(jsonb_build_object(
          'labelA', v_block -> 'labelA', 'labelB', v_block -> 'labelB', 'chart', v_block -> 'chart'))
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
