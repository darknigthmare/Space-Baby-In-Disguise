import * as T from './vendor/three.module.js';
import {green,approach,booth} from './parking.js';

const PI=Math.PI,vec=(...v)=>new T.Vector3(...v);
const black=0x142232,dark=0x214052,cream=0xffebce,steel=0x95afb9,
 mint=0x70ffde,yellow=0xffb03e,orange=0xe35826,skin=0xe6a075;
function group(p,x=0,y=0,z=0){
 const g=new T.Group();p.add(g);g.position.set(x,y,z);return g;
}
function texture(w,h,draw){
 const surface=document.createElement('canvas');surface.width=w;surface.height=h;
 const ctx=surface.getContext('2d');draw(ctx,w,h);
 const map=new T.CanvasTexture(surface);map.colorSpace=T.SRGBColorSpace;
 return new T.MeshBasicMaterial({map});
}
export function createScene(scene,camera,assets={}){
 let seed=812;
 const random=()=>((seed=seed*16807%2147483647)-1)/2147483646;
 const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,12,8),tube=new T.CylinderGeometry(1,1,1,16),flat=new T.PlaneGeometry();
 const shape=new T.MeshStandardMaterial({roughness:.48,metalness:.18});
 const lit=new T.MeshBasicMaterial(),batches=new Map(),tmp=new T.Object3D();
 // Une seule série de matrices par géométrie, matériau et support mobile.
 function put(p,geo,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,m=shape){
  const key=p.id+'/'+geo.id+'/'+m.id;
  if(!batches.has(key))batches.set(key,{p,geo,m,parts:[]});
  tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,d);tmp.updateMatrix();
  batches.get(key).parts.push([tmp.matrix.clone(),new T.Color(c)]);
 }
 const box=(p,...args)=>put(p,cube,...args),ell=(p,...args)=>put(p,ball,...args);
 const glow=(p,c,x,y,z,w,h,d)=>box(p,c,x,y,z,w,h,d,0,0,0,lit);
 function panel(p,map,x,y,z,w,h,ry=0,rx=0){
  const obj=new T.Mesh(flat,map);obj.position.set(x,y,z);obj.scale.set(w,h,1);
  obj.rotation.set(rx,ry,0,'YXZ');p.add(obj);return obj;
 }
 function sign(text,bg='#113c4f',fg='#fff3d4',size=82){
  return texture(768,128,(c,w,h)=>{
   c.fillStyle=bg;c.fillRect(0,0,w,h);c.lineWidth=3;c.strokeStyle=fg;c.strokeRect(6,6,w-12,h-12);
   c.font='bold '+size+'px sans-serif';c.textAlign='center';c.fillStyle=fg;c.fillText(text,w/2,h*.5+size*.34,w*.94);
  });
 }
 scene.background=new T.Color(0xb1c3cc);
 scene.fog=new T.FogExp2(0x9caebd,.026);
 const sun=new T.DirectionalLight(0xffe6cc,2.1);sun.position.set(-6,11,5);
 scene.add(sun,new T.HemisphereLight(0xe4f6ff,0xa0b0c1,1.85));
 const city=group(scene);
 // Pont au-dessus du port. Marquage discontinu, lampes réfléchies, rambardes.
 box(city,0x354854,1.7,-.14,-20,11.8,.26,90);
 const reflection=new T.MeshBasicMaterial({transparent:true,opacity:.27,depthWrite:false});
 for(let i=0;i<195;i++){
  const z=random()*57-44;
  box(city,i%5?0x8dadba:0xd9bd86,-3+random()*9,.002,z,.017+random()*.23,.002,.25+random()*1.3,0,0,0,reflection);
 }
 for(let i=0;i<19;i++){
  const z=8-i*3;
  box(city,cream,1.74,0,z,.095,.014,1.5);
  for(const x of [-2.7,6.1]){
   box(city,steel,x,.46,z,.11,.99,.1);
   glow(city,x<0?yellow:cream,x,.79,z+.066,.09,.08,.034);
  }
  for(const x of [-1.63,5.2])box(city,yellow,x,0,z,.095,.014,3);
 }
 for(const x of [-2.7,6.1]){
  box(city,0x445769,x,.12,-19,.3,.3,60);
  for(const y of [.6,.99])box(city,steel,x,y,-19,.1,.085,60);
  for(let i=0;i<6;i++){
   const k=x<0?1:-1,z=3-i*8;
   box(city,dark,x,2.9,z,.084,5.8,.093);
   box(city,dark,x+k*.65,5.86,z,1.38,.088,.1);
   glow(city,0xffebb2,x+k*1.14,5.8,z,.65,.1,.35);
  }
 }
 // Grues au quai, entrepôts, silhouettes des immeubles sous les nuages.
 box(city,0x4c879e,0,-2.5,-23,210,.05,110);
 for(let i=0;i<70;i++){
  const x=i<20?random()*78-38:(7+random()*41)*(i%2?1:-1),z=i<20?-49-random()*18:10-random()*65;
  const h=5+random()*18,w=3+random()*4;
  box(city,[0x658993,0x636e83,0x547480,0x808d91][i%4],x,h*.5-2,z,w,h,3.8);
  for(let j=0;j<h-3;j+=1.4){
   box(city,0x466671,x,j,z+1.904,w*.91,.72,.01);
   glow(city,random()>.5?0xffd294:0x84b9cb,x+(random()-.5)*w*.77,j,z+1.921,w*.12,.59,.01);
  }
 }
 for(const x of [-8,-14]){
  const z=x-3;
  box(city,orange,x,3,z,.43,11,.48);
  box(city,orange,x,8.5,z,1,.65,9);
  box(city,orange,x,7.77,z+1,1.1,1,1.2);
  box(city,black,x,5,z-3,.04,6,.05);
 }
 // Portique et feu du pont.
 for(const x of [-2.08,5.75])box(city,steel,x,2.1,-11,.14,4.2,.14);
 box(city,steel,1.84,4.08,-11,7.99,.15,.15);
 panel(city,sign('P   /   BELLHAVEN   ↙'),1.05,3.89,-10.88,4.6,.89);
 const light=group(scene,-1.58,2.5,-10.81);
 box(light,black,0,0,0,.53,1.34,.3);
 const lights=[0,1,2].map((j)=>{
  const y=.42*(1-j);
  ell(light,0x293848,0,y,.14,.196,.195,.03);
  const lens=new T.Mesh(ball,new T.MeshBasicMaterial());lens.position.set(0,y,.176);lens.scale.set(.158,.158,.036);light.add(lens);return lens;
 });
 for(let i=0;i<5;i++)box(city,cream,-1.35+i*.69,.004,-9,.45,.016,.32);
 for(const x of [-2.1,2.05]){
  for(const z of [-18.3,-24.3]){
   box(city,dark,x,1.77,z,.24,3.64,.24);
   for(let j=0;j<4;j++)box(city,yellow,x,j*.31+.31,z,.26,.13,.26);
  }
 }
 box(city,dark,0,3.55,-21.5,4.7,.32,7.4);
 for(const x of [-1.3,1.3])glow(city,cream,x,3.37,-21.5,.1,.042,6);
 panel(city,sign('01    PARKING    ↓','#125b5f'),0,3.22,-17.74,3.8,.72);
 box(city,0x235562,0,2.5,-34,13,5,1);
 panel(city,sign('ACCUEIL    →'),0,2.1,-33.47,6,1);
 const arm=group(scene,-1.58,.95,-22.46);
 box(city,dark,-1.58,.51,-22.46,.32,1.02,.35);
 box(arm,cream,1.58,0,0,3.16,.128,.09);
 for(let i=0;i<9;i++)box(arm,0xdf4823,.17+.34*i,0,0,.158,.13,.101,0,0,.32);
 const kiosk=group(scene,-1.826,0,-booth-.787);
 kiosk.rotation.y=.82;
 box(kiosk,black,0,.58,0,.4,1.15,.35);
 box(kiosk,yellow,0,1.33,0,.615,.93,.435);
 box(kiosk,black,0,1.34,.224,.548,.78,.024);
 box(kiosk,yellow,0,1.813,.074,.692,.066,.61);
 panel(kiosk,sign('TICKET  01','#0f3c4c','#eafcd6'),0,1.64,.244,.49,.11);
 panel(kiosk,sign('↓   ↓   ↓','#177369','#a2ffdd'),0,1.49,.244,.49,.127);
 glow(kiosk,mint,0,1.27,.245,.31,.016,.016);
 box(kiosk,0x5c7283,0,1.23,.25,.35,.046,.09);
 for(let j=0;j<4;j++)box(kiosk,steel,0,1.02-.015*j,.245,.18,.006,.02);
 ell(kiosk,black,0,1.92,.025,.089,.092,.11);
 ell(kiosk,0xee371a,.052,1.954,.106,.017,.017,.018);
 const slip=group(kiosk,0,1.247,.354);
 box(slip,0xfff9e5,0,0,0,.141,.225,.006);
 box(slip,0x255558,0,.088,.005,.14,.032,.006);
 for(let i=0;i<18;i++)box(slip,black,-.058+i*.0066,-.068,.005,.002+i%3*.0008,.042,.005);
 panel(slip,sign('BH  0812','#fff9ed','#173745'),0,.011,.006,.113,.048);
 function vehicle(x,z,color){
  const g=group(scene,x,0,z);
  if(assets.car){
   const car=assets.car.clone(true);g.add(car);
   car.traverse(o=>{
    if(o.isMesh&&o.material.name==='CarPaint'){
     o.material=o.material.clone();o.material.color.set(color);
    }
   });
  }else{
   box(g,color,0,.54,0,1.79,.67,4.16);box(g,dark,0,1.07,0,1.59,.66,2.52);
   for(const a of [-1,1])for(const b of [-1,1])put(g,tube,black,a*.838,.33,b*1.35,.32,.2,.32,0,0,PI/2);
  }
  for(const a of [-1,1])box(g,0xff4630,.644*a,.011,2.95,.18,.009,1.74,0,0,0,reflection);
  return g;
 }
 const lead=vehicle(0,-6.35,0xe05b2d);
 const neighbour=vehicle(3.64,-9.6,0x518ea9);
 const blink=group(neighbour);
 glow(blink,yellow,-.696,.756,2.13,.185,.049,.036);
 glow(blink,yellow,-1.02,1.072,-.76,.04,.027,.087);
 [0xefd4a6,0x41837b,0x923440].forEach((c,i)=>vehicle(3.64,-4.15+i*5.45,c));
 const van=vehicle(3.87,-19.35,0x328cce);
 box(van,0x227fa4,0,1.62,0,1.76,.655,4.08);
 panel(van,sign('NAVETTE    02'),0,1.644,2.05,1.52,.32);

 // Tableau de bord en sellerie bleu pétrole, bagues de laiton, volant à trois branches.
 const interior=group(scene);
 box(interior,0x0d1f2c,0,.761,-.896,1.792,.37,.681);
 box(interior,dark,0,.949,-.891,1.805,.092,.666);
 box(interior,steel,0,.932,-.55,1.8,.021,.022);
 box(interior,0xc67336,0,.893,-.553,1.793,.045,.02);
 box(interior,0x1b5462,0,.847,-1.47,1.7,.114,1.14);
 box(interior,dark,0,1.78,-.1,1.86,.107,1.6);
 for(const a of [-1,1]){
  box(interior,dark,a*.852,1.347,-.917,.071,.96,.095,.46);
  box(interior,black,a*.852,1.347,-.893,.025,.96,.095,.46);
  box(interior,dark,a*.877,.646,-.143,.094,.556,1.56);
  box(interior,steel,a*.868,.923,-.143,.11,.013,1.56);
  box(interior,black,a*.874,1.311,.41,.098,.91,.16);
  ell(interior,dark,a*.979,1.016,-.661,.14,.088,.072);
  ell(interior,steel,a*.979,1.018,-.638,.136,.076,.067);
 }
 const mirror=group(interior,.075,1.515,-.77);
 box(mirror,black,0,.117,0,.024,.15,.035);
 box(mirror,black,0,0,0,.316,.106,.045);
 box(mirror,0x8eabb6,0,0,.024,.299,.09,.005);
 box(mirror,dark,0,-.025,.028,.298,.034,.002);
 ell(mirror,0x286073,-.044,-.006,.033,.059,.03,.008);
 for(const a of [-1,1])glow(mirror,cream,-.044+a*.04,-.017,.041,.016,.005,.009);
 for(const x of [-.743,.021,.35,.779]){
  box(interior,black,x,.818,-.535,.123,.123,.042);
  for(let i=0;i<6;i++)box(interior,steel,x,.775+i*.017,-.511,.114,.003,.008);
 }
 panel(interior,sign('RADIO   /   08:12','#0d3447','#83efd9'),.182,.855,-.521,.195,.063);
 const tail=group(mirror);
 glow(tail,0xff4b2a,-.06,.026,.043,.028,.007,.012);
 glow(tail,0x43cfff,-.028,.026,.043,.028,.007,.012);
 const cluster=group(interior,-.34,.968,-.713);
 ell(cluster,black,0,0,0,.257,.117,.15);
 for(const side of [-1,1]){
  const dial=texture(256,256,(c,w,h)=>{
   c.translate(128,128);c.fillStyle='#102939';c.fillRect(-128,-128,w,h);
   c.strokeStyle='#eab676';c.lineWidth=7;c.beginPath();c.arc(0,0,118,0,PI*2);c.stroke();
   for(let j=0;j<=32;j++){c.save();c.rotate(j*.148-2.37);c.fillStyle=j>26?'#fd855e':'#f5fff6';c.fillRect(-2,-104,4,j%4?10:21);c.restore()}
   c.fillStyle='#9af1df';c.font='bold 32px monospace';c.textAlign='center';c.fillText(side===1?'KM/H':'P 01',0,62);
  });
  panel(cluster,dial,side*.098,.001,.153,.168,.168);
 }
 const needle=group(cluster,.098,0,.159);
 box(needle,orange,0,.031,0,.004,.079,.005);
 const hub=group(interior,-.342,.99,-.454);
 hub.rotation.x=-.24;
 const wheel=group(hub);
 const torus=new T.TorusGeometry(.191,.019,12,60);
 put(wheel,torus,black,0,0,0,1,1,1);
 for(const r of [0,PI,-PI/2]){
  const spoke=group(wheel);spoke.rotation.z=r;
  box(spoke,dark,.097,0,0,.18,.038,.03);
  box(spoke,steel,.091,.014,.017,.089,.006,.003);
 }
 box(wheel,yellow,0,.191,.001,.019,.036,.041);
 ell(wheel,dark,0,0,.021,.089,.072,.036);
 ell(wheel,steel,0,0,.058,.027,.027,.003);
 ell(wheel,black,0,0,.06,.021,.021,.004);
 const glass=new T.MeshBasicMaterial({transparent:true,opacity:.23,color:0x84b9d1,depthWrite:false,side:T.DoubleSide});
 const pane=panel(interior,glass,-.869,1.326,-.19,1.4,.788,PI/2);
 // Les manchettes suivent les poignets. L'allonge de métal apparaît seulement pendant le déploiement.
 const hands=[-1,1].map(a=>{
  const hand=group(interior),sleeve=group(interior);
  ell(hand,skin,a*.012,0,.034,.044,.063,.042);
  for(let i=0;i<4;i++){
   const h=i*.023-.027;
   ell(hand,skin,a*.021,h,-.007,.034,.014,.023);
   ell(hand,skin,-a*.005,h,-.019,.024,.013,.014);
  }
  ell(hand,skin,-a*.021,.03,.021,.026,.043,.018,0,0,-a*.78);
  ell(hand,0xffccb3,-a*.035,.051,.035,.01,.014,.003);
  put(sleeve,tube,cream,0,0,.5,.057,1,.057,PI/2);
  put(sleeve,tube,0x356475,0,0,.118,.059,.029,.059,PI/2);
  ell(sleeve,yellow,-a*.044,.044,.15,.011,.011,.022);
  const piston=group(interior);
  put(piston,tube,steel,0,0,.5,.043,1,.043,PI/2);
  for(let i=0;i<6;i++)put(piston,tube,i%2?orange:black,0,0,.15*i,.047,.05,.047,PI/2);
  return {hand,sleeve,piston,a};
 });
 const clip=group(hands[0].hand,-.038,.033,-.006);
 for(const a of [-1,1]){
  box(clip,steel,-.076,.016*a,0,.16,.008,.012,0,0,a*.12);
  box(clip,black,-.166,a*.016,0,.059,.022,.066,0,0,a*.23);
 }
 // Les traces sur le vitrage se raréfient au passage des balais.
 const windshield=group(interior,0,.997,-1.144);
 windshield.rotation.x=.45;
 const blades=[-.72,-.03].map(x=>{
  const g=group(windshield,x,.023,.023);
  ell(windshield,black,x,.01,.024,.024,.026,.015);
  box(g,black,.372,0,0,.663,.014,.017);
  box(g,black,.207,-.019,0,.414,.011,.014,0,0,-.095);
  box(g,black,.402,-.018,0,.025,.048,.014);
  box(g,steel,.337,-.003,.009,.097,.012,.007);
  return g;
 });
 const drops=texture(1024,512,(c,w,h)=>{
  for(let i=0;i<875;i++){
   const x=random()*w,y=random()*h,a=.5+random()*2;
   c.fillStyle='#061d3848';c.beginPath();c.ellipse(x,y,a,a*1.6,0,0,PI*2);c.fill();
   c.fillStyle='#afd2e5ad';c.beginPath();c.ellipse(x,y+a*.5,a*.83,a,0,0,PI*2);c.fill();
   c.fillStyle='#fffef6';c.fillRect(x-1,y-a*.9,1.1,1.8);
  }
 });
 drops.transparent=true;drops.depthWrite=false;
 panel(windshield,drops,0,.391,-.011,1.69,.781);
 const rainGeom=new T.BufferGeometry(),rainArray=[];
 for(let i=0;i<760;i++){
  const x=random()*17-8,y=random()*6,z=-1.52-random()*15;
  rainArray.push(x,y,z,x-.009,y-.171,z+.023);
 }
 rainGeom.setAttribute('position',new T.Float32BufferAttribute(rainArray,3));
 const rain=new T.LineSegments(rainGeom,new T.LineBasicMaterial({transparent:true,opacity:.27,color:0xd9f8ff,depthWrite:false}));
 scene.add(rain);
 for(const {p,geo,m,parts} of batches.values()){
  const mesh=new T.InstancedMesh(geo,m,parts.length);
  parts.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)});
  p.add(mesh);
 }
 batches.clear();
 const ticketPos=vec();slip.getWorldPosition(ticketPos);
 const direction=vec(),handPos=vec(),origin=vec(),tip=vec(),elbow=vec();
 function limb(obj,a,b){
  obj.position.copy(a);obj.scale.z=Math.max(.001,a.distanceTo(b));obj.lookAt(direction.copy(b).add(interior.position));
 }
 function draw(s,dt,cfg={}){
  const t=s.clock,forward=approach(s);
  // Le véhicule de tête franchit la barrière avant nous, puis tourne vers l'accueil.
  const turn=Math.min(PI/2,Math.max(0,forward-26.8)/3.2);
  lead.position.z=-Math.min(26.8,forward)-3.2*Math.sin(turn);
  lead.position.x=3.2*(1-Math.cos(turn))+Math.max(0,forward-26.8-PI*1.6);
  lead.rotation.y=-turn;
  lead.visible=forward<56;
  // Le voisin commence à s'insérer puis ralentit pour laisser passer Martin.
  const yieldToUs=Math.min(1,Math.max(0,(t-3.1)/2));
  neighbour.position.set(3.64-.59*yieldToUs,0,-9.6-.61*yieldToUs);
  neighbour.rotation.y=.27*yieldToUs;
  blink.visible=(s.step===1||s.wave>0)&&Math.sin(t*7)>0;
  tail.visible=s.heat>=2&&Math.sin(t*9)>-.4;
  const light=green(s)?2:t>3.18?1:0;
  lights.forEach((m,i)=>m.material.color.set(i===light?[0xff3229,0xffbb27,0x68ff93][i]:0x1e2833));
  arm.rotation.z=1.48*Math.max(s.gate,Math.min(1,(forward-16)/2.8,(28.5-forward)/2.5),0);
  pane.position.y=.514+.812*s.glass;
  interior.position.set(s.x,0,-s.walk);
  wheel.rotation.z=-s.steer*.68;
  needle.rotation.z=2.3-s.speed*1.18;
  blades.forEach(g=>g.rotation.z=.021+.73*(1-Math.cos(s.sweep)));
  drops.opacity=.34+.56*s.wet+.1*Math.cos(s.sweep);
  rain.position.set(0,-(t*7%2.1),-s.walk);
  rainGeom.setDrawRange(0,cfg.eco?450:rainArray.length/3);
  const a=s.mode==='reach'?1-s.delay/(s.route==='return'?1.25:1.04):0;
  const reaching=Math.sin(PI*a);
  const lost=s.route==='return';
  slip.visible=s.step<4;
  slip.position.set(0,1.247+.008*Math.sin(t*5),.354);
  slip.rotation.set(-.38+.09*Math.sin(t*5),0,0);
  if(lost){slip.position.set(-a,1.247+Math.sin(PI*a)*.7,.354+1.35*a);slip.rotation.set(a*9,a*5,a*8)}
  else if(a>.5){slip.position.z+=.65*(1-reaching);slip.position.y-=.28*(1-reaching)}
  clip.visible=s.mode==='clip'||(s.mode==='reach'&&(lost||s.route==='clip'));
  for(const {hand,sleeve,piston,a:side} of hands){
   handPos.set(side*.169,.088,0).applyEuler(wheel.rotation).applyEuler(hub.rotation).add(hub.position);
   hand.rotation.set(-.14,0,wheel.rotation.z-side*.37);
   if(side<0){
    const waving=Math.sin(PI*s.wave/1.25);
    handPos.x+=Math.sin(t*13)*.062*waving;handPos.y+=.36*waving;
    hand.rotation.z+=waving*Math.sin(t*13)*.45;
    tip.copy(ticketPos).sub(interior.position);tip.x+=clip.visible?.213:.054;tip.z+=.059;
    const reach=clip.visible?.32+.68*reaching:reaching;
    handPos.lerp(tip,reach);hand.rotation.z+=reach*.15;
   }
   hand.position.copy(handPos);
   handPos.z+=.063;
   origin.set(-.342+side*.279,.824,.104);
   elbow.copy(handPos).lerp(origin,side<0?s.extension*.69:0);
   limb(sleeve,elbow,origin);
   piston.visible=side<0&&s.extension>.02;
   if(piston.visible)limb(piston,handPos,elbow);
  }
  camera.position.set(s.x-.342-.045*s.seat,1.32+(cfg.steady?0:.003*s.speed*Math.sin(t*17)),-s.walk-.061*s.seat);
  camera.rotation.set(s.pitch-.176,s.yaw-.035*s.steer,0,'YXZ');
 }
 return draw;
}
