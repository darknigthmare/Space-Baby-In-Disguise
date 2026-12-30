import test from 'node:test';
import assert from 'node:assert/strict';
import {act,start,update,view,free,weight,target} from '../game/market.js';
function join(s,key,dt=.05){
 assert.equal(target(s),key);
 act(s,'guide');
 assert.ok(s.guide);
 for(let i=0;s.guide&&i<1200;i++){
  update(s,dt);
  assert.ok(free(s.x,s.z),key+' '+[s.x,s.z]);
 }
 assert.ok(!s.guide);
 assert.notEqual(view(s).actions[0],'Me guider');
}
function ready(route,sides=[0,1,0],dt=.05){
 const s=start();
 for(const [i,key] of ['cups','fruit','flags'].entries()){
  join(s,key,dt);act(s,sides[i]);
 }
 join(s,'milk',dt);act(s,route);
 return s;
}
function pay(s){
 join(s,'scale');act(s,0);
 if(s.route==='scale'){act(s,1);act(s,0)}
 assert.deepEqual(view(s).actions,['Prendre le ticket']);
 act(s,0);assert.ok(s.done);return s.result;
}
test('Courses · le chargement déporte le chariot, les appuis le stabilisent',()=>{
 const s=start(),x=s.x;
 s.cart=[1,1,1];update(s,.2,{y:1});
 assert.ok(s.x>x);assert.deepEqual(weight(s),[0,4]);
 const p=s.x;act(s,'brace');update(s,.2,{y:1});assert.equal(s.x,p);
 for(let i=0;i<60;i++)update(s,.1,{y:1});
 assert.ok(s.z>4&&free(s.x,s.z));
});
test('Nora · bonne base, chute filmée ou protégée par une alliée',()=>{
 for(const mask of [0,1,2]){
  const s=ready(0);
  if(mask===2)act(s,'radio');
  if(mask!==0)act(s,2);
  assert.equal(s.evidence,mask===1?2:0);
  act(s,0);act(s,1);act(s,0);
  const out=pay(s);
  assert.equal(out.route,'nora');
  assert.deepEqual(out.objectives,[true,mask!==1,mask===0]);
 }
});
test('Réserve · entrée réelle, mauvais geste, aide de Zia et deux fenêtres valides',()=>{
 const s=ready(1,[1,0,1],.017);join(s,'cold',.017);
 const before=view(s).gauge;s.clock=3*Math.PI/2/1.9;act(s,0);
 assert.equal(s.incidents,1);assert.equal(s.evidence,0);
 act(s,'radio');assert.ok(view(s).gauge.hi>before.hi);
 for(let i=0;i<2;i++){
  for(let n=0;n<200;n++){
   update(s,.047);
   const {value,lo,hi}=view(s).gauge;
   if(value>=lo&&value<=hi){act(s,0);break}
  }
 }
 assert.equal(pay(s).route,'cold');
});
test('Caisse · la banane est payée avant le ticket, la filature rend le coupon risqué',()=>{
 for(const heat of [0,2,6]){
  const s=ready(2,[1,1,1],.1);
  s.heat=heat;join(s,'scale');
  act(s,0);act(s,0);assert.equal(s.evidence,heat?2:0);
  assert.equal(s.level,1);act(s,1);assert.equal(s.level,2);
  act(s,0);assert.ok(!s.done);act(s,0);
  assert.ok(s.done);assert.deepEqual(s.result.objectives,[false,!heat,false]);
 }
});
test('Chariot · reprise en milieu de trajet et interruption par commande manuelle',()=>{
 const s=ready(2);act(s,'guide');update(s,.1);
 const clone=JSON.parse(JSON.stringify(s));
 update(s,.05,{x:-.4});assert.equal(s.guide,null);
 assert.ok(clone.guide);
 for(let n=0;clone.guide&&n<500;n++)update(clone,.05);
 assert.equal(view(clone).actions[0],'Scanner le lot');
});
