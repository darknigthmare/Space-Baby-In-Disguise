import {test} from 'node:test';
import assert from 'node:assert/strict';
import {missions,ids,restored,complete,totals,heat,question,stage,nextOf} from '../game/campaign.js';
const play=(b,id,i=0,t=42,e=2)=>complete(b,id,{route:Object.keys(missions[id].routes)[i],objectives:[i===0,i===1,i===2],evidence:e},t);
test('migration des anciens scores, sans créer de défi ou de preuve',()=>{
 const b=restored(null,{gift:18,wave:40,chaos:4});assert.deepEqual(totals(b),{count:1,routes:2,stars:0});assert.equal(heat(b),0);
 assert.deepEqual(restored({cases:['parking','parking','absent']} ).cases,['parking']);
});
test('les preuves suivent les lieux et survivent à la reprise',()=>{
 const b=restored();play(b,'parking');play(b,'parking',0,48);play(b,'parking',1,30,0);
 assert.equal(stage(heat(b)),'Filature');
 play(b,'office');assert.equal(stage(heat(b)),'Mise à l’épreuve');
 play(b,'market');const c=restored(JSON.parse(JSON.stringify(b)));
 assert.equal(stage(heat(c)),'Entretien FBI');
 assert.equal(question(c,'market',0),false);assert.equal(c.missed,1);assert.equal(heat(c),6);
 assert.ok(question(c,'market',2));assert.equal(heat(c),4);assert.ok(!question(c,'market',2));
 assert.ok(question(c,'office',0));assert.ok(question(c,'parking',1));assert.equal(heat(c),0);
});
test('toutes les approches et neuf défis, records conservés par voie',()=>{
 const b=restored();
 for(const id of ids)for(let i=0;i<Object.keys(missions[id].routes).length;i++)play(b,id,i);
 play(b,'office',0,39);play(b,'office',0,60);
 assert.deepEqual(totals(b),{count:3,stars:9,routes:10});
 assert.equal(b.visits.office.best.gift,39);assert.equal(nextOf('parking'),'office');assert.equal(nextOf('market'),undefined);
});
