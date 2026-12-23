// A browser that saved the retired Supabase project must connect to the current one.
// Usage: node tests/farol4-retired-config-browser.cjs (FAROL_URL selects another address).
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const url=process.env.FAROL_URL||'http://127.0.0.1:4337/farol4/',browser=await chromium.launch({headless:true});
 try{
  const page=await (await browser.newContext()).newPage(),hosts=[];
  page.on('websocket',s=>hosts.push(new URL(s.url()).host));
  await page.addInitScript(()=>{if(!sessionStorage.getItem('seeded')){sessionStorage.setItem('seeded','1');localStorage.setItem('farol4-config',JSON.stringify({url:'https://jabjrarpaukcmouhqqrz.supabase.co',key:'sb_publishable_old'}));}});
  await page.goto(url);
  const site=(await (await page.request.get(new URL('config.json',url).href)).json()).url;
  await page.waitForFunction(u=>document.querySelector('#supabaseUrl').value===u,site,{timeout:10000});
  await page.evaluate(()=>document.querySelector('#createPair').click());
  await page.waitForFunction(()=>document.querySelector('#serviceStatus').textContent==='Supabase · conectado',{},{timeout:20000});
  assert.deepEqual([...new Set(hosts)],[new URL(site).host]);
  assert.equal(await page.evaluate(()=>localStorage.getItem('farol4-config')),null);
  console.log('PASS: retired saved project ignored, connected to',new URL(site).host);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
