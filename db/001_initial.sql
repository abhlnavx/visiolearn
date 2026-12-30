create schema if not exists visiolearn;

create table if not exists visiolearn.institutions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);
create table if not exists visiolearn.profiles (
  id uuid primary key,
  display_name text not null,
  institution_id uuid references visiolearn.institutions(id),
  created_at timestamptz not null default now()
);
create table if not exists visiolearn.educator_profiles (
  profile_id uuid primary key references visiolearn.profiles(id),
  subject text
);
create table if not exists visiolearn.learner_profiles (
  profile_id uuid primary key references visiolearn.profiles(id),
  study_level text
);
create table if not exists visiolearn.classrooms (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid references visiolearn.institutions(id),
  teacher_id uuid references visiolearn.profiles(id),
  name text not null
);
create table if not exists visiolearn.live_sessions (
  code text primary key,
  classroom_id uuid references visiolearn.classrooms(id),
  title text not null,
  status text not null,
  state jsonb not null,
  revision bigint not null default 1,
  updated_at timestamptz not null default now()
);
create table if not exists visiolearn.topics (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subject text
);
create table if not exists visiolearn.concepts (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid references visiolearn.topics(id),
  description text not null
);
create table if not exists visiolearn.lesson_knowledge (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid references visiolearn.topics(id),
  input text not null,
  level text not null,
  spec jsonb not null,
  created_at timestamptz not null default now()
);
create table if not exists visiolearn.visual_specifications (
  id uuid primary key default gen_random_uuid(),
  session_code text references visiolearn.live_sessions(code),
  topic_id uuid references visiolearn.topics(id),
  title text not null,
  spec jsonb not null,
  created_at timestamptz not null default now(),
  unique(session_code,title)
);
create table if not exists visiolearn.lesson_transcripts (
  session_code text primary key references visiolearn.live_sessions(code),
  content jsonb not null default '[]',
  updated_at timestamptz not null default now()
);
create table if not exists visiolearn.learning_resources (
  id uuid primary key default gen_random_uuid(),
  visual_id uuid unique references visiolearn.visual_specifications(id),
  summary text,
  notes jsonb,
  flashcards jsonb,
  quizzes jsonb
);
create table if not exists visiolearn.lesson_history (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references visiolearn.profiles(id),
  resource_id uuid references visiolearn.learning_resources(id),
  viewed_at timestamptz not null default now()
);
