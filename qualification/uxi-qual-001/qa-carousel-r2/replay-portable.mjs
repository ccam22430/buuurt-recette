// Portable path/output adapter; original executed run.mjs is preserved.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {chromium} from '../bench/node_modules/playwright/index.mjs';
import {startServer} from '../prototype/serve.mjs';
import {makeData} from '../prototype/data.js';

const here=path.dirname(new URL(import.meta.url).pathname);
const root=path.resolve(here,'../prototype');
const outputFlag=process.argv.find(x=>x.startsWith('--output='));
if(!outputFlag)throw Error('Use --output=NEW_DIRECTORY; original proofs are never overwritten');
const output=path.resolve(outputFlag.slice('--output='.length));
await fs.mkdir(output,{recursive:false});
const localReference=path.resolve(root,'../source');
const reference=process.env.UXI_REFERENCE_DIR||(await fs.stat(path.join(localReference,'revue')).then(()=>localReference).catch(()=>path.resolve(root,'../../..')));
const manifest=JSON.parse(await fs.readFile(path.join(root,'manifest-r2.json'),'utf8'));
const sha=x=>createHash('sha256').update(x).digest('hex');
const write=(name,value)=>fs.writeFile(path.join(output,name),JSON.stringify(value,null,2)+'\n');
const results={started:new Date().toISOString(),scope:'Targeted R2 horizontal carousel only, 16 configurations plus 2 index-eight regressions. No HAB baseline or 64-case study matrix.',checks:[],errors:[],http:[],nativeTaps:[],cases:[]};
const log=entry=>{console.log(JSON.stringify(entry));};
function check(caseId,name,passed,details){const entry={caseId,name,status:passed?'PASS':'FAIL',details};results.checks.push(entry);log(entry);return passed;}
async function snapshot(){const files={};for(const name of Object.keys(manifest.files))files[name]=sha(await fs.readFile(path.join(root,name)));return {files,manifest:sha(await fs.readFile(path.join(root,'manifest-r2.json'))),sourceHEAD:execFileSync('git',['-C',reference,'rev-parse','HEAD'],{encoding:'utf8'}).trim(),sourceHAB:sha(await fs.readFile(path.join(reference,'revue/hab-vit-001.html')))};}
const before=await snapshot();await write('sha-before.json',before);
for(const [name,expected]of Object.entries(manifest.files))check('integrity','R2 file matches manifest: '+name,before.files[name]===expected,{expected,actual:before.files[name]});
// Match the producer's Python json.dumps(sort_keys=True) default separators.
const aggregateText='{'+Object.entries(before.files).sort(([a],[b])=>a<b?-1:a>b?1:0).map(([name,hash])=>JSON.stringify(name)+': '+JSON.stringify(hash)).join(', ')+'}';
const aggregate=sha(aggregateText);
check('integrity','R2 aggregate matches producer manifest',aggregate===manifest.aggregateSHA256,{expected:manifest.aggregateSHA256,actual:aggregate,serialization:'Python json.dumps(files, sort_keys=True), default separators; ASCII keys and hashes'});
const {server,origin}=await startServer();
let browser;
try{
 browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 results.environment={playwright:JSON.parse(await fs.readFile('/workspace/uxi-qual-001/bench/node_modules/playwright/package.json','utf8')).version,chromium:browser.version(),viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,origin,serverAddress:server.address(),physicalPhone:false,authenticationTested:false};
 check('environment','Playwright 1.62 and Chromium 156',results.environment.playwright==='1.62.0'&&browser.version().startsWith('156.'),results.environment);
 async function setup(id){const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});await context.tracing.start({screenshots:true,snapshots:true,sources:true});return context;}
 async function pageFor(context,id,url){const page=await context.newPage();page.setDefaultTimeout(7000);page.on('pageerror',error=>results.errors.push({caseId:id,type:'pageerror',message:error.message}));page.on('console',message=>{if(message.type()==='error')results.errors.push({caseId:id,type:'console',message:message.text(),location:message.location()});});page.on('requestfailed',request=>results.errors.push({caseId:id,type:'requestfailed',url:request.url(),failure:request.failure()}));page.on('response',response=>{results.http.push({caseId:id,url:response.url(),status:response.status(),contentType:response.headers()['content-type']});if(response.status()>=400)results.errors.push({caseId:id,type:'http',url:response.url(),status:response.status()});});await page.goto(url,{waitUntil:'networkidle'});await page.locator('#scan-welcome[open]').waitFor();await page.evaluate(()=>document.fonts.ready);return page;}
 async function tap(page,selector,id,stage){await page.locator(selector).tap();results.nativeTaps.push({caseId:id,stage,selector,method:'Playwright Locator.tap -> Chromium native touchscreen input'});}
 const focus=page=>page.evaluate(()=>{const active=document.activeElement;return {tag:active.tagName,id:active.id,disabled:!!active.disabled,insidePopup:!!active.closest('#scan-welcome[open]')};});
 async function arrows(page,id,stage){const geometry=await page.locator('.carousel-controls button').evaluateAll(nodes=>nodes.map(node=>{const box=node.getBoundingClientRect();return {id:node.id,width:box.width,height:box.height,disabled:node.disabled};}));check(id,stage+' both arrows retain >=44x44 CSS px',geometry.length===2&&geometry.every(g=>g.width>=44&&g.height>=44),geometry);}
 async function selected(page,id,expected,stage){const post=await page.locator('#scan-body .scan-post').getAttribute('data-scan-post');const cta=await page.locator('#scan-post-cta').getAttribute('data-post');check(id,stage+' announcement ID and CTA target',post===expected&&cta===expected,{post,cta,expected});}
 async function retained(page,id,stage,expected){const active=await focus(page);check(id,stage+' focus remains on enabled control inside dialog',active.insidePopup&&active.tag!=='BODY'&&!active.disabled&&active.id===expected,active);}
 async function ctaDestination(page,id,expected,stage,posts,lang){await tap(page,'#scan-post-cta',id,stage);await page.waitForURL('**#detail/'+expected);const title=await page.locator('#route-view h1').textContent();const expectedTitle=makeData(posts).find(post=>post.id===expected).title[lang];check(id,stage+' native tap opens correct announcement detail',page.url().endsWith('#detail/'+expected)&&title===expectedTitle&&!await page.locator('#scan-welcome').evaluate(n=>n.open),{url:page.url(),title,expectedTitle});await page.reload({waitUntil:'networkidle'});check(id,stage+' reload does not reopen dismissed popup',!await page.locator('#scan-welcome').evaluate(n=>n.open),{url:page.url()});}
 for(const lang of ['nl','en'])for(const posts of [0,1,3,10])for(const module of [0,1]){
  const id=`horizontal-${lang}-posts${posts}-module${module}`;const context=await setup(id);const url=origin+`/hab.html?lang=${lang}&popup=horizontal&posts=${posts}&module=${module}&consent=1&active=1`;
  try{
   let page=await pageFor(context,id,url);check(id,'popup opened in expected locale',await page.locator('html').getAttribute('lang')===lang,{url:page.url()});
   check(id,'optional module is scoped correctly',await page.locator('#scan-welcome .campaign').count()===module,{module});
   await page.screenshot({path:path.join(output,id+'-first.png')});
   if(posts<=1){check(id,'zero/one announcement has no carousel arrows',await page.locator('.carousel-controls button').count()===0,{posts});check(id,'correct visible announcement count',await page.locator('.scan-post').count()===posts,{posts});if(posts===1){await selected(page,id,'m1-p1','only');await ctaDestination(page,id,'m1-p1','only CTA',posts,lang);}}
   else{
    await selected(page,id,'m1-p1','first');await arrows(page,id,'first');check(id,'first boundary disables only previous',await page.locator('#announcement-prev').isDisabled()&&!await page.locator('#announcement-next').isDisabled(),{});
    for(let i=2;i<=posts;i++){await tap(page,'#announcement-next',id,'next to '+i);await selected(page,id,'m1-p'+i,'next '+i);await retained(page,id,'next '+i,i===posts?'announcement-prev':'announcement-next');}
    await arrows(page,id,'last');check(id,'last boundary disables only next',await page.locator('#announcement-next').isDisabled()&&!await page.locator('#announcement-prev').isDisabled(),{});await page.screenshot({path:path.join(output,id+'-last.png')});
    for(let i=posts-1;i>=1;i--){await tap(page,'#announcement-prev',id,'previous to '+i);await selected(page,id,'m1-p'+i,'previous '+i);await retained(page,id,'previous '+i,i===1?'announcement-next':'announcement-prev');}
    await arrows(page,id,'returned first');await page.screenshot({path:path.join(output,id+'-returned-first.png')});
    await ctaDestination(page,id,'m1-p1','first CTA',posts,lang);
    page=await pageFor(context,id,url);for(let i=2;i<=posts;i++)await tap(page,'#announcement-next',id,'last CTA navigation '+i);await ctaDestination(page,id,'m1-p'+posts,'last CTA',posts,lang);
   }
   for(const [selector,stage]of [['#scan-close','cross dismissal'],['#continue-feed','continue dismissal']]){page=await pageFor(context,id,url);await tap(page,selector,id,stage);check(id,stage+' closes popup',!await page.locator('#scan-welcome').evaluate(n=>n.open),{});await page.reload({waitUntil:'networkidle'});check(id,stage+' persists after reload',!await page.locator('#scan-welcome').evaluate(n=>n.open),{});}
   results.cases.push({id,status:results.checks.some(c=>c.caseId===id&&c.status==='FAIL')?'FAIL':'PASS'});
  }catch(error){check(id,'scenario completed',false,{message:error.message,stack:error.stack});results.cases.push({id,status:'FAIL',unexecuted:'Checks after the exception in this scenario were not executed.'});}
  finally{await context.tracing.stop({path:path.join(output,id+'-trace.zip')});await context.close();await write('results-partial.json',results);}
 }
 for(const lang of ['nl','en']){
  const id=`index-eight-${lang}`;const context=await setup(id);try{
   const url=origin+`/hab.html?lang=${lang}&popup=index&posts=10&module=1&consent=1&active=1`;const page=await pageFor(context,id,url);await tap(page,'#announcement-index summary',id,'open index');await tap(page,'[data-select-post="7"]',id,'select eighth');await selected(page,id,'m1-p8','eighth');const open=await page.locator('#announcement-index').evaluate(n=>n.open);check(id,'index collapses after selection',!open,{open});await retained(page,id,'index eight','scan-post-cta');await page.screenshot({path:path.join(output,id+'.png')});await page.reload({waitUntil:'networkidle'});await selected(page,id,'m1-p8','reload preserves eighth');check(id,'undismissed popup persists after selection reload',await page.locator('#scan-welcome').evaluate(n=>n.open),{});await ctaDestination(page,id,'m1-p8','eighth CTA',10,lang);results.cases.push({id,status:results.checks.some(c=>c.caseId===id&&c.status==='FAIL')?'FAIL':'PASS'});
  }catch(error){check(id,'scenario completed',false,{message:error.message,stack:error.stack});results.cases.push({id,status:'FAIL',unexecuted:'Checks after the exception in this scenario were not executed.'});}finally{await context.tracing.stop({path:path.join(output,id+'-trace.zip')});await context.close();}
 }
 const faviconResponses=results.http.filter(response=>response.url.endsWith('/assets/logo.jpg'));
 check('global','explicit favicon points to unchanged local JPEG',/rel="icon" href="assets\/logo.jpg" type="image\/jpeg"/.test(await fs.readFile(path.join(root,'hab.html'),'utf8'))&&before.files['assets/logo.jpg']===manifest.files['assets/logo.jpg'],{sha256:before.files['assets/logo.jpg']});
 check('global','browser fetched favicon JPEG successfully',faviconResponses.length>0&&faviconResponses.every(response=>response.status===200&&response.contentType==='image/jpeg'),faviconResponses);
 check('global','no JS, console, HTTP or request failures',results.errors.length===0,results.errors);
}catch(error){check('campaign','campaign completed',false,{message:error.message,stack:error.stack});}
finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
const after=await snapshot();await write('sha-after.json',after);check('integrity','prototype and original source unchanged throughout QA',JSON.stringify(before)===JSON.stringify(after),{before,after});
results.finished=new Date().toISOString();results.summary={pass:results.checks.filter(c=>c.status==='PASS').length,fail:results.checks.filter(c=>c.status==='FAIL').length,configurations:results.cases.length,nativeTaps:results.nativeTaps.length,notExecuted:results.cases.filter(c=>c.unexecuted)};await write('results.json',results);await write('favicon-responses.json',results.http.filter(response=>response.url.endsWith('/assets/logo.jpg')));log({type:'summary',...results.summary});
await fs.writeFile(path.join(output,'REPORT.md'),`# R2 targeted carousel QA\n\nExecuted ${results.started} to ${results.finished}. ${results.summary.pass} PASS / ${results.summary.fail} FAIL assertions across ${results.summary.configurations} completed scenario records. See results.json for exact per-check evidence and any interrupted scenario.\n\nPlaywright ${results.environment?.playwright}; Chromium ${results.environment?.chromium}; 390×844 CSS px, DPR 1, native mobile/touch emulation. ${results.summary.nativeTaps} real Chromium touchscreen taps were sent through Locator.tap. This is not a physical-phone test, real authentication test, VERITAS review or human study.\n\nThe bounded campaign covers horizontal posts 0/1/3/10 × optional module 0/1 × NL/EN (16 configurations), plus index announcement eight in NL/EN (2 configurations). It checks absent arrows for 0/1, both arrow dimensions at first/last/returned-first boundaries, native next/previous navigation, enabled focus inside the modal after every navigation, announcement IDs and CTA destinations at both ends, cross/continue dismissal and reload persistence. Index checks cover collapsed selection, CTA focus, eighth-post persistence on reload and actual destination.\n\nEvery listed file matches manifest-r2.json; the Python-compatible aggregate is ${aggregate}. sha-before.json and sha-after.json record original source HEAD/HAB and prototype file hashes. Original R1 failures remain in qa-prototype. No app file, DOM state, event handler, fixture response or source was patched. No new dependency or external service was used. Only this output directory was written.\n\nTraces include screenshots, snapshots and source files. PNG evidence records every horizontal first state, every multi-post last and returned-first state, and both selected index-eight states. Favicon response details are saved separately. HTTP responses and console/page/request errors are in results.json.\n\n## Failures\n\n${results.checks.filter(c=>c.status==='FAIL').map(c=>'- '+c.caseId+' — '+c.name+': '+JSON.stringify(c.details)).join('\n')||'None.'}\n\n## Not executed\n\nHAB 184 baseline, unrelated 64-case comparative matrix, synthetic long-text stress, physical mobile devices, assistive-technology spoken output, real authentication, deployment and external published-payload restore. No claim is made for those scopes.\n\n## Reproduction\n\nCommands: see commands.txt. Harness corrections: 1 (ASCII aggregate sort; see harness-correction.json and original attempt evidence).\n`);
process.exitCode=results.summary.fail?1:0;
