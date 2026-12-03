/* Local read-only functional baseline QA. No application source writes. */
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const crypto = require('node:crypto');
const { chromium } = require('/workspace/com-pub-spon-003-hit-test-002/bench/node_modules/playwright');
const root = '/workspace/uxi-qual-001/source';
const out = '/workspace/uxi-qual-001/qa-baseline';
const results = {started: new Date().toISOString(), source: 'bc3969e133c8e5c31b33a924ed10ba8eb9d0cdc8', viewport: {width:390,height:844}, browser: '/usr/bin/chromium', fontPolicy: 'Google Fonts CSS replaced in-browser by bundled Nunito font declarations for Nunito, Outfit and Inter. Source files and application JS unmodified. External font availability and original font metrics are not certified.', checks: [], logs: []};
const sha = () => crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'revue/hab-vit-001.html'))).digest('hex');
results.sourceHashBefore=sha();
function record(locale,name,pass,details) { results.checks.push({locale,name,status:pass?'PASS':'FAIL',details}); fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2)); }
function blocked(locale,name,details) {results.checks.push({locale,name,status:'BLOCKED',details});}
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{
  const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
  fs.readFile(file,(error,data)=>{if(error){res.writeHead(404);res.end('Not found');return;}res.setHeader('content-type',types[path.extname(file)]||'application/octet-stream');res.end(data);});
});
async function settle(page){await page.waitForLoadState('domcontentloaded'); await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(200);}
async function measure(page){return page.locator('#feed > article').evaluateAll(cards=>cards.map(c=>{const r=c.getBoundingClientRect();return {id:Number(c.querySelector('[data-open]').dataset.open),shop:c.querySelector('.reference-shop strong').textContent,width:r.width,height:r.height,photoHeight:c.querySelector('.picture').getBoundingClientRect().height,photoWidth:c.querySelector('.picture').getBoundingClientRect().width};}));}
async function overflow(page){return page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth,offenders:[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width && (r.right>innerWidth+1||r.left < -1)&&getComputedStyle(e).position!=='fixed';}).slice(0,20).map(e=>({tag:e.tagName,id:e.id,class:e.className,rect:{left:e.getBoundingClientRect().left,right:e.getBoundingClientRect().right}}))}));}
async function scanClosed(page){return (await page.locator('#scan-welcome[open]').count())===0;}
async function safe(locale,name,fn){try{await fn();}catch(e){record(locale,name,false,{error:e.message,stack:e.stack});}}
(async()=>{
  await new Promise(resolve=>server.listen(18767,'127.0.0.1',resolve));
  const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
  results.browserVersion=browser.version();
  results.playwrightVersion=require('/workspace/com-pub-spon-003-hit-test-002/bench/node_modules/playwright/package.json').version;
  try{
  for(const locale of ['nl','en']){
    const context=await browser.newContext({viewport:results.viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1,locale:locale==='nl'?'nl-NL':'en-GB'});
    await context.route('https://fonts.googleapis.com/**',route=>route.fulfill({contentType:'text/css',body:['Nunito','Outfit','Inter'].map(f=>`@font-face{font-family:"${f}";font-style:normal;font-weight:400 800;src:url("http://127.0.0.1:18767/revue/data/fonts/Nunito-Latin-400-800.woff2") format("woff2");font-display:swap}`).join('\n')}));
    await context.tracing.start({screenshots:true,snapshots:true,sources:true});
    const page=await context.newPage();page.setDefaultTimeout(6000);
    const errors=[],failed=[],badResponses=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('requestfailed',request=>failed.push({url:request.url(),error:request.failure()}));
    page.on('response',response=>{if(response.status()>=400)badResponses.push({url:response.url(),status:response.status()});});
    page.on('console',message=>results.logs.push({locale,type:message.type(),text:message.text()}));
    const url=`http://127.0.0.1:18767/revue/hab-vit-001.html?lang=${locale}`;
    await safe(locale,'startup and voluntary popup',async()=>{
      await page.goto(url);await settle(page);
      const start=await page.locator('#scan-welcome').evaluate(e=>({open:e.open,text:e.innerText,buttons:[...e.querySelectorAll('button,a')].map(e=>({tag:e.tagName,text:e.textContent,href:e.getAttribute('href')})),rect:e.getBoundingClientRect().toJSON()}));
      await page.screenshot({path:path.join(out,`${locale}-popup.png`),fullPage:false});
      await page.waitForTimeout(20000);
      record(locale,'popup remains open after 20 seconds without action',await page.locator('#scan-welcome').evaluate(e=>e.open),start);
      record(locale,'popup contextual post CTA and clickable merchant identity',await page.locator('#scan-welcome a').count()>0,{links:await page.locator('#scan-welcome a').count(),content:start});
      await page.locator('#scan-close').click();
      record(locale,'close cross voluntarily reveals feed',await scanClosed(page)&&await page.locator('#storefront').isVisible(),{history:await page.evaluate(()=>history.state)});
      const cards=await measure(page);
      record(locale,'scanned shop first',cards[0]?.shop==='Doe-het-zelf',cards);
      record(locale,'all six feed card widths and heights are exactly equal',cards.length===6&&cards.every(c=>c.width===cards[0].width&&c.height===cards[0].height),cards);
      record(locale,'expanded scanned shop block hidden',!await page.locator('#scanned-shop').isVisible(),{trackChildren:await page.locator('#track > *').count()});
      const flow=await overflow(page);record(locale,'feed has no horizontal document overflow',flow.document<=390&&flow.body<=390,flow);
      const nav=await page.locator('nav, [role="navigation"]').allTextContents();
      record(locale,'validated bottom navigation exists',nav.length>0,{navigation:nav});
      await page.screenshot({path:path.join(out,`${locale}-feed.png`),fullPage:true});
      await page.reload();await settle(page);record(locale,'popup stays dismissed on reload',await scanClosed(page),{});
    });
    await safe(locale,'category filters and sort',async()=>{
      if(!await scanClosed(page))await page.locator('#scan-close').click();
      for(const [index,expected] of [[1,[0,3]],[2,[1,4]],[3,[2,5]]]){
        await page.locator('#categories button').nth(index).click();const cards=await measure(page);
        record(locale,`category ${index} filters and prioritizes scanned shop`,JSON.stringify(cards.map(c=>c.id))===JSON.stringify(expected),cards);
      }
      await page.locator('#categories button').first().click();await page.locator('#sort').selectOption('recent');
      const recent=await measure(page);const remote=recent.filter(c=>c.id>=3).map(c=>c.id);
      record(locale,'recent sort orders neighboring posts and keeps scanned shop first',recent[0]?.shop==='Doe-het-zelf'&&JSON.stringify(remote)==='[4,5,3]',recent);
      record(locale,'card equality persists after sorting',recent.every(c=>c.width===recent[0].width&&c.height===recent[0].height),recent);
      await page.locator('#sort').selectOption('distance');
      record(locale,'distance sort restores expected order',JSON.stringify((await measure(page)).map(c=>c.id))==='[0,1,2,3,4,5]',await measure(page));
    });
    await safe(locale,'detail, shop posts and back',async()=>{
      await page.locator('#feed [data-open="0"]').click();await page.waitForURL(/#annonce-0$/);
      record(locale,'post detail opens',await page.locator('#post-detail').isVisible()&&await page.locator('#post-detail h1').count()===1,{heading:await page.locator('#post-detail h1').textContent()});
      const flow=await overflow(page);record(locale,'detail has no horizontal document overflow',flow.document<=390&&flow.body<=390,flow);
      await page.screenshot({path:path.join(out,`${locale}-detail.png`),fullPage:true});
      await page.locator('#post-detail .detail-back').click();await page.waitForURL(u=>!u.hash);
      record(locale,'detail back returns without popup',await scanClosed(page)&&await page.locator('#storefront').isVisible(),{});
      await page.locator('#feed .shop-posts-link').first().click();await page.waitForURL(/#commerce-0$/);
      record(locale,'other scanned shop posts are accessible',await page.locator('#post-detail [data-open]').count()===3,{postIds:await page.locator('#post-detail [data-open]').evaluateAll(es=>es.map(e=>e.dataset.open))});
      await page.locator('#post-detail .detail-back').click();await page.waitForURL(u=>!u.hash);
    });
    await safe(locale,'favorite authentication and return',async()=>{
      await page.locator('#feed [data-heart="0"]').click();
      record(locale,'favorite requires demo account',await page.locator('.buuurt-account-dialog').isVisible(),{note:await page.locator('.account-note').textContent()});
      await page.screenshot({path:path.join(out,`${locale}-demo-account.png`),fullPage:false});
      await page.locator('.buuurt-account-dialog button[value="cancel"]').click();
      record(locale,'account cancel does not save favorite or reopen popup',await page.locator('#feed [data-heart="0"]').getAttribute('aria-pressed')==='false'&&await scanClosed(page),{});
      await page.locator('#feed [data-heart="0"]').click();await page.locator('.buuurt-account-dialog button[value="login"]').click();
      record(locale,'simulated sign in resumes favorite without popup',await page.locator('#feed [data-heart="0"]').getAttribute('aria-pressed')==='true'&&await scanClosed(page),{sessionFavorites:await page.evaluate(()=>sessionStorage.getItem('buuurt-vitrine-demo-favorites')),demoAccount:await page.evaluate(()=>sessionStorage.getItem('buuurt-demo-account'))});
      await page.locator('#favorites-link').click();await page.waitForURL(/#favoris$/);
      record(locale,'favorites page shows saved post',await page.locator('#favorites-page [data-open="0"]').count()===1,{});
      await page.locator('#favorites-page .detail-back').click();await page.waitForURL(u=>!u.hash);
      record(locale,'favorites back preserves popup dismissal',await scanClosed(page),{});
    });
    await safe(locale,'following and external page return',async()=>{
      await page.locator('#feed .follow-shop').first().click();await page.waitForURL(/hab-suivi-002/);await settle(page);
      record(locale,'follow action selects scanned shop in directory',await page.locator('[data-follow="hardware"]').getAttribute('aria-pressed')==='true',{url:page.url(),followState:await page.evaluate(()=>sessionStorage.getItem('buuurt-demo-follow'))});
      await page.screenshot({path:path.join(out,`${locale}-following.png`),fullPage:true});
      await page.goBack();await settle(page);
      record(locale,'browser back from following retains filters and dismissal',await scanClosed(page)&&await page.locator('#storefront').isVisible()&&await page.locator('#sort').inputValue()==='distance',{url:page.url(),history:await page.evaluate(()=>history.state)});
    });
    await safe(locale,'logged-out follow and category/date return',async()=>{
      await page.evaluate(()=>{sessionStorage.removeItem('buuurt-demo-account');sessionStorage.removeItem('buuurt-demo-follow');});
      // Reload resets the demo account module's in-memory flag while retaining dismissal state.
      await page.reload();await settle(page);
      await page.locator('#categories button').nth(2).click();await page.locator('#sort').selectOption('recent');
      await page.locator('#feed .follow-shop').first().click();
      record(locale,'logged-out follow opens simulated account dialog',await page.locator('.buuurt-account-dialog').isVisible(),{});
      await page.locator('.buuurt-account-dialog button[value="cancel"]').click();
      record(locale,'cancel follow sign-in retains feed without popup',page.url().includes('hab-vit-001')&&await scanClosed(page),{});
      await page.locator('#feed .follow-shop').first().click();await page.locator('.buuurt-account-dialog button[value="signup"]').click();
      await page.waitForURL(/hab-suivi-002/);await settle(page);
      record(locale,'simulated account creation resumes requested follow',await page.locator('[data-follow="hardware"]').getAttribute('aria-pressed')==='true',{});
      await page.goBack();await settle(page);
      record(locale,'follow auth return preserves category date-sort and dismissal',await scanClosed(page)&&await page.locator('#sort').inputValue()==='recent'&&await page.locator('#categories button').nth(2).getAttribute('aria-pressed')==='true',{cards:await measure(page),history:await page.evaluate(()=>history.state)});
      const other=locale==='nl'?'en':'nl';
      // URL is changed with replaceState before reload; wait for the real load event.
      await Promise.all([page.waitForEvent('load'),page.locator('#lang').selectOption(other)]);await settle(page);
      record(locale,'language change keeps popup dismissed and filters',await scanClosed(page)&&await page.locator('#sort').inputValue()==='recent'&&await page.locator('#categories button').nth(2).getAttribute('aria-pressed')==='true',{language:await page.locator('html').getAttribute('lang')});
    });
    blocked(locale,'real authentication and real account return','The application explicitly simulates authentication through sessionStorage. No real identity provider, account/backend or real account link exists in the HAB view; no real authentication was exercised.');
    blocked(locale,'0/1/3/10 popup posts and optional campaign absent/present','Baseline popup is hardcoded to one merchant image and generic text; there is no announcement collection/count input or optional campaign renderer. These scenario comparisons require isolated prototypes and are outside immutable baseline execution.');
    record(locale,'no page errors during executed paths',errors.length===0,errors);
    record(locale,'no failed requests or HTTP errors during executed paths',failed.length===0&&badResponses.length===0,{failed,badResponses,fontInterception:results.fontPolicy});
    await context.tracing.stop({path:path.join(out,`${locale}-trace.zip`)});await context.close();
  }
  }finally{await browser.close();await new Promise(resolve=>server.close(resolve));results.sourceHashAfter=sha();results.finished=new Date().toISOString();results.summary=results.checks.reduce((a,c)=>(a[c.status]=(a[c.status]||0)+1,a),{});fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify({summary:results.summary,sourceUnchanged:results.sourceHashBefore===results.sourceHashAfter,results:path.join(out,'results.json')},null,2));}
})().catch(error=>{console.error(error);process.exitCode=1;server.close();});
