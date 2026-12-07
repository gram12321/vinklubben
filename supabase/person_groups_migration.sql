-- Existing database only. Do not run after schema.sql; choose one setup path.\n-- One-time migration from the original single-club model. Run as one transaction.
-- Review conflicts and back up shared records and profile photos before applying.
begin;
lock table public.vinklubben_records in access exclusive mode;

create table public.vinklubben_people (
  id text primary key check (id ~ '^[a-z0-9-]{1,80}$'),
  name text not null check (length(btrim(name)) between 1 and 100)
);
create table public.vinklubben_groups (
  id text primary key check (id ~ '^[a-z0-9-]{1,80}$'),
  name text not null check (length(btrim(name)) between 1 and 100)
);
create table public.vinklubben_memberships (
  group_id text not null references public.vinklubben_groups(id),
  person_id text not null references public.vinklubben_people(id),
  primary key (group_id, person_id)
);

create temporary table member_id_map (old_name text primary key, person_id text not null) on commit drop;
insert into member_id_map values ('Lars','lars'), ('Jonathan','kong-c'), ('Kong C','kong-c'), ('Steffensen','steffensen'), ('Gram','gram');

do $$
begin
  if to_regclass('storage.objects') is not null and exists (select 1 from storage.objects old_photo where old_photo.bucket_id='member-profiles' and old_photo.name like 'jonathan/%' and not exists (select 1 from storage.objects new_photo where new_photo.bucket_id=old_photo.bucket_id and new_photo.name='kong-c/' || split_part(old_photo.name, '/', 2))) then
    raise exception 'Copy existing jonathan profile photos to kong-c before migration';
  end if;
  if exists (select 1 from public.vinklubben_records r where r.kind = 'profile' and not exists (select 1 from member_id_map m where m.old_name = r.data->>'member'))
    or exists (select 1 from public.vinklubben_records r where r.kind in ('guess','tasting') and not exists (select 1 from member_id_map m where m.old_name = r.data->>'member'))
    or exists (select 1 from public.vinklubben_records r where r.kind = 'wine' and nullif(r.data->>'createdBy','') is not null and not exists (select 1 from member_id_map m where m.old_name = r.data->>'createdBy'))
    or exists (select 1 from public.vinklubben_records r cross join lateral jsonb_array_elements_text(coalesce(r.data->'participants', '[]'::jsonb)) p where r.kind = 'event' and not exists (select 1 from member_id_map m where m.old_name = p.value))
    or exists (select 1 from public.vinklubben_records r cross join lateral jsonb_object_keys(coalesce(r.data->'pointPlaces', '{}'::jsonb)) p where r.kind = 'activity' and not exists (select 1 from member_id_map m where m.old_name = p))
  then raise exception 'Unknown existing member: migration stopped without changing records'; end if;
  if exists (select m.person_id from public.vinklubben_records r join member_id_map m on m.old_name = r.data->>'member' where r.kind = 'profile' group by m.person_id having count(*) > 1)
    or exists (select 1 from public.vinklubben_records r where r.kind='activity' and r.data->'pointPlaces' ? 'Jonathan' and r.data->'pointPlaces' ? 'Kong C')
    or exists (select r.kind, r.data->>'wineId', m.person_id from public.vinklubben_records r join member_id_map m on m.old_name = r.data->>'member' where r.kind in ('guess','tasting') group by r.kind, r.data->>'wineId', m.person_id having count(*) > 1)
  then raise exception 'Conflicting records for the same person: migration stopped'; end if;
end $$;

insert into public.vinklubben_people(id,name)
select v.id, coalesce((select nullif(case when m.person_id='kong-c' and btrim(r.data->>'name')='Jonathan' then 'Kong C' else btrim(r.data->>'name') end,'') from public.vinklubben_records r join member_id_map m on m.old_name = r.data->>'member' where r.kind = 'profile' and m.person_id = v.id limit 1), v.name)
from (values ('lars','Lars'),('kong-c','Kong C'),('steffensen','Steffensen'),('gram','Gram')) v(id,name);
insert into public.vinklubben_groups values ('vinklubben','Vinklubben LKGS');
insert into public.vinklubben_memberships select 'vinklubben', id from public.vinklubben_people;

alter table public.vinklubben_records add column group_id text not null default 'vinklubben' references public.vinklubben_groups(id);
alter table public.vinklubben_records alter column group_id drop default;
alter table public.vinklubben_records drop constraint vinklubben_records_pkey;
alter table public.vinklubben_records add primary key (group_id,kind,id);

update public.vinklubben_records r set data = jsonb_set(r.data, '{participants}', coalesce((select jsonb_agg(m.person_id order by e.ord) from jsonb_array_elements_text(r.data->'participants') with ordinality e(name,ord) join member_id_map m on m.old_name=e.name), '[]'::jsonb)) where kind='event' and data ? 'participants';
update public.vinklubben_records r set data = jsonb_set(r.data, '{pointPlaces}', coalesce((select jsonb_object_agg(m.person_id, e.value) from jsonb_each(r.data->'pointPlaces') e join member_id_map m on m.old_name=e.key), '{}'::jsonb)) where kind='activity' and data ? 'pointPlaces';
update public.vinklubben_records r set data = jsonb_set(r.data, '{createdBy}', to_jsonb(m.person_id)) from member_id_map m where r.kind='wine' and r.data->>'createdBy'=m.old_name;
update public.vinklubben_records r set id = (r.data->>'wineId') || ':' || m.person_id, data = jsonb_set(r.data, '{member}', to_jsonb(m.person_id)) from member_id_map m where r.kind in ('guess','tasting') and r.data->>'member'=m.old_name;
update public.vinklubben_records r set id=m.person_id, data=jsonb_set(r.data, '{member}', to_jsonb(m.person_id)) from member_id_map m where r.kind='profile' and r.data->>'member'=m.old_name;

alter table public.vinklubben_people enable row level security;
alter table public.vinklubben_groups enable row level security;
alter table public.vinklubben_memberships enable row level security;
grant select, insert on public.vinklubben_people to anon, authenticated;
grant update(name) on public.vinklubben_people to anon, authenticated;
grant select on public.vinklubben_groups to anon, authenticated;
grant select, insert on public.vinklubben_memberships to anon, authenticated;
create policy "Public read people" on public.vinklubben_people for select to anon, authenticated using (true);
create policy "Public create people" on public.vinklubben_people for insert to anon, authenticated with check (true);
create policy "Public update people" on public.vinklubben_people for update to anon, authenticated using (true) with check (true);
create policy "Public read groups" on public.vinklubben_groups for select to anon, authenticated using (true);
create policy "Public read memberships" on public.vinklubben_memberships for select to anon, authenticated using (true);
create policy "Public join groups" on public.vinklubben_memberships for insert to anon, authenticated with check (true);
create function public.vinklubben_create_group(p_id text, p_name text, p_person_id text) returns void language plpgsql security definer set search_path='' as $$
begin
  insert into public.vinklubben_groups(id,name) values (p_id,btrim(p_name));
  insert into public.vinklubben_memberships(group_id,person_id) values (p_id,p_person_id);
end $$;
revoke all on function public.vinklubben_create_group(text,text,text) from public;
grant execute on function public.vinklubben_create_group(text,text,text) to anon, authenticated;

drop function public.vinklubben_save_record(text,text,jsonb,jsonb);
create function public.vinklubben_save_record(p_group_id text, p_kind text, p_id text, p_data jsonb, p_expected jsonb) returns boolean language plpgsql security definer set search_path='' as $$
declare changed integer;
begin
  if p_kind not in ('event','activity','wine','guess','tasting','cellar','profile') or length(p_id) not between 1 and 200 or jsonb_typeof(p_data) <> 'object' then raise exception 'Invalid record'; end if;
  if p_expected is null then
    insert into public.vinklubben_records(group_id,kind,id,data) values (p_group_id,p_kind,p_id,p_data) on conflict do nothing;
  else
    update public.vinklubben_records set data=p_data where group_id=p_group_id and kind=p_kind and id=p_id and data=p_expected;
  end if;
  get diagnostics changed = row_count;
  return changed=1;
end $$;
revoke all on function public.vinklubben_save_record(text,text,text,jsonb,jsonb) from public;
grant execute on function public.vinklubben_save_record(text,text,text,jsonb,jsonb) to anon, authenticated;

drop function public.vinklubben_delete_wine(text,text,jsonb);
create function public.vinklubben_delete_wine(p_group_id text,p_id text,p_member text,p_expected jsonb) returns boolean language plpgsql security definer set search_path='' as $$
declare current_data jsonb;
begin
  if p_id is null or length(p_id) not between 1 and 200 or p_expected is null or jsonb_typeof(p_expected) <> 'object' or not exists (select 1 from public.vinklubben_memberships where group_id=p_group_id and person_id=p_member) then raise exception 'Invalid wine deletion'; end if;
  select data into current_data from public.vinklubben_records where group_id=p_group_id and kind='wine' and id=p_id for update;
  if not found or current_data <> p_expected or (nullif(current_data->>'createdBy','') is not null and current_data->>'createdBy' <> p_member) then return false; end if;
  delete from public.vinklubben_records where group_id=p_group_id and kind in ('guess','tasting') and data->>'wineId'=p_id;
  delete from public.vinklubben_records where group_id=p_group_id and kind='wine' and id=p_id;
  return true;
end $$;
revoke all on function public.vinklubben_delete_wine(text,text,text,jsonb) from public;
grant execute on function public.vinklubben_delete_wine(text,text,text,jsonb) to anon, authenticated;
create or replace function public.vinklubben_delete_event(p_group_id text, p_id text, p_member text, p_expected jsonb) returns boolean language plpgsql security definer set search_path='' as $$
declare current_data jsonb;
begin
  if p_id is null or length(p_id) not between 1 and 200 or p_expected is null or jsonb_typeof(p_expected) <> 'object' or not exists (select 1 from public.vinklubben_memberships where group_id=p_group_id and person_id=p_member) then raise exception 'Invalid event deletion'; end if;
  select data into current_data from public.vinklubben_records where group_id=p_group_id and kind='event' and id=p_id for update;
  if not found or current_data <> p_expected then return false; end if;
  delete from public.vinklubben_records where group_id=p_group_id and kind in ('guess','tasting') and data->>'wineId' in (select id from public.vinklubben_records where group_id=p_group_id and kind='wine' and data->>'eventId'=p_id);
  delete from public.vinklubben_records where group_id=p_group_id and kind in ('activity','wine') and data->>'eventId'=p_id;
  delete from public.vinklubben_records where group_id=p_group_id and kind='event' and id=p_id;
  return true;
end $$;
revoke all on function public.vinklubben_delete_event(text,text,text,jsonb) from public;
grant execute on function public.vinklubben_delete_event(text,text,text,jsonb) to anon, authenticated;
create function public.vinklubben_validate_record_links() returns trigger language plpgsql set search_path='' as $$
declare linked_id text;
begin
  if tg_op='DELETE' then
    if old.kind='event' and (exists(select 1 from public.vinklubben_records r where r.group_id=old.group_id and r.kind='activity' and r.data->>'eventId'=old.id) or exists(select 1 from public.vinklubben_records r where r.group_id=old.group_id and r.kind='wine' and r.data->>'eventId'=old.id)) then raise exception 'Delete event activities and wines before deleting the event'; end if;
    if old.kind='activity' and exists(select 1 from public.vinklubben_records r where r.group_id=old.group_id and r.kind='wine' and r.data->>'activityId'=old.id) then raise exception 'Delete or move wines before deleting the activity'; end if;
    if old.kind='wine' and exists(select 1 from public.vinklubben_records r where r.group_id=old.group_id and r.kind in ('guess','tasting') and r.data->>'wineId'=old.id) then raise exception 'Delete wine guesses and tastings before deleting the wine'; end if;
    return old;
  end if;
  if new.kind in ('profile','guess','tasting') then
    linked_id:=nullif(new.data->>'member','');
    if linked_id is null or not exists(select 1 from public.vinklubben_memberships m where m.group_id=new.group_id and m.person_id=linked_id) then raise exception 'Record member must belong to its group'; end if;
  elsif new.kind='wine' then
    linked_id:=nullif(new.data->>'createdBy','');
    if linked_id is not null and not exists(select 1 from public.vinklubben_memberships m where m.group_id=new.group_id and m.person_id=linked_id) then raise exception 'Wine creator must belong to its group'; end if;
  end if;
  if new.kind='event' and new.data ? 'participants' then
    if jsonb_typeof(new.data->'participants')<>'array' or exists(select 1 from jsonb_array_elements_text(new.data->'participants') as p(person_id) where not exists(select 1 from public.vinklubben_memberships m where m.group_id=new.group_id and m.person_id=p.person_id)) then raise exception 'Event participants must belong to its group'; end if;
  elsif new.kind='activity' then
    linked_id:=nullif(new.data->>'eventId','');
    if linked_id is null or not exists(select 1 from public.vinklubben_records e where e.group_id=new.group_id and e.kind='event' and e.id=linked_id) then raise exception 'Activity must reference an event in its group'; end if;
    if new.data ? 'pointPlaces' and (jsonb_typeof(new.data->'pointPlaces')<>'object' or exists(select 1 from jsonb_object_keys(new.data->'pointPlaces') as p(person_id) where not exists(select 1 from public.vinklubben_memberships m where m.group_id=new.group_id and m.person_id=p.person_id))) then raise exception 'Activity point places must reference group members'; end if;
  elsif new.kind='wine' then
    linked_id:=nullif(new.data->>'eventId','');
    if linked_id is not null and not exists(select 1 from public.vinklubben_records e where e.group_id=new.group_id and e.kind='event' and e.id=linked_id) then raise exception 'Wine event must belong to its group'; end if;
    linked_id:=nullif(new.data->>'activityId','');
    if linked_id is not null and not exists(select 1 from public.vinklubben_records a where a.group_id=new.group_id and a.kind='activity' and a.id=linked_id and (nullif(new.data->>'eventId','') is null or a.data->>'eventId'=new.data->>'eventId')) then raise exception 'Wine activity must belong to its event and group'; end if;
  elsif new.kind in ('guess','tasting') then
    linked_id:=nullif(new.data->>'wineId','');
    if linked_id is null or not exists(select 1 from public.vinklubben_records w where w.group_id=new.group_id and w.kind='wine' and w.id=linked_id) then raise exception 'Guess or tasting must reference a wine in its group'; end if;
  end if;
  return new;
end $$;
create trigger vinklubben_validate_record_links before insert or update or delete on public.vinklubben_records for each row execute function public.vinklubben_validate_record_links();
commit;
