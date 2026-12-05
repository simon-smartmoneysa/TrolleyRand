-- Draft migration: apply only to an approved Supabase development project.
begin;
create table public.shopping_lists (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
 name text not null check (char_length(name) between 1 and 100),
 budget_cents integer check (budget_cents between 0 and 100000000),
 created_at timestamptz not null default now()
);
create table public.shopping_items (
 id uuid primary key default gen_random_uuid(),
 list_id uuid not null references public.shopping_lists(id) on delete cascade,
 product_key text not null check (char_length(product_key) between 1 and 200),
 quantity integer not null check (quantity between 1 and 99),
 unique(list_id,product_key)
);
alter table public.shopping_lists enable row level security;
alter table public.shopping_items enable row level security;
create policy own_lists on public.shopping_lists for all to authenticated using (owner_id=(select auth.uid())) with check (owner_id=(select auth.uid()));
create policy own_items on public.shopping_items for all to authenticated using (exists(select 1 from public.shopping_lists l where l.id=list_id and l.owner_id=(select auth.uid()))) with check (exists(select 1 from public.shopping_lists l where l.id=list_id and l.owner_id=(select auth.uid())));
create index shopping_lists_owner_idx on public.shopping_lists(owner_id);
revoke all on public.shopping_lists,public.shopping_items from anon;
grant select,insert,update,delete on public.shopping_lists,public.shopping_items to authenticated;
commit;
