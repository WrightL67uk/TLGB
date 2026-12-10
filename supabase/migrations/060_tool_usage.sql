-- Which members use which tools: one row per member, tool and day, with a hit count.
create table if not exists tool_usage (
  business_id uuid not null references businesses(id) on delete cascade,
  tool text not null,
  day date not null default current_date,
  hits int not null default 1,
  primary key (business_id, tool, day)
);
create index if not exists tool_usage_day_idx on tool_usage (day);
alter table tool_usage enable row level security;
