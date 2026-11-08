-- Harden catalog administration, add accessible image metadata, and provide
-- consent-gated first-party analytics without collecting direct identifiers.

alter table public.products
  add column if not exists alt_text text,
  add column if not exists image_rights_confirmed boolean not null default false;

update public.products
set alt_text = left(name || ' in ' || colour, 180)
where alt_text is null or btrim(alt_text) = '';

alter table public.products
  alter column alt_text set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'products_alt_text_length'
      and conrelid = 'public.products'::regclass
  ) then
    alter table public.products
      add constraint products_alt_text_length
      check (char_length(alt_text) between 8 and 180);
  end if;
end $$;

drop policy if exists "Authenticated can view active or owned sarees" on public.products;
drop policy if exists "Sellers can add their own sarees" on public.products;
drop policy if exists "Sellers can update their own sarees" on public.products;
drop policy if exists "Sellers can delete their own sarees" on public.products;

create policy "Authenticated can view active sarees or admin catalog"
on public.products for select
to authenticated
using (
  is_active = true
  or (
    (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    and lower((select auth.jwt() ->> 'email')) = 'admin@legacyfashion.online'
  )
);

create policy "Admins can add catalog products"
on public.products for insert
to authenticated
with check (
  (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  and lower((select auth.jwt() ->> 'email')) = 'admin@legacyfashion.online'
  and (select auth.uid()) = owner_id
  and image_rights_confirmed = true
);

create policy "Admins can update catalog products"
on public.products for update
to authenticated
using (
  (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  and lower((select auth.jwt() ->> 'email')) = 'admin@legacyfashion.online'
)
with check (
  (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  and lower((select auth.jwt() ->> 'email')) = 'admin@legacyfashion.online'
  and image_rights_confirmed = true
);

create policy "Admins can delete catalog products"
on public.products for delete
to authenticated
using (
  (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  and lower((select auth.jwt() ->> 'email')) = 'admin@legacyfashion.online'
);

drop policy if exists "Sellers can upload to their own folder" on storage.objects;
drop policy if exists "Sellers can update their own images" on storage.objects;
drop policy if exists "Sellers can delete their own images" on storage.objects;

create policy "Admins can upload catalog images"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'saree-images'
  and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  and lower((select auth.jwt() ->> 'email')) = 'admin@legacyfashion.online'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Admins can update catalog images"
on storage.objects for update
to authenticated
using (
  bucket_id = 'saree-images'
  and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  and lower((select auth.jwt() ->> 'email')) = 'admin@legacyfashion.online'
  and owner_id = (select auth.uid())::text
)
with check (
  bucket_id = 'saree-images'
  and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  and lower((select auth.jwt() ->> 'email')) = 'admin@legacyfashion.online'
  and owner_id = (select auth.uid())::text
);

create policy "Admins can delete catalog images"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'saree-images'
  and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  and lower((select auth.jwt() ->> 'email')) = 'admin@legacyfashion.online'
  and owner_id = (select auth.uid())::text
);

create table public.analytics_events (
  id bigint generated always as identity primary key,
  event_name text not null check (
    event_name in ('page_view', 'add_to_cart', 'wishlist_add', 'whatsapp_checkout', 'search')
  ),
  session_id uuid not null,
  path text not null check (char_length(path) between 1 and 240),
  product_id text check (product_id is null or char_length(product_id) between 1 and 80),
  metadata jsonb not null default '{}'::jsonb check (
    jsonb_typeof(metadata) = 'object'
    and pg_column_size(metadata) <= 2048
  ),
  created_at timestamptz not null default now()
);

create index analytics_events_created_at_idx
on public.analytics_events (created_at desc);

create index analytics_events_session_created_idx
on public.analytics_events (session_id, created_at desc);

create index analytics_events_name_created_idx
on public.analytics_events (event_name, created_at desc);

alter table public.analytics_events enable row level security;

revoke all on table public.analytics_events from anon, authenticated;
revoke all on sequence public.analytics_events_id_seq from anon, authenticated;
grant select on table public.analytics_events to authenticated;

create policy "Admins can view consented analytics"
on public.analytics_events for select
to authenticated
using (
  (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  and lower((select auth.jwt() ->> 'email')) = 'admin@legacyfashion.online'
);

create or replace function public.record_analytics_event(
  p_event_name text,
  p_session_id uuid,
  p_path text,
  p_product_id text default null,
  p_metadata jsonb default '{}'::jsonb
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_event_name not in ('page_view', 'add_to_cart', 'wishlist_add', 'whatsapp_checkout', 'search')
     or p_session_id is null
     or p_path is null
     or char_length(p_path) not between 1 and 240
     or (p_product_id is not null and char_length(p_product_id) not between 1 and 80)
     or p_metadata is null
     or jsonb_typeof(p_metadata) <> 'object'
     or pg_column_size(p_metadata) > 2048 then
    return false;
  end if;

  if (
    select count(*)
    from public.analytics_events
    where session_id = p_session_id
      and created_at >= now() - interval '1 minute'
  ) >= 30 then
    return false;
  end if;

  insert into public.analytics_events (event_name, session_id, path, product_id, metadata)
  values (p_event_name, p_session_id, p_path, p_product_id, p_metadata);

  delete from public.analytics_events
  where created_at < now() - interval '90 days';

  return true;
end;
$$;

revoke execute on function public.record_analytics_event(text, uuid, text, text, jsonb)
from public, anon, authenticated;

grant execute on function public.record_analytics_event(text, uuid, text, text, jsonb)
to anon, authenticated;
