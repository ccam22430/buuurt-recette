import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {makeData,merchants,resolveRepresentative} from './data.js';
import {startServer} from './serve.mjs';
const checks=[];
for(const count of [0,1,3,10]){
 const all=makeData(count);assert.equal(all.filter(p=>p.merchant==='m1'&&p.active).length,count);
 const representatives=merchants.map(m=>resolveRepresentative(m,all)).filter(Boolean);
 assert.equal(representatives.length,count===0?4:5);assert.equal(new Set(representatives.map(p=>p.merchant)).size,representatives.length);
 assert.equal(resolveRepresentative(merchants[4],all).id,'m5-p1');
 assert.equal(resolveRepresentative(merchants[5],all),undefined);
 if(count)assert.equal(representatives[0].id,'m1-p1');else assert(!representatives.some(p=>p.merchant==='m1'));
 checks.push(`posts=${count}: true counts, unique representatives, invalid priority fallback, missing default omission`);
}
const diverse=makeData(10);const reps=merchants.map(m=>resolveRepresentative(m,diverse)).filter(Boolean);
assert.deepEqual([...new Set(reps.map(p=>p.type))].sort(),['event','news','offer']);
assert.deepEqual(reps.filter(p=>p.type==='news').map(p=>p.merchant),['m2']);
assert(diverse.find(p=>p.id==='m2-p1').date.en.includes('Ongoing'));
assert.deepEqual(reps.filter(p=>p.merchant!=='m1').sort((a,b)=>b.timestamp-a.timestamp).map(p=>p.merchant),['m3','m5','m2','m4']);
checks.push('Offer/news/event representatives, permanent news and distinct deterministic recency order');
const {server,origin}=await startServer();
try{
 assert.equal(server.address().address,'127.0.0.1');
 for(const name of ['index.html','hab.html','app.js','style.css','data.js','assets/logo.jpg','assets/Nunito-Latin-400-800.woff2']){const res=await fetch(origin+'/'+name);assert.equal(res.status,200,name);assert((await res.arrayBuffer()).byteLength>0)}
 const source=await readFile(new URL('../source/revue/hab-vit-001.html',import.meta.url),'utf8');const extracted=Buffer.from(source.match(/\.static-logo\{[^}]*data:image\/jpeg;base64,([^"\)]+)/)[1],'base64');
 const copy=await readFile(new URL('assets/logo.jpg',import.meta.url));assert(copy.equals(extracted));
 checks.push('Loopback-only static server and local assets return HTTP 200');
 checks.push('Official embedded JPEG is byte-identical: '+createHash('sha256').update(copy).digest('hex'));
 console.log(JSON.stringify({status:'PASS',checks,scope:'Node fixture/server/asset checks only; browser testing is separate.'},null,2));
}finally{await new Promise(resolve=>server.close(resolve))}
