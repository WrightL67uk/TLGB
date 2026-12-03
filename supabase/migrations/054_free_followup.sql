-- One follow-up email to free listings showing what they missed, and counts of who picks what on the "before you choose free" page.
alter table businesses add column if not exists free_followup_at timestamptz;

create table if not exists plan_choice_events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  event text not null check (event in ('view', 'go', 'free')),
  source text not null check (source in ('join', 'account')),
  business_id uuid
);
create index if not exists plan_choice_events_created_idx on plan_choice_events (created_at);
alter table plan_choice_events enable row level security;
