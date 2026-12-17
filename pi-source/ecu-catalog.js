'use strict';
// Steuergeräte-Funktionen (SG_FUNKTIONEN der SGBDs): zu einer Kennung (DID) Name, Einheit, Datentyp
// und Umrechnung; das Fahrzeug liefert nur die Rohbytes. Eingebaut für alle identifizierbaren Varianten
// (tools/build_ecu_functions.py), optional ergänzt um eine eigene 03_Diagnosefunktionen.csv.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');

// PRG-Basisvariante -> Diagnoseadresse laut SVT des G21 (siehe ECU_NAMES im Server).
const PRG_ADDRESS={ACSM5:0x01,ICAM2:0x06,SCR03:0x0B,HKFM_G11:0x0D,D83BX7C0:0x12,GSZFBCE:0x18,DSC_G20:0x29,USS_G05:0x2C,
  EPS_G01:0x30,RAM01:0x37,VIP_G05:0x39,BDC_G05:0x40,FLM02_L:0x43,FLM02_R:0x44,PCU48:0x54,PCU48_2:0x54,SGE48V:0x55,
  FZD_G11:0x56,KAFAS04:0x5D,GWS_G05:0x5E,GWS_G05B:0x5E,GWS_G05K:0x5E,KOMBSP18:0x60,ATM02:0x61,ZBE7:0x67,IHKA_G05:0x78,ZGW_SP18:0x10};
// Every other variant: its unique address from the EDIABAS identification table (T_GRTB).
const VARIANT_ADDRESS=(()=>{const out={};for(const [address,indexes] of Object.entries(require('./sgbd-index.json').entries))
  for(const variant of Object.values(indexes))out[variant]=parseInt(address,16);return out;})();
const HEADER=['Datei','ARG','ID','RESULTNAME','INFO','EINHEIT','LABEL','L/H','DATENTYP','NAME','MUL','DIV','ADD','SG_ADR','SERVICE','ARG_TABELLE','RES_TABELLE','Funktionskategorie'];
const MAX_ROWS=20000;

function parseCsv(text){
  const rows=[];let row=[],field='',quoted=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(quoted){
      if(c==='"'){if(text[i+1]==='"'){field+='"';i++;}else quoted=false;}
      else field+=c;
    }else if(c==='"')quoted=true;
    else if(c===','){row.push(field);field='';}
    else if(c==='\n'||c==='\r'){
      if(c==='\r'&&text[i+1]==='\n')i++;
      row.push(field);field='';
      if(row.length>1||row[0]!=='')rows.push(row);
      row=[];
      if(rows.length>MAX_ROWS+1)throw Error('Zu viele Zeilen');
    }else field+=c;
  }
  if(field!==''||row.length){row.push(field);rows.push(row);}
  return rows;
}
const splitServices=v=>[...new Set(String(v||'').split(/[;,]/).map(s=>s.trim().toUpperCase()).filter(s=>s&&s!=='-'))];
const dash=v=>v===undefined||v===null||v===''||v==='-'?null:v;
// '-' means no scaling: keep it null (Number(null) would be 0 and zero every value).
const num=v=>{const d=dash(v);if(d===null)return null;const n=Number(d);return Number.isFinite(n)?n:null;};
const baseOf=file=>String(file).replace(/\.(prg|grp)$/i,'').toUpperCase();

/** CSV-Text -> normalisierte Funktionsliste. Wirft bei falschem Format. */
function convert(text){
  if(typeof text!=='string'||text.length>16*1024*1024)throw Error('CSV fehlt oder ist zu groß');
  const rows=parseCsv(text.replace(/^﻿/,''));
  const head=rows.shift()||[];
  if(HEADER.some((h,i)=>head[i]!==h))throw Error('Unerwartete Spalten: erwartet wird 03_Diagnosefunktionen.csv aus der PRG-Analyse');
  const out=[];
  for(const r of rows){
    if(r.length<HEADER.length)continue;
    const id=/^0x[0-9a-fA-F]{1,4}$/.test(r[2])?parseInt(r[2],16):null;
    if(id===null)continue;
    const base=baseOf(r[0]);
    out.push({file:base,ecu:PRG_ADDRESS[base]??VARIANT_ADDRESS[base]??null,name:r[1],id,result:dash(r[3]),info:dash(r[4]),unit:dash(r[5]),
      order:/^low$/i.test(r[7])?'low':'high',type:dash(r[8]),mul:num(r[10]),div:num(r[11]),add:num(r[12]),
      services:splitServices(r[14]),resTable:dash(r[16]),category:dash(r[17])});
  }
  if(!out.length)throw Error('Keine Kennungen gefunden');
  return {importedAt:new Date().toISOString(),count:out.length,files:[...new Set(out.map(f=>f.file))].sort(),functions:out};
}

/** Volltextsuche über Name, Info, Ergebnis und Kennung; ecu/file/service grenzen ein. */
function search(cat,{q='',ecu=null,file=null,service=null,limit=40}={}){
  if(!cat)return [];
  const words=String(q).toLowerCase().split(/\s+/).filter(Boolean).slice(0,6);
  const idMatch=/^(?:0x)?([0-9a-f]{4})$/i.exec(String(q).trim());
  return cat.functions.filter(f=>(ecu===null||f.ecu===ecu)&&(!file||f.file===String(file).toUpperCase())&&(!service||f.services.includes(service))&&
    (idMatch?f.id===parseInt(idMatch[1],16):words.every(w=>[f.name,f.info,f.result,f.file,f.unit].some(x=>String(x||'').toLowerCase().includes(w)))))
    .slice(0,Math.min(200,Math.max(1,limit))).map(view);
}
const hex4=n=>'0x'+n.toString(16).toUpperCase().padStart(4,'0');
const view=f=>({file:f.file,ecu:f.ecu===null?null:'0x'+f.ecu.toString(16).toUpperCase().padStart(2,'0'),did:hex4(f.id),name:f.name,info:f.info,unit:f.unit,
  type:f.type,scale:f.mul!==null||f.div!==null||f.add!==null?{mul:f.mul??1,div:f.div??1,add:f.add??0}:null,services:f.services,
  structured:!!f.resTable,category:f.category});

const SIZES={'unsigned char':[1,false],'signed char':[1,true],'unsigned int':[2,false],'signed int':[2,true],'unsigned long':[4,false],'signed long':[4,true],
  'motorola unsigned int':[2,false],'motorola signed int':[2,true],'motorola unsigned long':[4,false],'motorola signed long':[4,true],
  'intel unsigned int':[2,false],'intel signed int':[2,true],'intel unsigned long':[4,false],'intel signed long':[4,true]};
/** Wert aus den Antwortbytes (nach 62 DID DID). Nur einfache Zahlen; alles andere bleibt roh. */
function decode(f,bytes){
  if(!f)return null;
  const t=String(f.type||'').toLowerCase().trim(),size=SIZES[t];
  if(/^string(\[\d+\])?$/.test(t)&&!f.resTable)return {name:f.name,info:f.info,unit:f.unit,raw:false,value:Buffer.from(bytes).toString('latin1').replace(/\0+$/,'')};
  if(/^(motorola |intel )?float$/.test(t)&&!f.resTable&&bytes.length>=4){
    const b=Buffer.from(bytes.slice(0,4)),v=/^intel/.test(t)||f.order==='low'?b.readFloatLE(0):b.readFloatBE(0);
    return {name:f.name,info:f.info,unit:f.unit,raw:false,rawValue:v,value:Math.round((v*(f.mul??1)/((f.div??1)||1)+(f.add??0))*1e6)/1e6,extraBytes:bytes.length-4};
  }
  if(!size||f.resTable)return {name:f.name,info:f.info,unit:f.unit,raw:true,note:f.resTable?'Strukturierte Antwort ('+f.resTable+'): nur Rohbytes':'Datentyp '+(f.type||'unbekannt')+': nur Rohbytes'};
  const [n,signed]=size;
  if(bytes.length<n)return {name:f.name,unit:f.unit,raw:true,note:'Antwort zu kurz für '+f.type};
  const little=f.order==='low'||/^intel/.test(t);
  let v=0;
  for(let i=0;i<n;i++)v=v*256+bytes[little?n-1-i:i];
  if(signed&&v>=2**(8*n-1))v-=2**(8*n);
  const value=v*(f.mul??1)/((f.div??1)||1)+(f.add??0);
  return {name:f.name,info:f.info,unit:f.unit,raw:false,rawValue:v,value:Math.round(value*1e6)/1e6,
    scale:{mul:f.mul??1,div:f.div??1,add:f.add??0},extraBytes:bytes.length-n};
}
/** Passende Definition zu Adresse und DID (bevorzugt Lesekennungen). */
function lookup(cat,ecu,id){
  if(!cat)return null;
  const hits=cat.functions.filter(f=>f.id===id&&(f.ecu===ecu||f.ecu===null));
  return hits.find(f=>f.ecu===ecu&&f.services.includes('22'))||hits.find(f=>f.ecu===ecu)||null;
}
// ----- Eingebaute Liste -----
// Zu groß für eine Paketdatei (Updater: max. 2 MiB): Release-Builds pinnen ihren SHA-256 hier, der Pi lädt
// die Datei einmal aus dem signierten Update-Kanal und prüft sie vor jedem Laden.
const PINNED_FUNCTIONS=null;
const BUILTIN_CACHE='ecu-functions.json.xz',BUILTIN_MAX=8*1024*1024;
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
let builtinFile=path.join(__dirname,'ecu-functions.json.xz'),builtinCache=null,builtinFetching=null;
function builtin(){
  if(builtinCache)return builtinCache;
  try{
    const packed=fs.readFileSync(builtinFile);
    if(PINNED_FUNCTIONS&&sha(packed)!==PINNED_FUNCTIONS.sha256)throw Error('Funktionsliste Prüfsumme ungültig');
    const raw=require('node:child_process').execFileSync('python3',['-I','-c',
      'import sys,lzma;sys.stdout.buffer.write(lzma.decompress(sys.stdin.buffer.read(),memlimit=134217728))'],
      {input:packed,maxBuffer:64*1024*1024,timeout:30000});
    const data=JSON.parse(raw),byVariant=new Map();
    for(const [variant,rows] of Object.entries(data.variants)){
      const ecu=PRG_ADDRESS[variant]??VARIANT_ADDRESS[variant]??null;
      byVariant.set(variant,rows.map(r=>({file:variant,ecu,name:r[0],id:r[1],result:r[2],info:r[3],unit:r[4],order:r[5],type:r[6],
        mul:r[7],div:r[8],add:r[9],services:r[10],resTable:r[11],category:r[12]})));
    }
    return builtinCache={byVariant};
  }catch(e){return null;}
}
function builtinState(){return builtinCache?'ready':builtinFetching?'downloading':PINNED_FUNCTIONS?'missing':'bundled';}
// Geprüfte Kopie nutzen, sonst herunterladen. Wirft nie; liefert den Zustand.
async function ensure(dir,base){
  if(!PINNED_FUNCTIONS)return builtinState();
  const target=path.join(dir,BUILTIN_CACHE);
  try{if(sha(fs.readFileSync(target))===PINNED_FUNCTIONS.sha256){builtinFile=target;return 'ready';}}catch(e){}
  if(builtinFetching)return builtinFetching;
  builtinFetching=(async()=>{
    try{
      const r=await fetch(base+PINNED_FUNCTIONS.file,{redirect:'error',signal:AbortSignal.timeout(120000)});
      if(!r.ok)throw Error('HTTP '+r.status);
      const data=Buffer.from(await r.arrayBuffer());
      if(data.length>BUILTIN_MAX||sha(data)!==PINNED_FUNCTIONS.sha256)throw Error('Prüfsumme oder Größe ungültig');
      const temp=target+'.'+process.pid+'.tmp';
      fs.writeFileSync(temp,data,{mode:0o600});fs.renameSync(temp,target);
      builtinFile=target;builtinCache=null;
      return 'ready';
    }catch(e){return 'missing';}
    finally{builtinFetching=null;}
  })();
  return builtinFetching;
}
/** Ältere Importe: '-' wurde zu 0 (Teiler 0 gibt es nie) und Dienste nur an ';' getrennt. */
function repair(cat){
  if(!cat||!Array.isArray(cat.functions))return cat;
  for(const f of cat.functions){
    if(f.div===0){f.div=null;if(f.mul===0)f.mul=null;if(f.add===0)f.add=null;}
    if(Array.isArray(f.services))f.services=splitServices(f.services.join(';'));
  }
  return cat;
}
/** Eigener Import plus eingebaute Funktionen der Varianten dieses Fahrzeugs; eigene Dateien haben Vorrang. */
function combine(own,variants){
  const b=builtin(),ownFiles=new Set(own?own.files:[]);
  const picked=b?[...new Set(variants)].filter(v=>b.byVariant.has(v)&&!ownFiles.has(v)).sort():[];
  if(!own&&!picked.length)return null;
  const functions=(own?own.functions:[]).concat(...picked.map(v=>b.byVariant.get(v)));
  return {importedAt:own?own.importedAt:null,count:functions.length,files:[...ownFiles,...picked].sort(),functions,builtinVariants:picked};
}

const hexBytes=s=>String(s||'').trim().split(/\s+/).filter(Boolean).map(b=>parseInt(b,16));

module.exports={convert,search,decode,lookup,hexBytes,PRG_ADDRESS,parseCsv,builtin,builtinState,ensure,repair,combine};
