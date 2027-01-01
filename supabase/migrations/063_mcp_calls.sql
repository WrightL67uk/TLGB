-- Calls to the public AI connector (MCP). One row per tool call. No personal data: only the outward part of a postcode.
create table if not exists mcp_calls (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  tool text not null,
  client text,
  area text,
  results int,
  failed boolean not null default false
);
create index if not exists mcp_calls_created_idx on mcp_calls (created_at desc);
alter table mcp_calls enable row level security;
