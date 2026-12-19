-- ImpactMap: Complete Supabase Schema, RLS Policies, Indexes, and Views
-- Run this entire script in the Supabase SQL Editor.

-- ============================================================================
-- 1. TABLES
-- ============================================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  org_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.uploads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  filename text not null,
  kind text not null check (kind in ('records', 'regions')),
  total_rows int not null default 0 check (total_rows >= 0),
  valid_rows int not null default 0 check (valid_rows >= 0),
  rejected_rows int not null default 0 check (rejected_rows >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  upload_id uuid not null references public.uploads(id) on delete cascade,
  region text not null,
  service_date date not null,
  beneficiaries int not null check (beneficiaries >= 0),
  service_type text,
  cost numeric check (cost >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.rejected_rows (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  upload_id uuid not null references public.uploads(id) on delete cascade,
  row_number int not null,
  raw jsonb not null,
  reason text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.regions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  upload_id uuid references public.uploads(id) on delete cascade,
  name text not null,
  lat double precision check (lat between -90 and 90),
  lng double precision check (lng between -180 and 180),
  population int check (population > 0),
  population_source text,
  population_date date,
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

-- ============================================================================
-- 2. PROFILE AUTO-CREATION TRIGGER
-- ============================================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, org_name)
  values (new.id, new.raw_user_meta_data ->> 'org_name');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- 3. INDEXES
-- ============================================================================

create index if not exists idx_uploads_user_id on public.uploads (user_id);

create index if not exists idx_records_user_id on public.records (user_id);
create index if not exists idx_records_upload_id on public.records (upload_id);
create index if not exists idx_records_service_date on public.records (service_date);
create index if not exists idx_records_region on public.records (region);
create index if not exists idx_records_region_norm on public.records (lower(trim(region)));

create index if not exists idx_rejected_rows_user_id on public.rejected_rows (user_id);
create index if not exists idx_rejected_rows_upload_id on public.rejected_rows (upload_id);

create index if not exists idx_regions_user_id on public.regions (user_id);
create index if not exists idx_regions_upload_id on public.regions (upload_id);
create index if not exists idx_regions_name_norm on public.regions (lower(trim(name)));

-- ============================================================================
-- 4. ROW LEVEL SECURITY (NO ANON/PUBLIC ACCESS)
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.uploads enable row level security;
alter table public.records enable row level security;
alter table public.rejected_rows enable row level security;
alter table public.regions enable row level security;

revoke all on public.profiles from anon, public;
revoke all on public.uploads from anon, public;
revoke all on public.records from anon, public;
revoke all on public.rejected_rows from anon, public;
revoke all on public.regions from anon, public;

-- profiles policies (id = auth.uid())
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (id = auth.uid());

create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check (id = auth.uid());

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

create policy "profiles_delete_own"
  on public.profiles for delete
  to authenticated
  using (id = auth.uid());

-- uploads policies (user_id = auth.uid())
create policy "uploads_select_own"
  on public.uploads for select
  to authenticated
  using (user_id = auth.uid());

create policy "uploads_insert_own"
  on public.uploads for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "uploads_update_own"
  on public.uploads for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "uploads_delete_own"
  on public.uploads for delete
  to authenticated
  using (user_id = auth.uid());

-- records policies (user_id = auth.uid())
create policy "records_select_own"
  on public.records for select
  to authenticated
  using (user_id = auth.uid());

create policy "records_insert_own"
  on public.records for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "records_update_own"
  on public.records for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "records_delete_own"
  on public.records for delete
  to authenticated
  using (user_id = auth.uid());

-- rejected_rows policies (user_id = auth.uid())
create policy "rejected_rows_select_own"
  on public.rejected_rows for select
  to authenticated
  using (user_id = auth.uid());

create policy "rejected_rows_insert_own"
  on public.rejected_rows for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "rejected_rows_update_own"
  on public.rejected_rows for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "rejected_rows_delete_own"
  on public.rejected_rows for delete
  to authenticated
  using (user_id = auth.uid());

-- regions policies (user_id = auth.uid())
create policy "regions_select_own"
  on public.regions for select
  to authenticated
  using (user_id = auth.uid());

create policy "regions_insert_own"
  on public.regions for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "regions_update_own"
  on public.regions for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "regions_delete_own"
  on public.regions for delete
  to authenticated
  using (user_id = auth.uid());

-- ============================================================================
-- 5. VIEWS (ALL WITH security_invoker = true)
-- ============================================================================

create or replace view public.monthly_metrics
with (security_invoker = true) as
select
  date_trunc('month', service_date)::date as month,
  sum(beneficiaries)::bigint as total_beneficiaries,
  count(*)::bigint as record_count,
  sum(cost)::numeric as total_cost,
  case
    when sum(beneficiaries) > 0 and sum(cost) is not null
      then round(sum(cost) / sum(beneficiaries), 2)
    else null
  end as cost_per_beneficiary
from public.records
group by date_trunc('month', service_date)::date
order by month asc;

create or replace view public.region_coverage
with (security_invoker = true) as
with record_agg as (
  select
    lower(trim(region)) as norm_region,
    min(trim(region)) as display_region,
    sum(beneficiaries)::bigint as beneficiaries_served,
    count(*)::bigint as record_count
  from public.records
  group by lower(trim(region))
)
select
  coalesce(rg.name, rec.display_region) as region,
  rg.lat,
  rg.lng,
  coalesce(rec.beneficiaries_served, 0)::bigint as beneficiaries_served,
  rg.population,
  case
    when rg.population is not null and rg.population > 0
      then round((coalesce(rec.beneficiaries_served, 0)::numeric / rg.population) * 1000, 2)
    else null
  end as served_per_1000,
  coalesce(rec.record_count, 0)::bigint as record_count,
  rg.population_source,
  rg.population_date
from record_agg rec
full outer join public.regions rg
  on lower(trim(rg.name)) = rec.norm_region;

create or replace view public.data_quality
with (security_invoker = true) as
select
  coalesce(u.total_rows, 0)::bigint as total_rows,
  coalesce(u.valid_rows, 0)::bigint as valid_rows,
  coalesce(u.rejected_rows, 0)::bigint as rejected_rows,
  case
    when coalesce(u.total_rows, 0) > 0
      then round((coalesce(u.valid_rows, 0)::numeric / u.total_rows) * 100, 2)
    else null
  end as completeness_pct,
  r.first_date,
  r.last_date
from (
  select
    sum(total_rows) as total_rows,
    sum(valid_rows) as valid_rows,
    sum(rejected_rows) as rejected_rows
  from public.uploads
) u
cross join (
  select
    min(service_date) as first_date,
    max(service_date) as last_date
  from public.records
) r;

revoke all on public.monthly_metrics from anon, public;
revoke all on public.region_coverage from anon, public;
revoke all on public.data_quality from anon, public;

grant select on public.monthly_metrics to authenticated;
grant select on public.region_coverage to authenticated;
grant select on public.data_quality to authenticated;
