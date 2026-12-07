'use strict';

const products = [
  {id:0,name:'Fresh full cream milk',unit:'2 L',category:'Dairy & eggs',emoji:'🥛',prices:[3299,3499,3699]},
  {id:1,name:'Brown sandwich bread',unit:'700 g',category:'Bakery',emoji:'🍞',prices:[1999,1799,1899]},
  {id:2,name:'Long grain rice',unit:'2 kg',category:'Pantry',emoji:'🍚',prices:[3999,4299,3799]},
  {id:3,name:'Large eggs',unit:'18 pack',category:'Dairy & eggs',emoji:'🥚',prices:[6499,6999,5999]},
  {id:4,name:'Red apples',unit:'1 kg',category:'Fruit & veg',emoji:'🍎',prices:[2499,2299,2599]},
  {id:5,name:'Penne pasta',unit:'500 g',category:'Pantry',emoji:'🍝',prices:[1799,1999,1699]},
  {id:6,name:'Cheddar cheese',unit:'400 g',category:'Dairy & eggs',emoji:'🧀',prices:[5799,5499,5999]},
  {id:7,name:'Bananas',unit:'1 kg',category:'Fruit & veg',emoji:'🍌',prices:[2199,2399,1999]},
  {id:8,name:'Rolled oats',unit:'1 kg',category:'Pantry',emoji:'🥣',prices:[3299,3599,3199]},
  {id:9,name:'Sunflower oil',unit:'2 L',category:'Pantry',emoji:'🫒',prices:[4999,4799,5299]},
  {id:10,name:'Dishwashing liquid',unit:'750 ml',category:'Household',emoji:'🧴',prices:[2499,2699,2399]},
  {id:11,name:'Toilet paper',unit:'9 rolls',category:'Household',emoji:'🧻',prices:[6999,7299,6799]}
];
const stores=['Demo Market','Everyday Foods','Value Basket'];
const list=new Map();
const el=id=>document.getElementById(id);
const money=c=>new Intl.NumberFormat('en-ZA',{style:'currency',currency:'ZAR'}).format(c/100);
const storageKey='trolleyrand.demo.v2';

function save(){
  try{localStorage.setItem(storageKey,JSON.stringify({items:[...list],budget:el('budget').value}));el('storage').textContent='Your demo list is saved only in this browser.'}
  catch{el('storage').textContent='Browser storage is unavailable. Your list will last until this page is closed.'}
}
function load(){
  try{
    const saved=JSON.parse(localStorage.getItem(storageKey)||'{}');
    for(const [id,q] of saved.items||[])if(Number.isInteger(id)&&products[id]&&Number.isInteger(q)&&q>0&&q<=99)list.set(id,q);
    if(typeof saved.budget==='string')el('budget').value=saved.budget;
  }catch{el('storage').textContent='Could not restore the previous demo list.'}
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
  const root=el('products');root.replaceChildren();
  for(const p of filtered){
    const card=document.createElement('article');card.className='product-card';
    const emoji=document.createElement('div');emoji.className='product-emoji';emoji.textContent=p.emoji;
    const cat=document.createElement('div');cat.className='product-category';cat.textContent=p.category;
    const name=document.createElement('h3');name.textContent=p.name;
    const unit=document.createElement('div');unit.className='product-unit';unit.textContent=p.unit;
    const row=document.createElement('div');row.className='product-price-row';
    const price=document.createElement('span');price.className='product-price';price.textContent='From '+money(Math.min(...p.prices));
    const btn=document.createElement('button');btn.className='add-button';btn.type='button';btn.textContent='+';btn.setAttribute('aria-label','Add '+p.name+' to trolley');btn.addEventListener('click',()=>add(p.id));
    row.append(price,btn);card.append(emoji,cat,name,unit,row);root.append(card);
  }
  el('product-count').textContent=filtered.length+' products';
  el('empty-products').hidden=filtered.length!==0;
}
function buildShareText(){
  const lines=['TrolleyRand shopping list',''];
  let total=0;
  for(const [id,q] of list){
    const p=products[id];
    const lineTotal=Math.min(...p.prices)*q;
    total+=lineTotal;
    lines.push(p.name+' ('+p.unit+') × '+q+' — from '+money(lineTotal));
  }
  lines.push('','Lowest demo basket total: '+money(total));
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
    const total=document.createElement('span');total.className='basket-line-total';total.textContent='From '+money(Math.min(...p.prices)*q);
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
    ['TrolleyRand shopping list'],
    ['DEMO EXPORT — all stores and prices are fictional, not live retailer offers'],
    ['Product','Pack size','Quantity',...stores.map(store=>store+' demo price'), 'Lowest demo line total']
  ];
  let grandTotal=0;
  for(const [id,q] of list){
    const p=products[id];
    const lowest=Math.min(...p.prices)*q;
    grandTotal+=lowest;
    rows.push([p.name,p.unit,q,...p.prices.map(price=>money(price)),money(lowest)]);
  }
  rows.push(['','','','','','','Lowest demo basket total',money(grandTotal)]);
  rows.push(['Budget (if entered)',el('budget').value?money(Math.round(Number(el('budget').value)*100)):'Not set']);
  const csv='\uFEFF'+rows.map(row=>row.map(csvCell).join(',')).join('\\r\
');
  const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const link=document.createElement('a');link.href=url;link.download='trolleyrand-demo-shopping-list.csv';
  document.body.append(link);link.click();link.remove();URL.revokeObjectURL(url);
}
function renderComparison(){
  const result=BasketEngine.compare(products,list,stores.length);
  const totals=el('store-totals');totals.replaceChildren();
  const cheapestIndex=result.totals.indexOf(result.cheapest);
  stores.forEach((store,i)=>{
    const row=document.createElement('div');row.className='store-row'+(i===cheapestIndex&&list.size?' best':'');
    const label=document.createElement('span');label.className='store-name';label.textContent=store;
    if(i===cheapestIndex&&list.size){const best=document.createElement('span');best.className='best-label';best.textContent='LOWEST';label.append(best)}
    const value=document.createElement('strong');value.textContent=money(result.totals[i]);
    row.append(label,value);totals.append(row);
  });
  el('hero-total').textContent=money(result.cheapest);
  el('split-total').textContent=money(result.split);
  el('saving-line').textContent=list.size?(result.saving>0?'Potential saving by mixing stores: '+money(result.saving):'The split basket is the same price as the cheapest single store.'):'Add groceries to see the comparison.';
  const budgetText=el('budget-message');
  const raw=el('budget').value;
  if(raw===''||!Number.isFinite(Number(raw))||Number(raw)<0){budgetText.textContent='Add a budget to track your spend.'}
  else{
    const cents=Math.round(Number(raw)*100),difference=cents-result.cheapest;
    budgetText.textContent=difference>=0?'You are '+money(difference)+' under your cheapest single-store total.':'You are '+money(-difference)+' over your cheapest single-store total.';
    budgetText.style.color=difference>=0?'#176747':'#a34b40';
  }
}
function render(){renderBasket();renderComparison();save()}
el('search').addEventListener('input',renderProducts);
el('category').addEventListener('change',renderProducts);
el('budget').addEventListener('input',()=>{renderComparison();save()});
el('clear').addEventListener('click',()=>{list.clear();render()});
el('export-list').addEventListener('click',exportList);
el('share-list').addEventListener('click',shareList);
load();renderProducts();render();