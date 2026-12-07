const test=require('node:test');
const assert=require('node:assert/strict');
const {compare}=require('../engine.js');
const products=[{prices:[100,200]},{prices:[300,100]}];

test('empty basket returns zero totals',()=>assert.deepEqual(compare(products,[],2),{totals:[0,0],split:0,cheapest:0,saving:0}));
test('quantities and split basket use integer cents',()=>assert.deepEqual(compare(products,[[0,2],[1,1]],2),{totals:[500,500],split:300,cheapest:500,saving:200}));
test('reject invalid quantities',()=>assert.throws(()=>compare(products,[[0,-1]],2)));
test('reject unknown products',()=>assert.throws(()=>compare(products,[[9,1]],2)));
test('reject malformed store price arrays',()=>assert.throws(()=>compare([{prices:[100]}],[[0,1]],2)));
test('reject fractional cents',()=>assert.throws(()=>compare([{prices:[10.5,20]}],[[0,1]],2)));
test('reject invalid store count',()=>assert.throws(()=>compare(products,[],0)));
test('reject quantities above the allowed limit',()=>assert.throws(()=>compare(products,[[0,100]],2)));
