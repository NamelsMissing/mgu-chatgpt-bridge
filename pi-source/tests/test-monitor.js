'use strict';
// Hintergrundabfrage, Check-Control, Fehlerspeicher, Reifen, DPF und Benachrichtigungen.
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const fs=require('node:fs');
const http=require('node:http');
const os=require('node:os');
const path=require('node:path');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'bmw-ai-monitor-'));
process.env.LOGIN_PASSWORD='test-only-secure-password-not-used-in-production';
process.env.DATA_DIR=temp;process.env.HOST='127.0.0.1';process.env.PORT='8792';
process.env.BMW_AI_UPDATE_ROOT=path.join(temp,'updater');process.env.TAILSCALE_BIN=path.join(temp,'no-tailscale');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const session=crypto.randomBytes(32).toString('base64url');
const iso=ms=>new Date(Date.now()+ms).toISOString();

(async()=>{
 let vehicle={status:'ok',appState:'running',heartbeatAt:iso(0),mileageAt:iso(0),mileageSource:'SecureMileage',mileageKm:120000,cbs:[],serviceHistory:null,checkControl:{active:[],events:[]},tyres:null,dpf:null,faultMemory:null};
 let mguUp=true,faultReply=null,faultUnavailable=false,statusRequests=0;
 const mgu=http.createServer((req,res)=>{let raw='';req.on('data',c=>raw+=c);req.on('end',()=>{
  const j=(c,d)=>{res.writeHead(c,{'content-type':'application/json'});res.end(JSON.stringify(d));};
  if(!mguUp){res.destroy();return;}
  if(req.url==='/v1/status'){statusRequests++;return j(200,{online:true,vehicle});}
  if(req.url==='/v1/vehicle/fault-memory'&&faultUnavailable)return j(503,{code:'no_snapshot',error:'Snapshot fehlt'});
  if(req.url==='/v1/vehicle/fault-memory')return j(faultReply.error?502:200,{error:faultReply.error,faultMemory:faultReply});
  j(404,{});
 });});
 const pushes=[];
 const ntfy=http.createServer((req,res)=>{let raw='';req.on('data',c=>raw+=c);req.on('end',()=>{pushes.push(JSON.parse(raw));res.writeHead(200);res.end('{}');});});
 await new Promise(r=>mgu.listen(0,'127.0.0.1',r));await new Promise(r=>ntfy.listen(0,'127.0.0.1',r));
 fs.writeFileSync(path.join(temp,'state.json'),JSON.stringify({sessions:{[sha(session)]:{expires:iso(3600000)}},conversations:{},messages:{},jobs:{},reports:{},files:{},logs:[],
  mguConnection:{url:'http://127.0.0.1:'+mgu.address().port,token:'a'.repeat(64)},
  notify:{enabled:true,server:'http://127.0.0.1:'+ntfy.address().port,topic:'bmw-ai-testtopic123',categories:{cc:true,service:true,faults:true,tyres:true},sent:{},log:[]}}));
 let server=require('../server.js');
 const rows=[{label:'Datum',dueMonth:'2027-05',remainingKm:null},{label:'Strecke',dueDate:'2028-01-01',remainingKm:500},
   {label:'Nicht verfügbar',dueDate:'2026-01-01',available:false,remainingKm:0}];
 assert.equal(server.nextBmwService(rows).byDate.label,'Datum');
 assert.equal(server.nextBmwService(rows).byDistance.label,'Strecke');
 fs.writeFileSync(path.join(temp,'dtc-texts.json'),JSON.stringify({schema:1,ecu:{18:{family:'FIXTURE',sgbd:'TEST_DDE',variant:'TEST'}},
  entries:[{address:18,family:'FIXTURE',sgbd:'TEST_DDE',variant:'TEST',code:'480A12',verified:true,title:'Testtitel',description:'Testbeschreibung',source:'Automatisierter Test'},
   {address:64,family:'FIXTURE',sgbd:'TEST_DDE',variant:'TEST',code:'801234',verified:true,title:'Falsches Steuergerät',source:'Automatisierter Test'}]}));
 const srv=http.createServer((req,res)=>server.route(req,res));await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+srv.address().port,owner={authorization:'Bearer '+session,'content-type':'application/json'};
 const api=async(method,p,data)=>{const r=await fetch(base+'/api/v1'+p,{method,headers:owner,body:data?JSON.stringify(data):undefined});return {status:r.status,data:await r.json().catch(()=>null)};};
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 try{
  // ----- Abfrage im Hintergrund -----
  const polls=await Promise.all([server.pollOnce(),server.pollOnce(),api('GET','/status')]);
  let poll=polls[0];assert.equal(poll.ok,true);
  assert.equal(polls[2].data.connection,'reachable');
  // Direct HTTP dispatch may arrive after a very fast response. The two
  // synchronous calls above still coalesce and cannot produce three probes.
  assert.ok(statusRequests<=2);
  assert.equal((await api('GET','/vehicle')).data.mileage.km,120000);
  mguUp=false;poll=await server.pollOnce();assert.equal(poll.ok,false);assert.ok(poll.lastOk,'last success is kept');
  assert.equal((await api('GET','/vehicle')).data.live.stale,true);
  mguUp=true;poll=await server.pollOnce();assert.equal(poll.ok,true);
  vehicle.mileageAt=iso(-15*60000);vehicle.mileageKm=130000;
  await server.pollOnce();
  assert.equal((await api('GET','/vehicle')).data.mileage.km,120000);

  // ----- G21 maintenance profile and documented work -----
  const profile={profile:'g21-diesel',registration:'2024-01-31',warningDays:30,warningKm:1000};
  assert.equal((await api('POST','/vehicle/items',{id:'oil',name:'Motoröl und Ölfilter',intervalKm:8000,intervalMonths:12})).status,200);
  assert.equal((await api('POST','/vehicle/maintenance',profile)).status,200);
  let plan=(await api('GET','/vehicle')).data;
  const byKey=key=>plan.due.find(item=>item.key===key);
  assert.equal(byKey('oil').intervalKm,8000);
  assert.equal(byKey('oil').source,'individual');
  assert.equal(byKey('brakeFluid').dueDate,'2027-01-31');
  assert.equal(byKey('inspection').dueDate,'2027-01-31');
  assert.equal(byKey('coolant').dueDate,'2027-01-31');
  assert.equal(byKey('coolant').basis,'registration');
  assert.equal(byKey('coolant').intervalMonths,36);
  assert.equal(byKey('microfilter').intervalKm,30000);
  for(const key of ['check','airFilter','fuelFilter'])assert.equal(byKey(key).intervalKm,60000);
  const row=(scope,label,status='SERVICE_PERFORMED')=>({scope,label,status});
  vehicle.serviceHistory={status:'E_OK',readAt:iso(0),sets:[
    {date:'2025-01-01',km:110000,services:[row('OELSERVICE','Motoröl'),row('BREMSFLUESSIGKEIT','Bremsflüssigkeit')]},
    {date:'2025-01-02',km:110000,services:[row('253','Code 253'),row('MIKROFILTER','Mikrofilter','SERVICE_INCOMPLETE')]},
    {date:'2025-01-03',km:110000,services:[row('KUEHLFLUESSIGKEIT','Kühlflüssigkeit')]}
  ]};
  vehicle.cbs=[{scope:'BREMSFLUESSIGKEIT',label:'Bremsflüssigkeit',dueDate:'2028-01-01',at:iso(0)}];
  await server.pollOnce();
  plan=(await api('GET','/vehicle')).data;
  assert.equal(byKey('brakeFluid').dueDate,'2027-01-01');
  assert.equal(plan.bmwNextService.byDate.dueDate,'2028-01-01');
  assert.equal(byKey('coolant').dueDate,'2028-01-03');
  assert.equal(byKey('oil').dueKm,118000);
  for(const key of ['microfilter','check','airFilter','fuelFilter'])assert.equal(byKey(key).lastDone,null);
  const customOil=byKey('oil').id;
  assert.equal((await api('POST','/vehicle/entries',{date:'2025-02-01',km:115000,items:[customOil]})).status,200);
  plan=(await api('GET','/vehicle')).data;
  assert.equal(byKey('oil').dueKm,123000);
  assert.equal(byKey('airFilter').lastDone,null);
  vehicle.serviceHistory={status:'E_NO_READ_PERMISSION',readAt:iso(0),sets:[]};
  await server.pollOnce();
  assert.equal((await api('GET','/vehicle')).data.live.serviceHistory.sets.length,3);

  // ----- Check-Control -----
  vehicle.checkControl={active:[{id:220,text:'Kühlmittelstand zu niedrig',color:'RED',description:'Kühlmittel nachfüllen.',ecu:0x12,since:iso(-60000)}],
   events:[{id:220,active:true,text:'Kühlmittelstand zu niedrig',ecu:0x12,at:iso(-60000)}]};
  await server.pollOnce();await server.pollOnce();
  let f=(await api('GET','/faults')).data;
  assert.equal(f.checkControl.active.length,1);assert.equal(f.checkControl.active[0].ecuName,'DME/DDE Motor');
  await wait(50);
  assert.equal(pushes.filter(p=>/Kühlmittel/.test(p.title)).length,1,'one notification, not one per poll');
  assert.equal(pushes[0].topic,'bmw-ai-testtopic123');
  assert.equal(pushes.find(p=>/Kühlmittel/.test(p.title)).priority,5);
  vehicle.checkControl={active:[],events:[{id:220,active:true,ecu:0x12,at:iso(-60000)},{id:220,active:false,ecu:0x12,at:iso(-1000)}]};
  await server.pollOnce();
  f=(await api('GET','/faults')).data;
  assert.equal(f.checkControl.active.length,0);assert.deepEqual(f.checkControl.events.slice(0,2).map(e=>e.active),[false,true]);

  vehicle.checkControl={listAt:iso(0),active:[{id:222,text:'BMW-Text A',color:'YELLOW',ecu:0x12,lastSeen:iso(-1000)},{id:223,text:'BMW-Text B',color:'WHITE',ecu:0x40,lastSeen:iso(-1000)}]};
  await server.pollOnce();
  f=(await api('GET','/faults')).data;
  assert.equal(f.checkControl.status,'read');assert.equal(f.checkControl.active.length,2);
  await wait(50);
  assert.equal(pushes.find(p=>p.title==='BMW: BMW-Text A').priority,3);
  assert.equal(pushes.find(p=>p.title==='BMW: BMW-Text B').priority,2);
  // Reload the Pi server from its on-disk state while the vehicle is offline.
  mguUp=false;
  delete require.cache[require.resolve('../server.js')];
  server=require('../server.js');
  await server.pollOnce();
  f=(await api('GET','/faults')).data;
  assert.equal(f.checkControl.status,'stale');
  assert.equal(f.checkControl.active.length,2);
  mguUp=true;
  const countBeforeReplay=pushes.length;
  await server.pollOnce();
  await wait(50);
  assert.equal(pushes.length,countBeforeReplay,'no duplicate push after reopening persisted state');
  // First partial snapshot after an MGU restart: update only what it reported.
  vehicle.checkControl={active:[],events:[],receipts:{'CheckControlMaster.basicList':{
    at:iso(0),shape:'array',origin:'event',length:0,valid:0,rejected:0,complete:false}}};
  await server.pollOnce();
  assert.equal((await api('GET','/faults')).data.checkControl.active.length,2);
  vehicle.checkControl={active:[]};
  await server.pollOnce();
  assert.equal((await api('GET','/faults')).data.checkControl.active.length,2);
  await wait(10);
  vehicle.checkControl={listAt:iso(0),source:'CheckControlMaster.basicList',active:[]};
  await server.pollOnce();
  assert.equal((await api('GET','/faults')).data.checkControl.active.length,0);
  vehicle.checkControl={active:[],events:[{id:222,at:iso(-5000),active:true}],receipts:{
    'CheckControlMaster.basicList:getter':{origin:'get',shape:'array',length:1,valid:0,rejected:1,
      reasons:{invalid_id:1},messages:[{id:222,text:'FIN WBA12345678901234 Token=test-value'}]}
  }};
  await server.pollOnce();
  assert.equal((await api('GET','/faults')).data.checkControl.status,'failed');
  assert.equal((await api('GET','/faults')).data.checkControl.active.length,0,'older events cannot resurrect a cleared message');
  const ccExport=(await api('GET','/vehicle/diagnostics')).data.checkControl;
  assert.match(ccExport.receipts['CheckControlMaster.basicList:getter'].messages[0].text,/maskiert/);
  assert.doesNotMatch(JSON.stringify(ccExport),/WBA12345678901234|test-value/);

  // Anonymized legacy 0.2.11 receipt. It must appear without becoming active or making the list complete.
  const notifier='KombiInterface_2.newCCMessage';
  const observedAt=iso(0);
  const observation={id:646,text:'AdBlue Reserve.',color:'WHITE',active:null};
  vehicle.telemetry={stages:{'CheckControlMaster.basicList':{getter:'waiting_provider',manifestRead:true},
    'KombiInterface_2.ccList':{manifestRead:false,manifestSubscribe:false}}};
  vehicle.checkControl={active:[],events:[],receipts:{[notifier]:{at:observedAt,origin:'event',shape:'object',
    length:null,valid:1,rejected:0,complete:false,authoritative:false,messages:[observation]}}};
  const previousPushes=pushes.filter(p=>/AdBlue/.test(p.title)).length;
  // Start from the on-disk shape of Pi 0.10.14, without an MGU response.
  const stateFile=path.join(temp,'state.json'),legacyState=JSON.parse(fs.readFileSync(stateFile,'utf8'));
  legacyState.monitor.cc.receipts=vehicle.checkControl.receipts;
  delete legacyState.monitor.cc.observed;
  delete legacyState.monitor.cc.observedEvents;
  fs.writeFileSync(stateFile,JSON.stringify(legacyState));
  delete require.cache[require.resolve('../server.js')];
  server=require('../server.js');
  f=(await api('GET','/faults')).data;
  assert.equal(f.checkControl.received[0].text,'AdBlue Reserve.');
  assert.equal(f.checkControl.received[0].stale,true);

  await server.pollOnce();
  f=(await api('GET','/faults')).data;
  assert.equal(f.checkControl.active.length,0);
  assert.deepEqual(f.checkControl.received.map(e=>[e.id,e.text,e.active,e.color]),[[646,'AdBlue Reserve.',null,'WHITE']]);
  assert.equal((await api('GET','/vehicle')).data.checkControl.received[0].id,646);
  assert.equal(f.checkControl.events.filter(e=>e.id===646).length,1);
  const incoming={...observation,source:notifier,textSource:notifier,at:observedAt,description:'Fixture method details',
    descriptionSource:'KombiInterface_2.requestCCMessage'};
  vehicle.checkControl={...vehicle.checkControl,events:[incoming]};
  await server.pollOnce();await server.pollOnce();
  let cc=(await api('GET','/vehicle/diagnostics')).data.checkControl;
  assert.equal(cc.received[0].description,'Fixture method details');
  assert.equal(cc.referenceCount>=1,true);
  assert.equal(cc.events.filter(e=>e.id===646).length,1);
  assert.equal(pushes.filter(p=>/AdBlue/.test(p.title)).length,previousPushes);
  // Power cycle the MGU and reopen the Pi from disk. No new notification is produced.
  mguUp=false;
  delete require.cache[require.resolve('../server.js')];
  server=require('../server.js');
  await server.pollOnce();
  f=(await api('GET','/faults')).data;
  assert.equal(f.checkControl.received[0].stale,true);
  vehicle.telemetry=null;
  vehicle.checkControl={active:[],events:[]};
  mguUp=true;
  await server.pollOnce();
  assert.equal((await api('GET','/faults')).data.checkControl.received.length,1);
  await wait(5);
  vehicle.checkControl={listAt:iso(0),source:'KombiInterface_2.ccList',active:[{id:646}],events:[]};
  await server.pollOnce();
  f=(await api('GET','/faults')).data;
  assert.equal(f.checkControl.status,'read');
  assert.equal(f.checkControl.received.length,0);
  assert.equal(f.checkControl.active[0].text,'AdBlue Reserve.');
  await wait(50);
  assert.equal(pushes.filter(p=>/AdBlue/.test(p.title)).length,previousPushes+1);
  await wait(5);
  vehicle.checkControl={listAt:iso(0),source:'KombiInterface_2.ccList',active:[],events:[]};
  await server.pollOnce();
  f=(await api('GET','/faults')).data;
  assert.equal(f.checkControl.active.length,0);
  assert.deepEqual(f.checkControl.events.filter(e=>e.id===646).map(e=>e.active),[false,true,null]);
  assert.equal(pushes.filter(p=>/AdBlue/.test(p.title)).length,previousPushes+1);

  // ----- Fehlerspeicher: Lesen auf Knopfdruck, neue Codes melden -----
  faultReply={requestId:'r1',readAt:iso(0),error:null,ecus:[{ecu:0x12,ok:true,count:1},{ecu:0x40,ok:true,count:0}],dtcs:[{ecu:0x12,code:'480A12',status:9,label:'ACTIVE',active:true}]};
  f=(await api('POST','/faults/read')).data;
  assert.equal(f.faultMemory.latest.dtcs[0].title,'Testtitel');
  assert.equal(f.texts.state,'ready');assert.equal(f.texts.count,2);
  assert.deepEqual(f.faultMemory.latest.dtcs[0].bits,['testFailed','confirmedDTC']);
  assert.equal(f.faultMemory.latest.dtcs[0].ecuName,'DME/DDE Motor');assert.equal(f.faultMemory.latest.dtcs[0].isNew,false,'first read: nothing is "new"');
  await wait(50);const before=pushes.length;
  faultReply={requestId:'r2',readAt:iso(1000),error:null,ecus:[{ecu:0x12,ok:true,count:1},{ecu:0x40,ok:true,count:1}],dtcs:[{ecu:0x40,code:'801234',status:8,label:'STORED',active:false}]};
  f=(await api('POST','/faults/read')).data;
  await wait(50);
  assert.equal(f.faultMemory.latest.dtcs[0].isNew,true);
  assert.equal(f.faultMemory.latest.dtcs[0].active,false);
  assert.equal(f.faultMemory.latest.dtcs[0].title,'Fehlerbeschreibung nicht verfügbar');
  assert.ok(f.faultMemory.earlier[0].noLongerReportedAt);
  assert.equal(f.faultMemory.earlier[0].code,'480A12','codes no longer reported are kept as earlier');
  assert.equal(pushes.length,before+1);assert.match(pushes[pushes.length-1].message,/BDC_BODY3 Karosserie: 801234/);
  faultReply={requestId:'r3',readAt:iso(2000),error:'busy',ecus:[],dtcs:[]};
  assert.equal((await api('POST','/faults/read')).status,502);
  f=(await api('GET','/faults')).data;
  assert.equal(f.faultMemory.lastAttempt.error,'busy');assert.equal(f.faultMemory.latest.dtcs[0].code,'801234','a failed read does not hide the last result');
  // Freigabe-Auftrag für Chat/Claude
  const job=server.jobFor('faults',{},null,'Fehlerspeicher','claude');
  faultReply={requestId:'r4',readAt:iso(3000),error:null,ecus:[],dtcs:[]};
  await server.runJob(job);assert.equal(job.status,'done');

  faultUnavailable=true;
  const unavailable=await api('POST','/faults/read');
  assert.equal(unavailable.status,503);
  assert.match(unavailable.data.error,/Snapshot fehlt/);
  faultUnavailable=false;

  const catalogFile=path.join(temp,'dtc-texts.json');
  fs.unlinkSync(catalogFile);
  f=(await api('GET','/faults')).data;
  assert.equal(f.texts.state,'missing');
  fs.writeFileSync(catalogFile,'{invalid');
  assert.equal((await api('GET','/faults')).data.texts.state,'invalid');

  // ----- Reifen -----
  vehicle.tyres={at:iso(0),wheels:[{position:'FRONT_LEFT',pressureBar:2.45,targetBar:2.5,temperatureC:18},{position:'REAR_RIGHT',pressureBar:2.1,targetBar:2.7,temperatureC:17}]};
  await server.pollOnce();await wait(50);
  let v=(await api('GET','/vehicle')).data;
  assert.deepEqual(v.tyres.wheels.map(w=>[w.name,w.p,w.low]),[['vorne links',2.45,false],['hinten rechts',2.1,true]]);
  assert.equal(pushes.filter(p=>/hinten rechts/.test(p.title)).length,1);
  await server.pollOnce();await wait(50);
  assert.equal(pushes.filter(p=>/hinten rechts/.test(p.title)).length,1,'no repeat within 12 h');

  // ----- DPF: Regeneration erkennen -----
  vehicle.dpf={at:iso(0),soot:24.5,ash:31.2,distance:410,regenCount:211};
  await server.pollOnce();
  vehicle.dpf={at:iso(1000),soot:3.1,ash:31.2,distance:12,regenCount:212};
  await server.pollOnce();
  v=(await api('GET','/vehicle')).data;
  assert.equal(v.dpf.regens.length,1);assert.equal(v.dpf.regens[0].distanceBefore,410);assert.equal(v.dpf.latest.soot,3.1);

  // ----- Service-Fälligkeit melden (eigene Wartungsarten und CBS) -----
  vehicle.cbs=[{scope:'OELSERVICE',label:'Motoröl',remainingKm:800,dueDate:null,at:iso(0)}];
  await server.pollOnce();await wait(50);
  assert.ok(pushes.some(p=>/Motoröl fällig/.test(p.title)));
  const n=pushes.length;await server.pollOnce();await wait(50);
  assert.equal(pushes.length,n,'service reminders are not repeated on every poll');

  vehicle.cbs=[];
  await server.pollOnce();
  assert.equal((await api('GET','/vehicle')).data.live.cbs.find(c=>c.scope==='OELSERVICE').label,'Motoröl','legacy startup must preserve service data');

  fs.unlinkSync(catalogFile);
  for(const endpoint of ['/faults/import-catalog','/faults/reference','/faults/reference/restore']){
    assert.equal((await api('POST',endpoint,{})).status,404);
  }
  assert.equal(fs.existsSync(catalogFile),false);
  mguUp=false;
  const refs=(await api('GET','/faults')).data;
  assert.equal(refs.faultMemory.earlier.find(d=>d.code==='480A12').title,'Testtitel');
  assert.equal(refs.texts.reference.state,'ready');
  const exportedDtc=(await api('GET','/vehicle/diagnostics')).data.dtcCatalog;
  assert.equal(exportedDtc.reference.meta.counts.codes,85524);
  mguUp=true;

  // The same scan can be viewed in two languages without changing stored data.
  const dtc={ecu:110,code:'026E00',status:9,label:'ACTIVE',active:true};
  server.noteFaultMemory({requestId:'language',readAt:iso(5000),ecus:[{ecu:110,ok:true}],dtcs:[dtc,dtc]});
  for(const [language,title] of [['en','Energy saving mode active'],['de','Energiesparmode aktiv']]){
    const response=await fetch(base+'/api/v1/faults',{headers:{...owner,'x-ui-language':language}});
    const rows=(await response.json()).faultMemory.latest.dtcs;
    assert.equal(rows.length,1);
    assert.equal(rows[0].title,title);
    assert.equal(rows[0].referenceCandidates,undefined);
  }

  // G21 (Wartungsprofil g21-diesel): ohne lokale Zuordnung entscheidet die SVT-Basisvariante.
  server.noteFaultMemory({requestId:'svt',readAt:iso(6000),ecus:[{ecu:0x0D,ok:true},{ecu:0x10,ok:true},{ecu:0x02,ok:true}],
    dtcs:[{ecu:0x0D,code:'801703',status:9,label:'ACTIVE',active:true},{ecu:0x10,code:'801C10',status:9,label:'ACTIVE',active:true},
      {ecu:0x02,code:'C99400',status:9,label:'ACTIVE',active:true}]});
  {
    const rows=(await (await fetch(base+'/api/v1/faults',{headers:{...owner,'x-ui-language':'de'}})).json()).faultMemory.latest.dtcs;
    const row=code=>rows.find(d=>d.code===code);
    assert.equal(row('801703').title,'HKL: Unterspannung erkannt');
    assert.equal(row('801703').referenceVariant,'HKFM_G11');
    assert.equal(row('801C10').title,'Anforderung Zustand ParkenBN_niO Wecker');
    assert.equal(row('801C10').referenceQuality,'exact_variant');
    assert.equal(row('C99400').referenceQuality,'ambiguous','no SVT variant known for 0x02');
  }

  // Vom Steuergerät gelesener SGBD-Index (22 F150) ist bestätigt und schlägt die SVT-Annahme.
  server.noteFaultMemory({requestId:'f150',readAt:iso(7000),
    ecus:[{ecu:0x10,ok:true,sgbdIndex:'0F1310'},{ecu:0x02,ok:true,sgbdIndex:'0F2FF0'},{ecu:0x0D,ok:true,sgbdIndex:'FFFFFF'},{ecu:0x29,ok:true,sgbdIndex:'0f2510'}],
    dtcs:[{ecu:0x0D,code:'801703',status:9,label:'ACTIVE',active:true},{ecu:0x10,code:'801C10',status:9,label:'ACTIVE',active:true},
      {ecu:0x02,code:'C99400',status:9,label:'ACTIVE',active:true}]});
  {
    const data=(await (await fetch(base+'/api/v1/faults',{headers:{...owner,'x-ui-language':'de'}})).json()).faultMemory.latest;
    const row=code=>data.dtcs.find(d=>d.code===code);
    assert.deepEqual([row('801C10').title,row('801C10').referenceVariant],['Anforderung Reset Klemme 30F Wecker','ZGW_01']);
    assert.deepEqual([row('C99400').title,row('C99400').referenceQuality],['Batt48: Timeout Fehler beim Empfang von CAN Botschaften (0x2B9)','exact_variant']);
    assert.equal(row('801703').referenceVariant,'HKFM_G11','an index missing from the table falls back to the SVT assumption');
    assert.equal(data.ecus.find(e=>e.ecu===0x10).sgbdIndex,'0F1310');
    assert.equal(data.ecus.find(e=>e.ecu===0x29).sgbdIndex,null,'only upper-case 6-digit hex is accepted');
  }

  // Eingebaute Funktionsliste: Steuergeräte aus F150 (ZGW_01, BAT48_15) und, beim G21, laut SVT.
  {
    const info=(await api('GET','/ecu/catalog')).data;
    assert.equal(info.importedAt,null);
    assert.ok(info.count>1000&&info.builtinVariants>10,'built-in functions without any import');
    assert.ok(info.files.includes('ZGW_01')&&info.files.includes('BAT48_15')&&info.files.includes('D83BX7C0'));
    assert.ok(!info.files.includes('ZGW_SP18'),'the read identity replaces the SVT assumption at 0x10');
    const found=(await api('GET','/ecu/functions?q=0x2540&ecu=0x0D')).data.functions;
    assert.equal(found[0].name,'MILE_KM_EEPROM');
  }

  // ----- Einstellungen -----
  let s=(await api('GET','/notify')).data;assert.equal(s.enabled,true);assert.ok(s.log.length>0);assert.equal(s.hasToken,false);
  assert.equal((await api('POST','/notify',{server:'http://ntfy.example'})).status,400,'https only');
  assert.equal((await api('POST','/notify',{topic:'kurz'})).status,400);
  s=(await api('POST','/notify',{categories:{tyres:false},token:'tk_abcdefgh123'})).data;
  assert.equal(s.categories.tyres,false);assert.equal(s.hasToken,true);assert.equal(s.token,undefined,'token is never returned');
  assert.equal((await api('POST','/notify/test')).status,200);
  await wait(50);assert.match(pushes[pushes.length-1].title,/Test/);

  // ----- Oberfläche -----
  const html=fs.readFileSync(path.join(__dirname,'../public/index.html'),'utf8'),js=fs.readFileSync(path.join(__dirname,'../public/app.js'),'utf8');
  for(const id of ['faults','ccActive','ccEvents','faultRead','faultList','faultEarlier','tyreList','dpfPanel','dpfRegens','notifyEnabled','notifyServer','notifyTopic','notifyTest','notifyLog','pollInfo','faultBadge'])
   assert.match(html,new RegExp('id="'+id+'"'),'Missing UI element: '+id);
  // Unter Fehler nur das Aktuelle: Check-Control aus der letzten Liste, alle DTC im aktuellen Fehlerspeicher; der Rest im Verlauf.
  assert.match(js,/for\(const c of current\)/);assert.doesNotMatch(js,/\[\.\.\.cc\.active,\.\.\.received\]/);
  assert.match(js,/latest\.dtcs\.filter\(matches\)/,'every code in the fault memory is current');
  assert.match(html,/<option value="testFailed">Nur aktuell vorhanden<\/option>/,'short view: present now only');
  assert.match(js,/empfangen · Aktivstatus unbekannt/,'unconfirmed messages stay in the history');
  assert.match(js,/Technischer Abfragestatus/);
  assert.match(js,/\/faults\/read/);assert.match(js,/\/notify\/test/);
  console.log('BMW AI monitor tests passed: background poll, check-control, fault memory, tyres, DPF regenerations, service reminders, ntfy settings.');
 }finally{
  await new Promise(r=>srv.close(r));await new Promise(r=>mgu.close(r));await new Promise(r=>ntfy.close(r));fs.rmSync(temp,{recursive:true,force:true});
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
