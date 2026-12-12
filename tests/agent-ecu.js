'use strict';
// mgu-ai-agent 0.2.18: one UDS request per approved job, handed to Vehicle Data through its request file.
const assert=require('assert'),fs=require('fs'),os=require('os'),path=require('path');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'agent-ecu-'));
process.env.MGU_AI_OAP_APPS=path.join(dir,'oap');process.env.MGU_AI_CONFIG=path.join(dir,'config.json');process.env.MGU_AI_DATA=path.join(dir,'data');
const agent=require('../native/mgu-ai-agent/agent.js');
const data=path.join(dir,'oap','oap_12211','data');
fs.mkdirSync(path.join(dir,'oap','oap_12211','source'),{recursive:true});fs.mkdirSync(data,{recursive:true});
fs.writeFileSync(path.join(dir,'oap','oap_12211','source','package.json'),JSON.stringify({name:'vehicle_data'}));
const write=doc=>fs.writeFileSync(path.join(data,'bmw-vehicle-data.json'),JSON.stringify(Object.assign({schema:1,app:'vehicle_data',heartbeatAt:new Date().toISOString()},doc)));
write({});
const call=b=>new Promise(r=>agent.ecuRequest(b,r));
(async()=>{
 for(const [b,code] of [[{mode:'x',ecu:0x18,service:0x22,data:'6000'},'bad_mode'],[{mode:'read',ecu:0xDF,service:0x22,data:'6000'},'bad_ecu'],
   [{mode:'read',ecu:0x18,service:0x2E,data:'6000'},'service_refused'],[{mode:'control',ecu:0x18,service:0x22,data:'6000'},'service_refused'],
   [{mode:'control',ecu:0x40,service:0x11,data:'01'},'service_refused'],[{mode:'control',ecu:0x40,service:0x14,data:'FFFFFF'},'service_refused'],
   [{mode:'read',ecu:0x18,service:0x22,data:'zz'},'bad_data']]){
  const r=await call(b);assert.strictEqual(r.status,400,JSON.stringify(b));assert.strictEqual(r.body.code,code);
 }
 const pending=call({mode:'control',ecu:0x40,service:0x31,data:'01 0F 0C',session:'extended'});
 assert.strictEqual((await call({mode:'read',ecu:0x18,service:0x22,data:'60 00'})).status,409,'one request at a time');
 await new Promise(r=>setTimeout(r,1200));
 const req=JSON.parse(fs.readFileSync(path.join(data,'bmw-vehicle-request.json'),'utf8'));
 assert.strictEqual(req.type,'ecu');
 assert.deepStrictEqual(req.ecu,{mode:'control',ecu:0x40,service:0x31,data:'01 0F 0C',session:'extended'});
 write({ecuRequest:{requestId:'other',ok:true}});
 await new Promise(r=>setTimeout(r,1200));
 write({ecuRequest:{requestId:req.id,ok:true,reply:'71 01 0F 0C',payload:'',mode:'control'}});
 const r=await pending;
 assert.strictEqual(r.status,200);assert.strictEqual(r.body.reply,'71 01 0F 0C');
 assert.ok(!fs.existsSync(path.join(data,'bmw-vehicle-request.json')),'request file removed');
 fs.rmSync(dir,{recursive:true,force:true});
 console.log('mgu-ai-agent ECU request tests passed');
})().catch(e=>{console.error(e);process.exit(1);});
