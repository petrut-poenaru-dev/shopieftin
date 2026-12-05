-- ShopIeftin – statistici produse (click-uri, vizualizări, coș, WhatsApp)
-- Rulează tot fișierul o singură dată în Supabase: SQL Editor → New query → Run.

-- 1. Evenimentele trimise de site
create table if not exists public.product_events (
  id          bigint generated always as identity primary key,
  product_id  text not null check (char_length(product_id) between 1 and 64),
  event_type  text not null check (event_type in ('click', 'view', 'add_to_cart', 'whatsapp')),
  session_id  text check (char_length(session_id) <= 64),
  created_at  timestamptz not null default now()
);

create index if not exists product_events_created_at_idx on public.product_events (created_at);
create index if not exists product_events_product_type_idx on public.product_events (product_id, event_type);

alter table public.product_events enable row level security;

-- Vizitatorii (anonimi) pot doar ADĂUGA evenimente, și doar coloanele de mai jos
-- (created_at îl pune serverul, nu poate fi falsificat).
revoke all on public.product_events from anon, authenticated;
grant insert (product_id, event_type, session_id) on public.product_events to anon, authenticated;
grant select on public.product_events to authenticated;

drop policy if exists "oricine poate trimite evenimente" on public.product_events;
create policy "oricine poate trimite evenimente" on public.product_events
  for insert to anon, authenticated with check (true);

-- 2. Administratorii (doar ei văd statisticile)
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

drop policy if exists "doar adminii citesc evenimente" on public.product_events;
create policy "doar adminii citesc evenimente" on public.product_events
  for select to authenticated using (public.is_admin());

-- 3. Totaluri pe produs și tip de eveniment (opțional de la o dată încolo)
create or replace function public.product_event_counts(since timestamptz default null)
returns table (product_id text, event_type text, total bigint)
language sql stable security invoker set search_path = ''
as $$
  select e.product_id, e.event_type, count(*)::bigint
  from public.product_events e
  where since is null or e.created_at >= since
  group by e.product_id, e.event_type;
$$;

revoke execute on function public.product_event_counts(timestamptz) from public, anon;
grant execute on function public.product_event_counts(timestamptz) to authenticated;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- 4. După ce îți creezi utilizatorul (Authentication → Users → Add user),
--    rulează linia de mai jos cu emailul tău ca să-l faci admin:
-- insert into public.admins (user_id) select id from auth.users where email = 'emailul-tau@exemplu.ro';
