-- Why members leave. One row per cancellation: from the page shown before cancelling, or noted from Stripe.
create table if not exists cancellation_feedback (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references businesses(id) on delete set null,
  business_name text,
  subscription_id text,
  source text not null default 'form' check (source in ('form', 'stripe')),
  reason text not null default 'not_given',
  detail text,
  would_return text,
  created_at timestamptz not null default now()
);
create index if not exists cancellation_feedback_created_idx on cancellation_feedback (created_at desc);
create index if not exists cancellation_feedback_sub_idx on cancellation_feedback (subscription_id);
alter table cancellation_feedback enable row level security;
