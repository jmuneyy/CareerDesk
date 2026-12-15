import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'

test('RLS isolates desks and private exports. Only the published snapshot is public.', async () => {
  const a = '11111111-1111-4111-a111-111111111111',
    b = '22222222-2222-4222-a222-222222222222'
  const db = new PGlite()
  try {
    await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create schema storage;
    create table auth.users(
      id uuid primary key, email text, invited_at timestamptz,
      email_confirmed_at timestamptz, deleted_at timestamptz
    );
    insert into auth.users values
      ('${a}','a@example.test',now(),now(),null),
      ('${b}','b@example.test',now(),now(),null),
      ('33333333-3333-4333-a333-333333333333','other@example.test',null,now(),null);
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
    create table storage.buckets(id text, name text, public boolean, file_size_limit integer, allowed_mime_types text[]);
    create table storage.objects(bucket_id text,name text);
    create function storage.foldername(text) returns text[] language sql immutable as $$select string_to_array($1,'/')$$;
    alter table storage.objects enable row level security;
    grant usage on schema auth, storage to authenticated,anon;
    grant all on storage.objects to authenticated,anon;
  `)
    for (const filename of readdirSync('supabase/migrations')
      .filter((f) => f.endsWith('.sql'))
      .sort()) {
      // Simulate an existing member before upgrading the agreement format.
      if (filename.endsWith('_activation_terms_v2.sql')) {
        await db.exec(`
          insert into auth.users values ('55555555-5555-4555-a555-555555555555','legacy@example.test',now(),now(),null);
          insert into workspace_agreements(user_id,adult,terms_version,accepted_at)
            values ('55555555-5555-4555-a555-555555555555',true,'2026-12-14','2026-12-14T23:00:00Z');`)
      }
      await db.exec(readFileSync('supabase/migrations/' + filename, 'utf8'))
    }
    const rows = async (q: string) => (await db.query(q)).rows
    const as = async (user: string) =>
      db.exec(
        `reset role; set role authenticated; select set_config('request.jwt.claim.sub','${user}',false)`,
      )
    const third = '33333333-3333-4333-a333-333333333333'
    const invited = '44444444-4444-4444-a444-444444444444'
    const agree = (id: string) =>
      db.exec(`insert into workspace_agreements(user_id,minimum_age,terms_version) values ('${id}',16,'2026-12-14-v2')`)
    await as('55555555-5555-4555-a555-555555555555')
    assert.deepEqual(await rows(`select adult, minimum_age, terms_version,
      accepted_at = '2026-12-14T23:00:00Z'::timestamptz as preserved from workspace_agreements`), [
      { adult: true, minimum_age: null, terms_version: '2026-12-14', preserved: true },
    ])
    await db.exec(`insert into workspaces(data) values ('{"old":true}'); reset role;`)
    await db.exec(`insert into auth.users(id,email,invited_at) values ('${invited}','invite@example.test',now())`)
    await as(invited)
    await assert.rejects(agree(invited))
    await as(third)
    await assert.rejects(agree(third))
    await as(a)
    await assert.rejects(agree(b))
    await assert.rejects(db.exec(`insert into workspace_agreements(user_id,adult,terms_version) values ('${a}',true,'2026-12-14')`))
    await assert.rejects(db.exec(`insert into workspace_agreements(user_id,terms_version) values ('${a}','2026-12-14-v2')`))
    await assert.rejects(db.exec(`insert into workspace_agreements(user_id,minimum_age,terms_version) values ('${a}',15,'2026-12-14-v2')`))
    await assert.rejects(db.exec(`insert into workspaces(data) values ('{}')`))
    await assert.rejects(db.exec(`insert into portfolio_publications(slug,profile) values ('abc','{}')`))
    await assert.rejects(db.exec(`insert into storage.objects values ('career-exports','${a}/my.docx')`))
    await agree(a)
    assert.deepEqual(await rows('select minimum_age, adult, terms_version from workspace_agreements'), [
      { minimum_age: 16, adult: null, terms_version: '2026-12-14-v2' },
    ])
    await assert.rejects(db.exec('delete from workspace_agreements'))
    await db.exec(`insert into workspaces(data) values ('{"notes":"private"}'); insert into storage.objects values ('career-exports','${a}/cv.docx');
     insert into portfolio_publications(slug,profile) values ('sample','{"name":"Sample"}') on conflict(owner_id) do update set profile=excluded.profile`)
    assert.equal((await rows('select * from workspaces')).length, 1)
    await db.exec(
      `update workspaces set data='{"notes":"new private draft"}', revision=2 where revision=1`,
    )
    assert.equal((await rows('update workspaces set revision=3 where revision=1 returning *')).length, 0)
    await assert.rejects(db.exec(`update portfolio_publications set profile='{"notes":"private"}'`))
    await as(b)
    // A's accepted agreement cannot activate B's workspace, storage or publishing.
    await assert.rejects(db.exec(`insert into workspaces(data) values ('{}')`))
    await assert.rejects(db.exec(`insert into portfolio_publications(slug,profile) values ('b-unaccepted','{}')`))
    await assert.rejects(db.exec(`insert into storage.objects values ('career-exports','${b}/pending.docx')`))
    assert.deepEqual(await rows('select * from workspace_agreements'), [])
    await agree(b)
    for (const table of ['workspaces', 'storage.objects', 'portfolio_publications'])
      assert.deepEqual(await rows('select * from ' + table), [])
    await assert.rejects(db.exec(`insert into workspaces(owner_id,data) values ('${a}','{}')`))
    await assert.rejects(db.exec(`insert into storage.objects values ('career-exports','${a}/cv.docx')`))
    assert.deepEqual(await rows('delete from portfolio_publications returning *'), [])
    await db.exec('reset role; set role anon')
    await assert.rejects(db.exec('select * from workspace_agreements'))
    await assert.rejects(db.exec('select * from workspaces'))
    assert.deepEqual(await rows('select * from storage.objects'), [])
    await assert.rejects(db.exec('select owner_id from portfolio_publications'))
    assert.deepEqual(await rows('select profile from portfolio_publications'), [
      { profile: { name: 'Sample' } },
    ])
    const sendRequest = "insert into privacy_requests(topic, email, message) values ('access','user@example.test','Please send my records')"
    await db.exec(sendRequest)
    await assert.rejects(db.exec("insert into privacy_requests(topic, email, message) values ('invalid','x','')"))
    await assert.rejects(db.exec("insert into privacy_requests(topic, email, message, resolved_at) values ('access','user@example.test','test',now())"))
    for (const query of ['select * from privacy_requests','update privacy_requests set message=\'x\'', 'delete from privacy_requests'])
      await assert.rejects(db.exec(query))
    await as(a)
    await assert.rejects(db.exec(sendRequest))
    await assert.rejects(db.exec('select * from privacy_requests'))
    await db.exec('delete from portfolio_publications; reset role; set role anon')
    assert.deepEqual(await rows('select slug from portfolio_publications'), [])
  } finally {
    await db.close()
  }
})
