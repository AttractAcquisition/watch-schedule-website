create table public.ws_checks (
 id uuid primary key default gen_random_uuid(), created_at timestamptz default now(), vessel text, originals text[], roster jsonb, report jsonb, recipient text, sent_at timestamptz, marketing_opt_in boolean default false
);
create table public.ws_limits (key text primary key, hits int, expires timestamptz);
create table public.ws_stops (key text primary key, token uuid default gen_random_uuid() unique, stopped boolean default false);
alter table public.ws_checks enable row level security;
alter table public.ws_limits enable row level security;
alter table public.ws_stops enable row level security;
revoke all on public.ws_checks,public.ws_limits,public.ws_stops from anon,authenticated,public;
grant all on public.ws_checks,public.ws_limits,public.ws_stops to service_role;
create function public.ws_allow(k text, cap integer, seconds integer) returns boolean language plpgsql set search_path='' as $$
declare n int;
begin
delete from public.ws_limits where expires<now();
insert into public.ws_limits values(k,1,now()+make_interval(secs=>seconds)) on conflict(key) do update set hits=public.ws_limits.hits+1 returning hits into n;
return n<=cap;
end $$;
revoke all on function public.ws_allow(text,integer,integer) from public,anon,authenticated;
grant execute on function public.ws_allow(text,integer,integer) to service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('ws-originals','ws-originals',false,12582912,array['image/jpeg','image/png','image/webp','application/pdf']);
create policy ws_private_files on storage.objects as restrictive for all to anon,authenticated using(bucket_id <> 'ws-originals') with check(bucket_id <> 'ws-originals');