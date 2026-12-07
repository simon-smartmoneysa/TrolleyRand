-- TrolleyRand user-owned shopping-list schema.
-- Prepared for a future Supabase project. This migration has NOT been applied.
-- It stores list metadata and product keys only; no retailer prices or unlicensed data.

create table if not exists public.shopping_lists (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 40),
  budget_cents bigint null check (budget_cents is null or budget_cents between 0 and 100000000),
  currency text not null default 'ZAR' check (currency = 'ZAR'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.shopping_list_items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.shopping_lists(id) on delete cascade,
  product_key text not null check (product_key ~ '^[a-z0-9][a-z0-9._-]{0,63}$'),
  quantity smallint not null default 1 check (quantity between 1 and 99),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint shopping_list_items_unique_product unique (list_id, product_key)
);

create index if not exists shopping_lists_owner_id_idx
  on public.shopping_lists(owner_id);
create index if not exists shopping_list_items_list_id_idx
  on public.shopping_list_items(list_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger shopping_lists_set_updated_at
before update on public.shopping_lists
for each row execute function public.set_updated_at();

create trigger shopping_list_items_set_updated_at
before update on public.shopping_list_items
for each row execute function public.set_updated_at();

alter table public.shopping_lists enable row level security;
alter table public.shopping_list_items enable row level security;

-- A signed-in user can only access lists whose owner_id is their auth.uid().
create policy "Owners manage their shopping lists"
on public.shopping_lists
for all
to authenticated
using (owner_id = (select auth.uid()))
with check (owner_id = (select auth.uid()));

-- Item access is inherited through the parent list. The parent table's own
-- RLS policy also applies to this ownership lookup.
create policy "Owners manage items in their shopping lists"
on public.shopping_list_items
for all
to authenticated
using (
  exists (
    select 1
    from public.shopping_lists as parent
    where parent.id = list_id
      and parent.owner_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.shopping_lists as parent
    where parent.id = list_id
      and parent.owner_id = (select auth.uid())
  )
);

revoke all on public.shopping_lists from anon;
revoke all on public.shopping_list_items from anon;
grant select, insert, update, delete on public.shopping_lists to authenticated;
grant select, insert, update, delete on public.shopping_list_items to authenticated;
