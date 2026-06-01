-- Limbus Tracker — Supabase schema
-- Run this once in the Supabase SQL editor

create table if not exists limbus_state (
  id          text primary key default 'main',
  data        jsonb not null,
  updated_at  timestamptz default now()
);

-- Insert a blank starting row so upsert always works
insert into limbus_state (id, data)
values ('main', '{}'::jsonb)
on conflict (id) do nothing;

-- Allow anonymous read/write (no auth needed for the LS tool)
alter table limbus_state enable row level security;

create policy "Public read"  on limbus_state for select using (true);
create policy "Public write" on limbus_state for update using (true);
create policy "Public insert" on limbus_state for insert with check (true);
