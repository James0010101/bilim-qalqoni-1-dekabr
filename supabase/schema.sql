-- Run this in Supabase SQL Editor (Project -> SQL Editor -> New query)

create table if not exists public.results (
  id bigserial primary key,
  first_name text not null,
  last_name text not null,
  classroom text not null,
  score integer not null check (score >= 0 and score <= 15),
  total integer not null default 15,
  percent integer not null check (percent >= 0 and percent <= 100),
  created_at timestamptz not null default now()
);

create index if not exists results_classroom_idx on public.results (classroom);
create index if not exists results_created_at_idx on public.results (created_at desc);

