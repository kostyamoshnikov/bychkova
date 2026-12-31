const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const host='yulia-bychkova.ru', base='https://'+host;
const api='https://yulia-bychkova-dance.devotedsnipe8.chatgpt.site/api/public-brief';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true});
 try {
  for(const lang of ['ru','en']){
   const en=lang==='en',prefix=en?'/en/':'/';
   const page=await browser.newPage({viewport:{width:en?390:360,height:800},serviceWorkers:'block'});
   let metrics=false,posts=0;
   const unexpected=[],errors=[];
   page.on('pageerror',err=>errors.push(err.message));
   await page.route('**/*',async r=>{
    const req=r.request(),url=new URL(req.url());
    if(url.hostname==='mc.yandex.ru'){metrics=true;return r.abort()}
    if(req.method()==='POST'&&url.href===api){
      posts++;
      const data=JSON.parse(req.postData());
      return r.fulfill({status:201,headers:{'Access-Control-Allow-Origin':base},json:{ok:true,id:'web-'+data.id,duplicate:false}})
    }
    if(!['GET','HEAD','OPTIONS'].includes(req.method())){
      unexpected.push(req.method()+' '+url.origin+url.pathname);
      return r.abort();
    }
    return r.continue()
   });
   const q=s=>page.locator(s);
   async function load(path){
     console.log(lang,base+prefix+path);
     const res=await page.goto(base+prefix+path,{waitUntil:'domcontentloaded',timeout:30000});
     assert.equal(res.status(),200);
     assert.equal(await q('html').getAttribute('lang'),lang);
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
   }
   await load('');
   const status=await page.evaluate(async url=>{const r=await fetch(url,{credentials:'omit',redirect:'error'});return r.json()},api);
   assert.equal(status.site,host);assert.equal(status.ready,true);
   await q('.hero .controls button').last().evaluate(a=>a.click());
   await page.waitForFunction(()=>document.querySelector('.hero .progress span')?.textContent==='02');
   await q('.email a').evaluate(a=>a.click());
   const form=q('dialog[open] form');
   await form.locator('textarea').fill('QA');
   await form.locator('input[type=email]').fill('qa@example.invalid');
   await form.locator('input[type=checkbox]').check();
   await form.evaluate(f=>{f.requestSubmit();f.requestSubmit()});
   await form.getByText(/web-[a-f0-9-]{36}/).waitFor();
   assert.equal(posts,1);
   if(!en){
     assert.equal(await q('[data-legal-links] a[href="/legal.html"]').count(),1);
     assert.equal(await q('[data-legal-links] a[href="/legal-en.html"]').count(),1);
   }
   assert.deepEqual(errors,[]);
   await load('dokumenty/cookies/');
   assert.equal(metrics,false);
   const choice=q('[data-analytics-choice]');
   assert.equal(await choice.count(),1);
   await choice.evaluate(b=>b.click());
   await q('script[src*="mc.yandex.ru/metrika/tag.js"]').waitFor({state:'attached'});
   await page.waitForFunction(()=>window.portfolioMetrics===true);
   assert.equal(await page.evaluate(()=>window.ym.a[0][2].webvisor),false);
   await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}),choice.evaluate(b=>b.click())]);
   assert.equal(await q('script[src*="mc.yandex.ru"]').count(),0);
   assert.deepEqual(unexpected,[]);
   await page.close();
   console.log(lang,'OK');
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
