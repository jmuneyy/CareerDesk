-- One atomic, owner-scoped document per desk. Optimistic revision checks prevent
-- stale devices from replacing newer edits. Publications have a separate lifecycle.
create table public.workspaces (
  owner_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  revision integer not null default 1 check (revision > 0),
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 3500000)
);
alter table public.workspaces enable row level security;
revoke all on public.workspaces from public, anon, authenticated;
grant select, insert, update (data, revision) on public.workspaces to authenticated;
create policy "Owner reads their workspace" on public.workspaces for select to authenticated
  using ((select auth.uid()) = owner_id);
create policy "Owner creates their workspace" on public.workspaces for insert to authenticated
  with check ((select auth.uid()) = owner_id);
create policy "Owner edits their workspace" on public.workspaces for update to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);

create table public.portfolio_publications (
  owner_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,46}[a-z0-9]$' and slug <> 'demo'),
  profile jsonb not null check (
    jsonb_typeof(profile) = 'object' and
    profile - array['name','headline','location','about','email','linkedin','website','skills','projects']::text[] = '{}'::jsonb and
    octet_length(profile::text) < 100000
  ),
  published_at timestamptz not null default now()
);
alter table public.portfolio_publications enable row level security;
revoke all on public.portfolio_publications from public, anon, authenticated;
-- Only the anonymous, cookie-free portfolio reader gets the public projection.
grant select (slug,profile,published_at) on public.portfolio_publications to anon;
grant select, insert, update, delete on public.portfolio_publications to authenticated;
create policy "Visitors see published snapshots" on public.portfolio_publications for select to anon using (true);
create policy "Owner manages their publication" on public.portfolio_publications for all to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('career-exports','career-exports',false,2097152,array['application/vnd.openxmlformats-officedocument.wordprocessingml.document','text/plain']);

create policy "Owner reads exports" on storage.objects for select to authenticated using
  (bucket_id = 'career-exports' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Owner creates exports" on storage.objects for insert to authenticated with check
  (bucket_id = 'career-exports' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Owner deletes exports" on storage.objects for delete to authenticated using
  (bucket_id = 'career-exports' and (storage.foldername(name))[1] = (select auth.uid())::text);
