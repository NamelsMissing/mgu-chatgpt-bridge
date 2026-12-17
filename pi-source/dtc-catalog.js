'use strict';
// Each code maps to groups [informationOnly, bilingualTitleId, ECU references].
// Resolve the identity before picking a language. Never pick the first conflict.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
// The Pi updater refuses package files above 2 MiB, so release builds do not embed the
// catalog. They pin its SHA-256 here; the Pi fetches that exact file once from the signed
// update channel and checks it before every load.
const PINNED=null;
const CACHE_NAME='dtc-catalog.json.xz',DOWNLOAD_MAX=8*1024*1024;
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
// Address + SGBD index (UDS 22 F150) -> ECU variant, as EDIABAS group files identify a unit.
const SGBD_INDEX=require('./sgbd-index.json').entries;
function variantFor(ecu,index){
  if(!Number.isInteger(ecu)||ecu<0||ecu>255||typeof index!=='string'||!/^[0-9A-F]{6}$/.test(index))return null;
  return SGBD_INDEX[ecu.toString(16).toUpperCase().padStart(2,'0')]?.[index]||null;
}
let file=path.join(__dirname,'dtc.json.xz'),cache,fetching=null;
function packed(){
  const data=fs.readFileSync(file);
  if(PINNED&&sha(data)!==PINNED.sha256)throw Error('DTC-Katalog Prüfsumme ungültig');
  return data;
}
function state(){
  if(cache)return 'ready';
  if(!PINNED)return 'bundled';
  return fetching?'downloading':'missing';
}
// Use a verified cached copy, else download it. Never throws; resolves to state().
async function ensure(dir,base){
  if(!PINNED)return state();
  const target=path.join(dir,CACHE_NAME);
  try{if(sha(fs.readFileSync(target))===PINNED.sha256){file=target;return 'ready';}}catch(e){}
  if(fetching)return fetching;
  fetching=(async()=>{
    try{
      const r=await fetch(base+PINNED.file,{redirect:'error',signal:AbortSignal.timeout(120000)});
      if(!r.ok)throw Error('HTTP '+r.status);
      const data=Buffer.from(await r.arrayBuffer());
      if(data.length>DOWNLOAD_MAX||sha(data)!==PINNED.sha256)throw Error('Prüfsumme oder Größe ungültig');
      const temp=target+'.'+process.pid+'.tmp';
      fs.writeFileSync(temp,data,{mode:0o600});fs.renameSync(temp,target);
      file=target;cache=undefined;
      return 'ready';
    }catch(e){return 'missing';}
    finally{fetching=null;}
  })();
  return fetching;
}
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
  const candidates=Array.isArray(d.candidates)?new Set(d.candidates):null;
  let id=d.referenceIdentity||{};
  // An assumed identity (e.g. from a model's SVT) yields to the codes the ECU actually reported.
  if(id.assumed&&candidates&&!candidates.has(String(id.variant).toUpperCase()))id={};
  const names=[id.variant,id.sgbd].filter(Boolean).map(s=>String(s).toUpperCase());
  const family=String(id.family||'').toUpperCase();
  const address=Number.isInteger(d.ecu);
  let local=variants.filter(([r,f,a])=>(!address||a===d.ecu)&&(!family||family===f));
  let quality=family?'family_consensus':address?'address_consensus':'global_consensus';
  if(candidates&&!names.length&&address&&local.some(v=>candidates.has(v[0]))){
    local=local.filter(v=>candidates.has(v[0]));
    quality='code_set_consensus';
  }
  let refs=new Set(local.map(v=>v[0]));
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
// Every code an ECU reported must be defined by its variant. Narrow each address to the
// variants that define all of them; with no such variant, leave the address unrestricted.
function codeSets(catalog){
  if(catalog.codeSets)return catalog.codeSets;
  const sets=new Map();
  for(const [code,groups] of Object.entries(catalog.codes))for(const g of groups)for(const r of g[2]){
    if(!sets.has(r))sets.set(r,new Set());sets.get(r).add(code);
  }
  return catalog.codeSets=sets;
}
function candidatesByEcu(catalog,rows){
  const reported=new Map();
  for(const d of rows)if(Number.isInteger(d.ecu)&&Object.hasOwn(catalog.codes,d.code)){
    if(!reported.has(d.ecu))reported.set(d.ecu,new Set());reported.get(d.ecu).add(d.code);
  }
  const sets=codeSets(catalog),out=new Map();
  for(const [ecu,codes] of reported){
    const local=[...new Set(catalog.variants.filter(v=>v[2]===ecu).map(v=>v[0]))];
    const fit=local.filter(r=>[...codes].every(c=>sets.get(r)?.has(c)));
    if(fit.length&&fit.length<local.length)out.set(ecu,fit);
  }
  return out;
}
function lookup(rows,language='de'){
  const catalog=load(),evidence=candidatesByEcu(catalog,rows);
  return {state:'ready',meta:catalog.meta,results:rows.map(d=>resolve(catalog,evidence.has(d.ecu)?{...d,candidates:evidence.get(d.ecu)}:d,language))};
}
module.exports={lookup,resolve,ensure,state,candidatesByEcu,variantFor};
