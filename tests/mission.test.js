import {test} from 'node:test';
import assert from 'node:assert/strict';
import {startState,brew,ready,bearing,extend,objective,free,route,update,social,choose,lock,tune} from '../game/mission.js';

function fresh(){
 const s=startState();Object.assign(s,{x:-.75,z:3.25,yaw:0});
 for(const i of [0,1]){brew(s,i);update(s,1.8,0,0,false);brew(s,i)}
 assert.ok(ready(s));return s;
}
function at(id,s){return bearing(Object.assign(s,{x:.5,z:-4.25}),id).close}
test('à distance le service est bloqué et le coude filmé',()=>{
 const s=startState();brew(s,1);assert.equal(s.pour,-1);extend(s,1);
 assert.ok(s.badge&&s.evidence);
 const other=startState();other.x=4.5;other.z=2.15;other.yaw=Math.PI/2;
 extend(other,0);assert.ok(other.badge&&!other.evidence);
});
test('un débordement laisse une trace, le service reste disponible',()=>{
 const s=fresh();brew(s,0);update(s,3,0,0,false);
 assert.equal(s.coffee[0],0);assert.equal(s.spill,1);assert.ok(!s.evidence);
 brew(s,0);update(s,1.8,0,0,false);brew(s,0);
 assert.ok(ready(s));assert.equal(s.stains.length,1);
});
test('la stabilité et les appuis protègent des accélérations',()=>{
 const s=fresh();s.stable=true;update(s,2,4,0,false);assert.ok(ready(s));
 s.stable=false;s.brace[0]=true;update(s,2,4,0,false);
 assert.ok(s.coffee[0]&&s.coffee[1]===0);
});
test('les murs et la porte ne se traversent pas',()=>{
 const blocks=[[-1.85,1.85,1.2,2.4],[-8,-1.4,-3.04,-2.96],[1.4,8,-3.04,-2.96]];
 assert.ok(!free(0,-3,blocks,false));assert.ok(free(0,-3,blocks,true));
 assert.ok(!free(.1,2.3,blocks,true));assert.ok(!free(4,-3,blocks,true));
 const s=fresh();const pts=route(s,blocks);assert.ok(pts.length>12);
 assert.ok(pts.every(([x,z])=>free(x,z,blocks,false)));
});
test('Piko doit répondre, puis le rôle arbitre le chevauchement micro/projecteur',()=>{
 const s=fresh();s.x=2.75;s.z=1.5;
 social(s,'wave');assert.equal(s.role,'');
 social(s,'call');social(s,'wave');assert.equal(s.role,'wave');
 s.badge=s.door=true;assert.ok(at('lens',s)&&at('mic',s));assert.equal(objective(s)[0],'mic');
 lock(s,true);assert.equal(s.step,0);
 choose(s,'mic',1);assert.equal(s.tries,1);
 for(const i of [0,1,2])choose(s,'mic',i);
 assert.ok(s.done);
});
test('le témoignage de Lane peut conserver ou classer une vidéo, sans empêcher la suite',()=>{
 for(const option of [0,1,2]){
  const s=fresh();s.x=2.75;s.z=1.5;social(s,'gift');s.badge=s.door=s.evidence=true;
  s.x=-1;s.z=-4;assert.equal(objective(s)[0],'lane');
  choose(s,'lane',option);assert.equal(s.cleared,option===0);
  assert.equal(objective(s)[0],'lens');assert.ok(at('mic',s)&&at('lens',s));
  choose(s,'mic',0);assert.equal(s.step,0);
  for(const n of [.67,.33,.57]){s.clock=Math.acos(1-2*n)/2.2;lock(s,false)}
  assert.ok(s.done);
 }
});
test('le câble cyan est obligatoire, la tolérance est élargie en mode assisté',()=>{
 const s=fresh();s.x=2.75;s.z=1.5;social(s,'help');s.badge=s.door=true;s.x=-3.5;s.z=-4.5;
 choose(s,'cable',0);assert.equal(s.cable,false);choose(s,'cable',1);assert.equal(s.cable,true);
 assert.ok(tune(s,true).hi>tune(s,false).hi);
 s.x=1;for(const n of [.29,.7]){s.clock=Math.acos(1-2*n)/1.18;lock(s,true)}
 assert.ok(s.done);
});

test('un deuxième geste filmé relance une affaire classée',()=>{
 const s=fresh();
 extend(s,1);const first=s.exposure;
 s.cleared=s.talked=true;s.step=2;s.frame='ancienne image';
 update(s,1.6,0,0,false);extend(s,1);
 assert.ok(s.evidence&&!s.cleared&&!s.talked);
 assert.ok(s.exposure.clock>first.clock);assert.equal(s.frame,null);
 assert.equal(s.step,2);
});
test('sortir de portée pendant le débit annule la pompe et permet de revenir',()=>{
 const s=startState();s.z=3;brew(s,0);update(s,.5,0,0,false);
 assert.equal(s.pour,0);s.z=5;update(s,.1,1,0,false);
 assert.equal(s.pour,-1);assert.equal(s.coffee[0],0);
 s.z=3;brew(s,0);update(s,2,0,0,false);brew(s,0);
 assert.ok(s.coffee[0]>.45);
});
test('le hoquet laisse quatre secondes et se dissipe sur appui',()=>{
 const s=fresh();s.clock=17;
 update(s,.1,0,0,false);assert.ok(s.signal>3.8);
 s.stable=true;update(s,4,0,0,false);
 assert.equal(s.signal,0);assert.equal(s.stumble,0);
 assert.ok(ready(s));
});
