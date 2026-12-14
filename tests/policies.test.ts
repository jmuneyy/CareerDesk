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
    create table auth.users(id uuid primary key);
    insert into auth.users values ('${a}'), ('${b}');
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
      .sort())
      await db.exec(readFileSync('supabase/migrations/' + filename, 'utf8'))
    const rows = async (q: string) => (await db.query(q)).rows
    const as = async (user: string) =>
      db.exec(
        `reset role; set role authenticated; select set_config('request.jwt.claim.sub','${user}',false)`,
      )
    await as(a)
    await db.exec(`insert into workspaces(data) values ('{"notes":"private"}'); insert into storage.objects values ('career-exports','${a}/cv.docx');
     insert into portfolio_publications(slug,profile) values ('sample','{"name":"Sample"}') on conflict(owner_id) do update set profile=excluded.profile`)
    assert.equal((await rows('select * from workspaces')).length, 1)
    await db.exec(
      `update workspaces set data='{"notes":"new private draft"}', revision=2 where revision=1`,
    )
    assert.equal((await rows('update workspaces set revision=3 where revision=1 returning *')).length, 0)
    await assert.rejects(db.exec(`update portfolio_publications set profile='{"notes":"private"}'`))
    await as(b)
    for (const table of ['workspaces', 'storage.objects', 'portfolio_publications'])
      assert.deepEqual(await rows('select * from ' + table), [])
    await assert.rejects(db.exec(`insert into workspaces(owner_id,data) values ('${a}','{}')`))
    await assert.rejects(db.exec(`insert into storage.objects values ('career-exports','${a}/cv.docx')`))
    assert.deepEqual(await rows('delete from portfolio_publications returning *'), [])
    await db.exec('reset role; set role anon')
    await assert.rejects(db.exec('select * from workspaces'))
    assert.deepEqual(await rows('select * from storage.objects'), [])
    await assert.rejects(db.exec('select owner_id from portfolio_publications'))
    assert.deepEqual(await rows('select profile from portfolio_publications'), [
      { profile: { name: 'Sample' } },
    ])
    await as(a)
    await db.exec('delete from portfolio_publications; reset role; set role anon')
    assert.deepEqual(await rows('select slug from portfolio_publications'), [])
  } finally {
    await db.close()
  }
})
