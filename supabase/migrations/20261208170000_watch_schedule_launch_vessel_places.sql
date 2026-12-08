create schema if not exists watch_launch;
revoke all on schema watch_launch from public, anon, authenticated;
create table watch_launch.allocation (
  id integer primary key check (id = 1),
  claimed integer not null check (claimed between 0 and 100),
  closes_at timestamptz not null
);
insert into watch_launch.allocation values (1, 51, '2026-12-15 00:00:00 Europe/Rome');
create table watch_launch.vessel_places (
  vessel_id uuid primary key,
  registered_at timestamptz not null,
  free_until timestamptz not null
);
lock table public.vessels in share row exclusive mode;
insert into watch_launch.vessel_places
select id, created_at, created_at + interval '3 months' from public.vessels
where created_at is not null order by created_at limit 51;

create function watch_launch.reserve_place() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  allocation watch_launch.allocation%rowtype;
  registered timestamptz := clock_timestamp();
begin
  select * into allocation from watch_launch.allocation where id = 1 for update;
  if registered >= allocation.closes_at or allocation.claimed >= 100 then return new; end if;
  insert into watch_launch.vessel_places values (new.id, registered, registered + interval '3 months')
    on conflict do nothing;
  if found then update watch_launch.allocation set claimed = claimed + 1 where id = 1; end if;
  return new;
end;
$$;
revoke all on function watch_launch.reserve_place() from public, anon, authenticated;
create trigger watch_launch_reserve after insert on public.vessels
for each row execute function watch_launch.reserve_place();

create function public.launch_offer_status() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('claimed', claimed, 'capacity', 100, 'closesAt', closes_at,
    'firstWeekVessels', 51) from watch_launch.allocation where id = 1;
$$;
revoke all on function public.launch_offer_status() from public;
grant execute on function public.launch_offer_status() to anon, authenticated;
