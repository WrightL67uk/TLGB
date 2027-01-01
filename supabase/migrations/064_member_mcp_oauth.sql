-- Sign-in for the member-only AI connector (OAuth). Only hashes of codes and tokens are stored.
create table if not exists oauth_clients (
  client_id text primary key,
  client_name text not null,
  redirect_uris text[] not null,
  created_at timestamptz not null default now()
);
create table if not exists oauth_requests (
  id text primary key,
  client_id text not null references oauth_clients(client_id) on delete cascade,
  redirect_uri text not null,
  state text,
  code_challenge text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create table if not exists oauth_codes (
  code_hash text primary key,
  client_id text not null references oauth_clients(client_id) on delete cascade,
  email text not null,
  redirect_uri text not null,
  code_challenge text not null,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists oauth_tokens (
  id bigint generated always as identity primary key,
  access_hash text not null unique,
  refresh_hash text not null unique,
  client_id text not null references oauth_clients(client_id) on delete cascade,
  email text not null,
  access_expires_at timestamptz not null,
  refresh_expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists oauth_tokens_email_idx on oauth_tokens (email);
alter table oauth_clients enable row level security;
alter table oauth_requests enable row level security;
alter table oauth_codes enable row level security;
alter table oauth_tokens enable row level security;
