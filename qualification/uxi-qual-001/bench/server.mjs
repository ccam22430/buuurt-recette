import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const sourceRoot=existsSync(path.join(root,'source','revue'))?path.join(root,'source'):path.resolve(root,'../..');
export async function startServer(){
 const requests=[];
 const server=http.createServer(async(req,res)=>{
  const relative=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/, '');
  if(!['GET','HEAD'].includes(req.method)||!['prototype/','source/'].some(prefix=>relative.startsWith(prefix))){res.writeHead(403).end();return;}
  const base=relative.startsWith('source/')?sourceRoot:root;
  const local=relative.startsWith('source/')?relative.slice(7):relative;
  const full=path.resolve(base,local);
  if(local.split('/').includes('.git')||!full.startsWith(base+path.sep)){res.writeHead(403).end();return;}
  try{const body=await fs.readFile(full);const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.geojson':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'};
   requests.push({path:relative,status:200,bytes:body.length});res.writeHead(200,{'Content-Type':mime[path.extname(full)]||'application/octet-stream','Cache-Control':'no-store'});res.end(req.method==='HEAD'?undefined:body);
  }catch{requests.push({path:relative,status:404});res.writeHead(404).end();}
 });
 await new Promise(resolve=>server.listen(Number(process.env.PORT)||0,'127.0.0.1',resolve));
 return{server,origin:`http://127.0.0.1:${server.address().port}`,requests};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){const {origin}=await startServer();console.log(origin+'/prototype/index.html');}
