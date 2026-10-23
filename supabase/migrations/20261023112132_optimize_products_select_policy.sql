drop policy "Public can view active sarees" on public.products;
drop policy "Sellers can view their own sarees" on public.products;

create policy "Anonymous can view active sarees"
on public.products for select
to anon
using (is_active = true);

create policy "Authenticated can view active or owned sarees"
on public.products for select
to authenticated
using (is_active = true or (select auth.uid()) = owner_id);
