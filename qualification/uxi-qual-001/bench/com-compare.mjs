import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {startServer} from './server.mjs';
const output=new URL('../evidence/com-comparison/',import.meta.url);await fs.mkdir(output,{recursive:true});
const log=async row=>{const s=JSON.stringify({at:new Date().toISOString(),...row});console.log(s);await fs.appendFile(new URL('journal.jsonl',output),s+'\n');};
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const {server,origin,requests}=await startServer();const results=[];
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
try{
 for(const lang of ['nl','en'])for(const variant of ['reference','blue','text']){
  const name=lang+'-'+variant,folder=new URL(name+'/',output);await fs.mkdir(folder,{recursive:true});
  const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true});
  await context.tracing.start({screenshots:true,snapshots:true,sources:true});const page=await context.newPage();
  const result={name,lang,variant,status:'NOT TESTED',pageErrors:[],requestFailures:[],httpErrors:[],blocked:[],states:[]};
  page.on('pageerror',e=>result.pageErrors.push(e.message));page.on('requestfailed',r=>result.requestFailures.push({url:r.url(),error:r.failure()?.errorText}));
  page.on('response',r=>{if(r.status()>=400)result.httpErrors.push({url:r.url(),status:r.status()});});
  await page.addInitScript(()=>{
   localStorage.setItem('buuurt-review:territory-price-dismissed:v1','1');
   localStorage.setItem('buuurt-review:extension-requests:v1',JSON.stringify([{id:'uxi-qual-001-fixture-grant',shop:'geo-06-amsterdam',merchant:'demo-pilot',fixture:'pilot',zone:'synthetic-fixture-global',status:'accepted',authorization:{scope:'shop',kind:'global',metres:15000,standard:9000,network:'geodesic-v1'},events:[]}]));
   localStorage.setItem('buuurt-review:geo-radius:v1',JSON.stringify({shops:{pilot:{local:1000,standard:9000}},cities:{},history:[]}));
  });
  await page.route('**/*',async route=>{
   const u=new URL(route.request().url());
   if(u.hostname==='unpkg.com'&&u.pathname.startsWith('/leaflet@1.9.4/dist/')){const name=u.pathname.split('/').pop();await route.fulfill({body:await fs.readFile(new URL('node_modules/leaflet/dist/'+name,import.meta.url)),contentType:name.endsWith('css')?'text/css':'text/javascript'});return;}
   if(u.hostname==='fonts.googleapis.com'){await route.fulfill({contentType:'text/css',body:`@font-face{font-family:Nunito;src:url('${origin}/source/revue/data/fonts/Nunito-Latin-400-800.woff2');font-weight:400 800;font-style:normal}`});return;}
   if(u.hostname!=='127.0.0.1'){result.blocked.push(u.href);await route.abort();return;}
   if(u.pathname.endsWith('/amsterdam-levels-areas.geojson'))await route.request().frame().evaluate(()=>{L.Map.addInitHook(function(){window.__uxiMap=this;});});
   await route.continue();
  });
  const check=(c,m)=>{if(!c)throw Error(m);};
  try{
   await page.goto(origin+'/prototype/com.html?lang='+lang+'&variant='+variant,{waitUntil:'networkidle'});
   const frame=page.frames().find(f=>f.url().includes('/source/revue/com-pub-spon-003.html'));
   await frame.waitForFunction(()=>window.__uxiMap&&document.querySelectorAll('[data-portion]').length>0);
   await frame.locator('#wijken').tap();await frame.evaluate(()=>__uxiMap.setView([52.37,4.89],11,{animate:false}));
   await page.waitForFunction(()=>document.body.dataset.ready==='true');await page.waitForTimeout(300);
   const state=()=>frame.evaluate(()=>{
    const paths=[...document.querySelectorAll('[data-portion]')].map(e=>({id:e.dataset.wijk,portion:e.dataset.portion,d:e.getAttribute('d')}));
    const selected=[...document.querySelectorAll('[data-portion][data-selected="true"]')].map(e=>e.dataset.wijk+(e.dataset.portion==='extended'?':extended':''));
    const draftRaw=sessionStorage.getItem(sponsorStorageKey(bikeScope()));
    return{viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio},leaflet:L.version,zoom:__uxiMap.getZoom(),paths,selected,draftRaw,draft:JSON.parse(draftRaw),
     extendedFill:document.querySelector('[data-portion="extended"]')?getComputedStyle(document.querySelector('[data-portion="extended"]')).fill:null,
     reassurance:[...document.querySelectorAll('[id^="territory-price-"]')].map(e=>({id:e.id,text:e.textContent})),
     bulk:document.querySelector('#select-all-yellow').textContent.trim()};
   });
   const observe=async stage=>{const s=await state();const geometry=JSON.stringify(s.paths);s.geometrySHA256=sha(geometry);s.pathCount=s.paths.length;await fs.writeFile(new URL(stage+'-geometry.json',folder),geometry+'\n');delete s.paths;
    await fs.writeFile(new URL(stage+'.json',folder),JSON.stringify(s,null,2)+'\n');result.states.push({stage,...s});await log({name,stage,...s});return s;};
   const before=await observe('before');check(before.viewport.width===390&&before.viewport.height===844&&before.viewport.dpr===1,'Wrong mobile frame');check(before.zoom===11&&before.leaflet==='1.9.4','Wrong map runtime');
   check(before.selected.length===0,'Dirty initial selection');check(before.extendedFill===(variant==='blue'?'rgb(36, 116, 181)':'rgb(255, 159, 67)'),'Color hypothesis not actually applied');
   await page.locator('#reference').scrollIntoViewIfNeeded();await page.screenshot({path:new URL('before.png',folder).pathname});
   await frame.locator('#select-all-yellow').tap();const selected=await observe('selected');check(selected.selected.length>0&&selected.draft.selected.length===selected.selected.length,'Real bulk selection did not persist');
   check(selected.geometrySHA256===before.geometrySHA256,'Geometry changed on selection');await page.screenshot({path:new URL('selected.png',folder).pathname});
   await frame.locator('#select-all-yellow').tap();const after=await observe('deselected');check(after.selected.length===0&&after.draft.selected.length===0,'Deselection failed');check(after.geometrySHA256===before.geometrySHA256,'Geometry changed on deselection');
   check(!result.pageErrors.length&&!result.requestFailures.length&&!result.httpErrors.length&&!result.blocked.length,'Browser/network error');result.status='PASS';
  }catch(e){result.status='FAIL';result.reason=e.message;await page.screenshot({path:new URL('failure.png',folder).pathname}).catch(()=>{});}
  await context.tracing.stop({path:new URL('trace.zip',folder).pathname});await context.close();await fs.writeFile(new URL('result.json',folder),JSON.stringify(result,null,2)+'\n');results.push(result);await log({type:'result',name,status:result.status,reason:result.reason});
 }
}finally{await browser.close();await new Promise(r=>server.close(r));}
const invariants=[];for(const lang of ['nl','en']){
 const cases=results.filter(x=>x.lang===lang&&x.status==='PASS');const baseline=cases.find(x=>x.variant==='reference');
 const equal=baseline&&cases.length===3&&cases.every(x=>x.states.every((s,i)=>s.geometrySHA256===baseline.states[i].geometrySHA256&&JSON.stringify(s.selected)===JSON.stringify(baseline.states[i].selected)&&JSON.stringify(s.reassurance)===JSON.stringify(baseline.states[i].reassurance)));
 invariants.push({lang,geometrySelectionPricingTextEqual:!!equal});
}
const summary={mission:'UXI-QUAL-001',scope:'COM isolated visual hypotheses, not production qualification',results:results.map(({name,status,reason})=>({name,status,reason})),invariants,sourceChanges:'none',blueMeaning:'Provisional interpretation, not a validated CIO mapping',externalFont:'Bundled Nunito supplied locally; Leaflet exact local npm1.9.4',runtime:{chromium:browser.version(),viewport:'390x844',DPR:1}};
await fs.writeFile(new URL('summary.json',output),JSON.stringify(summary,null,2)+'\n');await fs.writeFile(new URL('http-requests.json',output),JSON.stringify(requests,null,2)+'\n');await log({type:'summary',...summary});
process.exitCode=results.every(x=>x.status==='PASS')&&invariants.every(x=>x.geometrySelectionPricingTextEqual)?0:1;
