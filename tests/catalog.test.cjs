const test=require('node:test');
const assert=require('node:assert/strict');
const {catalogue,validate,toAppProducts,findComparableProducts}=require('../catalog.js');

test('catalogue is explicitly synthetic South African rand demo data',()=>{
  assert.equal(catalogue.mode,'synthetic_demo');
  assert.equal(catalogue.currency,'ZAR');
  assert.match(catalogue.disclaimer,/fictional/i);
  assert.equal(validate(catalogue),true);
});

test('every product has one integer-cent observation per demo store',()=>{
  assert.equal(catalogue.products.length,14);
  for(const product of catalogue.products){
    assert.equal(product.priceObservations.length,catalogue.stores.length);
    assert.deepEqual(new Set(product.priceObservations.map(price=>price.storeId)).size,catalogue.stores.length);
    for(const price of product.priceObservations){
      assert.equal(Number.isSafeInteger(price.amountCents),true);
      assert.equal(price.currency,'ZAR');
      assert.equal(price.sourceType,'synthetic_demo');
      assert.equal(price.licenceStatus,'not_applicable');
      assert.equal(price.observedAt,null);
    }
  }
});

test('adapter preserves existing app product shape and store ordering',()=>{
  const products=toAppProducts(catalogue);
  assert.equal(products.length,14);
  assert.deepEqual(products[0].prices,[3299,3499,3699]);
  assert.equal(products[0].unit,'2 L');
  assert.equal(products[0].unitPriceUnit,'L');
  assert.deepEqual(products[0].unitPrices,[1650,1750,1850]);
  assert.deepEqual(products[1].unitPrices,[2856,2570,2713]);
});

test('rejects unknown store, duplicate store observation and non-demo source',()=>{
  const unknown=structuredClone(catalogue);
  unknown.products[0].priceObservations[0].storeId='unlicensed-store';
  assert.equal(validate(unknown),false);
  const duplicate=structuredClone(catalogue);
  duplicate.products[0].priceObservations[1].storeId=duplicate.products[0].priceObservations[0].storeId;
  assert.equal(validate(duplicate),false);
  const live=structuredClone(catalogue);
  live.products[0].priceObservations[0].sourceType='retailer_scrape';
  assert.equal(validate(live),false);
});

test('rejects missing or inconsistent unit-basis metadata',()=>{
  const missing=structuredClone(catalogue);
  delete missing.products[0].unitBasis;
  assert.equal(validate(missing),false);
  const inconsistent=structuredClone(catalogue);
  inconsistent.products[0].unitBasis.baseUnit='kg';
  assert.equal(validate(inconsistent),false);
});

test('rejects fractional cents and negative prices',()=>{
  const fractional=structuredClone(catalogue);
  fractional.products[0].priceObservations[0].amountCents=12.5;
  assert.equal(validate(fractional),false);
  const negative=structuredClone(catalogue);
  negative.products[0].priceObservations[0].amountCents=-1;
  assert.equal(validate(negative),false);
});


test('only compares pack sizes within an explicitly shared product family and unit basis',()=>{
  const data=structuredClone(catalogue);
  const base=data.products[0];
  const otherPack=structuredClone(base);
  otherPack.id=99;
  otherPack.sku='demo-099';
  otherPack.packLabel='1 L';
  otherPack.unitBasis={amount:1,unit:'L',baseAmount:1,baseUnit:'L'};
  otherPack.priceObservations=otherPack.priceObservations.map(price=>({...price,amountCents:Math.floor(price.amountCents/2)}));
  data.products.push(otherPack);
  assert.equal(validate(data),true);
  assert.deepEqual(findComparableProducts(data,0).map(product=>product.id),[0,12,99]);
  assert.deepEqual(findComparableProducts(data,1).map(product=>product.id),[1,13]);
  assert.deepEqual(findComparableProducts(data,999),[]);
});

test('rejects missing or inconsistent product family identity',()=>{
  const data=structuredClone(catalogue);
  delete data.products[0].comparisonGroupId;
  assert.equal(validate(data),false);
  const inconsistent=structuredClone(catalogue);
  inconsistent.products[1].comparisonGroupId=inconsistent.products[0].comparisonGroupId;
  assert.equal(validate(inconsistent),false);
});


test('built-in milk pack sizes compare only within the same family with normalized unit prices',()=>{
  const variants=findComparableProducts(catalogue,0);
  assert.deepEqual(variants.map(product=>product.packLabel),['2 L','1 L']);
  assert.deepEqual(variants.map(product=>product.unitPriceUnit),['L','L']);
  assert.deepEqual(variants.map(product=>product.unitPrices),[[1650,1750,1850],[1749,1699,1849]]);
  assert.deepEqual(findComparableProducts(catalogue,12).map(product=>product.id),[0,12]);
});


test('built-in bread pack sizes compare only within the bread family',()=>{
  const variants=findComparableProducts(catalogue,1);
  assert.deepEqual(variants.map(product=>product.packLabel),['700 g','350 g']);
  assert.deepEqual(variants.map(product=>product.unitPriceUnit),['kg','kg']);
  assert.deepEqual(variants.map(product=>product.unitPrices),[[2856,2570,2713],[3140,2854,3426]]);
  assert.deepEqual(findComparableProducts(catalogue,13).map(product=>product.id),[1,13]);
});
