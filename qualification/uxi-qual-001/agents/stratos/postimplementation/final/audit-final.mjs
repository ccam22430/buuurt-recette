import {chromium} from '/workspace/com-pub-spon-003-hit-test-002/bench/node_modules/playwright/index.mjs';
import {startServer} from '/workspace/uxi-qual-001/prototype/serve.mjs';
import {readFile,writeFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const base='/workspace/uxi-qual-001/prototype/',out='/workspace/uxi-qual-001/agents/stratos/postimplementation/final/';
const sha=async n=>createHash('sha256').update(await readFile(base+n)).digest('hex');
const names=['app.js','data.js','style.css','hab.html','serve.mjs'];const hashes=Object.fromEntries(await Promise.all(names.map(async n=>[n,await sha(n)])));
const {server,origin}=await startServer();const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
const results=[];
try{for(const lang of ['nl','en']){for(const [popup,feed] of [['single','structured'],['index','info']]){
const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:lang});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(String(e)));
await page.goto(`${origin}/hab.html?lang=${lang}&popup=${popup}&feed=${feed}&posts=10&module=1&consent=1&active=1`);await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:out+`${lang}-${popup}-${feed}-popup.png`});
const first=await page.locator('#scan-welcome').innerText();const before=await page.locator('#scan-close').boundingBox();let selected=null,route=null;
if(popup==='index'){await page.locator('#announcement-index > summary').click();await page.locator('[data-select-post="7"]').click();selected={text:await page.locator('.scan-post').innerText(),indexOpen:await page.locator('#announcement-index').evaluate(e=>e.open),focus:await page.evaluate(()=>document.activeElement.id)};await page.screenshot({path:out+`${lang}-${popup}-${feed}-selected8.png`});await page.locator('#scan-post-cta').click();route=await page.evaluate(()=>location.hash);await page.locator('#route-back').click();}
else{await page.locator('#all-posts').click();await page.locator('[data-post="m1-p8"] [data-action="detail"]').click();selected=await page.locator('.panel').innerText();route=await page.evaluate(()=>location.hash);await page.locator('#route-back').click();}
await page.locator('#bottom-nav [data-nav="home"]').click();await page.waitForTimeout(100);await page.screenshot({path:out+`${lang}-${popup}-${feed}-feed.png`});
const cards=await page.locator('#feed .post-card').evaluateAll(cs=>cs.map(c=>({id:c.dataset.post,m:c.dataset.merchant,width:c.getBoundingClientRect().width,height:c.getBoundingClientRect().height,overflow:c.scrollHeight>c.clientHeight,text:c.innerText})));
await page.selectOption('#category','food');await page.reload();await page.waitForTimeout(100);const restored={dialog:await page.locator('#scan-welcome').evaluate(e=>e.open),ids:await page.locator('#feed .post-card').evaluateAll(es=>es.map(e=>e.dataset.post)),note:await page.locator('.note').allTextContents()};
await page.selectOption('#category','all');await page.selectOption('#post-type','news');const news={ids:await page.locator('#feed .post-card').evaluateAll(es=>es.map(e=>e.dataset.post)),text:await page.locator('#feed').innerText()};await page.selectOption('#post-type','all');await page.selectOption('#sort','recent');const recent=await page.locator('#feed .post-card').evaluateAll(es=>es.map(e=>e.dataset.post));results.push({lang,popup,feed,first,close:before,selected,route,cards,restored,news,recent,errors});await context.close();
}
const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const p=await c.newPage();await p.goto(`${origin}/hab.html?lang=${lang}&popup=single&feed=structured&posts=0&module=1&consent=1&active=1`);const zero=await p.locator('#scan-welcome').innerText();await p.locator('#campaign-link').click();const campaign=await p.locator('#route-view').innerText();results.push({lang,posts:0,zero,campaign});await p.goto(`${origin}/hab.html?lang=${lang}&popup=single&feed=structured&posts=0&module=1&consent=0&active=1`);results.push({lang,consentDenied:true,moduleCount:await p.locator('#campaign-link').count()});await c.close();
}}
finally{await browser.close();server.close();}
const manifest=JSON.parse(await readFile(base+'manifest.json','utf8'));const manifestCheck=Object.fromEntries(await Promise.all(Object.entries(manifest.files).map(async([n,h])=>[n,(await sha(n))===h])));
const end=Object.fromEntries(await Promise.all(names.map(async n=>[n,await sha(n)])));
await writeFile(out+'observations.json',JSON.stringify({manifest,manifestCheck,hashes,end,unchanged:JSON.stringify(hashes)===JSON.stringify(end),results},null,2));
console.log(JSON.stringify({manifestHash:manifest.manifestSha256,allManifestFilesMatch:Object.values(manifestCheck).every(Boolean),hashes,unchanged:JSON.stringify(hashes)===JSON.stringify(end),tests:results.map(x=>({lang:x.lang,popup:x.popup,feed:x.feed,route:x.route,cards:x.cards?.map(c=>({id:c.id,w:c.width,h:c.height,overflow:c.overflow})),restored:x.restored,news:x.news,recent:x.recent,selected:x.popup==='index'?x.selected:undefined,posts:x.posts,errors:x.errors}))},null,2));
