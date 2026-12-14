-- Run ONLY against a new, dedicated VAMPA project. Review before executing.
begin;
create table public.vampa_admins(user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.vampa_admins enable row level security;
revoke all on public.vampa_admins from anon, authenticated;
grant select on public.vampa_admins to authenticated;
create policy admins_read_self on public.vampa_admins for select to authenticated using ((select auth.uid())=user_id);
create table public.vampa_media(id uuid primary key default gen_random_uuid(),group_name text not null check(group_name in ('main-logo','main-background','latest','n00m1','nettta','launch')),kind text not null check(kind in ('image','background')),path text unique not null check(length(path)<250 and path ~ '^[a-z0-9-]+/[a-f0-9-]+\.(png|jpg|webp|gif)$'),alt text not null default '' check(length(alt)<=160),sort_order integer not null default 0,created_at timestamptz not null default now(),check(split_part(path,'/',1)=group_name));
alter table public.vampa_media enable row level security;
revoke all on public.vampa_media from anon,authenticated;
grant select on public.vampa_media to anon,authenticated;
grant insert(group_name,kind,path,alt,sort_order),delete on public.vampa_media to authenticated;
create policy media_read on public.vampa_media for select to anon,authenticated using(true);
create policy media_insert on public.vampa_media for insert to authenticated with check(exists(select 1 from public.vampa_admins where user_id=(select auth.uid())));
create policy media_delete on public.vampa_media for delete to authenticated using(exists(select 1 from public.vampa_admins where user_id=(select auth.uid())));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('vampa-media','vampa-media',true,6291456,array['image/png','image/jpeg','image/webp','image/gif']);
create policy vampa_storage_read on storage.objects for select to authenticated using(bucket_id='vampa-media' and exists(select 1 from public.vampa_admins where user_id=(select auth.uid())));
create policy vampa_storage_insert on storage.objects for insert to authenticated with check(bucket_id='vampa-media' and name ~ '^(main-logo|main-background|latest|n00m1|nettta|launch)/[a-f0-9-]+\.(png|jpg|webp|gif)$' and exists(select 1 from public.vampa_admins where user_id=(select auth.uid())));
create policy vampa_storage_delete on storage.objects for delete to authenticated using(bucket_id='vampa-media' and exists(select 1 from public.vampa_admins where user_id=(select auth.uid())));
create table public.vampa_visits(id uuid primary key default gen_random_uuid(),daily_id uuid not null,session_id uuid not null,section text not null check(section in ('home','latest','n00m1','nettta','launch','archive','artists')),seconds integer not null check(seconds between 1 and 60),created_at timestamptz not null default now(),malta_day date generated always as ((created_at at time zone 'Europe/Malta')::date) stored);
create index vampa_visits_day_idx on public.vampa_visits(malta_day,created_at);
alter table public.vampa_visits enable row level security;
revoke all on public.vampa_visits from anon,authenticated;
grant select on public.vampa_visits to authenticated;
create policy visits_admin_read on public.vampa_visits for select to authenticated using(exists(select 1 from public.vampa_admins where user_id=(select auth.uid())));
-- Analytics ingestion deliberately disabled until abuse prevention is in place.
-- A protected ingestion endpoint should validate consent, section, payload size,
-- enforce rate limits and write only the four permitted fields above.
-- Never grant anonymous SELECT or UPDATE on visits.
commit;
-- Create invited accounts in Auth, disable public signup, then insert their actual UUIDs
-- into vampa_admins using privileged SQL. Do not put credentials in the repository.
-- Schedule deletion of visit rows older than 30 days after retention policy approval.
