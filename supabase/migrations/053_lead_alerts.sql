-- Optional emails to paying members about new public tenders that match their trades and area.
-- Off by default: a member turns it on from their listing page.
alter table businesses add column if not exists lead_alerts boolean not null default false;
alter table businesses add column if not exists lead_alerts_at timestamptz;
