'use strict';
// Vehicle Data 0.2.19: one approved UDS request to one control unit (ecu_request.js) and the guarded transport.
const assert=require('assert'),fs=require('fs'),path=require('path');
const ECU=require('../apps/vehicle_data/ecu_request.js');

// Validation: read = 0x22 one DID; control = 0x2E/0x2F/0x31; nothing else, never functional addressing.
const ok=ECU.validate({mode:'read',ecu:0x18,service:0x22,data:'60 00'});
assert.deepStrictEqual(ok,{mode:'read',ecu:0x18,service:0x22,data:[0x60,0x00],session:'default'});
for(const [r,code] of [
 [{mode:'read',ecu:0x18,service:0x22,data:'6000 6001'},'bad_data'],
 [{mode:'read',ecu:0x18,service:0x22,data:'6000',session:'extended'},'bad_session'],
 [{mode:'read',ecu:0xDF,service:0x22,data:'6000'},'bad_ecu'],
 [{mode:'read',ecu:0,service:0x22,data:'6000'},'bad_ecu'],
 [{mode:'control',ecu:0x40,service:0x11,data:'01'},'service_refused'],
 [{mode:'control',ecu:0x40,service:0x14,data:'FFFFFF'},'service_refused'],
 [{mode:'control',ecu:0x40,service:0x27,data:'01'},'service_refused'],
 [{mode:'control',ecu:0x40,service:0x10,data:'02'},'service_refused'],
 [{mode:'control',ecu:0x40,service:0x34,data:'00'},'service_refused'],
 [{mode:'control',ecu:0x40,service:0x31,data:'04 0F 0C'},'bad_data'],
 [{mode:'control',ecu:0x40,service:0x2F,data:'D1 23'},'bad_data'],
 [{mode:'control',ecu:0x40,service:0x2E,data:'x'},'bad_data'],
]) assert.throws(()=>ECU.validate(r),e=>e.code===code,JSON.stringify(r));

// Fake transport: records requests, answers from a script.
function fake(answers){
 const sent=[];
 return {sent,controlAllowed:false,
  async physical(ecu,sid,data,timeout,accept){
   if(sid!==0x22&&sid!==0x19&&!this.controlAllowed)throw new Error('refused 0x'+sid.toString(16));
   sent.push([ecu,sid].concat(data).map(b=>b.toString(16).toUpperCase().padStart(2,'0')).join(' '));
   const a=answers.shift();
   if(a&&accept&&!accept(a))return null;
   return a||null;
  }};
}
(async()=>{
 // Read: decoded payload after 62 DID DID; the transport stays closed for control services.
 let d=fake([[0x62,0x60,0x00,0x6E]]);
 let r=await ECU.run(d,ok,{allow:o=>{d.controlAllowed=o;}});
 assert.strictEqual(r.ok,true);assert.strictEqual(r.reply,'62 60 00 6E');assert.strictEqual(r.payload,'6E');
 assert.deepStrictEqual(d.sent,['18 22 60 00']);assert.strictEqual(d.controlAllowed,false);
 // NRC is reported with its meaning.
 d=fake([[0x7F,0x22,0x31]]);
 r=await ECU.run(d,ok,{});
 assert.strictEqual(r.ok,false);assert.strictEqual(r.nrc,0x31);assert.strictEqual(r.nrcText,'request out of range');
 // A reply for another DID is not ours.
 d=fake([[0x62,0x60,0x01,0x00]]);
 r=await ECU.run(d,ok,{});assert.strictEqual(r.error,'no reply');
 // Control in the extended session: 10 03, the routine, back to 10 01; transport closed again afterwards.
 const ctl=ECU.validate({mode:'control',ecu:0x40,service:0x31,data:'01 0F 0C',session:'extended'});
 d=fake([[0x50,0x03,0,0x32,1,0xF4],[0x71,0x01,0x0F,0x0C,0x00],[0x50,0x01,0,0x32,1,0xF4]]);
 r=await ECU.run(d,ctl,{allow:o=>{d.controlAllowed=o;},moving:()=>false});
 assert.strictEqual(r.ok,true);assert.strictEqual(r.payload,'00');
 assert.deepStrictEqual(d.sent,['40 10 03','40 31 01 0F 0C','40 10 01']);
 assert.strictEqual(r.sessionReset.ok,true);assert.strictEqual(d.controlAllowed,false);
 // Refused session: no command, still back to the default session.
 d=fake([[0x7F,0x10,0x22],[0x50,0x01]]);
 r=await ECU.run(d,ctl,{allow:o=>{d.controlAllowed=o;},moving:()=>false});
 assert.strictEqual(r.ok,false);assert.strictEqual(r.error,'extended session refused');assert.deepStrictEqual(d.sent,['40 10 03','40 10 01']);
 // Never while driving: nothing is sent.
 d=fake([]);
 r=await ECU.run(d,ctl,{allow:o=>{d.controlAllowed=o;},moving:()=>true});
 assert.strictEqual(r.error,'vehicle_moving');assert.deepStrictEqual(d.sent,[]);
 // Without allow() the transport refuses control services.
 d=fake([[0x71,0x01,0x0F,0x0C]]);
 await assert.rejects(ECU.run(d,ECU.validate({mode:'control',ecu:0x40,service:0x31,data:'01 0F 0C'}),{moving:()=>false}),/refused 0x31/);

 // The real transport guard in main.js: reads always, control only while opened, never functional.
 const main=fs.readFileSync(path.join(__dirname,'../apps/vehicle_data/main.js'),'utf8');
 assert.match(main,/this\.controlAllowed === true && target !== 0xDF/);
 assert.match(main,/sid === 0x10 && data && \(data\[0\] === 0x01 \|\| data\[0\] === 0x03\)/);
 assert.match(main,/finally \{ if \(diag\) diag\.controlAllowed = false; \}/);
 console.log('Vehicle Data ECU request tests passed: validation, read, NRC, extended-session control, moving refusal, guarded transport.');
})().catch(e=>{console.error(e);process.exit(1);});
