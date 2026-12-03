/* Portable path adapter. Original QA assertions and interactions are not rewritten. */
const fs=require('node:fs');const path=require('node:path');const crypto=require('node:crypto');const Module=require('node:module');
const task=process.argv[2];const outArg=process.argv[3];
if(!['prototype','stress','baseline'].includes(task)||!outArg){console.error('Usage: node bench/replay-qa.cjs prototype|stress|baseline NEW_OUTPUT_DIRECTORY');process.exit(2);}
const root=path.resolve(__dirname,'..'),out=path.resolve(outArg);
fs.mkdirSync(out,{recursive:false});
const source=path.join(root,task==='baseline'?'qa-baseline/run.cjs':task==='stress'?'qa-prototype/stress.cjs':'qa-prototype/run.cjs');
const original=fs.readFileSync(source,'utf8');let adapted=original;
for(const [from,to] of [
 ['/workspace/com-pub-spon-003-hit-test-002/bench/node_modules/playwright',path.join(__dirname,'node_modules/playwright')],
 ['/workspace/uxi-qual-001/prototype',path.join(root,'prototype')],
 ['/workspace/uxi-qual-001/source',(fs.existsSync(path.join(root,'source','revue'))?path.join(root,'source'):path.resolve(root,'../..'))],
 ['/workspace/uxi-qual-001/qa-prototype',out],
 ['/workspace/uxi-qual-001/qa-baseline',out]
])adapted=adapted.replaceAll("'"+from+"'",JSON.stringify(to));
const target=path.join(out,'replay-adapted.cjs');fs.writeFileSync(target,adapted);
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
fs.writeFileSync(path.join(out,'replay-provenance.json'),JSON.stringify({task,originalScript:path.relative(root,source),originalSHA256:sha(original),adaptedSHA256:sha(adapted),output:out,adaptation:'Only absolute local path string literals are replaced. QA assertions/interactions unchanged.'},null,2)+'\n');
const m=new Module(target,module);m.filename=target;m.paths=Module._nodeModulePaths(out);m._compile(adapted,target);
