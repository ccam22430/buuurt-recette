/* Explicit synthetic long-Dutch-content stress. Only data.js response is replaced. */
const fs=require('node:fs');const crypto=require('node:crypto');
const {chromium}=require('/workspace/com-pub-spon-003-hit-test-002/bench/node_modules/playwright');
const root='/workspace/uxi-qual-001/prototype',out='/workspace/uxi-qual-001/qa-prototype';
const base=fs.readFileSync(root+'/data.js','utf8');
const suffix=`
// QA-only synthetic fixture override: not representative standard data.
merchants[0].name='Ambachtelijk kledingherstelatelier voor duurzame winterkleding en zorgvuldig hergebruik in de Amsterdamse buurt';
const standardMakeDataForQA = makeData;
makeData = count => standardMakeDataForQA(count).map(p => p.merchant === 'm1' ? {...p,
 title:{...p.title,nl:'Uitgebreid persoonlijk onderhoudsadvies voor je favoriete winterkleding met aandacht voor bijzondere materialen en langdurig zorgvuldig hergebruik'},
 terms:{...p.terms,nl:'Deze uitgebreide fictieve voorwaarde beschrijft dat één reparatie per persoon mogelijk is, dat deze aanbieding niet met andere aanbiedingen gecombineerd kan worden en dat materialen en mogelijkheden vooraf met de winkel besproken moeten worden. Vraag de winkel naar de toepasselijke voorwaarden voordat je een keuze maakt.'}
} : p);
`;
const override=base+suffix;const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
fs.writeFileSync(out+'/stress-data-base.js',base);fs.writeFileSync(out+'/stress-data-override.js',override);fs.writeFileSync(out+'/stress-data-override.patch.txt',suffix);
const result={started:new Date().toISOString(),scope:'Synthetic explicit Dutch long merchant name, title and terms; data.js-only response interception. Standard inputs remain separately reported.',baseSHA256:sha(base),overrideSHA256:sha(override),checks:[],errors:[]};
const rec=(id,name,pass,details={})=>{const c={caseId:id,name,status:pass?'PASS':'FAIL',details};result.checks.push(c);console.log(JSON.stringify(c));};
(async()=>{const {startServer}=await import(root+'/serve.mjs');const server=await startServer();const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
try{
const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
await ctx.route('**/data.js',route=>route.fulfill({contentType:'text/javascript',body:override}));await ctx.tracing.start({screenshots:true,snapshots:true,sources:true});
for(const feed of ['top','side','immersive','info','structured']){
 const page=await ctx.newPage();page.on('pageerror',e=>result.errors.push(e.message));const id='stress-nl-feed-'+feed;
 await page.goto(server.origin+'/hab.html?lang=nl&popup=single&feed='+feed+'&posts=10');await page.evaluate(()=>document.fonts.ready);await page.locator('#scan-close').click();await page.waitForTimeout(100);
 const cards=await page.locator('.post-card').evaluateAll(cs=>cs.map(c=>{const r=c.getBoundingClientRect();return {merchant:c.dataset.merchant,width:r.width,height:r.height};}));
 rec(id,'synthetic long text preserves equal outer card dimensions',cards.length===5&&cards.every(c=>c.width===cards[0].width&&c.height===cards[0].height),cards);
 const clipping=await page.locator('.post-card .merchant-link,.post-card .post-title,.post-card .terms,.post-card .value,.post-card .date,.post-card .address').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect(),c=e.closest('.post-card').getBoundingClientRect(),style=getComputedStyle(e),range=document.createRange();range.selectNodeContents(e);const ink=range.getBoundingClientRect();return {selector:e.className,text:e.textContent,width:e.clientWidth,scrollWidth:e.scrollWidth,height:e.clientHeight,scrollHeight:e.scrollHeight,overflowX:style.overflowX,overflowY:style.overflowY,outside:r.bottom>c.bottom||r.right>c.right||r.left<c.left,inkOutsideCard:ink.bottom>c.bottom||ink.right>c.right||ink.left<c.left};}));
 rec(id,'synthetic essential text remains accessible without clipping',clipping.every(c=>!c.outside&&!c.inkOutsideCard&&(c.scrollWidth<=c.width+1||c.overflowX==='visible')&&(c.scrollHeight<=c.height+1||c.overflowY==='visible')),clipping);
 const width=await page.evaluate(()=>document.documentElement.scrollWidth);rec(id,'synthetic feed has no horizontal overflow',width<=390,{width});await page.screenshot({path:out+'/'+id+'.png',fullPage:true});await page.close();
}
for(const popup of ['single','vertical','horizontal','index']){
 const page=await ctx.newPage();page.on('pageerror',e=>result.errors.push(e.message));const id='stress-nl-popup-'+popup;
 await page.goto(server.origin+'/hab.html?lang=nl&popup='+popup+'&feed=side&posts=10&module=1&consent=1&active=1');await page.evaluate(()=>document.fonts.ready);
 const geometry=await page.locator('#scan-welcome').evaluate(e=>({width:e.clientWidth,scrollWidth:e.scrollWidth,height:e.clientHeight,scrollHeight:e.scrollHeight,documentWidth:document.documentElement.scrollWidth}));rec(id,'synthetic popup has vertical scroll and no horizontal overflow',geometry.scrollWidth<=geometry.width&&geometry.documentWidth<=390,geometry);
 await page.screenshot({path:out+'/'+id+'.png',fullPage:false});await page.locator('#scan-close').click();rec(id,'cross stays reachable after synthetic long content',!(await page.locator('#scan-welcome').evaluate(e=>e.open)));await page.close();
}
await ctx.tracing.stop({path:out+'/stress-nl-trace.zip'});await ctx.close();
}finally{await browser.close();await new Promise(r=>server.server.close(r));result.finished=new Date().toISOString();result.sourceDataAfterSHA256=sha(fs.readFileSync(root+'/data.js'));result.summary=result.checks.reduce((a,c)=>(a[c.status]=(a[c.status]||0)+1,a),{});fs.writeFileSync(out+'/stress-results.json',JSON.stringify(result,null,2));console.log(JSON.stringify({summary:result.summary,errors:result.errors,sourceUnchanged:result.baseSHA256===result.sourceDataAfterSHA256}));}})().catch(e=>{console.error(e);process.exitCode=1;});
