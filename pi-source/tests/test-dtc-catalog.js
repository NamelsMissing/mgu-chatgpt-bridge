'use strict';
const assert=require('node:assert/strict');
const {lookup,resolve}=require('../dtc-catalog');
const sample={code:'026E00',ecu:110};
for(const [lang,title] of [['de','Energiesparmode aktiv'],['en','Energy saving mode active']]){
 const result=lookup([sample],lang).results[0];
 assert.equal(result.title,title);
 assert.equal(result.language,lang);
}
const fixture={variants:[['A','F',1],['B','F',1],['C','G',2]],
 titles:[[['eins'],['one']],[['zwei'],['two']]],
 codes:{ABCDEF:[[0,0,['A','C']],[0,1,['B']],[1,1,['C']]]}};
const find=(ecu,referenceIdentity)=>resolve(fixture,{code:'ABCDEF',ecu,referenceIdentity},'en');
assert.deepEqual(find(1),{quality:'ambiguous'});
assert.equal(find(1,{variant:'B'}).title,'two');
assert.equal(find(2).title,'one');
assert.equal(find(3).quality,'unknown_code');
assert.deepEqual(find(1,{variant:'A',sgbd:'B'}),{quality:'ambiguous'});
assert.equal(find(1,{family:'G'}).quality,'unknown_code');
// Code-set inference: a variant must define every code its address reported.
{
 const {candidatesByEcu}=require('../dtc-catalog');
 const cat={variants:[['A','F',1],['B','F',1],['C','F',1]],titles:[[['a'],['a']],[['b'],['b']],[['y'],['y']],[['z'],['z']]],
  codes:{X00000:[[0,0,['A']],[0,1,['B','C']]],Y00000:[[0,2,['A','C']]],Z00000:[[0,3,['B']]],Q00000:[[0,2,['C']]]}};
 const run=rows=>{const ev=candidatesByEcu(cat,rows);return rows.map(d=>resolve(cat,ev.has(d.ecu)?{...d,candidates:ev.get(d.ecu)}:d,'de'));};
 assert.equal(resolve(cat,{code:'X00000',ecu:1},'de').quality,'ambiguous','one code alone stays ambiguous');
 let r=run([{code:'X00000',ecu:1},{code:'Y00000',ecu:1}]);
 assert.equal(r[0].quality,'ambiguous','A and C both define X and Y with different X texts');
 r=run([{code:'X00000',ecu:1},{code:'Y00000',ecu:1},{code:'Q00000',ecu:1}]);
 assert.deepEqual([r[0].title,r[0].quality],['b','code_set_consensus'],'only C defines X, Y and Q');
 r=run([{code:'Y00000',ecu:1},{code:'Z00000',ecu:1},{code:'X00000',ecu:1}]);
 assert.equal(r[2].quality,'ambiguous','no variant defines all codes: no restriction');
 r=run([{code:'X00000',ecu:1},{code:'ABCDEF',ecu:1}]);
 assert.equal(r[0].quality,'ambiguous','codes unknown to the catalog are no evidence');
 // An assumed SVT variant is used when consistent and dropped when the codes contradict it.
 const assumed=v=>({variant:v,assumed:true});
 r=run([{code:'X00000',ecu:1,referenceIdentity:assumed('A')},{code:'Y00000',ecu:1,referenceIdentity:assumed('A')}]);
 assert.deepEqual([r[0].title,r[0].quality],['a','exact_variant']);
 r=run([{code:'X00000',ecu:1,referenceIdentity:assumed('A')},{code:'Q00000',ecu:1,referenceIdentity:assumed('A')}]);
 assert.deepEqual([r[0].title,r[0].quality],['b','code_set_consensus'],'A does not define Q, so the assumption is dropped');
 // A verified identity (local mapping) is never overridden.
 r=run([{code:'X00000',ecu:1,referenceIdentity:{variant:'A'}},{code:'Q00000',ecu:1,referenceIdentity:{variant:'A'}}]);
 assert.equal(r[0].title,'a');
}
// SGBD index table (EDIABAS T_GRTB): every identified variant is in the DTC catalog.
{
 const {variantFor}=require('../dtc-catalog');
 const table=require('../sgbd-index.json');
 assert.equal(variantFor(0x10,'0F25F0'),'ZGW_SP18');
 assert.equal(variantFor(0x0D,'0F21A0'),'HKFM_G11');
 assert.equal(variantFor(0x10,'0f25f0'),null);
 assert.equal(variantFor(0x0D,'0F25F0'),null,'the index is only valid at its address');
 assert.equal(variantFor(256,'0F25F0'),null);
 const {execFileSync}=require('node:child_process'),path=require('node:path');
 const [variants]=JSON.parse(execFileSync('python3',['-I','-c','import sys,lzma;sys.stdout.buffer.write(lzma.decompress(open(sys.argv[1],"rb").read()))',path.join(__dirname,'..','dtc.json.xz')],{maxBuffer:64*1024*1024}));
 const known=new Set(variants.map(v=>v[0]));
 const all=Object.values(table.entries).flatMap(o=>Object.values(o));
 assert.ok(all.length>700);
 assert.ok([...known].every(v=>all.includes(v)),'every catalog variant can be identified');
}
console.log('DTC language, address, conflict, precedence, code-set and SGBD index tests passed');

// Release mode: the catalog is pinned by hash and fetched from the update channel.
(async()=>{
 const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto');
 const real=fs.readFileSync(path.join(__dirname,'..','dtc.json.xz'));
 const digest=crypto.createHash('sha256').update(real).digest('hex'),name='BMW_AI_DTC_Catalog_'+digest.slice(0,16)+'.json.xz';
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'dtc-pinned-')),data=path.join(tmp,'data');fs.mkdirSync(data);
 const source=fs.readFileSync(path.join(__dirname,'..','dtc-catalog.js'),'utf8');
 assert.equal(source.split('const PINNED=null;').length,2);
 fs.copyFileSync(path.join(__dirname,'..','sgbd-index.json'),path.join(tmp,'sgbd-index.json'));
 fs.writeFileSync(path.join(tmp,'dtc-catalog.js'),source.replace('const PINNED=null;','const PINNED='+JSON.stringify({file:name,sha256:digest})+';'));
 let body=Buffer.from('tampered'),hits=0;
 const server=http.createServer((req,res)=>{hits++;if(req.url==='/'+name){res.end(body);}else{res.statusCode=404;res.end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+'/';
 try{
  const pinned=require(path.join(tmp,'dtc-catalog.js'));
  assert.equal(pinned.state(),'missing');
  assert.throws(()=>pinned.lookup([sample],'de'));
  assert.equal(await pinned.ensure(data,base),'missing','a tampered download must be rejected');
  assert.equal(fs.existsSync(path.join(data,'dtc-catalog.json.xz')),false);
  body=real;
  assert.equal(await pinned.ensure(data,base),'ready');
  assert.equal(pinned.lookup([sample],'en').results[0].title,'Energy saving mode active');
  const before=hits;
  assert.equal(await pinned.ensure(data,base),'ready');
  assert.equal(hits,before,'a verified cached copy must not be downloaded again');
  console.log('Pinned DTC catalog download, checksum and cache tests passed');
 }finally{server.close();fs.rmSync(tmp,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exit(1);});
