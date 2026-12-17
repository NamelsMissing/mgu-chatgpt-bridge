'use strict';
// Built-in ECU function list (SG_FUNKTIONEN): variants, addresses, own import precedence,
// repair of older imports, and the pinned download used by release builds.
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto');
const c=require('../ecu-catalog');

const b=c.builtin();
assert.ok(b&&b.byVariant.size>400,'built-in list loads');
const g05=c.combine(null,['BDC_G05','ZGW_SP18']);
assert.deepEqual(g05.files,['BDC_G05','ZGW_SP18']);
assert.ok(g05.functions.every(f=>f.ecu===(f.file==='BDC_G05'?0x40:0x10)),'addresses from the identification table');
assert.equal(c.combine(null,['NOT_A_VARIANT']),null);
const read=c.lookup(c.combine(null,['HKFM_G11']),0x0D,0x2540);
assert.deepEqual([read.name,read.services],['MILE_KM_EEPROM',['22']]);
assert.ok([...b.byVariant.values()].flat().every(f=>f.services.every(s=>/^[0-9A-F]{2}$/.test(s))),'services are split into single codes');

// Own import wins per file; the built-in list fills the other control units.
const head='Datei,ARG,ID,RESULTNAME,INFO,EINHEIT,LABEL,L/H,DATENTYP,NAME,MUL,DIV,ADD,SG_ADR,SERVICE,ARG_TABELLE,RES_TABELLE,Funktionskategorie\n';
const own=c.convert(head+'ZGW_SP18.prg,OWN,0x1234,STAT_X,x,-,-,High,unsigned int,-,-,-,-,-,"22,2C",-,-,Lesen\n');
assert.deepEqual(own.functions[0].services,['22','2C']);
assert.equal(own.functions[0].mul,null,'"-" is no scaling');
const both=c.combine(own,['ZGW_SP18','BDC_G05']);
assert.deepEqual(both.builtinVariants,['BDC_G05']);
assert.ok(both.functions.filter(f=>f.file==='ZGW_SP18').every(f=>f.name==='OWN'));

// Older imports stored "-" as 0 and kept "22,2C" as one service.
const old={importedAt:'x',files:['X'],functions:[{id:1,mul:0,div:0,add:0,services:['22,2C']},{id:2,mul:0.1,div:1,add:0,services:['22']}]};
c.repair(old);
assert.deepEqual([old.functions[0].mul,old.functions[0].div,old.functions[0].add,old.functions[0].services],[null,null,null,['22','2C']]);
assert.deepEqual([old.functions[1].mul,old.functions[1].div,old.functions[1].add],[0.1,1,0],'real scaling stays');
assert.equal(c.decode(old.functions[0].type?old.functions[0]:{...old.functions[0],type:'unsigned int',name:'x'},[1,2]).value,258);

// Release mode: pinned hash, fetched from the update channel, tampered downloads rejected.
(async()=>{
 const real=fs.readFileSync(path.join(__dirname,'..','ecu-functions.json.xz'));
 const digest=crypto.createHash('sha256').update(real).digest('hex'),name='BMW_AI_ECU_Functions_'+digest.slice(0,16)+'.json.xz';
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'ecu-pinned-')),data=path.join(tmp,'data');fs.mkdirSync(data);
 const source=fs.readFileSync(path.join(__dirname,'..','ecu-catalog.js'),'utf8');
 assert.equal(source.split('const PINNED_FUNCTIONS=null;').length,2);
 fs.copyFileSync(path.join(__dirname,'..','sgbd-index.json'),path.join(tmp,'sgbd-index.json'));
 fs.writeFileSync(path.join(tmp,'ecu-catalog.js'),source.replace('const PINNED_FUNCTIONS=null;','const PINNED_FUNCTIONS='+JSON.stringify({file:name,sha256:digest})+';'));
 let body=Buffer.from('tampered'),hits=0;
 const server=http.createServer((req,res)=>{hits++;if(req.url==='/'+name)res.end(body);else{res.statusCode=404;res.end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+'/';
 try{
  const pinned=require(path.join(tmp,'ecu-catalog.js'));
  assert.equal(pinned.builtinState(),'missing');
  assert.equal(pinned.combine(null,['BDC_G05']),null);
  assert.equal(await pinned.ensure(data,base),'missing','a tampered download must be rejected');
  body=real;
  assert.equal(await pinned.ensure(data,base),'ready');
  assert.ok(pinned.combine(null,['BDC_G05']).count>100);
  const before=hits;
  assert.equal(await pinned.ensure(data,base),'ready');
  assert.equal(hits,before,'a verified cached copy is not downloaded again');
  console.log('ECU function list: built-in variants, addresses, own import precedence, repair and pinned download tests passed');
 }finally{server.close();fs.rmSync(tmp,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exit(1);});
