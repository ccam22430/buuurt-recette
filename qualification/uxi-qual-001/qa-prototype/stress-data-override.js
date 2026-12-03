// Deterministic fictional fixtures. They do not represent real merchant offers.
export const merchants = [
 {id:'m1',name:'Atelier Van der Linden',category:'fashion',address:'Ferdinand Bolstraat 128, Amsterdam',distance:20},
 {id:'m2',name:'Buurtbakker De Morgen',category:'food',address:'Albert Cuypstraat 42, Amsterdam',distance:140},
 {id:'m3',name:'Studio Verhalen & Cultuur',category:'culture',address:'Ceintuurbaan 209, Amsterdam',distance:260},
 {id:'m4',name:'Bloemen aan het Plein',category:'florist',address:'Van Woustraat 87, Amsterdam',distance:340},
 {id:'m5',name:'Bewegen in de Buurt',category:'sport',address:'Sarphatipark 16, Amsterdam',distance:480},
 {id:'m6',name:'Herstelatelier Samen',category:'services',address:'Govert Flinckstraat 191, Amsterdam',distance:620}
];
const types=['offer','news','event'];
const titles={nl:['€25 korting op een reparatie','Nieuw: persoonlijk advies voor duurzaam onderhoud','Buurtworkshop: geef kleding een tweede leven','Reparatie van je favoriete winterjas','Kennismaken met het atelier','Samen textiel herstellen','Onderhoud voor elk seizoen','Ontmoet de makers uit de buurt','Creatieve zaterdagmiddag','Advies over zorgvuldig hergebruik'],en:['€25 off a repair','New: personal advice for sustainable care','Neighbourhood workshop: give clothes a second life','Repair your favourite winter coat','Discover the local atelier','Repair textiles together','Care for every season','Meet the neighbourhood makers','Creative Saturday afternoon','Advice on thoughtful reuse']};
export function postsFor(merchant,count=1){return Array.from({length:count},(_,i)=>({id:merchant.id+'-p'+(i+1),merchant:merchant.id,type:types[i%3],title:{nl:titles.nl[i],en:titles.en[i]},value:i%3===0?{nl:'€25 korting · vanaf €100',en:'€25 off · purchases from €100'}:i%3===2?{nl:'€12 per persoon',en:'€12 per person'}:{nl:'Gratis advies',en:'Free advice'},terms:i%3===0?{nl:'Eén reparatie per persoon. Niet combineerbaar.',en:'One repair per person. Cannot be combined.'}:i%3===2?{nl:'Reserveer vooraf bij de winkel. Maximaal 8 deelnemers.',en:'Book ahead with the shop. Up to 8 participants.'}:{nl:'Vraag in de winkel naar materialen en mogelijkheden.',en:'Ask in the shop about materials and options.'},date:i%3===2?{nl:'12 december 2026 · 14:00–16:00',en:'12 December 2026 · 14:00–16:00'}:{nl:'Geldig t/m 31 december 2026',en:'Valid through 31 December 2026'},timestamp:200-i,priority:i===0,active:true}));}
export function makeData(count){
 const all=merchants.flatMap((m,i)=>{
  if(i===0)return postsFor(m,count);
  const representative={...postsFor(m,3)[[0,1,2,0,2,0][i]],id:m.id+'-p1',priority:true,timestamp:[200,240,270,230,260,210][i]};
  if(representative.type==='news')representative.date={nl:'Doorlopend nieuws · gepubliceerd 2 december 2026',en:'Ongoing news · published 2 December 2026'};
  return [representative];
 });
 // Ineligible programmed choice: a valid default must win instead.
 all.push({...postsFor(merchants[4],1)[0],id:'m5-invalid-priority',valid:false,active:false});
 return all;
}

// Priority resolution occurs before category filtering. No arbitrary fallback.
export function representativeChoices(m) {
 if (m.id === 'm5') return {scheduledPriorityId:'m5-invalid-priority',defaultPostId:'m5-p1'};
 if (m.id === 'm6') return {scheduledPriorityId:'missing-programmed-id',defaultPostId:null};
 return {scheduledPriorityId:m.id+'-p1',defaultPostId:m.id+'-p1'};
}
export function resolveRepresentative(m, allPosts) {
 const choice=representativeChoices(m);
 const valid = id => allPosts.find(p => p.id === id && p.active && p.valid !== false);
 return valid(choice.scheduledPriorityId) || valid(choice.defaultPostId);
}

// QA-only synthetic fixture override: not representative standard data.
merchants[0].name='Ambachtelijk kledingherstelatelier voor duurzame winterkleding en zorgvuldig hergebruik in de Amsterdamse buurt';
const standardMakeDataForQA = makeData;
makeData = count => standardMakeDataForQA(count).map(p => p.merchant === 'm1' ? {...p,
 title:{...p.title,nl:'Uitgebreid persoonlijk onderhoudsadvies voor je favoriete winterkleding met aandacht voor bijzondere materialen en langdurig zorgvuldig hergebruik'},
 terms:{...p.terms,nl:'Deze uitgebreide fictieve voorwaarde beschrijft dat één reparatie per persoon mogelijk is, dat deze aanbieding niet met andere aanbiedingen gecombineerd kan worden en dat materialen en mogelijkheden vooraf met de winkel besproken moeten worden. Vraag de winkel naar de toepasselijke voorwaarden voordat je een keuze maakt.'}
} : p);
