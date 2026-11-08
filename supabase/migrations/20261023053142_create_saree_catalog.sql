create table public.products (
  id bigint generated always as identity primary key,
  owner_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 2 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description text not null check (char_length(description) between 10 and 1200),
  price numeric(12, 2) default 0 check (price >= 0),
  category text not null check (category in ('Kanjivaram', 'Handloom', 'Chanderi', 'Tissue')),
  colour text not null check (char_length(colour) between 2 and 60),
  material text not null check (char_length(material) between 2 and 100),
  image_url text not null check (image_url ~ '^https://'),
  stock integer not null default 1 check (stock >= 0),
  featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_owner_id_idx on public.products (owner_id);
create index products_active_created_at_idx on public.products (created_at desc) where is_active = true;
create index products_active_category_idx on public.products (category) where is_active = true;

alter table public.products enable row level security;

revoke all on table public.products from anon, authenticated;
grant select on table public.products to anon;
grant select, insert, update, delete on table public.products to authenticated;
grant usage, select on sequence public.products_id_seq to authenticated;

create policy "Public can view active sarees"
on public.products for select
to anon, authenticated
using (is_active = true);

create policy "Sellers can view their own sarees"
on public.products for select
to authenticated
using ((select auth.uid()) = owner_id);

create policy "Sellers can add their own sarees"
on public.products for insert
to authenticated
with check ((select auth.uid()) = owner_id);

create policy "Sellers can update their own sarees"
on public.products for update
to authenticated
using ((select auth.uid()) = owner_id)
with check ((select auth.uid()) = owner_id);

create policy "Sellers can delete their own sarees"
on public.products for delete
to authenticated
using ((select auth.uid()) = owner_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'saree-images',
  'saree-images',
  true,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Anyone can view saree images"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'saree-images');

create policy "Sellers can upload to their own folder"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'saree-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Sellers can update their own images"
on storage.objects for update
to authenticated
using (
  bucket_id = 'saree-images'
  and owner_id = (select auth.uid())::text
)
with check (
  bucket_id = 'saree-images'
  and owner_id = (select auth.uid())::text
);

create policy "Sellers can delete their own images"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'saree-images'
  and owner_id = (select auth.uid())::text
);
