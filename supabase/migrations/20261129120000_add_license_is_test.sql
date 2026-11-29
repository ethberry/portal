-- Marks a license as a test license. The v2 answer of /api/license signs this flag as `test`, and clients accept a
-- pre-fetched answer (one live request per CI run) only when it is true. Every existing license stays a production one.
alter table public.license
  add column is_test boolean not null default false;
