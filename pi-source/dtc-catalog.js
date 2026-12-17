'use strict';
// Each code maps to groups [informationOnly, bilingualTitleId, ECU references].
// Resolve the identity before picking a language. Never pick the first conflict.
const packed=()=>require('node:fs').readFileSync(require('node:path').join(__dirname,'dtc.json.xz'));
let cache;
function load(){
  if(cache)return cache;
  const raw=require('node:child_process').execFileSync('python3',['-I','-c',
    'import sys,lzma;sys.stdout.buffer.write(lzma.decompress(sys.stdin.buffer.read(),memlimit=67108864))'],
    {input:packed(),maxBuffer:32*1024*1024,timeout:30000});
  const [variants,titles,codes]=JSON.parse(raw);
  cache={variants,titles,codes,meta:{counts:{codes:Object.keys(codes).length}}};
  return cache;
}
function resolve({variants,titles,codes},d,language){
  const unknown={quality:'unknown_code'},conflict={quality:'ambiguous'};
  if(!Object.hasOwn(codes,d.code))return unknown;
  const id=d.referenceIdentity||{};
  const names=[id.variant,id.sgbd].filter(Boolean).map(s=>String(s).toUpperCase());
  const family=String(id.family||'').toUpperCase();
  const address=Number.isInteger(d.ecu);
  const local=variants.filter(([r,f,a])=>(!address||a===d.ecu)&&(!family||family===f));
  let refs=new Set(local.map(v=>v[0]));
  let quality=family?'family_consensus':address?'address_consensus':'global_consensus';
  if(names.length){
    const hits=[...new Set(names.filter(n=>refs.has(n)))];
    if(hits.length!==1||names.some(n=>n!==hits[0]&&variants.some(v=>v[0]===n)))return conflict;
    refs=new Set(hits);
    quality='exact_variant';
  }
  let groups=codes[d.code].filter(g=>quality==='global_consensus'||g[2].some(r=>refs.has(r)));
  if(!groups.length)return unknown;
  if(groups.some(g=>!g[0]))groups=groups.filter(g=>!g[0]);
  if(groups.length!==1)return conflict;
  const [info,index]=groups[0],pair=titles[index];
  if(pair.some(a=>a.length>1))return conflict;
  const title=pair[language==='en'?1:0][0];
  return title?{quality,title,language,variant:quality==='exact_variant'?[...refs][0]:null,
    source:info?'BMW PLIST · infoErrors':'BMW PLIST · errors'}:unknown;
}
function lookup(rows,language='de'){
  const catalog=load();
  return {state:'ready',meta:catalog.meta,results:rows.map(d=>resolve(catalog,d,language))};
}
module.exports={lookup,resolve};
