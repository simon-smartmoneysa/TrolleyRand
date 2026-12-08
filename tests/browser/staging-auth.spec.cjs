const {test,expect}=require('@playwright/test');

test('staging hostname requires the configured administrator Basic Auth credentials',async({request})=>{
  const url='http://127.0.0.1:4173/';
  const host='trolleyrand-staging.pages.dev';
  const missing=await request.get(url,{headers:{Host:host}});
  expect(missing.status()).toBe(401);
  expect(missing.headers()['www-authenticate']).toContain('Basic');

  const wrong=await request.get(url,{headers:{
    Host:host,
    Authorization:'Basic '+Buffer.from('ci-admin:wrong-password').toString('base64')
  }});
  expect(wrong.status()).toBe(401);

  const accepted=await request.get(url,{headers:{
    Host:host,
    Authorization:'Basic '+Buffer.from('ci-admin:ci-only-test-password').toString('base64')
  }});
  expect(accepted.status()).toBe(200);
  expect(accepted.headers()['x-robots-tag']).toContain('noindex');
});
