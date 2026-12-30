import {test} from 'node:test';
import assert from 'node:assert/strict';
import {start,act,update,view,green,approach,exit,booth,stop} from '../game/parking.js';

function until(s,test,dt=.05,input={},cfg={}){
 for(let f=0;f<Math.ceil(25/dt)&&!test(s);f++){
  update(s,dt,input,cfg);
  assert.ok(s.walk<=approach(s)-5.249);
  assert.ok(s.walk<=stop||green(s));
  assert.ok(Math.abs(s.x)<=.46);
  assert.ok(view(s).actions.length<=3);
 }
 assert.ok(test(s),'Bloqué à '+s.mode);
}
function visit(dt=.05,thanks=true){
 const s=start();
 act(s,'guide');until(s,s=>s.mode==='thanks',dt);
 assert.equal(s.walk,stop);assert.equal(s.speed,0);
 act(s,thanks?0:1);act(s,0);
 until(s,s=>s.mode==='options',dt);
 assert.equal(s.walk,booth);assert.equal(s.speed,0);
 return s;
}
function depart(s){
 until(s,s=>s.step===4);
 act(s,'guide');until(s,s=>s.done);
 assert.equal(s.walk,exit);assert.equal(s.gate,1);
 return s.result;
}
test('M02 · siège et vitre à trois cadences, avec reprise en cours de réglage',()=>{
 for(const dt of [.1,1/30,1/60]){
  let s=visit(dt);
  act(s,0);act(s,0);
  update(s,.1);s=JSON.parse(JSON.stringify(s));
  until(s,s=>s.mode==='grab',dt);
  assert.equal(s.seat,1);assert.equal(s.x,-.32);
  act(s,0);
  const r=depart(s);
  assert.equal(r.route,'seat');assert.deepEqual(r.objectives,[true,true,true]);
 }
});
test('M02 · Bulle bloque la pince. Un raté laisse le voisin rendre le ticket',()=>{
 for(const aid of [true,false]){
  const s=visit(.1,aid);act(s,1);
  until(s,s=>view(s).gauge.value<.1);
  if(aid)act(s,'radio');
  act(s,0);
  const r=depart(s);
  assert.equal(r.route,aid?'clip':'return');assert.equal(r.evidence,0);
  assert.equal(r.incidents,aid?0:1);assert.equal(r.objectives[0],aid);
 }
});
test('M02 · montant et angle du reflet protègent ensemble, y compris sous filature',()=>{
 for(const masked of [true,false])for(const aligned of [true,false]){
  const s=visit();s.heat=4;act(s,2);
  if(masked)act(s,1);
  until(s,s=>{
   const g=view(s).gauge;
   return aligned?(g.value>=g.lo&&g.value<=g.hi):g.value<g.lo;
  });
  act(s,0);const r=depart(s);
  assert.equal(r.route,'arm');assert.equal(r.evidence,masked&&aligned?0:2);
 }
});
test('M02 · conduite manuelle, freinage, balais et accrochage récupérable',()=>{
 const s=start();act(s,1);act(s,'guide');
 until(s,s=>s.clock>1,.03,{x:1,y:1});assert.equal(s.guide,false);assert.ok(s.wet>0);
 until(s,s=>s.speed===0);act(s,1);
 until(s,s=>s.mode==='thanks',.03,{x:1,y:1});
 assert.equal(s.incidents,1);assert.equal(s.wet,0);
 act(s,0);act(s,'brace');
 until(s,s=>s.mode==='options',.1,{x:-1,y:1});
 assert.equal(s.incidents,1);assert.equal(s.walk,booth);
 act(s,2);act(s,2);act(s,1);act(s,2);
 assert.equal(s.mode,'options');
});
