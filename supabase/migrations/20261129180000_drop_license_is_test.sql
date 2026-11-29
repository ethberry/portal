-- The license protocol no longer has a test flag (ethberry/license-packages#359), so the column is not read any more.
-- Apply only after the code that stopped reading it (portal #172) is in production.
alter table public.license
  drop column is_test;
