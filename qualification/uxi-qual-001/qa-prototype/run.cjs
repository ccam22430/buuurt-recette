/* Independent native Chromium QA. Writes only this QA directory. */
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const {chromium}=require('/workspace/com-pub-spon-003-hit-test-002/bench/node_modules/playwright');
const root='/workspace/uxi-qual-001/prototype';
const out='/workspace/uxi-qual-001/qa-prototype';
const popups=['single','vertical','horizontal','index'];
const feeds=['top','side','immersive','info','structured'];
const result={started:new Date().toISOString(),engine:'native /usr/bin/chromium; Playwright 1.62.0',viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,checks:[],caseTimings:[],limits:[]};
const digest=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const manifest=()=>Object.fromEntries(fs.readdirSync(root,{recursive:true}).filter(p=>fs.statSync(path.join(root,p)).isFile()).sort().map(p=>[p,digest(path.join(root,p))]));
result.shaBefore=manifest();
fs.writeFileSync(out+'/events.jsonl','');
function rec(caseId,name,pass,details={}){const check={caseId,name,status:pass?'PASS':'FAIL',details};result.checks.push(check);fs.appendFileSync(out+'/events.jsonl',JSON.stringify(check)+'\n');if(!pass)console.log(JSON.stringify(check));}
function untested(name,reason){result.checks.push({caseId:'LIMIT',name,status:'NOTTESTED',details:{reason}});}
async function safe(caseId,fn){const start=Date.now();try{await fn();}catch(e){rec(caseId,'harness or interrupted application path',false,{message:e.message,stack:e.stack});}finally{result.caseTimings.push({caseId,milliseconds:Date.now()-start});fs.writeFileSync(out+'/results.json',JSON.stringify(result,null,2));}}
async function ready(page){await page.waitForLoadState('load');await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(80);}
async function open(page,origin,opts={}){const q=new URLSearchParams({lang:'en',popup:'single',feed:'side',posts:'3',module:'0',consent:'1',active:'1',...opts});await page.goto(origin+'/hab.html?'+q);await ready(page);}
async function closed(page){return !(await page.locator('#scan-welcome').evaluate(e=>e.open));}
async function route(page,name){await page.waitForURL(u=>u.hash==='#'+name);await page.waitForTimeout(60);}
async function documentOverflow(page){return page.evaluate(()=>({viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth}));}
async function screenshot(page,name){await page.screenshot({path:out+'/'+name+'.png',fullPage:false});}
async function details(page){return page.locator('#feed .post-card').evaluateAll(cs=>cs.map(c=>{const r=c.getBoundingClientRect();return {merchant:c.dataset.merchant,post:c.dataset.post,width:r.width,height:r.height,text:c.innerText};}));}
function instrument(page,caseId,errors){page.setDefaultTimeout(5000);page.on('pageerror',e=>errors.push({caseId,type:'pageerror',message:e.message}));page.on('requestfailed',r=>errors.push({caseId,type:'requestfailed',url:r.url(),error:r.failure()}));page.on('response',r=>{if(r.status()>=400)errors.push({caseId,type:'http',url:r.url(),status:r.status()});});page.on('console',m=>{if(m.type()==='error')errors.push({caseId,type:'console',message:m.text()});});}
async function context(browser){return browser.newContext({viewport:result.viewport,deviceScaleFactor:1,isMobile:true,hasTouch:true});}
(async()=>{
 const {startServer}=await import(root+'/serve.mjs');const server=await startServer();const origin=server.origin;
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});result.browserVersion=browser.version();result.origin=origin;
 const errors=[];
 try{
  // 64 required independent popup configurations, native UI only.
  for(const lang of ['nl','en']){
   const ctx=await context(browser);await ctx.tracing.start({screenshots:true,snapshots:true,sources:true});
   for(const popup of popups)for(const posts of ['0','1','3','10'])for(const module of ['0','1']){
    const id=`matrix-${lang}-${popup}-posts${posts}-module${module}`;const page=await ctx.newPage();instrument(page,id,errors);
    await safe(id,async()=>{
     await open(page,origin,{lang,popup,posts,module});
     rec(id,'scan popup opens voluntarily',await page.locator('#scan-welcome').evaluate(e=>e.open));
     rec(id,'campaign visible exactly when module consent active',await page.locator('#scan-body .campaign').count()===Number(module));
     const count=await page.locator('#scan-body .scan-post').count();
     rec(id,'expected announcement rendering cardinality',count===(Number(posts)===0?0:popup==='vertical'?Number(posts):1),{count});
     const countText=await page.locator('#all-posts').textContent();rec(id,'all-posts label has exact cardinality',countText.endsWith(`(${posts})`),{countText});
     const overflow=await documentOverflow(page);const dialog=await page.locator('#scan-welcome').evaluate(e=>({client:e.clientWidth,scroll:e.scrollWidth,height:e.clientHeight,scrollHeight:e.scrollHeight}));
     rec(id,'no horizontal document or dialog overflow',overflow.scrollWidth<=390&&dialog.scroll<=dialog.client,{overflow,dialog});
     const popupControls=await page.locator('#scan-welcome button,#scan-welcome a,#scan-welcome summary').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return {id:e.id,text:e.textContent,width:r.width,height:r.height,disabled:e.disabled||false};}).filter(c=>c.width>0&&c.height>0));
     rec(id,'popup controls have 44px dimensions',popupControls.every(c=>c.width>=44&&c.height>=44),popupControls);
     if(Number(posts)===0){rec(id,'zero posts permits merchant profile and continued discovery',await page.locator('#scan-merchant').isVisible()&&await page.locator('#continue-feed').isVisible());}
     if(popup==='horizontal'&&Number(posts)>1){
      for(let i=1;i<Number(posts);i++)await page.locator('#announcement-next').click();
      const current=await page.locator('.scan-post').getAttribute('data-scan-post');
      rec(id,'announcement carousel reaches last item with accessible next',current===`m1-p${posts}`&&await page.locator('#announcement-next').isDisabled(),{current,live:await page.locator('.carousel-controls [aria-live]').textContent()});
     }
     if(popup==='index'&&posts==='10'){
      await page.locator('#announcement-index summary').click();
      await page.locator('[data-select-post="7"]').click();
      rec(id,'index selects announcement eight',await page.locator('.scan-post').getAttribute('data-scan-post')==='m1-p8'&&await page.locator('[data-select-post="7"]').getAttribute('aria-pressed')==='true');
     }
     if(posts==='10'&&module==='1'||posts==='0'&&module==='1')await screenshot(page,id);
     if(Number(posts)>0){
      const selected=popup==='vertical'?Number(posts):popup==='horizontal'?Number(posts):popup==='index'&&posts==='10'?8:1;
      const target=`m1-p${selected}`;const button=page.locator(`.scan-post [data-action="detail"][data-post="${target}"]`);const label=await button.textContent();
      await button.click();await route(page,'detail/'+target);
      const expectedType=['offer','news','event'][(selected-1)%3];
      const labelExpected={nl:{offer:'Bekijk aanbieding',news:'Lees nieuws',event:'Bekijk evenement'},en:{offer:'View offer',news:'Read news',event:'View event'}}[lang][expectedType];
      rec(id,'selected announcement CTA opens matching detail and type',label===labelExpected&&await page.locator('.panel .type').textContent()==={nl:{offer:'Aanbieding',news:'Nieuws',event:'Evenement'},en:{offer:'Offer',news:'News',event:'Event'}}[lang][expectedType],{target,label,expectedType,title:await page.locator('.panel h1').textContent()});
      await page.locator('#route-back').click();await page.waitForTimeout(80);rec(id,'detail return does not reopen popup',await closed(page));
     }else{await page.locator('#scan-close').click();rec(id,'zero-post cross closes to universal feed',await closed(page));}
     const cards=await details(page);const expected=Number(posts)>0?['m1','m2','m3','m4','m5']:['m2','m3','m4','m5'];
     rec(id,'one valid representative per merchant scanned first m5 default m6 absent',JSON.stringify(cards.map(c=>c.merchant))===JSON.stringify(expected)&&cards.find(c=>c.merchant==='m5')?.post==='m5-p1'&&new Set(cards.map(c=>c.merchant)).size===cards.length,{cards:cards.map(({merchant,post})=>({merchant,post}))});
     await page.locator('#bottom-nav [data-nav="shops"]').click();await route(page,'shops');await page.locator('.directory [data-route="merchant/m1"]').click();await route(page,'merchant/m1');
     rec(id,'all-posts destination has exact zero one three ten cardinality',await page.locator('.route-post').count()===Number(posts),{count:await page.locator('.route-post').count()});
    });await page.close();
   }
   await ctx.tracing.stop({path:out+`/matrix-${lang}-trace.zip`});await ctx.close();
  }
  // Ten dimensional/content configurations; category and sorting may not substitute another post.
  for(const lang of ['nl','en'])for(const feed of feeds){
   const id=`feed-${lang}-${feed}`;const ctx=await context(browser);const page=await ctx.newPage();instrument(page,id,errors);
   await safe(id,async()=>{
    await open(page,origin,{lang,feed,posts:'10'});await page.locator('#scan-close').click();await page.waitForTimeout(100);
    const cards=await details(page);rec(id,'all outer cards exactly equal',cards.length===5&&cards.every(c=>c.width===cards[0].width&&c.height===cards[0].height),cards);
    const clips=await page.locator('#feed .post-card').evaluateAll(cs=>cs.flatMap(c=>[...c.querySelectorAll('.post-title,.value,.terms,.date,.address,.merchant-link')].map(e=>{const r=e.getBoundingClientRect(),card=c.getBoundingClientRect();return {merchant:c.dataset.merchant,selector:e.className,text:e.textContent,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth,scrollHeight:e.scrollHeight,clientHeight:e.clientHeight,outsideCard:r.left<card.left||r.right>card.right||r.bottom>card.bottom};})));
    rec(id,'essential copy accessible without clipping',clips.every(c=>c.scrollWidth<=c.clientWidth+1&&c.scrollHeight<=c.clientHeight+1&&!c.outsideCard),clips);
    const overflow=await documentOverflow(page);rec(id,'feed no horizontal overflow',overflow.scrollWidth<=390,overflow);
    const controls=await page.locator('#route-view button,#route-view a,#route-view select,#bottom-nav a').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return {tag:e.tagName,text:e.textContent,aria:e.getAttribute('aria-label'),width:r.width,height:r.height};}));
    rec(id,'feed interactive controls have 44px dimensions',controls.every(c=>c.width>=44&&c.height>=44),controls);
    rec(id,'sponsored representatives clearly disclosed',await page.locator('[data-merchant="m2"] .disclosure').textContent()!==''&&await page.locator('[data-merchant="m5"] .disclosure').textContent()!=='');
    await screenshot(page,id);await page.screenshot({path:out+'/'+id+'-full.png',fullPage:true});
    const representatives=Object.fromEntries(cards.map(c=>[c.merchant,c.post]));
    for(const category of ['fashion','food','sport','services']){
     await page.locator('#category').selectOption(category);await page.waitForTimeout(70);const filtered=await details(page);
     const expected=category==='services'?[]:[category==='fashion'?'m1':category==='food'?'m2':'m5'];
     rec(id,'category '+category+' preserves representative or empty',JSON.stringify(filtered.map(c=>c.merchant))===JSON.stringify(expected)&&filtered.every(c=>representatives[c.merchant]===c.post),filtered);
    }
    await page.locator('#category').selectOption('all');
    for(const [type,expected] of [['offer',['m1','m4']],['news',['m2']],['event',['m3','m5']]]){
     await page.locator('#post-type').selectOption(type);const filtered=await details(page);
     rec(id,'post type '+type+' filters resolved representatives without substitution',JSON.stringify(filtered.map(c=>c.merchant))===JSON.stringify(expected)&&filtered.every(c=>representatives[c.merchant]===c.post),filtered);
    }
    await page.locator('#post-type').selectOption('all');await page.locator('#sort').selectOption('recent');
    const sorted=await details(page);rec(id,'date sort has discriminating timestamps and preserves scanned priority',JSON.stringify(sorted.map(c=>c.merchant))==='["m1","m3","m5","m2","m4"]'&&sorted.every(c=>representatives[c.merchant]===c.post),sorted.map(c=>({merchant:c.merchant,post:c.post})));
    const permanent=await page.locator('[data-merchant="m2"] .date').textContent();rec(id,'permanent news shows publication information without artificial end date',permanent.includes(lang==='nl'?'Doorlopend nieuws':'Ongoing news')&&!permanent.includes(lang==='nl'?'Geldig t/m':'Valid through'),{permanent});
   });await ctx.close();
  }
  // Twenty popup/feed combinations: identity, all posts, campaign, cross, demo actions, navigation.
  for(const popup of popups)for(const feed of feeds){
   const id=`smoke-en-${popup}-${feed}`;const ctx=await context(browser);await ctx.tracing.start({screenshots:true,snapshots:true,sources:true});const page=await ctx.newPage();instrument(page,id,errors);
   await safe(id,async()=>{
    await open(page,origin,{popup,feed,module:'1',posts:'3'});
    await page.locator('#scan-merchant').click();await route(page,'merchant/m1');
    rec(id,'merchant identity opens correct profile',await page.locator('.panel h1').textContent()==='Atelier Van der Linden');
    rec(id,'merchant route lists exact all-posts cardinality',await page.locator('.route-post').count()===3);
    await page.locator('#route-back').click();await page.waitForTimeout(70);rec(id,'profile back stays dismissed',await closed(page));
    // A genuinely fresh tab gives a fresh voluntary-popup state for the campaign path.
    await page.close();const campaignPage=await ctx.newPage();instrument(campaignPage,id+'-campaign',errors);
    await open(campaignPage,origin,{popup,feed,module:'1',posts:'0'});await campaignPage.locator('#campaign-link').click();await route(campaignPage,'campaign');
    rec(id,'eligible campaign routes separately with zero posts',await campaignPage.locator('#campaign-scope').count()===1&&await campaignPage.locator('.panel').textContent().then(s=>s.includes('no participation, game, prize')));
    for(const scope of ['global','collective','individual']){await campaignPage.locator('#campaign-scope').selectOption(scope);rec(id,'campaign explanation scope '+scope,await campaignPage.locator('#scope-copy').textContent().then(s=>s.includes('DEMO')));}
    await campaignPage.locator('#route-back').click();await campaignPage.waitForTimeout(70);rec(id,'campaign back stays dismissed',await closed(campaignPage));
    await campaignPage.close();const actionPage=await ctx.newPage();instrument(actionPage,id+'-actions',errors);
    await open(actionPage,origin,{popup,feed,module:'1',posts:'3'});await actionPage.locator('#scan-close').click();
    await actionPage.locator('[data-favorite="m1-p1"]').click();rec(id,'favorite requires explicit simulated auth',await actionPage.locator('#auth-dialog').evaluate(e=>e.open));
    await actionPage.locator('[data-auth="cancel"]').click();rec(id,'auth cancel does not execute selected favorite',await actionPage.locator('[data-favorite="m1-p1"]').getAttribute('aria-pressed')==='false');
    await actionPage.locator('[data-favorite="m1-p1"]').click();await actionPage.locator('[data-auth="confirm"]').click();await actionPage.waitForTimeout(80);
    rec(id,'auth confirm resumes favorite and focus',await actionPage.locator('[data-favorite="m1-p1"]').getAttribute('aria-pressed')==='true'&&await actionPage.locator('[data-favorite="m1-p1"]').evaluate(e=>e===document.activeElement));
    await actionPage.locator('[data-follow="m1"]').click();rec(id,'follow toggles once after simulated auth',await actionPage.locator('[data-follow="m1"]').getAttribute('aria-pressed')==='true');
    await actionPage.locator('#category').selectOption('fashion');await actionPage.locator('#post-type').selectOption('offer');await actionPage.locator('#sort').selectOption('recent');
    await actionPage.locator('#bottom-nav [data-nav="favorites"]').click();await route(actionPage,'favorites');rec(id,'favorites screen contains chosen post',await actionPage.locator('[data-post="m1-p1"].post-card').count()===1);
    await actionPage.locator('#bottom-nav [data-nav="shops"]').click();await route(actionPage,'shops');rec(id,'shops screen opens six profiles',await actionPage.locator('.directory a').count()===6);
    await actionPage.locator('#bottom-nav [data-nav="account"]').click();await route(actionPage,'account');rec(id,'account explicitly remains a demo',await actionPage.locator('.panel').textContent().then(s=>s.includes('local demo account')));
    await actionPage.locator('[data-route="qr/m1"]').click();await route(actionPage,'qr/m1');rec(id,'checkout demo route remains accessible',await actionPage.locator('.panel').textContent().then(s=>s.includes('No camera, payment')));
    await actionPage.locator('#bottom-nav [data-nav="account"]').click();await route(actionPage,'account');await actionPage.locator('[data-route="loyalty/m1"]').click();await route(actionPage,'loyalty/m1');rec(id,'loyalty demo route remains accessible',await actionPage.locator('.panel').textContent().then(s=>s.includes('No real points')));
    await actionPage.locator('#bottom-nav [data-nav="home"]').click();await route(actionPage,'home');await actionPage.locator('#lang').selectOption('nl');await actionPage.reload();await ready(actionPage);
    rec(id,'reload language actions category type sort and dismissal persist',await closed(actionPage)&&await actionPage.locator('html').getAttribute('lang')==='nl'&&await actionPage.locator('#category').inputValue()==='fashion'&&await actionPage.locator('#post-type').inputValue()==='offer'&&await actionPage.locator('#sort').inputValue()==='recent'&&await actionPage.locator('[data-favorite="m1-p1"]').getAttribute('aria-pressed')==='true'&&await actionPage.locator('[data-follow="m1"]').getAttribute('aria-pressed')==='true');
    await screenshot(actionPage,id+'-restored');await actionPage.close();
   });
   await ctx.tracing.stop({path:out+'/'+id+'-trace.zip'});await ctx.close();
  }
  // Specific permission truth table, error/retry, keyboard and timeout observations in both locales.
  for(const lang of ['nl','en']){
   const ctx=await context(browser);await ctx.tracing.start({screenshots:true,snapshots:true,sources:true});
   for(const popup of ['horizontal','index']){
    const id=`keyboard-${lang}-${popup}`,p=await ctx.newPage();instrument(p,id,errors);
    await safe(id,async()=>{
     await open(p,origin,{lang,popup,posts:'10',module:'1'});
     if(popup==='index'){
      await p.keyboard.press('Tab');await p.keyboard.press('Tab');await p.keyboard.press('Tab');await p.keyboard.press('Enter');await p.keyboard.press('Tab');
      for(let i=0;i<7;i++)await p.keyboard.press('Tab');
      rec(id,'Tab reaches announcement eight in index',await p.locator('[data-select-post="7"]').evaluate(e=>e===document.activeElement));
      await p.keyboard.press('Enter');rec(id,'keyboard activates announcement eight',await p.locator('.scan-post').getAttribute('data-scan-post')==='m1-p8');
     }else{
      // Native Chromium touch emulation through CDP; this is not a physical device test.
      const session=await ctx.newCDPSession(p);
      await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:300,y:400}]});
      await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:200,y:400}]});
      await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:90,y:400}]});
      await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await p.waitForTimeout(100);
      rec(id,'emulated horizontal touch selects next announcement',await p.locator('.scan-post').getAttribute('data-scan-post')==='m1-p2');
      for(let n=0;n<20&&!await p.locator('#announcement-next').evaluate(e=>e===document.activeElement);n++)await p.keyboard.press('Tab');
      rec(id,'Tab reaches next-announcement control',await p.locator('#announcement-next').evaluate(e=>e===document.activeElement));
      await p.keyboard.press('Enter');rec(id,'keyboard next changes announcement',await p.locator('.scan-post').getAttribute('data-scan-post')==='m1-p3');
     }
     await screenshot(p,id);await p.keyboard.press('Escape');rec(id,'Escape voluntarily closes popup',await closed(p));
    });await p.close();
   }
   for(const consent of ['0','1'])for(const active of ['0','1']){
    const id=`eligibility-${lang}-${consent}-${active}`,page=await ctx.newPage();instrument(page,id,errors);
    await safe(id,async()=>{await open(page,origin,{lang,module:'1',consent,active,posts:'0'});rec(id,'campaign requires both agreement and active status',await page.locator('#campaign-link').count()===(consent==='1'&&active==='1'?1:0));});await page.close();
   }
   const id='resilience-'+lang,page=await ctx.newPage();instrument(page,id,errors);
   await safe(id,async()=>{
    await open(page,origin,{lang,state:'error',module:'1'});rec(id,'simulated error shown without crash',await page.locator('#scan-body [role="alert"]').count()===1);await page.locator('#scan-body #retry').click();rec(id,'retry restores announcements',await page.locator('#scan-body .scan-post').count()===1);await page.reload();await ready(page);rec(id,'retry recovery survives reload',await page.locator('#scan-body [role="alert"]').count()===0);
    await page.waitForTimeout(20000);rec(id,'no auto close during 20 seconds inactivity',await page.locator('#scan-welcome').evaluate(e=>e.open));
    await page.locator('#scan-close').focus();await page.keyboard.press('Tab');rec(id,'keyboard reaches clickable merchant from close',await page.locator('#scan-merchant').evaluate(e=>e===document.activeElement));
    await page.keyboard.press('Shift+Tab');await page.keyboard.press('Enter');rec(id,'keyboard voluntary cross closes and focuses feed',await closed(page)&&await page.locator('#route-view').evaluate(e=>e===document.activeElement));
    await page.reload();await ready(page);rec(id,'keyboard close dismissal survives reload',await closed(page));
    await page.locator('[data-follow="m1"]').click();rec(id,'logged-out following has explicit auth',await page.locator('#auth-dialog').evaluate(e=>e.open));await page.keyboard.press('Escape');rec(id,'auth Escape cancels and restores follow focus',await page.locator('[data-follow="m1"]').getAttribute('aria-pressed')==='false'&&await page.locator('[data-follow="m1"]').evaluate(e=>e===document.activeElement));
    await page.locator('[data-follow="m1"]').click();await page.locator('[data-auth="confirm"]').click();rec(id,'logged-out follow confirmation resumes exactly once',await page.locator('[data-follow="m1"]').getAttribute('aria-pressed')==='true');
   });await page.close();await ctx.tracing.stop({path:out+`/resilience-${lang}-trace.zip`});await ctx.close();
  }
  untested('physical device and human comparison','Chromium mobile emulation is not a physical phone, human comprehension test, conversion study or timed human task.');
  untested('real authentication backend checkout loyalty or campaign participation','Only clearly labeled local demo routes and sessionStorage authentication are in scope.');
  rec('global','no JS network or console errors',errors.length===0,errors);result.errors=errors;
 }finally{await browser.close();await new Promise(resolve=>server.server.close(resolve));result.shaAfter=manifest();result.filesChanged=Object.keys({...result.shaBefore,...result.shaAfter}).filter(k=>result.shaBefore[k]!==result.shaAfter[k]);result.finished=new Date().toISOString();result.summary=result.checks.reduce((a,c)=>(a[c.status]=(a[c.status]||0)+1,a),{});fs.writeFileSync(out+'/results.json',JSON.stringify(result,null,2));fs.writeFileSync(out+'/sha-manifest.json',JSON.stringify({before:result.shaBefore,after:result.shaAfter,filesChanged:result.filesChanged},null,2));console.log(JSON.stringify({summary:result.summary,filesChanged:result.filesChanged,finished:result.finished}));}
})().catch(error=>{console.error(error);process.exitCode=1;});
