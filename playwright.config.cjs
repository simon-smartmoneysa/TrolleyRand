const {defineConfig}=require('@playwright/test');
module.exports=defineConfig({
  testDir:'./tests/browser',
  reporter:'list',
  use:{baseURL:'http://127.0.0.1:4173',headless:true},
  webServer:{
    command:'npx wrangler pages dev . --ip 127.0.0.1 --port 4173 --compatibility-date=2026-05-03',
    url:'http://127.0.0.1:4173',
    reuseExistingServer:!process.env.CI,
    timeout:30000
  }
});
