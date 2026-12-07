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
insert into public.vinklubben_groups(id,name) values ('vinklubben','Vinklubben');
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
commit;
