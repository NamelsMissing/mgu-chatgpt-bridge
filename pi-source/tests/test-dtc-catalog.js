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
