-- Optional semantic lesson cache for 1536-dimensional embeddings.
create schema if not exists extensions;
create extension if not exists vector with schema extensions;
create table if not exists visiolearn.lesson_embeddings (
  id uuid primary key default gen_random_uuid(),
  level text not null,
  embedding extensions.vector(1536) not null,
  spec jsonb not null,
  created_at timestamptz not null default now()
);
