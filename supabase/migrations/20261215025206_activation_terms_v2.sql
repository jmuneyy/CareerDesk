-- Keep each prior agreement as originally recorded. The new column is the
-- age threshold in the terms that the member acknowledges, never their age.
alter table public.workspace_agreements
  add column minimum_age smallint,
  alter column adult drop not null,
  drop constraint workspace_agreements_adult_check,
  drop constraint workspace_agreements_terms_version_check,
  add constraint workspace_agreements_version_check check (
    (terms_version = '2026-12-14' and adult is true and minimum_age is null)
    or
    (terms_version = '2026-12-14-v2' and adult is null
      and minimum_age is not null and minimum_age = 16)
  );

-- Retain the same invitation, owner and read policies. Only the new
-- agreement may be created through the application after this migration.
revoke insert (adult) on public.workspace_agreements from authenticated;
grant insert (minimum_age) on public.workspace_agreements to authenticated;
alter policy "Invited adults accept once" on public.workspace_agreements
  rename to "Invited members accept on activation";
