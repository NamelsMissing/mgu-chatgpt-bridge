'use strict';
// Vehicle Data: read-only manifest, decoding of mileage, CBS and service history, snapshot file.
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const root = path.resolve(__dirname, '..');
const spec = JSON.parse(fs.readFileSync(path.join(root, 'apps/vehicle_data/app.json'), 'utf8'));
const src = fs.readFileSync(path.join(root, 'apps/vehicle_data/main.js'), 'utf8');
const V = require('../apps/vehicle_data/vehicle_snapshot.js');
const Module = require('module');
const resolve0 = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
    if (/^\.\/kit\//.test(request) && parent && /apps[\\/]vehicle_data/.test(parent.filename)) return require.resolve('../kit/runtime/' + request.slice(6));
    return resolve0.call(this, request, parent, ...rest);
};
const F = require('../apps/vehicle_data/vehicle_faults.js');
const U = require('../apps/vehicle_data/vehicle_uds.js');
const { Diag } = require('../kit/runtime/diag');

// Read-only: no setter flags, no CBS reset, no UDS transport.
for (const [iface, fields] of Object.entries(spec.signals)) {
    for (const [k, v] of Object.entries(fields)) if (!k.startsWith('_')) assert.ok(!/w/.test(v), iface + '.' + k + ' must not be writable');
}
assert.ok(!('cBSReset' in spec.signals['de.bmw.infotainment.ConditionBasedServicesLegacy']));
assert.ok(!/signals\.set\(|cBSReset|sendTasuRequest/.test(src), 'nothing is written to the car');
// Diagnostics: the two read services, enforced by ReadOnlyDiag; control only per approved request (ecu_request.js).
const calls = src.match(/\.(functional|physical|send)\(\s*(0x[0-9A-Fa-f]+|[A-Za-z_.]+)/g) || [];
assert.deepStrictEqual(calls.map((c) => c.replace(/\s+/g, '')), ['.send(target', '.functional(0x19'], 'only the guarded send and the 0x19 read');
assert.ok(/if \(sid !== 0x19 && sid !== 0x22 && !control\) throw/.test(src) && /data\[0\] !== 0x02/.test(src));
// Control services (0x2E/0x2F/0x31, session 01/03) only while an approved request holds the transport open.
assert.ok(/const control = this\.controlAllowed === true && target !== 0xDF/.test(src), 'control needs the per-request opening');
assert.strictEqual((src.match(/controlAllowed = /g) || []).length, 2, 'opened by ECU.run for one request, closed in finally');
assert.strictEqual(spec.mguAppStartType, 'autostart');
assert.ok(/AUTOSTART_APPS = \("vehicle_data",\)/.test(fs.readFileSync(path.join(root, 'tools/build_store_app.py'), 'utf8')));
assert.strictEqual(JSON.parse(fs.readFileSync(path.join(root, 'mgu-repo.json'), 'utf8')).components.find((c) => c.id === 'vehicle_data').build.python, 'tools/build_store_app.py');
const repo = JSON.parse(fs.readFileSync(path.join(root, 'mgu-repo.json'), 'utf8'));
assert.strictEqual(repo.components.find((c) => c.id === 'vehicle_data').version, spec.version);
assert.deepStrictEqual(Object.keys(spec.signals['de.bmw.infotainment.ConditionBasedServicesLegacy']), V.CBS_FIELDS);

for (const [iface, fields] of [
    ['de.bmw.infrastructure.VehicleInformation',['Range']],
    ['de.bmw.infotainment.KombiInterface_2',['ccList','ccListRiskClass','cbsDataServiceList']],
    ['de.bmw.infotainment.vehicle.TPMS',['statusTyrePressure','statusTargetTyrePressure']],
]) {
    for (const field of fields) assert.ok(!(field in (spec.signals[iface] || {})), iface+'.'+field+' is optional');
}

// Mileage
assert.deepStrictEqual(V.decodeSecureMileage({ currentMileage: 143350, aliveCounter: 3, manipulationState: 0 }).km, 143350);
assert.strictEqual(V.decodeSecureMileage({ currentMileage: 0xFFFFFFFF }).km, null, 'all bits set = no value');
assert.strictEqual(V.decodeSecureMileage({ currentMileage: 0 }).km, null);
assert.strictEqual(V.decodeMileageSupreme({ mileageSupreme: 143351, qualifierMileageSupreme: 'EVENT_DATA_AVAILABLE' }).km, 143351);
assert.strictEqual(V.decodeMileageSupreme({ mileageSupreme: 143351, qualifierMileageSupreme: 0 }).km, 143351, 'enum as wire number');
assert.strictEqual(V.decodeMileageSupreme({ mileageSupreme: 143351, qualifierMileageSupreme: 'EVENT_DATA_INVALID_OR_TIMEOUT' }).km, null);

assert.strictEqual(V.rangeMileage({mileageKilometre:143352}),143352);
for(const invalid of [undefined,null,{}, {mileageKilometre:0}, {mileageKilometre:0xFFFFFF}, {mileageKilometre:'143352'}])assert.strictEqual(V.rangeMileage(invalid),null);
const fullCbs=['OELSERVICE','BREMSFLUESSIGKEIT'].map(cBSIdentifier=>({cBSDataServiceWithSymbolID:{
    cBSDataService:{cBSIdentifier,yearCBSDisplay:2027,monthCBSDisplay:5,cBSServiceWay:12345},dayCBSDisplay:0
}}));
assert.deepStrictEqual(V.decodeCbsList(fullCbs).map(c=>[c.scope,c.dueMonth,c.remainingKm]),[
    ['OELSERVICE','2027-05',null],['BREMSFLUESSIGKEIT','2027-05',null]]);
assert.strictEqual(V.decodeCbsList([{}]),null);
assert.deepStrictEqual(V.decodeServiceHistory({statusOperation:0,dataSets:[]}),{status:'E_OK',sets:[]});
assert.strictEqual(V.decodeServiceHistory({statusOperation:0}).status,null);

// CBS: member names carry the field's suffix; enums may come as names or numbers.
const oil = V.decodeCbs('cBSMessageEngineOil', { iDScopeCBSMessageEngineOil: 'OELSERVICE', statusScopeCBSMessageEngineOil: 1,
    counterCBSMessageEngineOil: 0, remainingMileageCBSMessageEngineOil: 850, forecastWayCBSMessageEngineOil: 0,
    targetDateDayCBSMessageEngineOil: 1, targetDateMonthCBSMessageEngineOil: 4, targetDateYearCBSMessageEngineOil: 27,
    forecastTimeCBSMessageEngineOil: 0, availibilityCBSMessageEngineOil: 1 });
assert.strictEqual(oil.label, 'Motoröl'); assert.strictEqual(oil.remainingKm, 850); assert.strictEqual(oil.dueDate, '2027-04-01');
assert.strictEqual(oil.availability, 1, 'BMW spells it "availibility"'); assert.strictEqual(oil.unverified, true);
const fluid = V.decodeCbs('cBSMessageBrakeRear', { iDScopeCBSMessageBrakeRear: 3, remainingMileageCBSMessageBrakeRear: 65535,
    targetDateDayCBSMessageBrakeRear: 31, targetDateMonthCBSMessageBrakeRear: 2, targetDateYearCBSMessageBrakeRear: 27 });
assert.strictEqual(fluid.scope, 'BREMSFLUESSIGKEIT'); assert.strictEqual(fluid.remainingKm, null); assert.strictEqual(fluid.dueDate, null, '31 February is no date');
const spark = V.decodeCbs('cBSMessageSparkPlug', { iDScopeCBSMessageSparkPlug: 16, availabilityCBSMessageSparkPlug: 0 });
assert.strictEqual(spark.availability, 0, 'spark plug field spells it correctly');
assert.strictEqual(V.decodeCbs('cBSMessageGearOil', { iDScopeCBSMessageGearOil: 'SIGNAL_UNBEFUELLT' }), null);

// Service history
const h = V.decodeServiceHistory({ numberOfDataSets: 2, statusOperation: 'E_OK', dataSets: [
    { dateOfService: { dayOfService: 7, monthOfService: 11, yearOfService: 2024 }, correctionNumber: 0, mileage: 118900,
      dealerInfo: { whichDealer: 1, dealerNumber: '12345 ' }, serviceStatus: 1, numberOfServiceEntries: 1,
      serviceEntries: [{ serviceText: 3, serviceStatusPos: 'SERVICE_PERFORMED', remainingDistance: 0, remainingTime: 24 }] },
    { dateOfService: { dayOfService: 1, monthOfService: 4, yearOfService: 2026 }, mileage: 136200, dealerInfo: { dealerNumber: '' },
      serviceStatus: 'SERVICE_CARRIED_OUT_LATE', serviceEntries: [{ serviceText: 1, serviceStatusPos: 1 }, { serviceText: 4, serviceStatusPos: 1 }, { serviceText: 250 }] },
] });
assert.strictEqual(h.status, 'E_OK');
assert.deepStrictEqual(h.sets.map((s) => s.date), ['2026-04-01', '2024-11-07'], 'newest first');
assert.deepStrictEqual(h.sets[0].services.map((s) => s.label), ['Code 1', 'Code 4', 'Code 250']);
assert.strictEqual(h.sets[0].status, 'SERVICE_CARRIED_OUT_LATE'); assert.strictEqual(h.sets[1].dealer, '12345');
assert.strictEqual(h.sets[1].dealerType, 1); assert.strictEqual(h.sets[0].dealerType, null);
assert.strictEqual(V.decodeServiceHistory({ statusOperation: 2 }).status, 'E_FILE_IS_EMPTY');

const serviceCodes=V.decodeServiceHistory({statusOperation:0,dataSets:[{serviceEntries:
    ['11','12','17',32].map(serviceText=>({serviceText}))}]});
assert.deepStrictEqual(serviceCodes.sets[0].services.map(s=>[s.code,s.label]),[
    ['11','Code 11'],['12','Code 12'],['17','Code 17'],[32,'Code 32']]);

// Snapshot file: atomic, only on change, at most once per second, SecureMileage preferred.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vd-'));
let t = 1700000000000;
const s = new V.VehicleSnapshot({ dir, version: '0.1.0', now: () => t });
s.mileageSupreme({ mileageSupreme: 143300, qualifierMileageSupreme: 0 });
assert.strictEqual(s.flush(), true);
let doc = JSON.parse(fs.readFileSync(path.join(dir, V.FILE), 'utf8'));
assert.strictEqual(doc.mileage.km, 143300); assert.strictEqual(doc.mileage.source, 'MileageSupreme'); assert.strictEqual(doc.schema, 1);
s.secureMileage({ currentMileage: 143350, manipulationState: 0 });
assert.strictEqual(s.flush(), false, 'at most once per second');
t += 1500; assert.strictEqual(s.flush(), true);
doc = JSON.parse(fs.readFileSync(path.join(dir, V.FILE), 'utf8'));
assert.strictEqual(doc.mileage.km, 143350); assert.strictEqual(doc.mileage.source, 'SecureMileage');
t += 1500; assert.strictEqual(s.flush(), false, 'unchanged: no write');
s.cbs('cBSMessageEngineOil', { iDScopeCBSMessageEngineOil: 1, remainingMileageCBSMessageEngineOil: 850 });
s.serviceHistory({ statusOperation: 0, dataSets: [] });
t += 1500; assert.strictEqual(s.flush(), true);
doc = JSON.parse(fs.readFileSync(path.join(dir, V.FILE), 'utf8'));
assert.strictEqual(doc.cbs[0].label, 'Motoröl'); assert.strictEqual(doc.serviceHistory.status, 'E_OK');
assert.ok(!fs.existsSync(path.join(dir, V.FILE + '.tmp')));
fs.rmSync(dir, { recursive: true, force: true });
// ReadOnlyDiag refuses anything but 0x19 02 and 0x22 (class pulled out of main.js and run).
const roSrc = src.slice(src.indexOf('class ReadOnlyDiag'), src.indexOf('mgu.run('));
const ReadOnlyDiag = new Function('Diag', roSrc + '; return ReadOnlyDiag;')(Diag);
(async () => {
    const cache=new V.VehicleSnapshot({dir:os.tmpdir(),now:()=>1234});
    cache.secureMileage({currentMileage:123456});
    cache.secureMileage({currentMileage:0});
    assert.deepStrictEqual(cache.document().mileage,
      {km:123456,source:'SecureMileage',at:new Date(1234).toISOString(),valid:false,unverified:true});

    const odometerClock={t:1000};
    const odometer=new V.VehicleSnapshot({dir:os.tmpdir(),now:()=>odometerClock.t});
    odometer.secureMileage({currentMileage:123456});
    odometerClock.t+=7*60000;
    assert.strictEqual(odometer.mileage(false),null,'an expired SOME/IP reading must allow the UDS fallback');
    assert.strictEqual(odometer.document().mileage.valid,false);
    odometer.diagnosticMileage(123457,U.ODOMETERS[0]);
    assert.strictEqual(odometer.document().mileage.source,'KOMBI 0xD122');
    odometerClock.t+=1000;
    odometer.secureMileage({currentMileage:123458});
    assert.strictEqual(odometer.document().mileage.source,'SecureMileage','live SOME/IP retakes priority');

    const mockDiag={physical:async(ecu,sid,data,timeout,accept)=>{
        assert.strictEqual(sid,0x22);
        assert.strictEqual(accept([0x62,data[0],data[1]^1]),false);
        if (ecu===0x12) {
            assert.deepStrictEqual(data,[0x55,0x8E]);
            return [0x62,...data,0,1,0x98,0xD4];
        }
        assert.strictEqual(ecu,0x29);
        assert.strictEqual(data[0],0xDC);
        const payload=Buffer.alloc(24);
        payload[4]=0xD0; // the packed position octet is not the selected corner
        payload.writeUInt16BE(2425+data[1]-0x98,5);
        payload[7]=59;
        payload.writeUInt16BE(2275,8);
        return [0x62,...data,...payload];
    }};
    assert.strictEqual((await U.readMileage(mockDiag,U.ODOMETERS[3])).value,104660);
    const wheels=await Promise.all(U.RDC.map(wheel=>U.readWheel(mockDiag,wheel)));
    assert.deepStrictEqual(wheels.map(({value:w})=>[w.position,w.pressureBar,w.targetBar,w.temperatureC]),[
        ['FRONT_LEFT',2.425,2.275,15],['FRONT_RIGHT',2.426,2.275,15],
        ['REAR_LEFT',2.427,2.275,15],['REAR_RIGHT',2.428,2.275,15],
    ]);
    const rdc=new F.FaultState(()=>odometerClock.t);
    rdc.setRdcTyres(wheels.map(w=>w.value));
    assert.strictEqual(rdc.document().tyres.source,'RDC 0x29');
    const [display,ram,bdc]=U.ODOMETERS;
    const read=(def,reply)=>U.readMileage({physical:async(ecu,sid,request)=>{
        assert.strictEqual(ecu,def.ecu);assert.strictEqual(sid,0x22);
        assert.strictEqual(request[0]*256+request[1],def.did);return reply;
    }},def);
    assert.strictEqual((await read(display,[0x62,0xD1,0x22,0,1,0x7F,0x85])).value,98181);
    const ramResult=await read(ram,[0x62,0xD1,0x0D,0,1,0x7F,0x85,0,1,0x7F,0x40]);
    assert.strictEqual(ramResult.value,98181);
    assert.strictEqual(ramResult.detail.eepromKm,98112);
    assert.strictEqual(ramResult.detail.warning,'ram_eeprom_difference');
    assert.strictEqual((await read(bdc,[0x62,0x17,0,0,1,0x7F,0x85])).value,98181);
    assert.strictEqual((await read(bdc,[0x62,0x17,0,0xFF,0xFF,0xFF])).reason,'unexpected_reply_length');
    assert.strictEqual((await read(bdc,[0x62,0x17,0,0,0xFF,0xFF,0xFF])).reason,'invalid_value');
    assert.strictEqual((await read(display,[0x62,0xD1,0x22,0,1,0x7F,0x85,0])).reason,'unexpected_reply_length');
    assert.strictEqual((await read(display,[0x62,0xD1,0x23,0,1,0x7F,0x85])).reason,'unexpected_reply');
    assert.strictEqual((await read(display,[0x7F,0x22,0x31])).reason,'nrc_31');
    assert.strictEqual((await read(display,null)).reason,'no_reply');
    let ms=1000;
    const sources=new U.MileageSources(()=>ms);
    assert.strictEqual(sources.candidates()[0],display);
    sources.record(display,{reason:'nrc_31'});
    assert.strictEqual(sources.candidates()[0],ram);
    sources.record(ram,ramResult);
    ms+=31*60000;
    assert.strictEqual(sources.candidates()[0],ram);
    sources.reset();
    assert.strictEqual(sources.candidates()[0],display);
    const hKm=await read(U.MILEAGE_HISTORY[0],[0x62,0x40,0xA3,0,1,0x7F,0x85,0,1,0,2,0,3,0,4,0,5]);
    assert.strictEqual(hKm.historical,true);
    assert.strictEqual(hKm.value,undefined);
    assert.deepStrictEqual(hKm.detail.historyPrevious,[1,2,3,4,5]);
    assert.deepStrictEqual(await U.readWheel({physical:async()=>[0x62,0xDC,0x98,0,0]},U.RDC[0]),{reason:'unexpected_reply_length'});
    assert.deepStrictEqual(await U.readWheel({physical:async()=>null},U.RDC[0]),{reason:'no_reply'});

    // SGBD index (22 F150): three bytes as hex; NRC, silence and short replies give a reason.
    const f150=reply=>U.readSgbdIndex({physical:async(ecu,sid,data)=>{assert.deepStrictEqual([sid,...data],[0x22,0xF1,0x50]);return reply;}},0x10);
    assert.deepStrictEqual(await f150([0x62,0xF1,0x50,0x0F,0x25,0xF0]),{index:'0F25F0',length:3});
    assert.deepStrictEqual(await f150([0x62,0xF1,0x50,0x0F,0x25,0xF0,0x01]),{index:'0F25F0',length:4});
    assert.deepStrictEqual(await f150([0x7F,0x22,0x31]),{reason:'nrc_31'});
    assert.deepStrictEqual(await f150([0x62,0xF1,0x50,0x0F]),{reason:'unexpected_reply_length'});
    assert.deepStrictEqual(await f150(null),{reason:'no_reply'});
    assert.deepStrictEqual(await f150([0x62,0xD1,0x22,0,0,0]),{reason:'unexpected_reply'});
    {
        let clock=0;const asked=[];
        const cache=new U.SgbdIndexCache(()=>clock);
        const diag={physical:async(ecu)=>{asked.push(ecu);return ecu===0x10?[0x62,0xF1,0x50,0x0F,0x25,0xF0]:[0x7F,0x22,0x31];}};
        assert.deepStrictEqual(await cache.identify(diag,[0x10,0x63]),{16:'0F25F0'});
        assert.deepStrictEqual(await cache.identify(diag,[0x10,0x63]),{16:'0F25F0'});
        assert.deepStrictEqual(asked,[0x10,0x63],'cached units are not asked again');
        clock=3600001;await cache.identify(diag,[0x10,0x63]);
        assert.deepStrictEqual(asked,[0x10,0x63,0x63],'a silent unit is retried after 1 h, an identified one is kept');
        clock=12*3600001;await cache.identify(diag,[0x10]);
        assert.deepStrictEqual(asked.slice(-1),[0x10],'an identified unit is read again after 12 h');
        const slow=new U.SgbdIndexCache(()=>clock);let calls=0;
        await slow.identify({physical:async()=>{calls++;clock+=40000;return null;}},[1,2,3,4],60000);
        assert.strictEqual(calls,2,'the time budget stops further reads');
    }

    // Inject only the native binding and interface configuration; run the real
    // watch lifecycle. This source exposes a getter without an event notifier.
    const vm=require('node:vm'), signalSource=fs.readFileSync(path.join(root,'kit/runtime/signals.js'),'utf8');
    const events=[];
    let attempt=0,available;
    const proxy={init:async()=>{},subscribeToAvailability:fn=>{available=fn;},isAvailable:()=>false,
      getValue:async(field)=>{events.push(field);if(!attempt++)throw Error('fixture timeout');return {mileageKilometre:143352};},
      subscribe:()=>{throw Error('getter-only field was subscribed');}};
    const mod={exports:{}};
    let cfg={fields:{Range:{getter:{id:1}}}};
    vm.runInNewContext(signalSource,{module:mod,__dirname:path.join(root,'kit/runtime'),setImmediate,setInterval,clearInterval,setTimeout,clearTimeout,
      require:name=>name==='someip'?{buildProxy:async()=>proxy}:name==='fs'?{readFileSync:()=>JSON.stringify(cfg)}:require(name)});
    let result,err;
    const watch=await mod.exports.watch('de.bmw.infrastructure.VehicleInformation','1',{Range:v=>{result=v;}},null,
      {initialRead:true,readFields:['Range'],readOnlyFields:['Range'],onError:(field,stage)=>{err=field+' '+stage;}});
    await new Promise(resolve=>setImmediate(resolve));
    assert.deepStrictEqual(events,['Range']);assert.strictEqual(err,'Range get');
    available(true);
    await new Promise(resolve=>setImmediate(resolve));
    assert.strictEqual(result.mileageKilometre,143352);
    await watch.shutdown();
    cfg={fields:{Range:{event:{id:1}}}};
    const blocked=await mod.exports.watch('de.bmw.infrastructure.VehicleInformation','1',{Range:()=>assert.fail('getter missing')},null,
      {initialRead:true,readFields:['Range'],readOnlyFields:['Range'],onError:(field,stage)=>{err=field+' '+stage;}});
    await new Promise(resolve=>setImmediate(resolve));
    assert.deepStrictEqual(events,['Range','Range']);
    assert.strictEqual(err,'Range get');
    await blocked.shutdown();
    cfg={fields:{Range:{getter:{id:1}}}};
    let failedCalls=0;
    proxy.getValue=async()=>{failedCalls++;throw Error('test provider unavailable');};
    const states=[];
    const capped=await mod.exports.watch('de.bmw.infrastructure.VehicleInformation','1',{Range:()=>assert.fail('getter failed')},null,
      {initialRead:true,strictGetters:true,maxGetterFailures:3,readFields:['Range'],readOnlyFields:['Range'],
       onTrace:(field,stage,value)=>{if(stage==='getter')states.push(value);}});
    await new Promise(resolve=>setImmediate(resolve));
    for(let i=0;i<5;i++){available(true);await new Promise(resolve=>setImmediate(resolve));}
    assert.ok(states.includes('paused'));
    assert.equal(failedCalls,4,'one initial attempt, then at most three after the first provider transition');
    available(false);available(true);
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(failedCalls,5,'a new provider connection retries the getter');
    await capped.shutdown();

    // A concurrent empty Check-Control event cannot hide a valid getter.
    const received=[];
    let emit,resolveGetter;
    cfg={fields:{basicList:{getter:{id:1},event:{id:32769}}}};
    proxy.getValue=()=>new Promise(resolve=>{resolveGetter=resolve;});
    proxy.subscribe=({onReceive})=>{emit=onReceive;};
    const ccWatch=await mod.exports.watch('de.bmw.infotainment.checkcontrol.CheckControlMaster','1',
      {basicList:(value,origin)=>{received.push(origin);return value.length>0;}},null,
      {initialRead:true,strictGetters:true,maxGetterFailures:3});
    await new Promise(resolve=>setImmediate(resolve));
    emit([]);
    resolveGetter([{ccmId:10,activeState:0}]);
    await new Promise(resolve=>setImmediate(resolve));
    assert.deepStrictEqual(received,['event','get']);
    available(true);
    await new Promise(resolve=>setImmediate(resolve));
    emit([{ccmId:10,activeState:1}]);
    resolveGetter([{ccmId:10,activeState:0}]);
    await new Promise(resolve=>setImmediate(resolve));
    assert.deepStrictEqual(received,['event','get','event'],'a real update still supersedes an in-flight getter');
    await ccWatch.shutdown();

    let providerReads=0,providerEvents=0,providerState;
    proxy.getValue=async()=>{providerReads++;return [];};
    const providerWatch=await mod.exports.watch('de.bmw.infotainment.checkcontrol.CheckControlMaster','1',
      {basicList:(value,origin)=>{if(origin==='event')providerEvents++;}},null,
      {initialRead:true,requireProvider:true,strictGetters:true,pollMs:5,maxGetterFailures:3,
       onTrace:(field,stage,value)=>{if(stage==='getter')providerState=value;}});
    await new Promise(resolve=>setTimeout(resolve,25));
    emit([{ccmId:646,activeState:0}]);
    assert.strictEqual(providerState,'waiting_provider');
    assert.strictEqual(providerReads,0);
    assert.strictEqual(providerEvents,1);
    available(true);
    await new Promise(resolve=>setImmediate(resolve));
    assert.ok(providerReads>=1);
    await providerWatch.shutdown();



    const sent = [];
    const d = new ReadOnlyDiag({ call: async (p, m, args) => { sent.push(args.serviceID); return 'NO_ERROR'; } }, { info() {}, warn() {} });
    d.p = {}; d.quiet = true;
    for (const [sid, data] of [[0x14, [0xFF, 0xFF, 0xFF]], [0x2E, [0xD0, 0x74, 1]], [0x31, [1, 2, 3]], [0x19, [0x01, 0xFF]], [0x10, [0x03]]]) {
        await assert.rejects(d.send(0x12, sid, data), /only reads/, 'refused 0x' + sid.toString(16));
    }
    assert.strictEqual(await d.send(0xDF, 0x19, [0x02, 0x0C]), 'NO_ERROR');
    assert.strictEqual(await d.send(0x12, 0x22, [0x44, 0xBE]), 'NO_ERROR');
    assert.deepStrictEqual(sent, [0x19, 0x22], 'nothing refused reached the transport');

    // Anonymized projection of the 27 November receipt reported by the owner.
    const observedTime=Date.parse('2026-11-27T06:17:06.332Z');
    const observed=new F.FaultState(()=>observedTime);
    const source='KombiInterface_2.newCCMessage',method='KombiInterface_2.requestCCMessage';
    const receipt=observed.ccText({cCMessageStruct:{cCIdentifier:646,cCName:'AdBlue Reserve.',cCColor:5}},source);
    assert.strictEqual(receipt.color,'WHITE');
    assert.deepStrictEqual(observed.document().checkControl.active,[]);
    assert.strictEqual(observed.document().checkControl.listAt,null);
    assert.deepStrictEqual(observed.document().checkControl.events.map(e=>[e.id,e.text,e.active,e.at]),
        [[646,'AdBlue Reserve.',null,'2026-11-27T06:17:06.332Z']]);
    assert.strictEqual(observed.ccText({requestedCCMessage:{cCMessageStruct:{cCIdentifier:646,additionalDescription:'Fixture'}}},method,647),null);
    observed.ccText({requestedCCMessage:{cCMessageStruct:{cCIdentifier:646,additionalDescription:'Fixture'}}},method,646);
    assert.strictEqual(observed.document().checkControl.events[0].description,'Fixture');
    assert.strictEqual(observed.document().checkControl.events[0].active,null);
    const rebooted = new F.FaultState(()=>observedTime+60000);
    rebooted.restoreCcObservations(observed.document().checkControl);
    assert.deepStrictEqual(rebooted.document().checkControl.events,observed.document().checkControl.events);
    assert.deepStrictEqual(rebooted.document().checkControl.active,[]);
    assert.strictEqual(rebooted.document().checkControl.listAt,null);
    assert.strictEqual(F.decodeCcText({cCMessageWithSymbol:{cCMessage:{cCIdentifier:646},cCSymbol:{symbolID:321}}}).symbolId,321);

    // Check-Control fields and union shapes from the target catalog, using synthetic samples.
    let t = 1000;
    const f = new F.FaultState(() => t);
    const basic='CheckControlMaster.basicList', list='KombiInterface_2.ccList', risk=list+'RiskClass';
    const request='KombiInterface_2.requestCCMessage', notifier='KombiInterface_2.newCCMessage';
    const first={ccmId:220,activeState:'AKTIV',requestorDiagAddr:0x40};
    const second={ccmId:39,activeState:0,requestorDiagAddr:0x12};
    assert.strictEqual(F.decodeCcEvent({ccmId:0,activeState:0}),null);
    assert.strictEqual(f.ccBatch(first,basic,'event').complete,false);
    t=1500;
    assert.strictEqual(f.ccBatch([first,second],basic,'get').complete,true);
    assert.strictEqual(f.ccBatch([],basic,'event').complete,false);
    const broken=f.ccBatch([first,{ccmId:301,activeState:7}],basic,'get');
    assert.strictEqual(broken.valid,1);
    assert.deepStrictEqual(broken.reasons,{invalid_active_state:1});
    assert.strictEqual(broken.complete,false);
    assert.strictEqual(f.document().checkControl.active.length,2);
    assert.strictEqual(F.decodeCcBatch([first,{ccmId:220,activeState:1}],basic,'get').rows.length,0);
    assert.strictEqual(F.decodeCcBatch(Array(46).fill(first),basic,'get').complete,false);
    const message={cCMessageWithSymbol:{cCMessage:{cCIdentifier:220,cCName:'Kühlmittelstand niedrig\u0000',additionalDescription:'Kühlmittel nachfüllen.',cCType:1}}};
    assert.strictEqual(f.ccText(message,request,39),null,'a mismatched method response cannot attach to another ID');
    assert.strictEqual(f.ccText({requestedCCMessage:message},request,220).description,'Kühlmittel nachfüllen.');
    f.ccText({cCMessageStruct:{cCIdentifier:220,cCName:'Neues Ereignis'}},notifier);
    assert.strictEqual(f.document().checkControl.active[0].text,'Kühlmittelstand niedrig');
    assert.strictEqual(f.document().checkControl.active[0].since,new Date(1000).toISOString());
    t=2000;
    f.ccBatch([{ccmId:39,activeState:'INAKTIV'}],basic,'event');
    f.ccBatch([{cCListElement:{cCIdentifer:220,cCShortName:'BMW-Kurztext',cCColor:2,cCListSymbolID:123,ricResourceID:42}}],list,'get');
    f.ccBatch([{cCListRiskClassElement:{cCIdentifer:220,cCShortName:'BMW-Kurztext',cCColor:'ORANGE',cCRiskClass:19}}],risk,'get');
    const row=f.document().checkControl.active[0];
    assert.deepStrictEqual([row.id,row.text,row.color,row.riskClass,row.symbolId,row.ecu,row.type,row.resourceId],
        [220,'BMW-Kurztext','ORANGE','RK800',123,0x40,'TYP_B',42]);
    assert.strictEqual(f.document().checkControl.events.find(e=>e.id===39&&!e.active).ecu,0x12);
    assert.strictEqual(f.ccBatch([],risk,'event').complete,false);
    t=3000;
    assert.strictEqual(f.ccBatch([],risk,'get').complete,true);
    assert.strictEqual(f.document().checkControl.active.length,0);
    assert.strictEqual(f.document().checkControl.listAt,new Date(3000).toISOString());
    assert.strictEqual(f.document().checkControl.receipts[risk+':getter'].authoritative,true);
    assert.strictEqual(F.decodeCcText({cCMessageStruct:{cCIdentifier:0}}),null);
    assert.strictEqual(F.decodeTyres({tpmsInternalLastPositionId1:0,tpmsInternalLastTemperatureDegCId1:-3})[0].temperatureC,-3);

    // Tyres (mbar and degC as the catalog's field names say)
    const w = f.setTyres({ tpmsInternalLastPositionId1: 'FRONT_LEFT', tpmsInternalLastPressureMbarId1: 2450, tpmsInternalLastTargetPressureMbarId1: 2500, tpmsInternalLastTemperatureDegCId1: 18, tpmsInternalLastBatteryStatusId1: 11,
        tpmsInternalLastPositionId2: 1, tpmsInternalLastPressureMbarId2: 65535, tpmsInternalLastPositionId3: 'SIGNAL_UNBEFUELLT', tpmsInternalLastPositionId4: 3, tpmsInternalLastPressureMbarId4: 2210, tpmsInternalLastTargetPressureMbarId4: 2700 });
    assert.deepStrictEqual(w.map((x) => [x.position, x.pressureBar, x.targetBar, x.temperatureC, x.battery]),
        [['FRONT_LEFT', 2.45, 2.5, 18, 'OK'], ['FRONT_RIGHT', null, null, null, null], ['REAR_RIGHT', 2.21, 2.7, null, null]]);

    // Fault memory: 59 02 <mask> then 4-byte records
    const replies = new Map([[0x12, [0x59, 0x02, 0xFF, 0x48, 0x0A, 0x12, 0x09, 0x02, 0x1A, 0x13, 0x08]], [0x40, [0x59, 0x02, 0xFF]], [0x63, [0x7F, 0x19, 0x22]]]);
    const r = f.setDtc('req-1', replies, [0x02, 0x0C], null);
    assert.deepStrictEqual(r.dtcs.map((d) => [d.address, d.code, d.label, d.active]), [['0x12', '021A13', 'STORED', false], ['0x12', '480A12', 'ACTIVE', true]]);
    assert.deepStrictEqual(r.ecus.map((e) => [e.address, e.ok, e.count, e.nrc]), [['0x12', true, 2, null], ['0x40', true, 0, null], ['0x63', false, 0, '0x22']]);
    assert.strictEqual(f.setDtc('req-2', null, [0x02, 0x0C], new Error('transport refused: BUSY')).error, 'Error: transport refused: BUSY');

    // DPF values and the combined snapshot
    f.setDpf('soot', 12.34567); f.setDpf('ash', NaN);
    const dir2 = fs.mkdtempSync(path.join(os.tmpdir(), 'vd2-'));
    const s2 = new V.VehicleSnapshot({ dir: dir2, version: '0.2.0', now: () => 5000 });
    s2.extra = () => f.document();
    assert.ok(s2.flush(true));
    const d2 = JSON.parse(fs.readFileSync(path.join(dir2, V.FILE), 'utf8'));
    assert.strictEqual(d2.dpf.soot, 12.346); assert.ok(!('ash' in d2.dpf));
    assert.strictEqual(d2.faultMemory.requestId, 'req-2'); assert.strictEqual(d2.tyres.wheels.length, 3);
    assert.strictEqual(d2.checkControl.active.length,0);
    fs.rmSync(dir2, { recursive: true, force: true });
    console.log('vehicle_data: read-only manifest and diagnostics, mileage, CBS, service history, check-control, tyres, fault memory, DPF and snapshot passed');
})().catch((e) => { console.error(e); process.exitCode = 1; });
