'use strict';
// Fahrzeug/Service, MGU-Dateibrowser und gefundene Logs gegen eine simulierte MGU.
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const fs=require('node:fs');
const http=require('node:http');
const os=require('node:os');
const path=require('node:path');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'bmw-ai-vehicle-'));
process.env.LOGIN_PASSWORD='test-only-secure-password-not-used-in-production';
process.env.DATA_DIR=temp;process.env.HOST='127.0.0.1';process.env.PORT='8791';
process.env.BMW_AI_UPDATE_ROOT=path.join(temp,'updater');process.env.TAILSCALE_BIN=path.join(temp,'no-tailscale');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const session=crypto.randomBytes(32).toString('base64url');
const day=(offset)=>{const d=new Date();d.setDate(d.getDate()+offset);return d.toLocaleDateString('sv-SE');};
const plusMonths=(iso,m)=>{const [y,mo,d]=iso.split('-').map(Number);const t=new Date(Date.UTC(y,mo-1+m,1));const last=new Date(Date.UTC(t.getUTCFullYear(),t.getUTCMonth()+1,0)).getUTCDate();t.setUTCDate(Math.min(d,last));return t.toISOString().slice(0,10);};

(async()=>{
 const files={'/var/log/oap/app.log':'boot ok\nerror: dsp timeout\n','/usr/lib/oap-mainapp/dsp.conf':'gain=3\n','/var/log/oap/app.log.1':'old\n'};
 let mileage=null,extra={};const calls=[];
 const mgu=http.createServer((req,res)=>{let raw='';req.on('data',c=>raw+=c);req.on('end',()=>{
  const b=raw?JSON.parse(raw):{};calls.push(req.url+' '+(b.path||b.command||''));
  const json=(c,d)=>{res.writeHead(c,{'content-type':'application/json'});res.end(JSON.stringify(d));};
  if(req.url==='/v1/status')return json(200,{online:true,host:'mgu',vehicle:mileage===null?{status:'unavailable'}:Object.assign({status:'ok',appState:'running',mileageAt:new Date().toISOString(),mileageSource:'SecureMileage',mileageKm:mileage},extra)});
  if(req.url==='/v1/files/list'){
   if(b.path==='/var/log/oap')return json(200,{path:'/var/log/oap',entries:[...Object.keys(files).filter(f=>f.startsWith('/var/log/oap/')).map(f=>({name:path.basename(f),kind:'file',bytes:files[f].length})),{name:'state',kind:'directory',bytes:0}]});
   if(b.path==='/usr/lib/oap-mainapp')return json(200,{path:b.path,entries:[{name:'dsp.conf',kind:'file',bytes:7}]});
   return json(400,{error:'Not a directory'});
  }
  if(req.url==='/v1/files/read'){if(!files[b.path])return json(400,{error:'missing'});res.writeHead(200,{'content-type':'application/octet-stream'});return res.end(files[b.path]);}
  if(req.url==='/v1/shell'){
   const c=b.command||'',dirs=new Set(Object.keys(files).map(f=>path.posix.dirname(f)));
   // Dokumenten-Browser: Hochladen in Stücken und Löschen, wie die echte Shell sie bekommt.
   let u=/^\[ -d '([^']+)' \] \|\| \{ echo NODIR; exit 3; \}; (?:\[ -e '([^']+)' \] && \{ echo EXISTS; exit 4; \}; )?: > '([^']+)'/.exec(c);
   if(u){if(!dirs.has(u[1]))return json(200,{stdout:'NODIR\n',exitCode:3});if(u[2]&&files[u[2]]!==undefined)return json(200,{stdout:'EXISTS\n',exitCode:4});files[u[3]]='';return json(200,{stdout:'b64\n',exitCode:0});}
   u=/^printf '%s' '([A-Za-z0-9+\/=]*)' \| base64 -d >> '([^']+)'$/.exec(c);
   if(u){files[u[2]]+=Buffer.from(u[1],'base64').toString('latin1');return json(200,{stdout:'',exitCode:0});}
   u=/wc -c < '([^']+)'.*= "(\d+)" \] \|\| exit 6; mv -f -- '([^']+)' '([^']+)'$/.exec(c);
   if(u){if(files[u[1]].length!==Number(u[2]))return json(200,{exitCode:6});files[u[4]]=files[u[1]];delete files[u[3]];return json(200,{stdout:'',exitCode:0});}
   u=/^rm -(rf|f) -- '([^']+)'/.exec(c);
   if(u){for(const f of Object.keys(files))if(f===u[2]||(u[1]==='rf'&&f.startsWith(u[2]+'/')))delete files[f];return json(200,{stdout:'',exitCode:0});}
   const m=/^find '?([^' ]+)'? (?:-xdev )?(?:-maxdepth \d+ )?-iname '\*([^']+)\*'/.exec(b.command||'');if(!m)return json(400,{error:'bad'});
   return json(200,{stdout:Object.keys(files).filter(f=>f.startsWith(m[1])&&f.toLowerCase().includes(m[2].toLowerCase())).join('\n')+'\n',exitCode:0});
  }
  json(404,{});
 });});
 await new Promise(r=>mgu.listen(0,'127.0.0.1',r));
 fs.writeFileSync(path.join(temp,'state.json'),JSON.stringify({sessions:{[sha(session)]:{expires:new Date(Date.now()+3600000).toISOString()}},conversations:{},messages:{},jobs:{},reports:{},files:{},logs:[],
  mguConnection:{url:'http://127.0.0.1:'+mgu.address().port,token:'a'.repeat(64)}}));
 const server=require('../server.js');
 const srv=http.createServer(server.route);await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+srv.address().port,owner={authorization:'Bearer '+session,'content-type':'application/json'};
 const api=async(method,p,data)=>{const r=await fetch(base+'/api/v1'+p,{method,headers:owner,body:data?JSON.stringify(data):undefined});return {status:r.status,data:await r.json().catch(()=>null)};};
 try{
  // ----- Service: Standard ist Öl 12 Monate / 8.000 km -----
  let v=(await api('GET','/vehicle')).data;
  assert.deepEqual(v.items.map(i=>[i.id,i.intervalMonths,i.intervalKm]),[['oil',12,8000]]);
  assert.equal(v.due[0].status,'unknown','no oil change recorded yet');
  assert.equal(v.mileage,null);
  assert.equal((await api('POST','/vehicle/mileage',{km:-5})).status,400);
  assert.equal((await api('POST','/vehicle/mileage',{km:1000,date:day(5)})).status,400,'no future dates');

  const lastOil=day(-200);
  v=(await api('POST','/vehicle/entries',{date:lastOil,km:100000,items:['oil'],title:'Inspektion',workshop:'Freie Werkstatt',cost:'189,90'})).data;
  assert.equal(v.entries[0].cost,189.9);
  let oil=v.due.find(d=>d.id==='oil');
  assert.equal(oil.dueDate,plusMonths(lastOil,12));assert.equal(oil.dueKm,108000);
  assert.equal(v.mileage,null,'a historic service odometer reading is not current mileage');
  assert.equal(oil.kmLeft,null,'remaining distance requires a measured or manually entered odometer');
  assert.equal(oil.status,'ok');

  v=(await api('POST','/vehicle/mileage',{km:106000,date:day(0)})).data;
  oil=v.due.find(d=>d.id==='oil');
  assert.equal(v.mileage.km,106000);assert.equal(oil.kmLeft,2000);
  assert.equal(v.kmPerDay,30,'6000 km in 200 days');
  assert.equal(oil.estimatedKmDate,day(67),'2000 km at 30 km/day');
  assert.equal(oil.firstBy,'km');assert.equal(oil.status,'ok');
  assert.equal((await api('POST','/vehicle/mileage',{km:105000,date:day(0)})).status,400,'mileage cannot go backwards');

  v=(await api('POST','/vehicle/mileage',{km:107500,date:day(0)})).data;
  assert.equal(v.due.find(d=>d.id==='oil').status,'soon');
  v=(await api('POST','/vehicle/mileage',{km:108100,date:day(0)})).data;
  assert.equal(v.due.find(d=>d.id==='oil').status,'overdue');

  // Fälligkeit von Hand setzen (z. B. laut Bordcomputer), gilt bis zum nächsten Ölwechsel.
  v=(await api('POST','/vehicle/items',{id:'oil',name:'Motoröl und Ölfilter',intervalMonths:12,intervalKm:8000,dueKm:115000})).data;
  oil=v.due.find(d=>d.id==='oil');assert.equal(oil.dueKm,115000);assert.ok(oil.override);assert.equal(oil.status,'ok');
  v=(await api('POST','/vehicle/entries',{date:day(0),km:108200,items:['oil']})).data;
  oil=v.due.find(d=>d.id==='oil');assert.equal(oil.override,null,'a newer oil change replaces the manual due value');
  assert.equal(oil.dueKm,116200);assert.equal(oil.dueDate,plusMonths(day(0),12));

  // Eigene Wartungsart mit nur einem Zeitintervall.
  v=(await api('POST','/vehicle/items',{name:'Bremsflüssigkeit',intervalMonths:24,intervalKm:0})).data;
  const brake=v.items.find(i=>i.name==='Bremsflüssigkeit');assert.ok(brake);
  assert.equal(v.due.find(d=>d.id===brake.id).status,'unknown');
  assert.equal((await api('POST','/vehicle/items',{name:'Nichts',intervalMonths:0,intervalKm:0})).status,400);
  assert.equal((await api('DELETE','/vehicle/items/oil')).status,400,'item in use cannot be deleted');
  assert.equal((await api('DELETE','/vehicle/items/'+brake.id)).status,200);
  assert.equal((await api('POST','/vehicle/entries',{date:day(0),items:['unknown']})).status,400);

  // Kilometerstand vom Fahrzeug, sobald der Agent einen liefert.
  mileage=108900;await api('GET','/status');
  v=(await api('GET','/vehicle')).data;assert.equal(v.mileage.km,108900);assert.equal(v.mileage.source,'vehicle');
  mileage=100;await api('GET','/status');
  assert.equal((await api('GET','/vehicle')).data.mileage.km,108900,'implausible vehicle value ignored');

  // ----- Servicebedarf und Servicehistorie laut Fahrzeug (App Vehicle Data über den Agent) -----
  mileage=109000;extra={unverified:true,source:'Vehicle Data 0.1.0',cbs:[{scope:'OELSERVICE',label:'Motoröl',remainingKm:7100,dueDate:'2027-11-01',raw:'x'}],
   serviceHistory:{status:'E_OK',sets:[{date:day(-30),km:108300,dealer:'12345',status:'SERVICE_PERFORMED',services:[{scope:'OELSERVICE',label:'Motoröl'},{scope:'MIKROFILTER',label:'Mikrofilter'}]},
    {date:day(-10),km:108900,dealer:'',status:'SERVICE_CARRIED_OUT_LATE',services:[{scope:'BREMSFLUESSIGKEIT',label:'Bremsflüssigkeit'}]}]}};
  await api('GET','/status');
  v=(await api('GET','/vehicle')).data;
  assert.equal(v.live.cbs[0].remainingKm,7100);assert.equal(v.live.cbs[0].raw,undefined,'only known fields are stored');
  assert.equal(v.live.serviceHistory.sets.length,2);assert.equal(v.live.serviceHistory.sets[0].imported,false);
  v=(await api('POST','/vehicle/import-history',{date:day(-30),km:108300})).data;
  const imported=v.entries.find(e=>e.date===day(-30));
  assert.deepEqual(imported.items,['oil']);assert.equal(imported.title,'Mikrofilter');assert.equal(imported.workshop,'Händler 12345');
  assert.equal(v.live.serviceHistory.sets.find(x=>x.date===day(-30)).imported,true);
  assert.equal((await api('POST','/vehicle/import-history',{date:day(-30),km:108300})).status,400,'no duplicates');
  assert.equal((await api('POST','/vehicle/import-history',{date:day(-400)})).status,400);
  v=(await api('POST','/vehicle/import-history',{date:day(-10),km:108900})).data;
  assert.match(v.entries.find(e=>e.date===day(-10)).notes,/verspätet/);

  // ----- Dateibrowser -----
  let r=await api('POST','/mgu/browse',{path:'/var/log/oap'});
  assert.equal(r.status,200);assert.equal(r.data.entries.length,3);
  assert.equal((await api('POST','/mgu/browse',{path:'/etc/shadow'})).status,400,'any path goes to the MGU; the agent decides (here: not a directory)');
  assert.equal((await api('POST','/mgu/browse',{path:'/var/log/../../etc'})).status,400);
  r=await api('POST','/mgu/search',{root:'/var/log',term:'app'});
  assert.deepEqual(r.data.results,['/var/log/oap/app.log','/var/log/oap/app.log.1']);
  assert.equal((await api('POST','/mgu/search',{root:'/var/log',term:'a'})).status,400);
  r=await api('POST','/mgu/fetch',{path:'/usr/lib/oap-mainapp/dsp.conf'});
  assert.equal(r.data.file.kind,'mgu');assert.equal(r.data.duplicate,false);
  assert.equal((await api('POST','/mgu/fetch',{path:'/usr/lib/oap-mainapp/dsp.conf'})).data.duplicate,true,'same content is not stored twice');
  const dl=await fetch(base+'/api/v1/files/'+r.data.file.id+'/download',{headers:owner});assert.equal(await dl.text(),'gain=3\n');
  assert.equal((await api('DELETE','/files/'+r.data.file.id)).status,200);
  assert.equal((await api('GET','/files')).data.files.length,0);
  // Manuell als Log speichern.
  r=await api('POST','/mgu/fetch',{path:'/var/log/oap/app.log.1',kind:'log'});
  assert.equal(r.data.file.kind,'log');
  let found=(await api('GET','/found-logs')).data;
  assert.equal(found.found[0].status,'saved');assert.equal(found.found[0].foundBy,'manual');

  // ----- Von Claude gefundene Logs -----
  const job=server.jobFor('list',{path:'/var/log/oap'},null,'Logs suchen','claude');
  await server.runJob(job);
  found=(await api('GET','/found-logs')).data;
  const appLog=found.found.find(f=>f.path==='/var/log/oap/app.log');
  assert.equal(appLog.status,'new','manual mode: only listed');assert.equal(appLog.foundBy,'claude');
  assert.ok(!calls.some(c=>c==='/v1/files/read /var/log/oap/app.log'),'nothing fetched without the owner');
  const local=server.jobFor('list',{path:'/usr/lib/oap-mainapp'},null,'eigener Auftrag');
  await server.runJob(local);
  assert.equal((await api('GET','/found-logs')).data.found.length,2,'only Claude results are collected');

  found=(await api('POST','/found-logs/'+appLog.id+'/save')).data;
  assert.equal(found.found.find(f=>f.id===appLog.id).status,'saved');

  // Automatisch: neue Funde werden direkt geholt, auch aus Claudes Suchergebnissen.
  await api('POST','/found-logs/settings',{auto:true});
  files['/var/log/oap/new.log']='fresh\n';files['/var/log/oap/crash.txt']='trace\n';
  await server.runJob(server.jobFor('list',{path:'/var/log/oap'},null,'nochmal','claude'));
  await server.runJob(server.jobFor('console',{command:"find /var/log -iname '*crash*'"},null,'suchen','claude'));
  for(let i=0;i<50&&(await api('GET','/found-logs')).data.found.some(f=>['queued','saving'].includes(f.status));i++)await new Promise(r=>setTimeout(r,40));
  found=(await api('GET','/found-logs')).data;
  assert.equal(found.found.find(f=>f.path==='/var/log/oap/new.log').status,'saved');
  assert.equal(found.found.find(f=>f.path==='/var/log/oap/crash.txt').status,'saved');
  const lib=(await api('GET','/files')).data.files;
  assert.ok(lib.some(f=>f.mguPath==='/var/log/oap/new.log'&&f.kind==='log'));
  assert.ok(!found.found.some(f=>f.path==='/etc/passwd'));
  // Ignorierte Logs bleiben ignoriert.
  const ign=found.found.find(f=>f.path==='/var/log/oap/app.log.1');
  assert.equal((await api('POST','/found-logs/'+ign.id+'/ignore')).data.found.find(f=>f.id===ign.id).status,'ignored');

  // ----- Dokumenten-Browser -----
  // Ordnerinhalt zu den Logs (nur Dateien, keine Unterordner).
  r=await api('POST','/mgu/logs/add',{path:'/usr/lib/oap-mainapp',kind:'directory'});
  assert.equal(r.status,200);assert.equal(r.data.added,1);assert.deepEqual(r.data.failed,[]);
  assert.ok((await api('GET','/files')).data.files.some(f=>f.mguPath==='/usr/lib/oap-mainapp/dsp.conf'&&f.kind==='log'),'folder content lands in the logs');
  r=await api('POST','/mgu/logs/add',{path:'/usr/lib/oap-mainapp/dsp.conf',kind:'file'});
  assert.equal(r.data.duplicates,1,'unchanged file is not stored twice');
  // Favoriten für Dateien und Ordner.
  let fav=(await api('POST','/mgu/favorites',{name:'dsp',path:'/usr/lib/oap-mainapp/dsp.conf',kind:'file'})).data.favorites;
  assert.equal(fav.find(f=>f.name==='dsp').kind,'file');
  assert.equal((await api('POST','/mgu/favorites',{name:'nochmal',path:'/usr/lib/oap-mainapp/dsp.conf',kind:'file'})).status,409);
  // Hochladen in einen Ordner der MGU (über den Agenten in base64-Stücken).
  const payload=Buffer.from(Array.from({length:25000},(_,i)=>i%251));
  const up=async(q,body)=>{const x=await fetch(base+'/api/v1/mgu/upload?'+q,{method:'POST',headers:{authorization:owner.authorization},body});return {status:x.status,data:await x.json()};};
  r=await up('dir=%2Fusr%2Flib%2Foap-mainapp&name=new.bin',payload);
  assert.equal(r.status,201,JSON.stringify(r.data));assert.equal(r.data.bytes,payload.length);
  assert.equal(Buffer.from(files['/usr/lib/oap-mainapp/new.bin'],'latin1').equals(payload),true,'bytes arrive unchanged in three chunks');
  assert.ok(!Object.keys(files).some(f=>f.includes('.upload-')),'temporary file renamed');
  assert.equal((await up('dir=%2Fusr%2Flib%2Foap-mainapp&name=new.bin',payload)).status,409,'no silent overwrite');
  assert.equal((await up('dir=%2Fusr%2Flib%2Foap-mainapp&name=new.bin&overwrite=1',Buffer.from('x'))).status,201);
  assert.equal(files['/usr/lib/oap-mainapp/new.bin'],'x');
  assert.equal((await up('dir=%2Fusr%2Flib%2Foap-mainapp&name=..%2Fevil',Buffer.from('x'))).status,400,'no path in the name');
  assert.equal((await up('dir=%2Fproc&name=x',Buffer.from('x'))).status,400,'virtual file systems are blocked');
  assert.equal((await up('dir=%2Fnowhere%2Fdir&name=x',Buffer.from('x'))).status,400,'missing folder');
  // Löschen: Systemordner gesperrt, erst nach 10 s Wartezeit und mit Bestätigung.
  assert.equal((await api('POST','/mgu/delete/prepare',{path:'/usr/lib',kind:'directory'})).status,400);
  assert.equal((await api('POST','/mgu/delete/prepare',{path:'/etc',kind:'file'})).status,400);
  const ticket=(await api('POST','/mgu/delete/prepare',{path:'/usr/lib/oap-mainapp/dsp.conf',kind:'file'})).data;
  assert.equal(ticket.waitMs,10000);
  assert.equal((await api('POST','/mgu/delete',{ticket:ticket.ticket,confirm:true})).status,425,'too early');
  assert.ok(files['/usr/lib/oap-mainapp/dsp.conf']!==undefined);
  await new Promise(r=>setTimeout(r,10100));
  assert.equal((await api('POST','/mgu/delete',{ticket:ticket.ticket})).status,400,'second confirmation missing');
  r=await api('POST','/mgu/delete',{ticket:ticket.ticket,confirm:true});
  assert.equal(r.status,200);assert.equal(files['/usr/lib/oap-mainapp/dsp.conf'],undefined);
  assert.ok(!(await api('GET','/mgu/favorites')).data.favorites.some(f=>f.path==='/usr/lib/oap-mainapp/dsp.conf'),'favourite of a deleted file goes');
  assert.equal((await api('POST','/mgu/delete',{ticket:ticket.ticket,confirm:true})).status,404,'a ticket works once');

  // ----- Menüleiste: Reihenfolge anpassbar, auf dem Pi gespeichert -----
  let tabs=(await api('GET','/ui/tabs')).data;
  assert.deepEqual(tabs.main,['console','vehicle','stats','faults','jobs']);assert.equal(tabs.custom,false);
  tabs=(await api('POST','/ui/tabs',{main:['chat','faults','stats'],extra:['console','vehicle','jobs','diag','files','system']})).data;
  assert.deepEqual(tabs.main,['chat','faults','stats']);assert.equal(tabs.custom,true);
  assert.deepEqual((await api('GET','/ui/tabs')).data.extra,['console','vehicle','jobs','diag','files','system']);
  assert.equal((await api('POST','/ui/tabs',{main:['chat','chat'],extra:['console','vehicle','jobs','diag','files','system','stats']})).status,400,'each tab once');
  assert.equal((await api('POST','/ui/tabs',{main:['chat'],extra:['console','vehicle','jobs','diag','files','system','stats']})).status,400,'none missing');
  assert.equal((await api('POST','/ui/tabs',{main:[],extra:['chat','faults','stats','console','vehicle','jobs','diag','files','system']})).status,400,'bar not empty');
  assert.equal((await api('POST','/ui/tabs',{main:['chat','faults','stats','evil'],extra:['console','vehicle','jobs','diag','files']})).status,400,'unknown tab');
  assert.equal((await api('POST','/ui/tabs',{reset:true})).data.custom,false);

  // ----- Oberfläche -----
  const html=fs.readFileSync(path.join(__dirname,'../public/index.html'),'utf8'),js=fs.readFileSync(path.join(__dirname,'../public/app.js'),'utf8');
  for(const id of ['vehicle','bmwNextService','maintenanceSettings','toggleServiceHistory','mileageKm','addMileage','dueList','serviceForm','serviceEntries','itemForm','mguRoots','mguListing','mguSearchTerm','foundLogs','foundLogsAuto','libraryList','librarySearch','mguUpload','mguFolderLogs','mguFolderFavorite','docViewer','docViewerBody','tabOrderList','tabOrderReset'])
   assert.match(html,new RegExp('id="'+id+'"'),'Missing UI element: '+id);
  assert.match(html,/<section id="diag"[\s\S]*?id="vehicleTelemetry"[\s\S]*?<\/section>/);
  assert.equal((html.match(/class="segmented axis-toggle"/g)||[]).length,2,'km/time axis toggles');
  assert.match(html,/data-axis="time"/);assert.match(html,/data-axis="km"/);
  {const src=js.match(/function tripAxis\([\s\S]*?\n}\n/)[0];
   const make=mode=>new Function('statsAxis','fmtNum','tr',src+'return tripAxis;')(mode,(v,d=0)=>v.toFixed(d),x=>x);
   const t0=1e6,sp=[[t0,1800000,60],[t0+1800000,1800000,120]];
   const km=make('km')(t0,t0+3600000,sp,3);
   assert.equal(km.mode,'km');assert.ok(Math.abs(km.xMax-90)<1e-9);assert.ok(Math.abs(km.x(t0+1800000)-30)<1e-9);assert.ok(Math.abs(km.x(t0+2700000)-60)<1e-9);
   const tm=make('time')(t0,t0+3600000,sp,3);assert.equal(tm.mode,'time');assert.equal(tm.xMax,60);assert.equal(tm.x(t0+600000),10);
   assert.ok(km.ticks.steps.includes(10)&&km.ticks.fmt(10,10)==='10 km'&&km.ticks.fmt(0.5,0.5)==='0.5 km');
   assert.equal(tm.ticks.fmt(15,5),'15 min');assert.equal(make('time')(t0,t0+3*3600000,sp,3).ticks.fmt(90,30),'1:30 h');
   assert.match(js,/xTicks:axis\.ticks/);
   assert.equal(make('km')(t0,t0+3600000,[],3).mode,'time','fallback without speed');}
  assert.match(js,/\/vehicle\/entries/);assert.match(js,/\/mgu\/browse/);assert.match(js,/\/found-logs/);
  console.log('BMW AI vehicle/files tests passed: service intervals, manual due values, mileage plausibility, vehicle mileage, file browser, dedupe, found logs manual/auto.');
 }finally{
  await new Promise(r=>srv.close(r));await new Promise(r=>mgu.close(r));fs.rmSync(temp,{recursive:true,force:true});
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
