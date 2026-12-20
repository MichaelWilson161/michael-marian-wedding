create extension if not exists pgcrypto;
create table if not exists public.wedding_rsvps (
 id uuid primary key default gen_random_uuid(),
 name text not null check (char_length(trim(name)) between 1 and 120),
 phone text not null check (char_length(trim(phone)) between 1 and 40),
 attending boolean not null default true,
 guests integer not null default 1 check (guests between 0 and 10),
 note text check (note is null or char_length(note) <= 1000),
 created_at timestamptz not null default now()
);
alter table public.wedding_rsvps enable row level security;
drop policy if exists "Guests can submit RSVP" on public.wedding_rsvps;
create policy "Guests can submit RSVP" on public.wedding_rsvps for insert to anon, authenticated
with check ((attending = true and guests between 1 and 10) or (attending = false and guests = 0));
-- No public SELECT policy: guests cannot view other guests' names or phone numbers.
