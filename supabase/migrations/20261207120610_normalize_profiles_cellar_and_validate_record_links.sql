begin;

-- The canonical profile display name lives in vinklubben_people.name.
update public.vinklubben_records
set data = data - 'name'
where kind = 'profile' and data ? 'name';

-- Merge the legacy singular cellar grape into the current grapes array, then drop it.
with cellar_rows as (
  select group_id, kind, id,
    case jsonb_typeof(data->'grapes')
      when 'array' then data->'grapes'
      when 'string' then jsonb_build_array(data->>'grapes')
      else '[]'::jsonb
    end as grapes,
    nullif(btrim(data->>'grape'), '') as grape
  from public.vinklubben_records
  where kind = 'cellar' and data ? 'grape'
)
update public.vinklubben_records r
set data = case
  when cellar_rows.grape is null then r.data - 'grape'
  else jsonb_set(
    r.data - 'grape',
    '{grapes}',
    case
      when exists (
        select 1 from jsonb_array_elements_text(cellar_rows.grapes) as existing_grape(value)
        where lower(btrim(existing_grape.value)) = lower(cellar_rows.grape)
      ) then cellar_rows.grapes
      else cellar_rows.grapes || jsonb_build_array(cellar_rows.grape)
    end,
    true
  )
end
from cellar_rows
where r.group_id = cellar_rows.group_id and r.kind = cellar_rows.kind and r.id = cellar_rows.id;

create or replace function public.vinklubben_validate_record_links()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  linked_id text;
begin
  if tg_op = 'DELETE' then
    if old.kind = 'event' and (
      exists (select 1 from public.vinklubben_records r where r.group_id=old.group_id and r.kind='activity' and r.data->>'eventId'=old.id)
      or exists (select 1 from public.vinklubben_records r where r.group_id=old.group_id and r.kind='wine' and r.data->>'eventId'=old.id)
    ) then raise exception 'Delete event activities and wines before deleting the event'; end if;
    if old.kind = 'activity' and exists (
      select 1 from public.vinklubben_records r where r.group_id=old.group_id and r.kind='wine' and r.data->>'activityId'=old.id
    ) then raise exception 'Delete or move wines before deleting the activity'; end if;
    if old.kind = 'wine' and exists (
      select 1 from public.vinklubben_records r where r.group_id=old.group_id and r.kind in ('guess','tasting') and r.data->>'wineId'=old.id
    ) then raise exception 'Delete wine guesses and tastings before deleting the wine'; end if;
    return old;
  end if;

  if new.kind in ('profile','guess','tasting') then
    linked_id := nullif(new.data->>'member', '');
    if linked_id is null or not exists (
      select 1 from public.vinklubben_memberships m where m.group_id=new.group_id and m.person_id=linked_id
    ) then raise exception 'Record member must belong to its group'; end if;
  elsif new.kind = 'wine' then
    linked_id := nullif(new.data->>'createdBy', '');
    if linked_id is not null and not exists (
      select 1 from public.vinklubben_memberships m where m.group_id=new.group_id and m.person_id=linked_id
    ) then raise exception 'Wine creator must belong to its group'; end if;
  end if;

  if new.kind = 'event' and new.data ? 'participants' then
    if jsonb_typeof(new.data->'participants') <> 'array' or exists (
      select 1 from jsonb_array_elements_text(new.data->'participants') as participant(person_id)
      where not exists (select 1 from public.vinklubben_memberships m where m.group_id=new.group_id and m.person_id=participant.person_id)
    ) then raise exception 'Event participants must belong to its group'; end if;
  elsif new.kind = 'activity' then
    linked_id := nullif(new.data->>'eventId', '');
    if linked_id is null or not exists (
      select 1 from public.vinklubben_records e where e.group_id=new.group_id and e.kind='event' and e.id=linked_id
    ) then raise exception 'Activity must reference an event in its group'; end if;
    if new.data ? 'pointPlaces' and (
      jsonb_typeof(new.data->'pointPlaces') <> 'object' or exists (
        select 1 from jsonb_object_keys(new.data->'pointPlaces') as member_id(person_id)
        where not exists (select 1 from public.vinklubben_memberships m where m.group_id=new.group_id and m.person_id=member_id.person_id)
      )
    ) then raise exception 'Activity point places must reference group members'; end if;
  elsif new.kind = 'wine' then
    linked_id := nullif(new.data->>'eventId', '');
    if linked_id is not null and not exists (
      select 1 from public.vinklubben_records e where e.group_id=new.group_id and e.kind='event' and e.id=linked_id
    ) then raise exception 'Wine event must belong to its group'; end if;
    linked_id := nullif(new.data->>'activityId', '');
    if linked_id is not null and not exists (
      select 1 from public.vinklubben_records a
      where a.group_id=new.group_id and a.kind='activity' and a.id=linked_id
        and (nullif(new.data->>'eventId','') is null or a.data->>'eventId'=new.data->>'eventId')
    ) then raise exception 'Wine activity must belong to its event and group'; end if;
  elsif new.kind in ('guess','tasting') then
    linked_id := nullif(new.data->>'wineId', '');
    if linked_id is null or not exists (
      select 1 from public.vinklubben_records w where w.group_id=new.group_id and w.kind='wine' and w.id=linked_id
    ) then raise exception 'Guess or tasting must reference a wine in its group'; end if;
  end if;
  return new;
end $$;

drop trigger if exists vinklubben_validate_record_links on public.vinklubben_records;
create trigger vinklubben_validate_record_links
before insert or update or delete on public.vinklubben_records
for each row execute function public.vinklubben_validate_record_links();

commit;
