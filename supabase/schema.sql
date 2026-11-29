-- Shared Vinklubben records. Identity selection is deliberately not authentication.
create table if not exists public.vinklubben_records (
  kind text not null check (kind in ('event', 'place', 'wine', 'guess', 'tasting', 'cellar')),
  id text not null check (length(id) between 1 and 200),
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  primary key (kind, id)
);
-- Replace the original kind constraint when applying this schema to an existing project.
alter table public.vinklubben_records drop constraint if exists vinklubben_records_kind_check;
alter table public.vinklubben_records add constraint vinklubben_records_kind_check
  check (kind in ('event', 'place', 'wine', 'guess', 'tasting', 'cellar'));
alter table public.vinklubben_records enable row level security;
revoke all on public.vinklubben_records from anon, authenticated;
grant select on public.vinklubben_records to anon, authenticated;
create policy "Anyone can view trip records" on public.vinklubben_records for select to anon, authenticated using (true);

-- Compare the original value before each write, so stale forms cannot silently
-- replace another phone's changes. The function is atomic for each record.
create or replace function public.vinklubben_save_record(p_kind text, p_id text, p_data jsonb, p_expected jsonb)
returns boolean language plpgsql security definer set search_path = '' as $$
declare changed integer;
begin
  if p_kind not in ('event', 'place', 'wine', 'guess', 'tasting', 'cellar') or p_id is null or length(p_id) not between 1 and 200 or p_data is null or jsonb_typeof(p_data) <> 'object' then
    raise exception 'Invalid record';
  end if;
  if p_expected is null then
    insert into public.vinklubben_records(kind, id, data) values (p_kind, p_id, p_data) on conflict do nothing;
  else
    update public.vinklubben_records set data = p_data where kind = p_kind and id = p_id and data = p_expected;
  end if;
  get diagnostics changed = row_count;
  return changed = 1;
end;
$$;
revoke all on function public.vinklubben_save_record(text, text, jsonb, jsonb) from public;
grant execute on function public.vinklubben_save_record(text, text, jsonb, jsonb) to anon, authenticated;
