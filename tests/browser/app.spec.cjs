const {test,expect}=require('@playwright/test');

async function overrideFirstProductPrices(page,mode){
  await page.addInitScript((selectedMode)=>{
    window.__trolleyRandPriceOverride=selectedMode;
    Object.defineProperty(window,'TrolleyRandCatalogue',{
      configurable:true,
      set(api){
        const original=api.toAppProducts.bind(api);
        api.toAppProducts=(data)=>{
          const products=original(data);
          if(window.__trolleyRandPriceOverride==='one-store-missing')products[0].prices=[null,...products[0].prices.slice(1)];
          if(window.__trolleyRandPriceOverride==='all-stores-missing')products[0].prices=products[0].prices.map(()=>null);
          return products;
        };
        Object.defineProperty(window,'TrolleyRandCatalogue',{configurable:true,writable:true,value:api});
      }
    });
  },mode);
  await page.reload();
}

test.beforeEach(async({page})=>{
  await page.goto('/');
  await page.evaluate(()=>localStorage.clear());
  await page.reload();
});

test('renders clearly labelled fictional demo catalogue',async({page})=>{
  await expect(page.getByText('DEMO MODE · ALL PRICES ARE FICTIONAL')).toBeVisible();
  await expect(page.locator('.product-card')).toHaveCount(30);
  await expect(page.getByText('The products, stores and prices below are fictional examples',{exact:false})).toBeVisible();
  await expect(page.locator('.product-card').filter({has:page.getByRole('heading',{name:'Brown sandwich bread'})}).first().locator('.product-unit-price')).toContainText('25,70');
  await expect(page.locator('.product-card').filter({has:page.getByRole('heading',{name:'Fresh full cream milk'})}).first().locator('.product-unit-price')).toContainText('16,50');
});

test('search and category filters narrow the catalogue',async({page})=>{
  await page.getByRole('searchbox',{name:'Search groceries'}).fill('milk');
  await expect(page.locator('.product-card')).toHaveCount(2);
  await expect(page.getByRole('heading',{name:'Fresh full cream milk'})).toHaveCount(2);
  await page.getByRole('searchbox',{name:'Search groceries'}).fill('');
  await page.getByLabel('Filter by category').selectOption('Pantry');
  await expect(page.locator('.product-card')).toHaveCount(9);
});

test('sorts the filtered catalogue by price, unit price and name',async({page})=>{
  const sort=page.getByRole('combobox',{name:'Sort products'});
  await sort.selectOption('name-asc');
  await expect(page.locator('.product-card').first().getByRole('heading')).toHaveText('Baked beans');
  await expect(page.locator('.product-card').nth(1).getByRole('heading')).toHaveText('Bananas');
  await sort.selectOption('price-asc');
  await expect(page.locator('.product-card').first().getByRole('heading')).toHaveText('Brown sandwich bread');
  await expect(page.locator('.product-card').first().locator('.product-unit')).toHaveText('350 g');
  await page.getByLabel('Filter by category').selectOption('Pantry');
  await sort.selectOption('unit-price-asc');
  const cards=page.locator('.product-card');
  await expect(cards).toHaveCount(9);
  const unitPriceLabels=await cards.locator('.product-unit-price').allTextContents();
  const unitPrices=unitPriceLabels.map(label=>Number(label.replace(/[^\d,]/g,'').replace(',','.')));
  expect(unitPrices.every(Number.isFinite)).toBeTruthy();
  expect(unitPrices).toEqual([...unitPrices].sort((left,right)=>left-right));
});

test('adds items, changes quantities and compares store and split totals',async({page})=>{
  await page.getByRole('button',{name:/Add (?:one )?Fresh full cream milk 2 L to trolley/}).click();
  await page.getByRole('button',{name:/Add (?:one )?Brown sandwich bread 700 g to trolley/}).click();
  await expect(page.locator('#basket-count')).toHaveText('2 items');
  const milkCard=page.locator('.product-card').filter({has:page.getByRole('heading',{name:'Fresh full cream milk'}).first()}).first();
  const milkAdd=milkCard.locator('.add-button');
  await expect(milkAdd).toHaveText('+');
  await expect(milkCard.locator('.qty-indicator')).toHaveText('Added · Qty 1');
  await expect(milkAdd).toHaveAttribute('aria-label',/Current quantity 1/);
  await expect(page.locator('#basket-empty')).toBeHidden();
  await expect(page.locator('#hero-total')).toContainText('52,98');
  await expect(page.locator('#split-total')).toContainText('50,98');
  await page.getByRole('button',{name:'Increase Fresh full cream milk'}).click();
  await expect(milkAdd).toHaveText('+');
  await expect(milkCard.locator('.qty-indicator')).toHaveText('Added · Qty 2');
  await expect(page.locator('#basket-count')).toHaveText('3 items');
  await expect(page.locator('#hero-items')).toHaveText('3');
  await expect(page.locator('#split-total')).toContainText('83,97');
});

test('tracks budget and persists the list in this browser',async({page})=>{
  await page.getByRole('button',{name:/Add (?:one )?Brown sandwich bread 700 g to trolley/}).click();
  await page.locator('#budget').fill('10');
  await expect(page.locator('#budget-message')).toContainText('over your');
  await expect(page.locator('#budget-message')).toContainText('budget');
  await expect(page.locator('#budget-message')).toContainText('lowest estimated basket');
  await page.reload();
  await expect(page.locator('#basket-count')).toHaveText('1 item');
  await expect(page.locator('#budget')).toHaveValue('10');
});

test('clear shopping list resets basket totals',async({page})=>{
  await page.getByRole('button',{name:/Add (?:one )?Fresh full cream milk 2 L to trolley/}).click();
  await page.getByRole('button',{name:'Clear shopping list'}).click();
  await expect(page.locator('#basket-count')).toHaveText('0 items');
  await expect(page.locator('#hero-total')).toContainText('0,00');
  await expect(page.locator('#basket-empty')).toBeVisible();
});

test('fits a narrow mobile viewport without horizontal page overflow',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.reload();
  await expect(page.getByRole('heading',{name:'Find your groceries'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Shopping trolley'})).toBeVisible();
  const dimensions=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,content:document.documentElement.scrollWidth}));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
  await page.getByRole('button',{name:/Add (?:one )?Fresh full cream milk 2 L to trolley/}).click();
  await expect(page.locator('#basket-count')).toHaveText('1 item');
});

test('shows a useful empty state when search has no matches',async({page})=>{
  await page.getByRole('searchbox',{name:'Search groceries'}).fill('not-a-grocery');
  await expect(page.locator('#empty-products')).toBeVisible();
  await expect(page.locator('.product-card')).toHaveCount(0);
});


test('downloads a valid, clearly labelled fictional CSV shopping list',async({page})=>{
  const exportButton=page.getByRole('button',{name:'Download list (CSV)'});
  await expect(exportButton).toBeDisabled();
  await page.getByRole('button',{name:/Add (?:one )?Fresh full cream milk 2 L to trolley/}).click();
  await page.locator('#budget').fill('500');
  await expect(exportButton).toBeEnabled();
  const downloadPromise=page.waitForEvent('download');
  await exportButton.click();
  const download=await downloadPromise;
  expect(download.suggestedFilename()).toBe('trolleyrand-demo-shopping-list.csv');
  const filePath=await download.path();
  const csv=await require('node:fs/promises').readFile(filePath,'utf8');
  expect(csv.startsWith('\uFEFF')).toBeTruthy();
  expect(csv).toContain('\r\n');
  expect(csv).not.toContain('\\r');
  expect(csv).toContain('DEMO EXPORT');
  expect(csv).toContain('Fresh full cream milk');
  expect(csv).toContain('Lowest demo basket total');
  expect(csv).toContain('500,00');
});
test('shares a list with native Web Share and includes the fictional-data warning',async({page})=>{
  await page.getByRole('button',{name:/Add (?:one )?Fresh full cream milk 2 L to trolley/}).click();
  await page.evaluate(()=>{
    window.__sharedPayload=null;
    navigator.share=async payload=>{window.__sharedPayload=payload};
  });
  await page.getByRole('button',{name:'Share list'}).click();
  const payload=await page.evaluate(()=>window.__sharedPayload);
  expect(payload.title).toBe('My TrolleyRand shopping list');
  expect(payload.text).toContain('Fresh full cream milk (2 L) × 1');
  expect(payload.text).toContain('DEMO ONLY');
  await expect(page.locator('#share-status')).toHaveText('Shopping list shared.');
});

test('copies a list when native Web Share is unavailable',async({page})=>{
  await page.getByRole('button',{name:/Add (?:one )?Brown sandwich bread 700 g to trolley/}).click();
  await page.evaluate(()=>{
    Object.defineProperty(navigator,'share',{configurable:true,value:undefined});
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>{window.__copiedText=value}}});
  });
  await page.getByRole('button',{name:'Share list'}).click();
  const copied=await page.evaluate(()=>window.__copiedText);
  expect(copied).toContain('Brown sandwich bread (700 g) × 1');
  expect(copied).toContain('DEMO ONLY');
  await expect(page.locator('#share-status')).toContainText('copied');
});

test('share and CSV actions are disabled for an empty trolley',async({page})=>{
  await expect(page.getByRole('button',{name:'Share list'})).toBeDisabled();
});


test('compares only explicitly matched milk pack sizes and can add either size',async({page})=>{
  const milkCard=page.locator('.product-card').filter({has:page.getByRole('heading',{name:'Fresh full cream milk'}).first()}).first();
  await milkCard.getByRole('button',{name:'Compare pack sizes'}).click();
  const comparison=milkCard.locator('.pack-comparison');
  await expect(comparison).toContainText('2 L');
  await expect(comparison).toContainText('1 L');
  await expect(comparison.locator('.pack-comparison-row')).toHaveCount(2);
  await expect(comparison).toContainText(/16,50\s*\/ L/);
  await comparison.getByRole('button',{name:/Add (?:one )?Fresh full cream milk 1 L to trolley/}).click();
  await expect(page.locator('#basket-list')).toContainText('1 L');
  await expect(comparison.locator('.pack-comparison-row').nth(1).locator('button')).toHaveText('Add');
  await expect(comparison.locator('.pack-comparison-row').nth(1).locator('.qty-indicator')).toHaveText('Qty 1');
});


test('compares bread pack sizes within the bread family',async({page})=>{
  const breadCard=page.locator('.product-card').filter({has:page.getByRole('heading',{name:'Brown sandwich bread'})}).first();
  await breadCard.getByRole('button',{name:'Compare pack sizes'}).click();
  const comparison=breadCard.locator('.pack-comparison');
  await expect(comparison).toContainText('700 g');
  await expect(comparison).toContainText('350 g');
  await expect(comparison.locator('.pack-comparison-row')).toHaveCount(2);
  await expect(comparison).toContainText(/25,70\s*\/ kg/);
  await comparison.getByRole('button',{name:/Add (?:one )?Brown sandwich bread 350 g to trolley/}).click();
  await expect(page.locator('#basket-list')).toContainText('350 g');
});


test('creates, switches, renames and deletes separate browser-local shopping lists',async({page})=>{
  await page.getByRole('button',{name:/Add (?:one )?Brown sandwich bread 700 g to trolley/}).click();
  await page.locator('#budget').fill('150');
  await page.getByRole('button',{name:'New list'}).click();
  await expect(page.locator('#basket-count')).toHaveText('0 items');
  await expect(page.locator('#list-select option')).toHaveCount(2);
  await page.getByRole('button',{name:/Add (?:one )?Fresh full cream milk 2 L to trolley/}).click();
  await page.locator('#budget').fill('300');
  const select=page.getByLabel('Choose shopping list');
  await select.selectOption({label:'My shopping list'});
  await expect(page.locator('#basket-list')).toContainText('700 g');
  const breadCard=page.locator('.product-card').filter({has:page.getByRole('heading',{name:'Brown sandwich bread'}).first()}).first();
  await expect(breadCard.locator('.add-button')).toHaveText('+');
  await expect(breadCard.locator('.qty-indicator')).toHaveText('Added · Qty 1');
  await expect(page.locator('#basket-list')).not.toContainText('2 L');
  await expect(page.locator('#budget')).toHaveValue('150');
  await select.selectOption({label:'Shopping list 2'});
  await expect(page.locator('#basket-list')).toContainText('2 L');
  await expect(page.locator('#budget')).toHaveValue('300');
  await page.locator('#list-name').fill('Weekend shop');
  await page.getByRole('button',{name:'Save name'}).click();
  await expect(select.locator('option:checked')).toHaveText('Weekend shop');
  page.once('dialog',dialog=>dialog.accept());
  await page.getByRole('button',{name:'Delete'}).click();
  await expect(page.locator('#list-select option')).toHaveCount(1);
  await expect(page.locator('#basket-list')).toContainText('700 g');
});

test('restores multiple lists after reload and migrates an older single-list save',async({page})=>{
  await page.getByRole('button',{name:'New list'}).click();
  await page.getByRole('button',{name:/Add (?:one )?Fresh full cream milk 1 L to trolley/}).click();
  await page.reload();
  await expect(page.locator('#basket-list')).toContainText('1 L');
  await expect(page.locator('#list-select option')).toHaveCount(2);
  await page.evaluate(()=>{
    localStorage.setItem('trolleyrand.demo.v2',JSON.stringify({items:[[1,2]],budget:'450'}));
  });
  await page.reload();
  await expect(page.locator('#basket-count')).toHaveText('2 items');
  await expect(page.locator('#basket-list')).toContainText('700 g');
  await expect(page.locator('#budget')).toHaveValue('450');
  await expect(page.locator('#list-select option')).toHaveCount(1);
});

test('marks missing store prices as incomplete instead of treating them as zero',async({page})=>{
  await overrideFirstProductPrices(page,'one-store-missing');
  await page.getByRole('button',{name:/Add (?:one )?Fresh full cream milk 2 L to trolley/}).click();
  await expect(page.locator('#store-totals')).toContainText('Incomplete — 1 missing');
  await expect(page.locator('#store-totals')).not.toContainText('R0,00');
  await expect(page.locator('#split-total')).not.toContainText('R0,00');
  await expect(page.locator('#saving-line')).toContainText('same price as the cheapest single store');
});

test('does not claim a complete basket when an item has no price at any store',async({page})=>{
  await overrideFirstProductPrices(page,'all-stores-missing');
  await page.getByRole('button',{name:/Add (?:one )?Fresh full cream milk 2 L to trolley/}).click();
  await expect(page.locator('#hero-total')).toHaveText('No complete basket');
  await expect(page.locator('#split-total')).toHaveText('Incomplete');
  await expect(page.locator('#saving-line')).toContainText('no available price at any store');
  await page.locator('#budget').fill('500');
  await expect(page.locator('#budget-message')).toContainText('budget comparison is unavailable');
  const downloadPromise=page.waitForEvent('download');
  await page.getByRole('button',{name:'Download list (CSV)'}).click();
  const download=await downloadPromise;
  const csv=await require('node:fs/promises').readFile(await download.path(),'utf8');
  expect(csv).toContain('Unavailable');
  expect(csv).toContain('Incomplete — one or more prices unavailable');
});

test('keeps the recovery warning visible when saved JSON is corrupt',async({page})=>{
  await page.evaluate(()=>localStorage.setItem('trolleyrand.demo.v2','{not valid JSON'));
  await page.reload();
  await expect(page.locator('#storage')).toContainText('Could not restore the previous demo lists');
  await expect(page.locator('#storage')).toContainText('Your new list is saved only in this browser');
});

test('remains usable when browser storage reads and writes are blocked',async({page})=>{
  await page.addInitScript(()=>{
    Storage.prototype.getItem=()=>{throw new DOMException('Blocked','SecurityError')};
    Storage.prototype.setItem=()=>{throw new DOMException('Blocked','SecurityError')};
  });
  await page.reload();
  await expect(page.locator('#storage')).toContainText('Browser storage is unavailable');
  await page.getByRole('button',{name:/Add (?:one )?Fresh full cream milk 2 L to trolley/}).click();
  await expect(page.locator('#basket-count')).toHaveText('1 item');
  await expect(page.locator('#storage')).toContainText('Browser storage is unavailable');
});

test('keeps the shopping session usable and warns when storage writes fail',async({page})=>{
  await page.addInitScript(()=>{
    Storage.prototype.setItem=()=>{throw new DOMException('Quota exceeded','QuotaExceededError')};
  });
  await page.reload();
  await expect(page.locator('#storage')).toContainText('Browser storage is unavailable');
  await page.getByRole('button',{name:/Add (?:one )?Brown sandwich bread 700 g to trolley/}).click();
  await expect(page.locator('#basket-count')).toHaveText('1 item');
  await expect(page.locator('#storage')).toContainText('Your lists will last until this page is closed');
});

