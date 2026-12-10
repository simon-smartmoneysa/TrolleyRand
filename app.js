'use strict';

const catalogue=TrolleyRandCatalogue.catalogue;
const products=TrolleyRandCatalogue.toAppProducts(catalogue);
const stores=catalogue.stores.map(store=>store.name);
let list=new Map();
let shoppingLists=[{id:'list-1',name:'My shopping list',items:list,budget:''}];
let activeListId='list-1';
const expandedComparisons=new Set();
const el=id=>document.getElementById(id);
const money=c=>new Intl.NumberFormat('en-ZA',{style:'currency',currency:'ZAR'}).format(c/100);
const lowestAvailable=prices=>prices.filter(Number.isSafeInteger).reduce((best,value)=>best===null||value<best?value:best,null);
const storageKey='trolleyrand.demo.v2';
let storageRecoveryNotice='';

function activeList(){return shoppingLists.find(item=>item.id===activeListId)||shoppingLists[0]}
function validItems(entries){
  const items=new Map();
  for(const [id,q] of Array.isArray(entries)?entries:[])if(Number.isInteger(id)&&products[id]&&Number.isInteger(q)&&q>0&&q<=99)items.set(id,q);
  return items;
}
function save(){
  try{
    const current=activeList();current.items=list;current.budget=el('budget').value;
    localStorage.setItem(storageKey,JSON.stringify({
      activeListId,
      lists:shoppingLists.map(item=>({id:item.id,name:item.name,items:[...item.items],budget:item.budget}))
    }));
    el('storage').textContent=storageRecoveryNotice
      ?storageRecoveryNotice+' Your new list is saved only in this browser.'
      :'Your demo lists are saved only in this browser.';
  }catch{el('storage').textContent='Browser storage is unavailable. Your lists will last until this page is closed.'}
}
function load(){
  try{
    const saved=JSON.parse(localStorage.getItem(storageKey)||'{}');
    if(Array.isArray(saved.lists)){
      const ids=new Set();
      shoppingLists=saved.lists.filter(item=>item&&typeof item.id==='string'&&item.id.length<=60&&!ids.has(item.id)&&ids.add(item.id)&&typeof item.name==='string'&&item.name.trim()).slice(0,10).map(item=>({
        id:item.id,name:item.name.trim().slice(0,40),items:validItems(item.items),budget:typeof item.budget==='string'?item.budget:''
      }));
      if(!shoppingLists.length)shoppingLists=[{id:'list-1',name:'My shopping list',items:new Map(),budget:''}];
      activeListId=shoppingLists.some(item=>item.id===saved.activeListId)?saved.activeListId:shoppingLists[0].id;
      list=activeList().items;
      el('budget').value=activeList().budget;
    }else{
      list=validItems(saved.items);
      shoppingLists=[{id:'list-1',name:'My shopping list',items:list,budget:typeof saved.budget==='string'?saved.budget:''}];
      activeListId='list-1';
      el('budget').value=activeList().budget;
    }
  }catch{
    shoppingLists=[{id:'list-1',name:'My shopping list',items:new Map(),budget:''}];
    activeListId='list-1';list=shoppingLists[0].items;
    storageRecoveryNotice='Could not restore the previous demo lists. A new list has been started.';
    el('storage').textContent=storageRecoveryNotice;
  }
}
function renderListManager(){
  const select=el('list-select');select.replaceChildren();
  for(const item of shoppingLists){
    const option=document.createElement('option');option.value=item.id;option.textContent=item.name;select.append(option);
  }
  select.value=activeListId;
  el('list-name').value=activeList().name;
  el('delete-list').disabled=shoppingLists.length<=1;
  el('new-list').disabled=shoppingLists.length>=10;
}
function switchList(id){
  if(!shoppingLists.some(item=>item.id===id))return;
  save();activeListId=id;list=activeList().items;el('budget').value=activeList().budget;
  renderListManager();render();
}
function createList(){
  if(shoppingLists.length>=10){el('list-status').textContent='You can keep up to 10 lists in this browser.';return}
  save();
  let number=shoppingLists.length+1,name='Shopping list '+number;
  while(shoppingLists.some(item=>item.name.toLocaleLowerCase('en-ZA')===name.toLocaleLowerCase('en-ZA'))){number++;name='Shopping list '+number}
  const created={id:'list-'+Date.now().toString(36)+'-'+number,name,items:new Map(),budget:''};
  shoppingLists.push(created);activeListId=created.id;list=created.items;el('budget').value='';
  el('list-status').textContent='New shopping list created.';
  renderListManager();render();
}
function renameList(){
  const name=el('list-name').value.trim();
  if(!name){el('list-status').textContent='Enter a name for this list.';return}
  if(name.length>40){el('list-status').textContent='List names must be 40 characters or fewer.';return}
  if(shoppingLists.some(item=>item.id!==activeListId&&item.name.toLocaleLowerCase('en-ZA')===name.toLocaleLowerCase('en-ZA'))){el('list-status').textContent='Another list already uses that name.';return}
  activeList().name=name;el('list-status').textContent='List name saved.';
  renderListManager();save();
}
function deleteList(){
  if(shoppingLists.length<=1)return;
  if(!window.confirm('Delete "'+activeList().name+'"? This removes it from this browser.'))return;
  shoppingLists=shoppingLists.filter(item=>item.id!==activeListId);
  activeListId=shoppingLists[0].id;list=activeList().items;el('budget').value=activeList().budget;
  el('list-status').textContent='Shopping list deleted.';
  renderListManager();render();
}
function add(id){
  const q=list.get(id)||0;
  if(q<99)list.set(id,q+1);
  render();
}
function renderProducts(){
  const term=el('search').value.trim().toLocaleLowerCase('en-ZA');
  const category=el('category').value;
  const filtered=products.filter(p=>(!category||p.category===category)&&(!term||p.name.toLocaleLowerCase('en-ZA').includes(term)||p.category.toLocaleLowerCase('en-ZA').includes(term)));
  const sort=el('sort').value;
  if(sort!=='recommended')filtered.sort((left,right)=>{
    if(sort==='name-asc')return left.name.localeCompare(right.name,'en-ZA')||left.id-right.id;
    const leftValue=sort==='price-asc'?lowestAvailable(left.prices):Math.min(...left.unitPrices);
    const rightValue=sort==='price-asc'?lowestAvailable(right.prices):Math.min(...right.unitPrices);
    return (leftValue===null?Infinity:leftValue)-(rightValue===null?Infinity:rightValue)||left.name.localeCompare(right.name,'en-ZA')||left.id-right.id;
  });
  const root=el('products');root.replaceChildren();
  for(const p of filtered){
    const card=document.createElement('article');card.className='product-card';
    const emoji=document.createElement('div');emoji.className='product-emoji';emoji.textContent=p.emoji;
    const cat=document.createElement('div');cat.className='product-category';cat.textContent=p.category;
    const name=document.createElement('h3');name.textContent=p.name;
    const unit=document.createElement('div');unit.className='product-unit';unit.textContent=p.unit;
    const unitPrice=document.createElement('div');unitPrice.className='product-unit-price';unitPrice.textContent='From '+money(Math.min(...p.unitPrices))+' / '+p.unitPriceUnit;
    const row=document.createElement('div');row.className='product-price-row';
    const price=document.createElement('span');price.className='product-price';price.textContent='From '+(lowestAvailable(p.prices)===null?'Price unavailable':money(lowestAvailable(p.prices)));
    const currentQty=list.get(p.id)||0;
    const btn=document.createElement('button');btn.className='add-button';btn.type='button';btn.textContent='+';btn.setAttribute('aria-label','Add one '+p.name+' '+p.unit+' to trolley'+(currentQty?'. Current quantity '+currentQty:''));btn.title=currentQty?'In your trolley: '+currentQty+'. Click + to add one more.':'Add to trolley';btn.addEventListener('click',()=>add(p.id));
    if(currentQty){const quantity=document.createElement('span');quantity.className='qty-indicator';quantity.textContent='Added · Qty '+currentQty;quantity.setAttribute('aria-label','Currently in trolley, quantity '+currentQty);row.append(price,quantity,btn)}else row.append(price,btn);card.append(emoji,cat,name,unit,unitPrice,row);
    const comparable=TrolleyRandCatalogue.findComparableProducts(catalogue,p.id);
    if(comparable.length>1){
      const compareButton=document.createElement('button');compareButton.type='button';compareButton.className='compare-pack-button';
      compareButton.textContent=expandedComparisons.has(p.id)?'Hide pack-size comparison':'Compare pack sizes';
      compareButton.setAttribute('aria-expanded',String(expandedComparisons.has(p.id)));
      compareButton.addEventListener('click',()=>{if(expandedComparisons.has(p.id))expandedComparisons.delete(p.id);else expandedComparisons.add(p.id);renderProducts()});
      card.append(compareButton);
      if(expandedComparisons.has(p.id)){
        const comparison=document.createElement('div');comparison.className='pack-comparison';
        const heading=document.createElement('strong');heading.textContent='Same product · different pack sizes';comparison.append(heading);
        for(const variant of comparable){
          const variantProduct=products[variant.id];
          const variantRow=document.createElement('div');variantRow.className='pack-comparison-row';
          const pack=document.createElement('span');pack.textContent=variant.packLabel;
          const packPrice=document.createElement('span');packPrice.textContent='From '+money(lowestAvailable(variantProduct.prices));
          const perUnit=document.createElement('span');perUnit.textContent=money(Math.min(...variant.unitPrices))+' / '+variant.unitPriceUnit;
          const variantQty=list.get(variant.id)||0;
          const addVariant=document.createElement('button');addVariant.type='button';addVariant.textContent='Add';addVariant.setAttribute('aria-label','Add '+variant.name+' '+variant.packLabel+' to trolley'+(variantQty?'. Current quantity '+variantQty:''));addVariant.title=variantQty?'In your trolley: '+variantQty+'. Click Add to add one more.':'Add to trolley';addVariant.addEventListener('click',()=>add(variant.id));
          const quantity=document.createElement('span');quantity.className='qty-indicator';quantity.textContent=variantQty?'Qty '+variantQty:'';if(variantQty)quantity.setAttribute('aria-label','Currently in trolley, quantity '+variantQty);else quantity.setAttribute('aria-hidden','true');
          variantRow.append(pack,packPrice,perUnit,quantity,addVariant);comparison.append(variantRow);
        }
        const note=document.createElement('small');note.textContent='Fictional demonstration prices only. Unit prices help compare pack sizes; they are not live offers.';comparison.append(note);
        card.append(comparison);
      }
    }
    root.append(card);
  }
  el('product-count').textContent=filtered.length+' products';
  el('empty-products').hidden=filtered.length!==0;
}
function buildShareText(){
  const lines=['TrolleyRand — '+activeList().name,''];
  let total=0;
  for(const [id,q] of list){
    const p=products[id];
    const unitPrice=lowestAvailable(p.prices);
    const lineTotal=unitPrice===null?null:unitPrice*q;
    if(lineTotal===null)total=null;else if(total!==null)total+=lineTotal;
    lines.push(p.name+' ('+p.unit+') × '+q+' — '+(lineTotal===null?'price unavailable':'from '+money(lineTotal)));
  }
  lines.push('','Lowest demo basket total: '+(total===null?'incomplete — one or more prices unavailable':money(total)));
  if(el('budget').value)lines.push('My budget: '+money(Math.round(Number(el('budget').value)*100)));
  lines.push('','DEMO ONLY: all products, stores and prices are fictional examples, not live retailer offers.');
  return lines.join('\n');
}
async function shareList(){
  if(!list.size)return;
  const text=buildShareText();
  const status=el('share-status');
  status.textContent='';
  if(typeof navigator.share==='function'){
    try{
      await navigator.share({title:'My TrolleyRand shopping list',text});
      status.textContent='Shopping list shared.';
    }catch(error){
      if(error&&error.name==='AbortError')status.textContent='Sharing cancelled.';
      else status.textContent='Could not share this list. Try copying it instead.';
    }
    return;
  }
  try{
    await navigator.clipboard.writeText(text);
    status.textContent='Shopping list copied. Paste it into a message to share.';
  }catch{
    status.textContent='Copy is unavailable in this browser. Try downloading the CSV instead.';
  }
}
function renderBasket(){
  const root=el('basket-list');root.replaceChildren();
  let itemCount=0;
  for(const [id,q] of list){
    const p=products[id];itemCount+=q;
    const li=document.createElement('li');li.className='basket-item';
    const details=document.createElement('div');
    const name=document.createElement('span');name.className='basket-name';name.textContent=p.name;
    const unit=document.createElement('span');unit.className='basket-unit';unit.textContent=p.unit+' · Qty '+q;
    const total=document.createElement('span');total.className='basket-line-total';const availablePrice=lowestAvailable(p.prices);total.textContent=availablePrice===null?'Price unavailable':'From '+money(availablePrice*q);
    details.append(name,unit,total);
    const controls=document.createElement('div');controls.className='quantity-controls';
    const minus=document.createElement('button');minus.type='button';minus.textContent='−';minus.setAttribute('aria-label','Decrease '+p.name);minus.onclick=()=>{if(q<=1)list.delete(id);else list.set(id,q-1);render()};
    const qty=document.createElement('span');qty.textContent=String(q);
    const plus=document.createElement('button');plus.type='button';plus.textContent='+';plus.setAttribute('aria-label','Increase '+p.name);plus.disabled=q>=99;plus.onclick=()=>add(id);
    controls.append(minus,qty,plus);li.append(details,controls);root.append(li);
  }
  el('basket-empty').hidden=itemCount>0;
  el('export-list').disabled=itemCount===0;
  el('share-list').disabled=itemCount===0;
  if(itemCount===0)el('share-status').textContent='';
  el('basket-count').textContent=itemCount+' '+(itemCount===1?'item':'items');
  el('hero-items').textContent=String(itemCount);
}
function csvCell(value){
  const text=String(value);
  return '"'+text.replace(/"/g,'""')+'"';
}
function exportList(){
  if(!list.size)return;
  const rows=[
    ['TrolleyRand shopping list — '+activeList().name],
    ['DEMO EXPORT — all stores and prices are fictional, not live retailer offers'],
    ['Product','Pack size','Quantity',...stores.map(store=>store+' demo price'), 'Lowest demo line total']
  ];
  let grandTotal=0;
  for(const [id,q] of list){
    const p=products[id];
    const unitPrice=lowestAvailable(p.prices);
    const lowest=unitPrice===null?null:unitPrice*q;
    if(lowest===null)grandTotal=null;else if(grandTotal!==null)grandTotal+=lowest;
    rows.push([p.name,p.unit,q,...p.prices.map(price=>price===null?'Unavailable':money(price)),lowest===null?'Unavailable':money(lowest)]);
  }
  rows.push(['','','','','','','Lowest demo basket total',grandTotal===null?'Incomplete — one or more prices unavailable':money(grandTotal)]);
  rows.push(['Budget (if entered)',el('budget').value?money(Math.round(Number(el('budget').value)*100)):'Not set']);
  const csv='\uFEFF'+rows.map(row=>row.map(csvCell).join(',')).join('\r\n');
  const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const link=document.createElement('a');link.href=url;link.download='trolleyrand-demo-shopping-list.csv';
  document.body.append(link);link.click();link.remove();URL.revokeObjectURL(url);
}
function renderComparison(){
  const result=BasketEngine.compare(products,list,stores.length);
  const totals=el('store-totals');totals.replaceChildren();
  const cheapestIndex=result.cheapest===null?-1:result.totals.indexOf(result.cheapest);
  stores.forEach((store,i)=>{
    const unavailable=result.totals[i]===null;
    const row=document.createElement('div');row.className='store-row'+(i===cheapestIndex&&list.size?' best':'')+(unavailable?' unavailable':'');
    const label=document.createElement('span');label.className='store-name';label.textContent=store;
    if(i===cheapestIndex&&list.size){const best=document.createElement('span');best.className='best-label';best.textContent='LOWEST COMPLETE';label.append(best)}
    const value=document.createElement('strong');value.textContent=unavailable?'Incomplete — '+result.unavailableByStore[i]+' missing':money(result.totals[i]);
    row.append(label,value);totals.append(row);
  });
  el('hero-total').textContent=result.cheapest===null?'No complete basket':money(result.cheapest);
  el('split-total').textContent=result.split===null?'Incomplete':money(result.split);
  if(!list.size)el('saving-line').textContent='Add groceries to see the comparison.';
  else if(result.missingProductCount>0)el('saving-line').textContent=result.missingProductCount+' item(s) have no available price at any store. A complete basket cannot be calculated.';
  else if(result.cheapest===null)el('saving-line').textContent='No single store has a complete priced basket. The split estimate uses the lowest available price for each item.';
  else if(result.saving>0)el('saving-line').textContent='Potential saving by mixing stores: '+money(result.saving);
  else el('saving-line').textContent='The split basket is the same price as the cheapest single store.';
  const budgetText=el('budget-message');
  const raw=el('budget').value;
  if(raw===''||!Number.isFinite(Number(raw))||Number(raw)<0){budgetText.textContent='Add a budget to track your spend.'}
  else if(result.split===null){budgetText.textContent='A complete split-store basket is not available, so the budget comparison is unavailable.'}
  else{
    const cents=Math.round(Number(raw)*100),difference=cents-result.split;
    budgetText.textContent=difference>=0?'Your lowest estimated basket is '+money(difference)+' under your '+money(cents)+' budget.':'Your lowest estimated basket is '+money(-difference)+' over your '+money(cents)+' budget.';
    budgetText.style.color=difference>=0?'#176747':'#a34b40';
  }
}
function render(){renderProducts();renderBasket();renderComparison();save()}
el('search').addEventListener('input',renderProducts);
el('category').addEventListener('change',renderProducts);
el('sort').addEventListener('change',renderProducts);
el('budget').addEventListener('input',()=>{renderComparison();save()});
el('clear').addEventListener('click',()=>{list.clear();render()});
el('export-list').addEventListener('click',exportList);
el('share-list').addEventListener('click',shareList);
el('list-select').addEventListener('change',event=>switchList(event.target.value));
el('new-list').addEventListener('click',createList);
el('save-list-name').addEventListener('click',renameList);
el('delete-list').addEventListener('click',deleteList);
load();renderListManager();renderProducts();render();