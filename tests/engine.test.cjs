const test=require('node:test');
const assert=require('node:assert/strict');
const {compare}=require('../engine.js');
const products=[{prices:[100,200]},{prices:[300,100]}];

test('empty basket returns zero totals',()=>assert.deepEqual(compare(products,[],2),{totals:[0,0],split:0,cheapest:0,saving:0,unavailableByStore:[0,0],missingProductCount:0}));
test('quantities and split basket use integer cents',()=>assert.deepEqual(compare(products,[[0,2],[1,1]],2),{totals:[500,500],split:300,cheapest:500,saving:200,unavailableByStore:[0,0],missingProductCount:0}));
test('reject invalid quantities',()=>assert.throws(()=>compare(products,[[0,-1]],2)));
test('reject unknown products',()=>assert.throws(()=>compare(products,[[9,1]],2)));
test('reject malformed store price arrays',()=>assert.throws(()=>compare([{prices:[100]}],[[0,1]],2)));
test('reject fractional cents',()=>assert.throws(()=>compare([{prices:[10.5,20]}],[[0,1]],2)));
test('reject invalid store count',()=>assert.throws(()=>compare(products,[],0)));
test('reject quantities above the allowed limit',()=>assert.throws(()=>compare(products,[[0,100]],2)));
test('marks a store basket unavailable rather than treating a missing price as zero',()=>{
  const result=compare([{prices:[100,null]},{prices:[200,300]}],[[0,1],[1,1]],2);
  assert.deepEqual(result.totals,[300,null]);
  assert.equal(result.cheapest,300);
  assert.deepEqual(result.unavailableByStore,[0,1]);
  assert.equal(result.split,300);
  assert.equal(result.saving,0);
});
test('uses the lowest available price per item for split basket estimates',()=>{
  const result=compare([{prices:[100,null]},{prices:[null,250]}],[[0,2],[1,1]],2);
  assert.deepEqual(result.totals,[null,null]);
  assert.equal(result.cheapest,null);
  assert.equal(result.split,450);
  assert.equal(result.saving,null);
  assert.deepEqual(result.unavailableByStore,[1,1]);
});
test('does not calculate a split basket when an item has no available store price',()=>{
  const result=compare([{prices:[null,null]}],[[0,1]],2);
  assert.equal(result.split,null);
  assert.equal(result.cheapest,null);
  assert.equal(result.missingProductCount,1);
  assert.equal(result.saving,null);
});
test('rejects negative or non-integer non-null prices',()=>{
  assert.throws(()=>compare([{prices:[-1,20]}],[[0,1]],2));
  assert.throws(()=>compare([{prices:[10.5,20]}],[[0,1]],2));
});
