create table if not exists apple_identities (
  sub text primary key,
  email text not null,
  name text,
  updated_at timestamptz not null default now()
);

alter table episodes add column if not exists draft boolean not null default false;
