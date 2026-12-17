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
console.log('DTC language, address, conflict and precedence tests passed');

// Release mode: the catalog is pinned by hash and fetched from the update channel.
(async()=>{
 const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto');
 const real=fs.readFileSync(path.join(__dirname,'..','dtc.json.xz'));
 const digest=crypto.createHash('sha256').update(real).digest('hex'),name='BMW_AI_DTC_Catalog_'+digest.slice(0,16)+'.json.xz';
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'dtc-pinned-')),data=path.join(tmp,'data');fs.mkdirSync(data);
 const source=fs.readFileSync(path.join(__dirname,'..','dtc-catalog.js'),'utf8');
 assert.equal(source.split('const PINNED=null;').length,2);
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
