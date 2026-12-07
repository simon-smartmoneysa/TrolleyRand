(function(root){
  'use strict';
  function compare(products,items,storeCount){
    if(!Array.isArray(products)||!items||typeof items[Symbol.iterator]!=='function'||!Number.isInteger(storeCount)||storeCount<1)throw new Error('Invalid comparison input');
    const totals=Array(storeCount).fill(0);let split=0;
    for(const [id,q] of items){
      const p=products[id];
      if(!Number.isInteger(id)||!p||!Number.isInteger(q)||q<1||q>99||!Array.isArray(p.prices)||p.prices.length!==storeCount||p.prices.some(v=>!Number.isSafeInteger(v)||v<0))throw new Error('Invalid basket item or price data');
      p.prices.forEach((price,index)=>{totals[index]+=price*q;if(!Number.isSafeInteger(totals[index]))throw new Error('Basket total exceeds safe currency range')});
      split+=Math.min(...p.prices)*q;
      if(!Number.isSafeInteger(split))throw new Error('Split total exceeds safe currency range');
    }
    const cheapest=Math.min(...totals);
    return {totals,split,cheapest,saving:cheapest-split};
  }
  const api={compare};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BasketEngine=api;
})(globalThis);