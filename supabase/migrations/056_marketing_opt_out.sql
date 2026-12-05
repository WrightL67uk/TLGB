-- A business that has asked not to be emailed about other TLGB services. Account and billing emails still go.
alter table businesses add column if not exists marketing_opt_out_at timestamptz;
