-- Did the member take the "stay for half price" offer shown after the cancel survey?
alter table cancellation_feedback add column if not exists accepted_offer boolean not null default false;
alter table cancellation_feedback add column if not exists offer_shown boolean not null default false;
