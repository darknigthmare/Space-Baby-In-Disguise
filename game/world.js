import {cockpit} from './cockpit.js';
import * as T from './vendor/three.module.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import {buildOffice} from './office.js';
import {makePerson} from './people.js';
import {places,clamp,objective,bearing,inFrame,tune} from './mission.js';
const PI=Math.PI, V=(...v)=>new T.Vector3(...v);
const tan=0xe6a075,ink=0x152f37,orange=0xff8941,white=0xffefd8,gold=0xd7a664,blue=0x117277;
const mats=new Map(), sphere=new T.SphereGeometry(1,16,10),boxGeo=new T.BoxGeometry();
function mesh(parent,geo,col,x,y,z){
 if(typeof col==='number'&&!mats.has(col))mats.set(col,new T.MeshStandardMaterial({color:col,roughness:.56}));
 const m=new T.Mesh(geo,mats.get(col)||col);m.position.set(x,y,z);parent.add(m);return m;
}
function group(p,x=0,y=0,z=0){const g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
function box(p,c,x,y,z,w,h,d){
 const m=mesh(p,boxGeo,c,x,y,z);m.scale.set(w,h,d);return m;
}
function oval(p,c,x,y,z,w,h,d){
 const m=mesh(p,sphere,c,x,y,z);m.scale.set(w,h,d);return m;
}
function cyl(p,c,x,y,z,r,h,b=r){return mesh(p,new T.CylinderGeometry(r,b,h,28),c,x,y,z)}
function curve(p,c,points,r){
 const path=new T.CatmullRomCurve3(points.map(v=>V(...v)));
 return mesh(p,new T.TubeGeometry(path,16,r,9,false),c,0,0,0);
}
function cup(p,side){
 const g=group(p);
 const paper=mesh(g,new T.CylinderGeometry(.051,.038,.153,36,1,true),white,0,.0765,0);
 paper.material.side=T.DoubleSide;
 mesh(g,new T.CylinderGeometry(.049,.043,.077,36,1,true),side?blue:0xd06839,0,.074,0);
 cyl(g,white,0,.003,0,.038,.004);
 mesh(g,new T.TorusGeometry(.051,.0038,8,36),white,0,.154,0).rotation.x=PI/2;
 cyl(g,0xffcf89,0,.076,.044,.019,.004).rotation.x=PI/2;
 mesh(g,new T.TorusGeometry(.017,.0018,6,36),white,0,.076,.05).scale.y=.38;
 const top=cyl(g,0x522715,0,.10,0,.047,.004);
 const foam=mesh(top,new T.TorusGeometry(.041,.002,5,28),0xd9a66c,0,.003,0);foam.rotation.x=PI/2;
 return {g,fill(n){top.position.y=.008+n*.14;top.scale.x=top.scale.z=.82+.235*n}};
}
function arm(parent,i){
 const s=i?1:-1,g=group(parent),body=group(g);
 // Chemise et manchette, bague mécanique dévoilée pendant l’extension.
 const sleeve=cyl(body,0xe5edec,0,-.045,.255,.063,.355,.098);sleeve.rotation.x=-PI/2;
 const cuff=cyl(body,white,0,-.045,.095,.067,.095,.066);cuff.rotation.x=PI/2;
 oval(body,gold,-s*.058,-.017,.087,.009,.009,.009);
 const fore=group(g),palm=group(fore);
 const joint=cyl(g,0x758289,0,-.045,.07,.042,.1);joint.rotation.x=PI/2;
 for(let j=0;j<3;j++)cyl(body,j===1?orange:ink,0,-.045,.038-j*.008,.055,.009).rotation.x=PI/2;
 oval(palm,tan,0,-.035,-.005,.047,.047,.082);
 oval(palm,tan,-s*.006,-.03,.026,.051,.041,.045);
 const digits=[];
 for(let j=0;j<4;j++){
  const y=-j*.021, finger=group(palm,-s*.012,y,-.041);
  const a=group(finger);
  oval(a,tan,0,0,-.023,.013,.012,.034);
  const b=group(a,0,0,-.051);
  oval(b,tan,0,0,-.021,.011,.011,.03);
  oval(b,0xf5c1a6,s*.009,.001,-.034,.002,.007,.009);
  digits.push({a,b});
 }
 const thumb=group(palm,-s*.026,-.013,.016);
 oval(thumb,tan,-s*.034,.013,-.012,.052,.019,.02).rotation.z=-s*.27;
 oval(thumb,0xf7c7ad,-s*.066,.028,-.012,.013,.0035,.011);
 const drink=cup(fore,i);drink.g.position.set(-s*.072,-.106,-.047);
 return function(s0,speed,aspect,move,t){
  const n=s0.coffee[i],active=s0.pour===i,braced=s0.stable||s0.brace[i];
  const reach=s0.reachHand===i?Math.sin(PI*s0.extension/1.5):0;
  const wave=s0.role==='wave'&&s0.wave>0&&i===1?Math.min(s0.wave,1):0;
  const bob=braced?0:Math.sin(s0.walk*3+i*PI)*Math.min(.018,speed*.006);
  const hover=(move?.y||0)+.014*Math.sin(t*1.6+i);
  g.position.set(s*clamp(aspect*.14,.13,.32)+(move?.x||0),-.167+(n?.025:0)+bob+hover+reach*.095+wave*.15+(active?.05:0),-.48-(active?.13:0)-(move?.z||0));
  g.rotation.set(.12-(n?.14:0)+bob*2,s*.32+wave*.2,wave*.36*Math.sin(t*6)+s*(braced?0:.028+s0.slosh*.52*Math.sin(13*t))+(move?.roll||0));
  fore.position.z=-reach*1.2;fore.rotation.x=wave*1.05;
  joint.visible=reach>.01;joint.scale.y=1+reach*12;joint.position.z=.04-reach*.60;
  drink.g.visible=n>0;drink.fill(n);
  digits.forEach(({a,b},j)=>{
   a.rotation.y=s*(n?.31:.1+j*.05);a.rotation.x=n?0:-.19-j*.027;
   b.rotation.y=s*(n?1.12:.17+(active?.56:0));
  });
 };
}
function equipment(scene){
 const cups=[],jets=[];
 for(let i=0;i<2;i++){
  const c=cup(scene);c.g.position.set(-.74+(i?.19:-.19),1.064,2);
  cups.push(c);jets.push(cyl(scene,0x6a3718,c.g.position.x,1.19,2,.006,.24));
 }
 const badge=group(scene,1.14,.957,2.1);
 box(badge,ink,0,0,0,.28,.025,.18);box(badge,white,0,.015,0,.26,.01,.16);
 box(badge,orange,-.082,.022,0,.06,.008,.14);box(badge,blue,.032,.022,-.032,.114,.008,.019);
 for(let i=0;i<8;i++)box(badge,ink,-.02+i*.015,.022,.03,.008,.008,.044);
 badge.rotation.y=-.2;
 const led=new T.MeshBasicMaterial({color:orange});
 box(scene,ink,1.57,1.34,-2.899,.205,.325,.135);
 box(scene,led,1.57,1.43,-2.827,.14,.026,.01);
 for(let j=0;j<3;j++)mesh(scene,new T.TorusGeometry(.013+.014*j,.003,5,18,3),white,1.57,1.30,-2.823).rotation.z=-1.42;
 const camera=group(scene,0,2.56,-2.78);
 box(camera,ivoryColor(),0,0,0,.38,.19,.3);
 cyl(camera,ink,0,0,.17,.08,.08).rotation.x=PI/2;
 const camLED=new T.MeshBasicMaterial({color:0xf53628});
 oval(camera,camLED,.13,0,.157,.016,.016,.008);
 camera.rotation.x=.35;
 // Micro sur pied et écran du conseil.
 cyl(scene,ink,0,.029,-5.15,.158,.046);
 cyl(scene,0x66757d,0,.64,-5.15,.017,1.22);
 cyl(scene,ink,0,1.29,-5.15,.032,.17).rotation.x=.32;
 oval(scene,0x536067,0,1.38,-5.12,.06,.075,.06);
 cyl(scene,orange,0,1.327,-5.135,.045,.02);
 const proj=group(scene,1,.892,-5.92);
 box(proj,ink,0,-.013,0,.65,.16,.41);box(proj,white,0,.055,0,.66,.05,.42);
 for(let j=-2;j<5;j++)box(proj,0x899f9b,.052*j,-.015,.207,.023,.06,.009);
 const socket=group(proj,.19,.082,.01);
 box(socket,ink,0,0,0,.135,.014,.078);
 box(socket,0x21dedd,0,.007,0,.105,.006,.053);
 const plug=group(socket);
 box(plug,0x203949,0,.04,0,.088,.068,.04);
 box(plug,0x2befef,0,.043,0,.09,.014,.042);
 curve(plug,0x12bcbc,[[0,.07,0],[.01,.115,-.047],[.12,.1,-.169],[.2,-.134,-.24],[.43,-.14,-.38]],.01);
 const dial=cyl(proj,orange,-.218,.09,0,.055,.036);
 box(dial,ink,0,.02,.033,.006,.006,.024);
 // Mire du projecteur. La même aiguille pilote le bouton et la diapositive.
 const slide=document.createElement('canvas');slide.width=1024;slide.height=300;
 const img=slide.getContext('2d');
 img.fillStyle='#153646';img.fillRect(0,0,1024,300);
 for(let i=0;i<5;i++){
  img.lineWidth=7;img.strokeStyle=i===2?'#ff8b47':'#79e5ce';
  img.beginPath();img.arc(175,150,28+i*22,0,Math.PI*2);img.stroke();
 }
 img.fillStyle='#f8eed3';img.font='bold 86px sans-serif';img.fillText('BELLHAVEN',344,147);
 img.fillStyle='#ffae73';img.font='bold 38px monospace';img.fillText('FÊTE DU PORT    /    08',349,214);
 const map=new T.CanvasTexture(slide);map.colorSpace=T.SRGBColorSpace;
 const screen=box(scene,new T.MeshBasicMaterial({map}),0,1.98,-8.60,5.1,1.5,.008);
 box(scene,blue,-4.65,.43,-4.55,.68,.86,.61);
 box(scene,white,-4.65,.87,-4.55,.7,.03,.64);
 const wires=group(scene,-4.65,.94,-4.55);
 for(let j=0;j<3;j++){
  let col=[0xce493e,0x19e4e6,0x202c33][j],x=j*.16-.16;
  curve(wires,col,[[x,-.045,.23],[x,.015,.058],[x+.036,.132,-.13],[x,-.04,-.2]],.012);
  box(wires,col,x,-.035,.21,.057,.035,.086);
 }
 const spots=Array.from({length:8},(_,j)=>oval(scene,0x743c1f,0,.012,0,.13+j*.005,.009,.16));
 return (s,assist)=>{
  for(let i=0;i<2;i++){
   cups[i].g.visible=!s.coffee[i]&&!s.role;cups[i].fill(s.pour===i?s.level:0);jets[i].visible=i===s.pour;
  }
  badge.visible=!s.badge;led.color.set(s.door?0x54fbbb:orange);camLED.color.set(inFrame(s)?0xf2311a:0x62eec7);
  screen.visible=objective(s)[0]==='lens';
  if(screen.visible){
   const f=tune(s,assist).value;
   dial.rotation.y=4*f;
   screen.scale.x=5.1-(s.step===0?1.6*(1-f):s.step===1?.7:0);
   screen.position.x=s.step===1?(f-.5)*.7:0;
   screen.material.color.setScalar(s.step===2?.35+f:1);
  }
  plug.visible=s.cable;
  plug.position.y=s.step===0?.045+.009*Math.sin(s.clock*3):0;
  wires.visible=!s.cable;spots.forEach((p,i)=>{p.visible=!!s.stains[i];if(p.visible)p.position.set(s.stains[i][0],.024,s.stains[i][1])});
 };
}
function ivoryColor(){return 0xf3ebdb}
async function machine(){
 const src=globalThis.COFFEE_GLB;
 const loader=new GLTFLoader();
 if(!src)return (await loader.loadAsync('./assets/dual-03.glb')).scene;
 const bytes=Uint8Array.from(atob(src),n=>n.charCodeAt(0));
 const response=new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')));
 return (await loader.parseAsync(await response.arrayBuffer(),'')).scene;
}
export async function makeWorld(canvas,cfg){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.autoClear=false;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(63,1,.04,110);
 const office=buildOffice(scene),blocks=office.blocks;
 const machineObj=await machine();machineObj.position.set(-.74,.94,1.84);scene.add(machineObj);
 machineObj.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
 const equipmentUpdate=equipment(scene);
 const personnel={};
 const positions={june:[2.68,.2],piko:[-3.15,-1.7],lane:[-2.25,-4.25]};
 for(const [role,[x,z]] of Object.entries(positions)){
  const member=makePerson(role);
  scene.add(member.root);member.root.position.set(x,0,z);personnel[role]=member;
  if(role!=='lane')blocks.push([x-.205,x+.205,z-.205,z+.205]);
 }
 blocks.push([-5,-4.3,-4.87,-4.23],[-.12,.12,-5.27,-5.03]);
 const withLane=blocks.concat([[-2.46,-2.04,-4.46,-4.04]]);
 // Une seule seconde vue au déclenchement. Martin n’est visible que dans le retour de la caméra du hall.
 const observer=new T.PerspectiveCamera(42,1.8,.03,32);
 observer.position.set(0,2.56,-2.53);
 const display=document.createElement('canvas');display.width=540;display.height=300;
 const monitor=new T.CanvasTexture(display);monitor.colorSpace=T.SRGBColorSpace;
 box(scene,ink,-1.96,1.61,-2.91,.97,.56,.08);
 box(scene,new T.MeshBasicMaterial({map:monitor}),-1.96,1.61,-2.863,.92,.51,.01);
 const ctx=display.getContext('2d');
 let martin,frameUrl;
 function monitorLabel(text){
  ctx.fillStyle='#102933';ctx.fillRect(0,0,540,300);
  ctx.fillStyle='#e7e9d8';ctx.font='bold 34px monospace';ctx.fillText('HALL    /    01',49,109);
  ctx.fillStyle='#7ed6c4';ctx.font='bold 49px monospace';ctx.fillText(text,46,195);monitor.needsUpdate=true;
 }
 monitorLabel('EN VEILLE');
 function tape(s){
  if(!s.exposure){
   if(frameUrl){monitorLabel('EN VEILLE');frameUrl=null}
   return;
  }
  if(s.frame){
   if(s.frame!==frameUrl&&s.frame.startsWith('data:image/jpeg;base64,')){
    const img=new Image();frameUrl=s.frame;
    img.onload=()=>{if(frameUrl===img.src){ctx.drawImage(img,0,0);monitor.needsUpdate=true}};
    img.src=frameUrl;
   }
   return;
  }
  const {x,z,yaw,clock}=s.exposure;
  if(!martin){martin=makePerson('martin');scene.add(martin.root)}
  martin.root.visible=true;martin.root.position.set(x,0,z);martin.root.rotation.y=yaw+PI;
  martin.update(clock,{offer:true});
  const focus=V(x-.6*Math.sin(yaw),1.27,z-.6*Math.cos(yaw));
  observer.fov=2*Math.atan(.98/observer.position.distanceTo(focus))*180/PI;
  observer.lookAt(focus);observer.updateProjectionMatrix();
  const scale=Math.min(1,canvas.width/540,canvas.height/300),r=renderer.getPixelRatio();
  const w=Math.floor(540*scale),h=Math.floor(300*scale);
  renderer.setViewport(0,0,w/r,h/r);
  renderer.clear();renderer.render(scene,observer);
  ctx.drawImage(canvas,0,canvas.height-h,w,h,0,0,540,300);
  renderer.setViewport(0,0,innerWidth,innerHeight);
  martin.root.visible=false;
  ctx.fillStyle='#061d27c9';ctx.fillRect(0,261,540,39);
  ctx.font='bold 17px monospace';ctx.fillStyle='#ff8669';ctx.fillText('● REC',16,287);
  ctx.fillStyle='#edfff1';ctx.fillText('CAM 01   /   HALL',102,287);
  ctx.fillText('T + '+clock.toFixed(1)+' s',398,287);
  s.frame=frameUrl=display.toDataURL('image/jpeg',.84);monitor.needsUpdate=true;
 }
 const cabin=cockpit();
 const arms=new T.Scene(),view=new T.PerspectiveCamera(61,1,.02,3);
 const faceLight=new T.DirectionalLight(0xffe6c6,1.9);faceLight.position.set(-1,2,-1);
 arms.add(faceLight,new T.HemisphereLight(0xfffcf7,0xf5c69c,2));
 const hands=[arm(arms,0),arm(arms,1)],aim=new T.Vector3();
 const marker=document.querySelector('#target'),label=marker.querySelector('span');
 let door=0,mode;
 function resize(){
  const ratio=innerWidth/innerHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio,cfg.eco?1:1.75,Math.sqrt((cfg.eco?380000:2100000)/(innerWidth*innerHeight))));
  renderer.setSize(innerWidth,innerHeight,false);
  renderer.shadowMap.enabled=!cfg.eco;
  camera.aspect=view.aspect=ratio;camera.fov=ratio<.85?78:63;view.fov=ratio<.85?84:61;
  camera.updateProjectionMatrix();view.updateProjectionMatrix();
  mode=cfg.eco;
 }
 resize();addEventListener('resize',resize);
 return {resize,blocks:s=>s.evidence?withLane:blocks,render(s,dt,speed,offsets){
  if(mode!==cfg.eco)resize();
  const t=s.clock;
  door=s.door?Math.min(2.8,door+dt*4.8):0;
  office.door.position.x=door;office.update(t);equipmentUpdate(s,cfg.assist);
  for(const [key,person] of Object.entries(personnel)){
   const active=key==='lane'?s.evidence:true;
   person.root.visible=active;if(!active)continue;
   const {x,z}=person.root.position;
   person.root.rotation.y=Math.atan2(s.x-x,s.z-z);
   const speaking=t<s.until&&({lane:'Lane',june:'June',piko:'Piko'})[key]===s.speaker;
   person.update(t,{speaking,wave:key==='piko'&&s.wave>0,offer:key==='june'&&!s.role&&bearing(s,'june').close,
    sleepy:key==='piko'&&!s.wave&&!speaking,coffee:key==='june'&&s.role&&s.role!=='wave',watch:!!(s.evidence||s.spill)});
  }
  tape(s);
  camera.position.set(s.x,1.58+(cfg.steady?0:.012*speed*Math.sin(s.walk*3.5)),s.z);
  camera.rotation.set(s.pitch,s.yaw,0,'YXZ');
  hands.forEach((f,i)=>f(s,speed,camera.aspect,offsets[i],t));
  renderer.clear();renderer.render(scene,camera);renderer.clearDepth();renderer.render(arms,view);cabin(renderer,s,offsets,speed);
  const target=objective(s)[0],p=places[target];
  aim.set(p[0],p[1]+(target==='june'||target==='lane'?.41:.21),p[2]).project(camera);
  marker.hidden=aim.z< -1||aim.z>=1||Math.abs(aim.x)>.95||Math.abs(aim.y)>.87;
  if(!marker.hidden){
   marker.style.left=clamp(50+50*aim.x,14,86)+'%';
   marker.style.top=clamp(50-50*aim.y,17,75)+'%';
   if(label.textContent!==p[4])label.textContent=p[4];
  }
 }};
}
