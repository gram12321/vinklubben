-- Fresh database setup only. Choose this OR person_groups_migration.sql, never both.
-- Existing installs use the migration; new installs use this file.
-- All shared data remains publicly readable and writable under the current anonymous model.
begin;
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


create table public.vinklubben_records (
  group_id text not null references public.vinklubben_groups(id),
  kind text not null check (kind in ('event','activity','wine','guess','tasting','cellar','profile')),
  id text not null check (length(id) between 1 and 200),
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  primary key (group_id,kind,id)
);
alter table public.vinklubben_records enable row level security;
grant select on public.vinklubben_records to anon, authenticated;
create policy "Anyone can view trip records" on public.vinklubben_records for select to anon, authenticated using (true);
insert into public.vinklubben_people(id,name) values ('lars','Lars'),('kong-c','Kong C'),('steffensen','Steffensen'),('gram','Gram');
insert into public.vinklubben_groups(id,name) values ('vinklubben','Vinklubben LKGS');
insert into public.vinklubben_memberships(group_id,person_id) select 'vinklubben', id from public.vinklubben_people;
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
