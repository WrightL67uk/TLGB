-- Who a tender alert was sent to, so admin can see it (before this only the count was kept).
create table if not exists contractor_job_recipients (
  job_id uuid not null references contractor_jobs(id) on delete cascade,
  business_id uuid not null references businesses(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (job_id, business_id)
);
create index if not exists contractor_job_recipients_business_idx on contractor_job_recipients (business_id);
alter table contractor_job_recipients enable row level security;
