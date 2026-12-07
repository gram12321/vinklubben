-- Records the beginning of ordered Supabase migration tracking for the existing project.
-- Empty databases still use ../schema.sql, then apply subsequent migrations.
do $$
begin
  if to_regclass('public.vinklubben_people') is null
    or to_regclass('public.vinklubben_groups') is null
    or to_regclass('public.vinklubben_memberships') is null
    or to_regclass('public.vinklubben_records') is null then
    raise exception 'Existing Vinklubben schema is incomplete; apply the documented setup before this baseline';
  end if;
  if not exists (
    select 1 from information_schema.columns
    where table_schema='public' and table_name='vinklubben_records' and column_name='group_id'
  ) then
    raise exception 'Vinklubben records are not group-scoped; use the existing-data migration first';
  end if;
end $$;
