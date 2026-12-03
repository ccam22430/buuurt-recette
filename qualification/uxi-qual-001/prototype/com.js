const params=new URLSearchParams(location.search);
const lang=['nl','en'].includes(params.get('lang'))?params.get('lang'):'nl';
const variant=['reference','blue','text'].includes(params.get('variant'))?params.get('variant'):'reference';
document.documentElement.lang=lang;
document.querySelector('#lang').value=lang;document.querySelector('#variant').value=variant;
const words=lang==='nl'?{
 explanation:variant==='blue'?'Niet-goedgekeurde kleurhypothese: blauw vervangt alleen oranje uitbreidingen. Deze betekenis is een voorlopige interpretatie. Gebieden, selectie en prijzen blijven ongewijzigd.':variant==='text'?'Alternatief: bestaande kleuren met expliciete tekststatus. Geen nieuwe patronen, grenzen of tariefregels.':'Ongewijzigde referentie. Dit is een geïsoleerde vergelijking, geen gepubliceerde campagne.',
 loading:'Kaart laden…',ready:'Vergelijking klaar',waiting:'Referentie laden',selected:'geselecteerde zones',legend:'Groen: lokaal gratis. Geel: standaard uitbreiding. Oranje: goedgekeurde uitbreiding. Grijs: aanvraag nodig.'
}:{explanation:variant==='blue'?'Unapproved color hypothesis: blue replaces orange extensions only. This meaning is a provisional interpretation. Geometry, selection and prices remain unchanged.':variant==='text'?'Alternative: existing colors with explicit textual state. No new patterns, boundaries or pricing rules.':'Unchanged reference. This is an isolated comparison, not a published campaign.',loading:'Loading map…',ready:'Comparison ready',waiting:'Loading reference',selected:'selected areas',legend:'Green: free local. Yellow: standard extension. Orange: approved extension. Gray: request required.'};
document.querySelector('#explanation').textContent=words.explanation;document.querySelector('#status').textContent=words.loading;
for(const id of ['lang','variant'])document.querySelector('#'+id).addEventListener('change',()=>{const p=new URLSearchParams({lang:document.querySelector('#lang').value,variant:document.querySelector('#variant').value});location.search=p.toString();});
const iframe=document.querySelector('#reference');
iframe.src='/source/revue/com-pub-spon-003.html?'+new URLSearchParams({lang,fixture:'pilot',ad:'uxi-qual-001-com'});
const blueCSS=`body [data-band="extended"]{--band:#2474b5} [data-portion="extended"]{fill:#2474b5!important} .map-label-layout .radius-choice-extended:not(.is-selected):not(.is-selection-point){background:#2474b5} .map-label-layout .radius-choice-extended.is-selection-point:not(.is-selected)::after{background:#2474b5}`;
let installed=false,observer;
function attach(){
 const doc=iframe.contentDocument;if(!doc?.querySelector('#campaign-map .leaflet-pane'))return false;
 if(variant==='blue'&&!doc.querySelector('#uxi-color-hypothesis')){const style=doc.createElement('style');style.id='uxi-color-hypothesis';style.textContent=blueCSS;doc.head.append(style);}
 const update=()=>{
  const selected=[...doc.querySelectorAll('[data-portion][data-selected="true"]')].map(e=>`${e.dataset.wijk}${e.dataset.portion==='extended'?':extended':''}`);
  const panel=document.querySelector('#states');panel.hidden=variant!=='text';panel.textContent=words.legend+' '+selected.length+' '+words.selected+'. '+selected.join(', ');
 };
 if(!installed){installed=true;observer=new MutationObserver(update);observer.observe(doc.querySelector('#campaign-map'),{subtree:true,attributes:true,childList:true,attributeFilter:['data-selected']});}
 update();document.querySelector('#status').textContent=words.ready;document.body.dataset.ready='true';return true;
}
iframe.addEventListener('load',()=>{installed=false;observer?.disconnect();const timer=setInterval(()=>{if(attach())clearInterval(timer);},100);setTimeout(()=>clearInterval(timer),15000);});
