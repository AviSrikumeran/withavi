-- Append-only event log. Rows are inserted, never updated.
-- Derived views are rebuilt from this table.

create extension if not exists vector;

create table if not exists events (
  id text primary key,
  ts timestamptz not null,
  kind text not null,
  entity_id text,
  parent_id text,
  actor text not null,
  schema_version int not null,
  content_hash text not null,
  provenance jsonb not null default '{}'::jsonb,
  payload jsonb not null,
  constraint events_no_raw_post_text check (
    not (payload ? 'text' or payload ? 'fullText' or payload ? 'postText' or payload ? 'rawText')
  )
);

create index if not exists events_kind_ts on events (kind, ts);

alter table events enable row level security;

create policy events_public_read on events
  for select
  to anon, authenticated
  using (true);

create table if not exists note_embeddings (
  entity_id text primary key,
  model text not null,
  embedding vector(32) not null,
  source_hash text not null
);

alter table note_embeddings enable row level security;

create policy note_embeddings_public_read on note_embeddings
  for select
  to anon, authenticated
  using (true);
