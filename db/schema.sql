-- run this once on your database (supabase: sql editor, paste, run)
-- its fine to run it again after an update, it only adds what is missing

create table if not exists walls (
  owner_id bigint primary key,        -- github user id
  login text,                         -- null when somebody else took the name over
  theme text not null default 'sticky',
  created_at timestamptz not null default now()
);

-- the free "sign here" spot at the end of the wall
alter table walls add column if not exists sign_here boolean not null default true;

create unique index if not exists walls_login on walls (lower(login));

create table if not exists signatures (
  owner_id bigint not null references walls (owner_id) on delete cascade,
  signer_id bigint not null,
  signer_login text not null,
  strokes jsonb not null,             -- [[x, y, x, y, ...], ...]
  status text not null default 'waiting' check (status in ('waiting', 'shown', 'hidden')),
  signed_at timestamptz not null default now(),
  primary key (owner_id, signer_id)
);

create index if not exists signatures_wall on signatures (owner_id, status, signed_at desc);
create index if not exists signatures_signer on signatures (signer_id, signed_at);

-- supabase opens every public table to the browser unless this is on.
-- no policies on purpose, only the server reads and writes
alter table walls enable row level security;
alter table signatures enable row level security;
