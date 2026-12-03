/* Targeted runtime check only; original application source is served read-only. */
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const {chromium}=require('/workspace/com-pub-spon-003-hit-test-002/bench/node_modules/playwright');
const root='/workspace/uxi-qual-001/source';
const out='/workspace/uxi-qual-001/qa-baseline';
const result={started:new Date().toISOString(),scope:'Targeted CCFD one valid priority/default announcement per merchant in universal feed; parent-supplied rule. Existing baseline data only; no source mutation.',viewport:{width:390,height:844},checks:[],errors:[]};
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.woff2':'font/woff2','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{const file=path.resolve(root,'.'+new URL(req.url,'http://127.0.0.1').pathname);if(!file.startsWith(root+'/')){res.writeHead(403);res.end();return;}fs.readFile(file,(error,data)=>{if(error){res.writeHead(404);res.end();return;}res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');res.end(data);});});
(async()=>{
 await new Promise(resolve=>server.listen(18767,'127.0.0.1',resolve));
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
  for(const locale of ['nl','en']){
   const context=await browser.newContext({viewport:result.viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1});
   await context.route('https://fonts.googleapis.com/**',route=>route.fulfill({contentType:'text/css',body:['Nunito','Outfit','Inter'].map(f=>`@font-face{font-family:"${f}";font-weight:400 800;src:url("http://127.0.0.1:18767/revue/data/fonts/Nunito-Latin-400-800.woff2")}`).join(String.fromCharCode(10))}));
   await context.tracing.start({screenshots:true,snapshots:true,sources:true});
   const page=await context.newPage();page.on('pageerror',error=>result.errors.push({locale,message:error.message}));
   await page.goto(`http://127.0.0.1:18767/revue/hab-vit-001.html?lang=${locale}`);
   await page.locator('#scan-close').click();await page.evaluate(()=>document.fonts.ready);
   const cards=await page.locator('#feed > article').evaluateAll(es=>es.map(e=>({merchant:e.querySelector('.reference-shop strong').textContent,postId:e.querySelector('[data-open]').dataset.open,title:e.querySelector('h3').textContent})));
   const merchants=cards.reduce((acc,c)=>{(acc[c.merchant]??=[]).push(c.postId);return acc;},{});
   result.checks.push({locale,name:'one announcement per merchant in universal feed',status:Object.values(merchants).every(ids=>ids.length===1)?'PASS':'FAIL',cards,merchants,observedCount:cards.length,uniqueMerchantCount:Object.keys(merchants).length});
   await page.screenshot({path:path.join(out,`${locale}-merchant-uniqueness.png`),fullPage:true});
   await page.locator('#feed .shop-posts-link').first().click();await page.waitForURL(/#commerce-0$/);
   const shopPostIds=await page.locator('#post-detail [data-open]').evaluateAll(es=>es.map(e=>e.dataset.open));
   result.checks.push({locale,name:'additional scanned merchant posts remain accessible through merchant post list',status:JSON.stringify(shopPostIds)==='["0","1","2"]'?'PASS':'FAIL',postIds:shopPostIds});
   await context.tracing.stop({path:path.join(out,`${locale}-merchant-uniqueness-trace.zip`)});await context.close();
  }
 }finally{await browser.close();await new Promise(resolve=>server.close(resolve));result.finished=new Date().toISOString();fs.writeFileSync(path.join(out,'merchant-uniqueness-results.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));}
})().catch(error=>{console.error(error);process.exitCode=1;server.close();});
