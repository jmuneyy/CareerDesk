-- The site accepts submissions without an account. Only the project's
-- administrators manage the inbox using the dashboard. The form cannot read it.
create table public.privacy_requests (
  id uuid primary key default gen_random_uuid(),
  submitted_at timestamptz not null default now(),
  topic text not null check (topic in (
    'access', 'correct', 'delete', 'appeal', 'accessibility', 'report', 'support'
  )),
  email text not null check (
    char_length(email) between 3 and 254 and
    email ~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'
  ),
  message text not null check (char_length(btrim(message)) between 1 and 1500 and char_length(message) <= 1500),
  resolved_at timestamptz check (resolved_at >= submitted_at)
);
alter table public.privacy_requests enable row level security;
revoke all on public.privacy_requests from public, anon, authenticated;
grant insert (topic, email, message) on public.privacy_requests to anon;
create policy "Send a request without reading the inbox" on public.privacy_requests
  for insert to anon with check (resolved_at is null and submitted_at = now());
