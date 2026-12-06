-- Emails that could not be sent even after retrying, so they show on the admin page instead of vanishing.
create table if not exists email_failures (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  to_email text not null,
  subject text not null,
  category text,
  error text
);
create index if not exists email_failures_created_idx on email_failures (created_at desc);
alter table email_failures enable row level security;
