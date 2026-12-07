-- Run on an existing group-enabled database to add event deletion.
begin;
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
