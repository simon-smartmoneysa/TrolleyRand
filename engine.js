(function(root){
  'use strict';
  function compare(products,items,storeCount){
    if(!Array.isArray(products)||!items||typeof items[Symbol.iterator]!=='function'||!Number.isInteger(storeCount)||storeCount<1)throw new Error('Invalid comparison input');
    const totals=Array(storeCount).fill(0);
    const unavailableByStore=Array(storeCount).fill(0);
    let split=0,missingProductCount=0;
    for(const [id,q] of items){
      const p=products[id];
      if(!Number.isInteger(id)||!p||!Number.isInteger(q)||q<1||q>99||!Array.isArray(p.prices)||p.prices.length!==storeCount||p.prices.some(v=>v!==null&&(!Number.isSafeInteger(v)||v<0)))throw new Error('Invalid basket item or price data');
      let available=[];
      p.prices.forEach((price,index)=>{
        if(price===null){unavailableByStore[index]++;totals[index]=null;}
        else {available.push(price);if(totals[index]!==null){totals[index]+=price*q;if(!Number.isSafeInteger(totals[index]))throw new Error('Basket total exceeds safe currency range');}}
      });
      if(available.length){split+=Math.min(...available)*q;if(!Number.isSafeInteger(split))throw new Error('Split total exceeds safe currency range');}
      else missingProductCount++;
    }
    const completeTotals=totals.filter(value=>value!==null);
    const cheapest=completeTotals.length?Math.min(...completeTotals):null;
    const completeSplit=missingProductCount===0?split:null;
    return {totals,split:completeSplit,cheapest,saving:cheapest!==null&&completeSplit!==null?cheapest-completeSplit:null,unavailableByStore,missingProductCount};
  }
  const api={compare};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BasketEngine=api;
})(globalThis);
