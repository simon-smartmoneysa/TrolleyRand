(function(root){
  'use strict';
  const stores=[
    {id:'demo-market',name:'Demo Market'},
    {id:'everyday-foods',name:'Everyday Foods'},
    {id:'value-basket',name:'Value Basket'}
  ];
  const rawProducts=[
    [0,'Fresh full cream milk','2 L','Dairy & eggs','🥛',[3299,3499,3699],{amount:2,unit:'L',baseAmount:1,baseUnit:'L'}],
    [1,'Brown sandwich bread','700 g','Bakery','🍞',[1999,1799,1899],{amount:700,unit:'g',baseAmount:1000,baseUnit:'kg'}],
    [2,'Long grain rice','2 kg','Pantry','🍚',[3999,4299,3799],{amount:2,unit:'kg',baseAmount:1,baseUnit:'kg'}],
    [3,'Large eggs','18 pack','Dairy & eggs','🥚',[6499,6999,5999],{amount:18,unit:'each',baseAmount:1,baseUnit:'each'}],
    [4,'Red apples','1 kg','Fruit & veg','🍎',[2499,2299,2599],{amount:1,unit:'kg',baseAmount:1,baseUnit:'kg'}],
    [5,'Penne pasta','500 g','Pantry','🍝',[1799,1999,1699],{amount:500,unit:'g',baseAmount:1000,baseUnit:'kg'}],
    [6,'Cheddar cheese','400 g','Dairy & eggs','🧀',[5799,5499,5999],{amount:400,unit:'g',baseAmount:1000,baseUnit:'kg'}],
    [7,'Bananas','1 kg','Fruit & veg','🍌',[2199,2399,1999],{amount:1,unit:'kg',baseAmount:1,baseUnit:'kg'}],
    [8,'Rolled oats','1 kg','Pantry','🥣',[3299,3599,3199],{amount:1,unit:'kg',baseAmount:1,baseUnit:'kg'}],
    [9,'Sunflower oil','2 L','Pantry','🫒',[4999,4799,5299],{amount:2,unit:'L',baseAmount:1,baseUnit:'L'}],
    [10,'Dishwashing liquid','750 ml','Household','🧴',[2499,2699,2399],{amount:750,unit:'ml',baseAmount:1000,baseUnit:'L'}],
    [11,'Toilet paper','9 rolls','Household','🧻',[6999,7299,6799],{amount:9,unit:'roll',baseAmount:1,baseUnit:'roll'}],
    [12,'Fresh full cream milk','1 L','Dairy & eggs','🥛',[1749,1699,1849],{amount:1,unit:'L',baseAmount:1,baseUnit:'L'},'demo-family-000'],
    [13,'Brown sandwich bread','350 g','Bakery','🍞',[1099,999,1199],{amount:350,unit:'g',baseAmount:1000,baseUnit:'kg'},'demo-family-001'],
    [14,'Plain yoghurt','1 kg','Dairy & eggs','🥣',[4499,4299,4699],{amount:1,unit:'kg',baseAmount:1,baseUnit:'kg'}],
    [15,'Butter','500 g','Dairy & eggs','🧈',[6999,7299,6799],{amount:500,unit:'g',baseAmount:1000,baseUnit:'kg'}],
    [16,'Hot dog rolls','6 pack','Bakery','🥖',[2499,2699,2399],{amount:6,unit:'each',baseAmount:1,baseUnit:'each'}],
    [17,'Oranges','1 kg','Fruit & veg','🍊',[2699,2499,2799],{amount:1,unit:'kg',baseAmount:1,baseUnit:'kg'}],
    [18,'Potatoes','2 kg','Fruit & veg','🥔',[3999,3799,4299],{amount:2,unit:'kg',baseAmount:1,baseUnit:'kg'}],
    [19,'Onions','1 kg','Fruit & veg','🧅',[1999,2199,1899],{amount:1,unit:'kg',baseAmount:1,baseUnit:'kg'}],
    [20,'Tomatoes','1 kg','Fruit & veg','🍅',[3299,3499,3099],{amount:1,unit:'kg',baseAmount:1,baseUnit:'kg'}],
    [21,'Maize meal','2.5 kg','Pantry','🌽',[3499,3699,3299],{amount:2.5,unit:'kg',baseAmount:1,baseUnit:'kg'}],
    [22,'White sugar','2 kg','Pantry','🧂',[3999,4199,3799],{amount:2,unit:'kg',baseAmount:1,baseUnit:'kg'}],
    [23,'Cake flour','2.5 kg','Pantry','🌾',[4299,4499,4099],{amount:2.5,unit:'kg',baseAmount:1,baseUnit:'kg'}],
    [24,'Baked beans','410 g','Pantry','🥫',[1499,1599,1399],{amount:410,unit:'g',baseAmount:1000,baseUnit:'kg'}],
    [25,'Peanut butter','400 g','Pantry','🥜',[4999,4799,5199],{amount:400,unit:'g',baseAmount:1000,baseUnit:'kg'}],
    [26,'Laundry detergent','2 kg','Household','🧺',[5999,6299,5799],{amount:2,unit:'kg',baseAmount:1,baseUnit:'kg'}],
    [27,'Toilet cleaner','750 ml','Household','🧽',[2999,3199,2799],{amount:750,unit:'ml',baseAmount:1000,baseUnit:'L'}],
    [28,'Refuse bags','20 pack','Household','🗑️',[3999,3799,4199],{amount:20,unit:'each',baseAmount:1,baseUnit:'each'}],
    [29,'Paper towels','2 rolls','Household','🧻',[3299,3499,3199],{amount:2,unit:'roll',baseAmount:1,baseUnit:'roll'}]
  ];
  const products=rawProducts.map(([id,name,unit,category,emoji,prices,unitBasis,comparisonGroupId])=>({
    id,sku:'demo-'+String(id).padStart(3,'0'),comparisonGroupId:comparisonGroupId||'demo-family-'+String(id).padStart(3,'0'),name,packLabel:unit,category,emoji,unitBasis,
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
      const productIds=new Set(),familyDefinitions=new Map();
      for(const p of data.products){
        if(!Number.isInteger(p.id)||productIds.has(p.id)||!p.name||!p.packLabel||typeof p.comparisonGroupId!=='string'||!p.comparisonGroupId.trim()||!Array.isArray(p.priceObservations)||!p.unitBasis)return false;
        const b=p.unitBasis,allowed={g:['kg',1000],kg:['kg',1],ml:['L',1000],L:['L',1],each:['each',1],roll:['roll',1]};
        if(!Number.isFinite(b.amount)||b.amount<=0||!allowed[b.unit]||b.baseUnit!==allowed[b.unit][0]||b.baseAmount!==allowed[b.unit][1])return false;
        const familyIdentity={name:p.name,category:p.category,baseUnit:b.baseUnit};
        const priorFamily=familyDefinitions.get(p.comparisonGroupId);
        if(priorFamily&&(priorFamily.name!==familyIdentity.name||priorFamily.category!==familyIdentity.category||priorFamily.baseUnit!==familyIdentity.baseUnit))return false;
        familyDefinitions.set(p.comparisonGroupId,familyIdentity);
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
    findComparableProducts(data,productId){
      if(!api.validate(data))throw new Error('Invalid grocery catalogue');
      const selected=data.products.find(product=>product.id===productId);
      if(!selected)return [];
      return data.products.filter(product=>product.comparisonGroupId===selected.comparisonGroupId&&product.unitBasis.baseUnit===selected.unitBasis.baseUnit).map(product=>({
        id:product.id,name:product.name,packLabel:product.packLabel,unitPriceUnit:product.unitBasis.baseUnit,
        unitPrices:data.stores.map(store=>Math.round(product.priceObservations.find(price=>price.storeId===store.id).amountCents*product.unitBasis.baseAmount/product.unitBasis.amount))
      }));
    },
    toAppProducts(data){
      if(!api.validate(data))throw new Error('Invalid grocery catalogue');
      return data.products.map(p=>({
        id:p.id,name:p.name,unit:p.packLabel,category:p.category,emoji:p.emoji,
        unitPriceUnit:p.unitBasis.baseUnit,
        prices:data.stores.map(store=>p.priceObservations.find(price=>price.storeId===store.id).amountCents),
        unitPrices:data.stores.map(store=>Math.round(p.priceObservations.find(price=>price.storeId===store.id).amountCents*p.unitBasis.baseAmount/p.unitBasis.amount))
      }));
    }
  };
  if(!api.validate(catalogue))throw new Error('Built-in demo catalogue failed validation');
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.TrolleyRandCatalogue=api;
})(globalThis);
