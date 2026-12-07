(function(root){
  'use strict';
  const stores=[
    {id:'demo-market',name:'Demo Market'},
    {id:'everyday-foods',name:'Everyday Foods'},
    {id:'value-basket',name:'Value Basket'}
  ];
  const rawProducts=[
    [0,'Fresh full cream milk','2 L','Dairy & eggs','🥛',[3299,3499,3699]],
    [1,'Brown sandwich bread','700 g','Bakery','🍞',[1999,1799,1899]],
    [2,'Long grain rice','2 kg','Pantry','🍚',[3999,4299,3799]],
    [3,'Large eggs','18 pack','Dairy & eggs','🥚',[6499,6999,5999]],
    [4,'Red apples','1 kg','Fruit & veg','🍎',[2499,2299,2599]],
    [5,'Penne pasta','500 g','Pantry','🍝',[1799,1999,1699]],
    [6,'Cheddar cheese','400 g','Dairy & eggs','🧀',[5799,5499,5999]],
    [7,'Bananas','1 kg','Fruit & veg','🍌',[2199,2399,1999]],
    [8,'Rolled oats','1 kg','Pantry','🥣',[3299,3599,3199]],
    [9,'Sunflower oil','2 L','Pantry','🫒',[4999,4799,5299]],
    [10,'Dishwashing liquid','750 ml','Household','🧴',[2499,2699,2399]],
    [11,'Toilet paper','9 rolls','Household','🧻',[6999,7299,6799]]
  ];
  const products=rawProducts.map(([id,name,unit,category,emoji,prices])=>({
    id,sku:'demo-'+String(id).padStart(3,'0'),name,packLabel:unit,category,emoji,
    priceObservations:prices.map((amountCents,index)=>({
      storeId:stores[index].id,amountCents,currency:'ZAR',
      sourceType:'synthetic_demo',sourceLabel:'Fictional demonstration data',
      licenceStatus:'not_applicable',observedAt:null
    }))
  }));
  const catalogue={
    schemaVersion:1,mode:'synthetic_demo',currency:'ZAR',
    disclaimer:'All products, stores and prices are fictional examples, not live retailer offers.',
    stores,products
  };
  const api={
    catalogue,
    validate(data){
      if(!data||data.schemaVersion!==1||data.mode!=='synthetic_demo'||data.currency!=='ZAR'||!Array.isArray(data.stores)||!Array.isArray(data.products))return false;
      const storeIds=new Set(data.stores.map(s=>s.id));
      if(storeIds.size!==data.stores.length)return false;
      const productIds=new Set();
      for(const p of data.products){
        if(!Number.isInteger(p.id)||productIds.has(p.id)||!p.name||!p.packLabel||!Array.isArray(p.priceObservations))return false;
        productIds.add(p.id);
        const seen=new Set();
        for(const price of p.priceObservations){
          if(!storeIds.has(price.storeId)||seen.has(price.storeId)||!Number.isSafeInteger(price.amountCents)||price.amountCents<0||price.currency!=='ZAR'||price.sourceType!=='synthetic_demo'||price.licenceStatus!=='not_applicable'||price.observedAt!==null)return false;
          seen.add(price.storeId);
        }
        if(seen.size!==data.stores.length)return false;
      }
      return true;
    },
    toAppProducts(data){
      if(!api.validate(data))throw new Error('Invalid grocery catalogue');
      return data.products.map(p=>({
        id:p.id,name:p.name,unit:p.packLabel,category:p.category,emoji:p.emoji,
        prices:data.stores.map(store=>p.priceObservations.find(price=>price.storeId===store.id).amountCents)
      }));
    }
  };
  if(!api.validate(catalogue))throw new Error('Built-in demo catalogue failed validation');
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.TrolleyRandCatalogue=api;
})(globalThis);
