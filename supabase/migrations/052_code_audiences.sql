-- Discount codes can say who they work for: trade members, suppliers, recruitment agencies.
-- Codes that already exist keep working as they do today: trades, plus suppliers and agencies unless the code sets a monthly price.
do $$ begin
  if not exists (select 1 from information_schema.columns where table_name = 'discount_codes' and column_name = 'applies_trades') then
    alter table discount_codes add column applies_trades boolean not null default true;
    alter table discount_codes add column applies_suppliers boolean not null default false;
    alter table discount_codes add column applies_recruiters boolean not null default false;
    update discount_codes set applies_suppliers = (kind <> 'price'), applies_recruiters = (kind <> 'price');
  end if;
end $$;

-- The code an agency arrived with (from a shared link) or typed on its plan page, applied when it pays.
alter table agencies add column if not exists signup_code text;
-- Which agency used a code (suppliers already have supplier_id).
alter table discount_redemptions add column if not exists agency_id uuid references agencies(id) on delete set null;
select count(*) as codes from discount_codes;
