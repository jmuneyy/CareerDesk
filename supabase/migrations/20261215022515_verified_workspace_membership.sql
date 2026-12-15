-- Add restrictions to existing owner policies. Supabase Auth stays managed by
-- the provider. Disable public signups in its dashboard before sending invites.
create schema if not exists roletrail_private;
revoke all on schema roletrail_private from public, anon, authenticated;

-- No birth date. A single immutable record captures the first adult affirmation
-- and the terms shown when an invited account activates.
create table public.workspace_agreements (
  user_id uuid primary key references auth.users(id) on delete cascade,
  adult boolean not null check (adult is true),
  terms_version text not null check (terms_version = '2026-12-14'),
  accepted_at timestamptz not null default now()
);
alter table public.workspace_agreements enable row level security;
revoke all on public.workspace_agreements from public, anon, authenticated;
grant select, insert (user_id, adult, terms_version) on public.workspace_agreements to authenticated;

-- Scope the read of managed Auth data to the requesting account. This also
-- covers installations where user rows existed before the invite restriction.
create function roletrail_private.has_verified_invite()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from auth.users u
    where u.id = (select auth.uid()) and u.invited_at is not null
      and u.email_confirmed_at is not null and u.deleted_at is null
  )
$$;
revoke all on function roletrail_private.has_verified_invite() from public, anon, authenticated;
grant usage on schema roletrail_private to authenticated;
grant execute on function roletrail_private.has_verified_invite() to authenticated;

create policy "Read own confirmed agreement" on public.workspace_agreements
  for select to authenticated using (
    user_id = (select auth.uid()) and (select roletrail_private.has_verified_invite())
  );
create policy "Invited adults accept once" on public.workspace_agreements
  for insert to authenticated with check (
    user_id = (select auth.uid()) and (select roletrail_private.has_verified_invite())
  );

-- These policies can only narrow the existing owner permissions. They grant
-- no table privileges. Each check requires the current caller's own agreement.
create policy "Active membership for desk" on public.workspaces as restrictive
  for all to authenticated
  using (workspaces.owner_id = (select auth.uid()) and exists (
    select 1 from public.workspace_agreements a
    where a.user_id = (select auth.uid()) and a.user_id = workspaces.owner_id
  ))
  with check (workspaces.owner_id = (select auth.uid()) and exists (
    select 1 from public.workspace_agreements a
    where a.user_id = (select auth.uid()) and a.user_id = workspaces.owner_id
  ));
create policy "Active membership for publishing" on public.portfolio_publications as restrictive
  for all to authenticated
  using (portfolio_publications.owner_id = (select auth.uid()) and exists (
    select 1 from public.workspace_agreements a
    where a.user_id = (select auth.uid()) and a.user_id = portfolio_publications.owner_id
  ))
  with check (portfolio_publications.owner_id = (select auth.uid()) and exists (
    select 1 from public.workspace_agreements a
    where a.user_id = (select auth.uid()) and a.user_id = portfolio_publications.owner_id
  ));
create policy "Active membership for exports" on storage.objects as restrictive
  for all to authenticated
  using (bucket_id <> 'career-exports' or (
    (storage.foldername(name))[1] = (select auth.uid())::text and exists (
      select 1 from public.workspace_agreements a
      where a.user_id = (select auth.uid())
        and a.user_id::text = (storage.foldername(objects.name))[1]
    )
  ))
  with check (bucket_id <> 'career-exports' or (
    (storage.foldername(name))[1] = (select auth.uid())::text and exists (
      select 1 from public.workspace_agreements a
      where a.user_id = (select auth.uid())
        and a.user_id::text = (storage.foldername(objects.name))[1]
    )
  ));
