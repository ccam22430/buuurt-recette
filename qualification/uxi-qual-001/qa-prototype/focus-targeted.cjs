/* Focus continuity at the carousel boundary; no application mutation. */
const fs=require('node:fs');const {chromium}=require('/workspace/com-pub-spon-003-hit-test-002/bench/node_modules/playwright');
const root='/workspace/uxi-qual-001/prototype',out='/workspace/uxi-qual-001/qa-prototype';
const result={started:new Date().toISOString(),checks:[]};
(async()=>{const {startServer}=await import(root+'/serve.mjs');const server=await startServer(),browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});try{
for(const lang of ['nl','en']){const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});await ctx.tracing.start({screenshots:true,snapshots:true,sources:true});const page=await ctx.newPage();
await page.goto(server.origin+'/hab.html?lang='+lang+'&popup=horizontal&posts=3&feed=side');await page.locator('#announcement-next').click();await page.locator('#announcement-next').click();
const focused=await page.evaluate(()=>({tag:document.activeElement.tagName,id:document.activeElement.id,disabled:!!document.activeElement.disabled,insidePopup:!!document.activeElement.closest('#scan-welcome')}));
result.checks.push({caseId:lang+'-carousel-last-focus',name:'last announcement retains focus on an enabled popup control',status:focused.insidePopup&&!focused.disabled?'PASS':'FAIL',details:focused});
await page.screenshot({path:out+'/'+lang+'-carousel-last-focus.png',fullPage:false});
await page.close();const indexPage=await ctx.newPage();await indexPage.goto(server.origin+'/hab.html?lang='+lang+'&popup=index&posts=10&feed=side');await indexPage.locator('#announcement-index summary').click();await indexPage.locator('[data-select-post="7"]').click();
const selected=await indexPage.evaluate(()=>({indexOpen:document.querySelector('#announcement-index').open,focused:document.activeElement.id,post:document.querySelector('.scan-post').dataset.scanPost,rect:document.querySelector('#scan-post-cta').getBoundingClientRect().toJSON()}));
result.checks.push({caseId:lang+'-index-eight-focus',name:'index selection collapses and focuses visible selected CTA',status:!selected.indexOpen&&selected.focused==='scan-post-cta'&&selected.post==='m1-p8'&&selected.rect.top>=0&&selected.rect.bottom<=844?'PASS':'FAIL',details:selected});
const nextURL=new URL(indexPage.url());nextURL.searchParams.set('lang',lang==='nl'?'en':'nl');await indexPage.goto(nextURL.href);await indexPage.reload();await indexPage.evaluate(()=>document.fonts.ready);
const selectedPersists=await indexPage.locator('.scan-post').getAttribute('data-scan-post')==='m1-p8'&&await indexPage.locator('#scan-welcome').evaluate(e=>e.open);
result.checks.push({caseId:lang+'-selected-eight-persistence',name:'selected announcement persists across alternate language URL entry and reload while popup remains open',status:selectedPersists?'PASS':'FAIL',details:{post:await indexPage.locator('.scan-post').getAttribute('data-scan-post'),language:await indexPage.locator('html').getAttribute('lang'),scope:'URL parameter navigation, not a claim that background language UI can be used through a modal'}});
await indexPage.close();await ctx.tracing.stop({path:out+'/'+lang+'-focus-targeted-trace.zip'});await ctx.close();}
}finally{await browser.close();await new Promise(r=>server.server.close(r));result.finished=new Date().toISOString();fs.writeFileSync(out+'/focus-targeted-results.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));}})().catch(e=>{console.error(e);process.exitCode=1;});
