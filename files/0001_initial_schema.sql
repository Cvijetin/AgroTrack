-- ============================================================
-- AgroMaintain – Initial Schema
-- Run this in your Supabase SQL Editor (or via supabase db push)
-- ============================================================

-- Enable UUID extension (usually already on by default in Supabase)
create extension if not exists "uuid-ossp";

-- ─── TABLE: machinery ────────────────────────────────────────
create table if not exists public.machinery (
  id          uuid        primary key default uuid_generate_v4(),
  user_id     uuid        not null references auth.users(id) on delete cascade,
  name        text        not null check (char_length(name) > 0),
  created_at  timestamptz not null default now()
);

-- Index for fast per-user queries
create index if not exists idx_machinery_user_id on public.machinery(user_id);

-- Row-Level Security: users see only their own machines
alter table public.machinery enable row level security;

create policy "Users can view their own machinery"
  on public.machinery for select
  using (auth.uid() = user_id);

create policy "Users can insert their own machinery"
  on public.machinery for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own machinery"
  on public.machinery for update
  using (auth.uid() = user_id);

create policy "Users can delete their own machinery"
  on public.machinery for delete
  using (auth.uid() = user_id);


-- ─── TABLE: maintenance_logs ─────────────────────────────────
create table if not exists public.maintenance_logs (
  id                uuid  primary key default uuid_generate_v4(),
  machinery_id      uuid  not null references public.machinery(id) on delete cascade,
  part_name         text  not null check (char_length(part_name) > 0),
  last_service_date date  not null default current_date,
  interval_months   int   not null default 6 check (interval_months > 0),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- Index for fast per-machine queries
create index if not exists idx_maintenance_logs_machinery_id
  on public.maintenance_logs(machinery_id);

-- Row-Level Security: users can access logs for their own machines only
alter table public.maintenance_logs enable row level security;

create policy "Users can view logs for their machinery"
  on public.maintenance_logs for select
  using (
    exists (
      select 1 from public.machinery m
      where m.id = maintenance_logs.machinery_id
        and m.user_id = auth.uid()
    )
  );

create policy "Users can insert logs for their machinery"
  on public.maintenance_logs for insert
  with check (
    exists (
      select 1 from public.machinery m
      where m.id = maintenance_logs.machinery_id
        and m.user_id = auth.uid()
    )
  );

create policy "Users can update logs for their machinery"
  on public.maintenance_logs for update
  using (
    exists (
      select 1 from public.machinery m
      where m.id = maintenance_logs.machinery_id
        and m.user_id = auth.uid()
    )
  );

create policy "Users can delete logs for their machinery"
  on public.maintenance_logs for delete
  using (
    exists (
      select 1 from public.machinery m
      where m.id = maintenance_logs.machinery_id
        and m.user_id = auth.uid()
    )
  );


-- ─── FUNCTION: auto-update updated_at ────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger trg_maintenance_logs_updated_at
  before update on public.maintenance_logs
  for each row execute procedure public.set_updated_at();
