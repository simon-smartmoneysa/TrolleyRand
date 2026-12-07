const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

const migration=fs.readFileSync(path.join(__dirname,'../supabase/migrations/202612070001_initial_shopping_lists.sql'),'utf8');

test('shopping list schema ties list ownership to Supabase auth users',()=>{
  assert.match(migration,/owner_id uuid not null default auth\.uid\(\) references auth\.users\(id\) on delete cascade/i);
  assert.match(migration,/alter table public\.shopping_lists enable row level security/i);
  assert.match(migration,/owner_id = \(select auth\.uid\(\)\)/i);
});

test('shopping list items inherit ownership through their parent list',()=>{
  assert.match(migration,/list_id uuid not null references public\.shopping_lists\(id\) on delete cascade/i);
  assert.match(migration,/exists\s*\(\s*select 1\s*from public\.shopping_lists as parent\s*where parent\.id = list_id\s*and parent\.owner_id = \(select auth\.uid\(\)\)/i);
  assert.match(migration,/alter table public\.shopping_list_items enable row level security/i);
});

test('schema stores ZAR budgets as integer cents and constrains quantities',()=>{
  assert.match(migration,/budget_cents bigint null check \(budget_cents is null or budget_cents between 0 and 100000000\)/i);
  assert.match(migration,/currency text not null default 'ZAR' check \(currency = 'ZAR'\)/i);
  assert.match(migration,/quantity smallint not null default 1 check \(quantity between 1 and 99\)/i);
});

test('anonymous access is revoked and no price or retailer tables are introduced',()=>{
  assert.match(migration,/revoke all on public\.shopping_lists from anon/i);
  assert.match(migration,/revoke all on public\.shopping_list_items from anon/i);
  assert.doesNotMatch(migration,/create table[^;]*(?:price|retailer|product_catalogue)/i);
});
