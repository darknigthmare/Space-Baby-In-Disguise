import * as T from './vendor/three.module.js';
import {makePerson} from './people.js';
import {counters,visitors,target,weight,free} from './market.js';

// Supermarché du port. Une seule passe du monde pour le décor et le chariot.
export function createScene(scene,camera,assets={}){
 const P=Math.PI,tau=P*2,ink=0x143540,petrol=0x20635f,cream=0xffefd7,
  coral=0xea5d36,mint=0x57cfa8,peach=0xffb565,butter=0xffcb35,steel=0x8eabb4;
 const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(.5,.5,1,14),
  ball=new T.SphereGeometry(.5,12,8),sheet=new T.PlaneGeometry(),
  bevel=new T.CylinderGeometry(.52,.38,1,18);
 const opaque=new T.MeshStandardMaterial({roughness:.65}),lit=new T.MeshBasicMaterial(),
  chrome=new T.MeshStandardMaterial({metalness:.34,roughness:.32});
 const banana=new T.TubeGeometry(new T.CatmullRomCurve3([
  [-.094,.035,0],[-.056,.002,0],[.02,-.008,0],[.09,.027,0],[.102,.045,0]
 ].map(p=>new T.Vector3(...p))),9,.019,7);
 function mesh(parent,g,m,x=0,y=0,z=0){
  const n=new T.Mesh(g,m);parent.add(n);n.position.set(x,y,z);return n;
 }
 function group(parent,x=0,y=0,z=0){
  const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
 }
 // Grouper le mobilier et les produits de série par couple géométrie-matériau.
 const batches=new Map(),tmp=new T.Object3D();
 function place(g,m,c,x,y,z,w=1,h=1,d=1,ry=0,rx=0,rz=0,parent=scene){
  tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.scale.set(w,h,d);tmp.updateMatrix();
  const key=[parent.id,g.id,m.id].join('/');
  if(!batches.has(key))batches.set(key,{g,m,parent,all:[]});
  batches.get(key).all.push([tmp.matrix.clone(),new T.Color(c)]);
 }
 const box=(x,y,z,w,h,d,c,m=opaque,r=0,parent=scene)=>place(cube,m,c,x,y,z,w,h,d,r,0,0,parent);
 const cyl=(x,y,z,w,h,c,parent=scene)=>place(tube,opaque,c,x,y,z,w,h,w,0,0,0,parent);
 const panel=(m,x,y,z,w,h,r=0,rx=0)=>place(sheet,m,0xffffff,x,y,z,w,h,1,r,rx);
 function paint(w,h,draw){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const g=canvas.getContext('2d');draw(g,w,h);const tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  return new T.MeshBasicMaterial({map:tex,transparent:true,side:T.DoubleSide});
 }
 function sign(title,color='#125750',fg='#fff0cd',mini=''){
  return paint(640,128,(g,w,h)=>{
   g.fillStyle=color;g.fillRect(0,0,w,h);
   g.fillStyle=fg;g.textAlign='center';g.font='bold 61px sans-serif';g.fillText(title,w/2,mini?73:85,w-48);
   if(mini){g.font='bold 23px monospace';g.fillText(mini,w/2,107,w-44)}
  });
 }
 const shadowTex=paint(64,64,c=>{
  const g=c.createRadialGradient(32,32,1,32,32,32);
  g.addColorStop(0,'#2f1e12c2');g.addColorStop(1,'#2f1e1200');c.fillStyle=g;c.fillRect(0,0,64,64);
 });
 shadowTex.depthWrite=false;
 const shadow=(x,z,w,d)=>panel(shadowTex,x,.012,z,w,d,0,-P/2);
 scene.background=new T.Color(0xe4ded2);scene.fog=new T.Fog(0xfff1d8,10,26);
 scene.add(new T.HemisphereLight(0xfffbec,0xffd5a5,2));
 const sun=new T.DirectionalLight(0xfff0d7,1.88);
 sun.position.set(-6,13,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
 Object.assign(sun.shadow.camera,{left:-12,right:12,bottom:-12,top:12,near:1,far:36});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.018;scene.add(sun);
 const coldLight=new T.PointLight(0x97eaff,9,5);coldLight.position.set(4,2.7,-6.5);scene.add(coldLight);
 // Carreaux, allées de couleur et lignes de lumière du plafond.
 box(0,-.055,0,16.3,.1,16.3,0x948f88);
 for(let i=0;i<16;i++)for(let j=0;j<16;j++){
  const stripe=[1,5,9,13].includes(i)&&j>1;
  box(i-7.5,-.009,j-7.5,.987,.018,.987,stripe?0x84b7a4:(i+j)%2?0xeedbc1:0xf2e5d6);
 }
 box(0,4.27,0,16.3,.18,16.3,0xf5ebd6);
 for(let i=-8;i<=8;i++){
  box(i,4.17,0,.025,.02,16,steel);box(0,4.17,i,16,.02,.025,steel);
 }
 for(let x=-6;x<=6;x+=3)for(let z=-6;z<=6;z+=4){
  box(x,3.98,z,.48,.12,3,steel);box(x,3.91,z,.38,.03,2.84,0xfff7dc,lit);
  for(const a of [-1,1])box(x,4.105,z+1.05*a,.04,.16,.04,steel);
 }
 for(const i of [-1,1]){
  box(0,2.1,i*8,16,4.2,.1,0xf4dcc4);box(i*8,2.1,0,.1,4.2,16,0xdedbc8);
  for(const [y,h,c] of [[.1,.2,ink],[2.45,.08,coral],[2.95,.87,petrol],[3.44,.07,mint]]){
   box(0,y,i*7.926,16,h,.045,c);box(i*7.925,y,0,.045,h,16,c);
  }
  for(let k=0;k<8;k++){
   const z=-7+k*2;
   box(i*7.78,1.1,z,.23,2,1.95,ink);box(i*7.635,1.09,z,.075,1.87,1.81,0xa0ced7);
   for(let j=0;j<5;j++){
    const y=.32+.34*j;
    box(i*7.56,y,z,.22,.038,1.85,cream);
    for(let n=0;n<9;n++){
     const x=i*7.57,z0=z-.8+n*.2;
     cyl(x,y+.13,z0,.12,.19,[cream,coral,petrol,butter,0x985032][(n+j)%5]);
     cyl(x,y+.235,z0,.07,.045,cream);
    }
   }
   for(const a of [-1,1])box(i*7.46,1.06,z+.91*a,.04,1.91,.026,steel);
  }
 }
 const store=sign('MARCHÉ DU PORT','#125750','#ffffcd','B E L L H A V E N    /    1 9 6 8');
 for(const a of [-1,1]){
  panel(store,-2.5,2.96,7.88*a,4,.78,a<0?0:P);
  panel(store,a*7.87,2.96,2,4,.78,-a*P/2);
 }
 // Porte ouverte de la chambre froide et arrière-boutique.
 for(const side of [-1,1]){
  const x=4+side*2;
  box(x,1.45,-4.16,1.46,2.9,.12,0x80aebb);
  box(4+side*1.28,1.41,-4.16,.06,2.82,.16,ink);
  for(let j=-2;j<3;j++)box(x+j*.27,1.4,-4.08,.022,2.8,.019,steel);
  box(4+side*2.88,1.4,-6.1,.12,2.8,3.82,steel);
 }
 box(4,3.12,-4.16,5.48,.65,.16,ink);
 panel(sign('RÉSERVE  ·  4°C','#113a4b','#b2f6ee'),4,3.12,-4.06,2.7,.54);
 box(4,.003,-6.11,5.52,.012,3.78,0x75b4b6);
 box(4,2.82,-6.2,5.5,.07,3.48,steel);box(4,2.75,-6,2.65,.05,.22,0xc0fbff,lit);
 // Ventilation et côtes de la paroi isotherme.
 box(4,1.35,-7.836,5.47,2.77,.07,0x68a6b0);
 for(let j=0;j<20;j++)box(1.48+.268*j,1.35,-7.78,.034,2.74,.026,steel);
 for(const side of [-1,1]){
  const x=4+side*.841;
  box(x,1.37,-7.65,.55,.68,.22,0xc3ebed);
  for(let j=0;j<12;j++)box(x,1.143+j*.04,-7.525,.46,.017,.05,ink);
  box(4+side*1.517,1.5,-7.74,.046,2.4,.07,0xa7fbff,lit);
 }
 const price=sign('1,90','#ffca5b','#163c46');
 const labels=[sign('THÉ'),sign('TISANE','#944937'),sign('MIX','#40507c')];
 function table(id,x,z,title,index){
  const fruit=id==='fruit',milk=id==='milk',scale=id==='scale',cold=id==='cold';
  const base=fruit?.78:.87;
  shadow(x,z,3.4,1.96);
  box(x,.08,z,2.2,.16,1,ink);
  box(x,base/2+.065,z,2.23,base-.12,1,scale?petrol:fruit?0xb97043:cream);
  box(x,base,z,2.32,.08,1.11,fruit?0xad6b43:ink);
  for(let i=0;i<16;i++)box(x-1.07+i*.142,base/2+.074,z+.509,.016,base-.17,.014,fruit?0x8a5838:steel);
  const titleY=cold?1.98:scale?2.16:2.28;
  if(!cold)for(const d of [-1,1])box(x+.87*d,(3.89+titleY)/2,z,.012,3.89-titleY,.012,steel);
  box(x,titleY,z,2.46,.47,.08,index%2?coral:petrol);
  const art=sign(title.toUpperCase(),index%2?'#b93c1e':'#125750','#fff7dc',cold?'FROID   /   04°':scale?'SERVICE AUTOMATIQUE':'B E L L H A V E N   ·   0'+(index+1));
  panel(art,x,titleY,z+.044,2.42,.448);panel(art,x,titleY,z-.044,2.42,.448,P);
  if(fruit){
   for(let j=-1;j<2;j++){
    box(x+j*.75,.85,z,.73,.11,1,0x815130);
    for(const a of [-1,1]){
     box(x+j*.75+.35*a,.91,z,.026,.18,1,0xc48b58);
     box(x+j*.75,.91,z+.48*a,.72,.18,.04,0xc48b58);
    }
    for(let n=0;n<6;n++)for(let k=0;k<4;k++){
     const u=x+j*.75-.24+k*.16,v=z-.36+n*.15;
     if(!j)place(banana,opaque,butter,u,.967+.022*Math.sin(n+k),v,1,1,1,n*.28+k*.15);
     else place(ball,opaque,j>0?0xde4422:0x81b748,u,.965,v,.15,.145,.16);
    }
    panel(price,x+.75*j,.88,z+.51,.32,.097);
   }
   return;
  }
  if(scale||cold)return;
  for(const a of [-1,1])box(x+a*1.135,1.4,z-.13,.04,1.1,.79,steel);
  box(x,1.43,z-.46,2.245,1.08,.05,milk?0xc2ded2:0xffe6c6);
  for(let j=0;j<3;j++){
   const y=.91+j*.348;
   if(j)box(x,y-.025,z,2.25,.05,.99,cream);
   box(x,y-.02,z+.51,2.28,.059,.03,j%2?petrol:coral);
   for(let n=-1;n<=1;n++)panel(price,x+n*.75,y-.022,z+.528,.23,.054);
   if(milk)continue;
   for(let k=0;k<10;k++){
    const u=x-1+k*.22,v=z+.286;
    const c=[0xe86130,petrol,butter,cream,0x92ceca][(j+Math.floor(k/2))%5];
    if(id==='cups'){
     place(bevel,opaque,c,u,y+.117,v,.152,.23,.152);
     for(let q=0;q<5;q++)cyl(u,y+.19+q*.014,v,.162,.009,cream);
    }else if(id==='flags'){
     cyl(u,y+.156,v,.016,.316,0xc17844);
     for(let i=0;i<4;i++)box(u+.076-.012*i,y+.278-i*.031,v,.15-i*.023,.032,.016,c);
     cyl(u,y+.04,v,.144,.08,coral);
    }else if(id==='tea'){
     box(u,y+.131,v,.195,.25,.275,c);panel(labels[j],u,y+.15,v+.14,.175,.064);
    }else{
     cyl(u,y+.122,v,.159,.24,c);cyl(u,y+.26,v,.075,.05,cream);cyl(u,y+.132,v,.162,.084,cream);
    }
   }
  }
 }
 Object.entries(counters).forEach(([key,[x,z,title]],index)=>table(key,x,z,title,index));
 // Emballage original de Blender. Les 17 boîtes fixes partagent leurs géométries.
 const milk=assets.milk||new T.Group();
 if(!assets.milk){
  const n=mesh(milk,tube,opaque.clone(),0,.096,0);n.scale.set(.15,.19,.15);
  const a=mesh(milk,tube,lit.clone(),0,.168,0);a.scale.set(.155,.022,.155);a.material.color.set(petrol);
 }
 milk.updateMatrixWorld(true);
 const placements=[];
 for(let i=0;i<20;i++)if(i!==4&&i!==5&&i!==15)placements.push([3.036+.214*(i%10),1.26+Math.floor(i/10)*.348,-1.23]);
 milk.traverse(n=>{
  if(!n.isMesh)return;
  const batch=new T.InstancedMesh(n.geometry,n.material,placements.length);
  placements.forEach(([x,y,z],i)=>{
   tmp.position.set(x,y,z);tmp.rotation.set(0,0,0);tmp.scale.setScalar(1.17);tmp.updateMatrix();
   batch.setMatrixAt(i,tmp.matrix.clone().multiply(n.matrixWorld));
  });
  scene.add(batch);
 });
 const stack=[0,1,2].map(()=>{
  const g=milk.clone();g.scale.setScalar(1.17);scene.add(g);return g;
 });
 const halo=mesh(scene,new T.TorusGeometry(.144,.008,8,32),lit.clone());
 halo.material.color.set(0x54f9dd);halo.rotation.x=P/2;
 const cameraBody=group(scene,5.04,2.57,-1.38);
 cameraBody.rotation.set(.27,.38,0);
 box(0,0,0,.255,.145,.32,cream,opaque,0,cameraBody);
 place(tube,chrome,ink,0,0,.18,.097,.074,.097,0,P/2,0,cameraBody);
 const led=mesh(cameraBody,ball,lit.clone(),-.093,.02,.168);led.scale.setScalar(.024);
 const seal=mesh(scene,new T.TorusGeometry(.123,.018,8,28),chrome.clone());
 seal.rotation.x=P/2;seal.material.color.set(0x96edff);
 const frost=paint(192,192,c=>{
  for(let n=0;n<100;n++){
   c.fillStyle='#cef7ff1a';c.beginPath();c.arc(95+54*Math.sin(n),95+53*Math.sin(n*.4),22,0,tau);c.fill();
  }
 });
 frost.depthWrite=false;
 const mist=mesh(scene,sheet,frost,4,1.21,-6.66);mist.scale.set(.91,.67,1);
 // Balance et reçu.
 box(4,.934,3,1.89,.058,.81,steel);box(4.32,.972,3,.94,.037,.66,ink);
 box(4,1.23,2.68,.093,.62,.08,steel);
 box(4,1.575,2.73,1.09,.39,.09,ink);
 const statuses=['PRÊT','−180 g','0 g','PAYÉ'].map((a,i)=>sign(a,'#103a3c',i===1?'#ff8b67':'#82f8cf'));
 const terminal=mesh(scene,sheet,statuses[0],4,1.575,2.784);terminal.scale.set(1,.31,1);
 const receipt=group(scene,3.35,.98,3.29);
 box(3.35,1.045,3.28,.27,.12,.17,ink);
 box(0,.202,0,.158,.24,.011,cream,opaque,0,receipt);
 for(let i=0;i<8;i++)box(0,.14+i*.021,.008,i%2?.13:.079,.006,.003,ink,opaque,0,receipt);
 const fruit=mesh(scene,banana,opaque.clone(),3.83,1.012,3.24);fruit.material.color.set(butter);
 const people=visitors.map(([x,z,role])=>{
  const p=makePerson(role);p.root.position.set(x,0,z);scene.add(p.root);shadow(x,z,1.21,.86);return p;
 });
 // Chariot et avant-bras animés à l'échelle de Martin.
 const cart=group(scene),handle=group(cart);
 for(const side of [-1,1]){
  const x=.33*side;
  for(let j=0;j<6;j++)box(x,.81+j*.05,-.89,.012,.012,.7,steel,chrome,0,handle);
  for(let j=0;j<11;j++)box(x,.934,-.546-.068*j,.01,.306,.01,steel,chrome,0,handle);
  box(x,1.1,-.882,.022,.034,.728,coral,opaque,0,handle);
  for(let j=0;j<6;j++)box(0,.81+.05*j,-.89+.347*side,.66,.012,.012,steel,chrome,0,handle);
  for(let j=0;j<15;j++)box(-.315+.045*j,.932,-.89+.347*side,.01,.31,.01,steel,chrome,0,handle);
  box(x,1.095,-.51,.032,.06,.12,ink,opaque,0,handle);
  const skin=0xe6a075;
  // Deux pouces sur la poignée, les quatre autres doigts passent derrière.
  const dx=side*.236;
  place(tube,chrome,0xf0f0dc,side*.286,1.056,-.23,.128,.488,.128,0,-1.42,.16*side,handle);
  place(tube,opaque,cream,dx,1.087,-.385,.127,.089,.127,0,-1.42,0,handle);
  place(ball,opaque,skin,dx,1.125,-.468,.116,.097,.14,0,0,0,handle);
  for(let n=-1.5;n<=1.5;n++)place(ball,opaque,skin,dx+n*.024,1.122,-.505,.025,.087,.07,0,.58,0,handle);
  place(ball,opaque,skin,dx-side*.045,1.156,-.46,.045,.045,.098,0,-.55,0,handle);
 }
 box(0,.778,-.885,.65,.023,.692,steel,opaque,0,handle);
 box(0,1.105,-1.245,.677,.029,.03,coral,opaque,0,handle);
 place(tube,opaque,ink,0,1.102,-.48,.064,.709,.064,0,0,P/2,handle);
 const cartItems=[0,1,2].map(()=>group(handle));
 for(let k=0;k<2;k++){
  place(bevel,opaque,petrol,-.05+.1*k,.13,0,.095,.25,.095,0,0,0,cartItems[0]);
  for(let n=0;n<5;n++)cyl(-.05+.1*k,.234+.012*n,0,.101,.008,cream,cartItems[0]);
 }
 for(let k=0;k<6;k++){
  place(banana,opaque,butter,0,.024+k*.019,-.03+k*.016,1,1,1,.62*k,0,0,cartItems[1]);
  cyl(-.085+k*.032,.134,0,.009,.29,cream,cartItems[2]);
  box(-.085+k*.032,.218,.019,.042,.084,.014,[coral,mint,butter][k%3],opaque,0,cartItems[2]);
 }
 const marker=group(scene);
 for(const i of [-1,1])place(cube,lit,0xff9832,i*.087,0,0,.24,.06,.047,0,0,i*.73,marker);
 const ring=mesh(scene,new T.RingGeometry(.50,.55,32),lit.clone());ring.rotation.x=-P/2;ring.material.color.set(0xff9437);
 for(const {g,m,parent,all} of batches.values()){
  const b=new T.InstancedMesh(g,m,all.length);
  all.forEach(([mat,c],i)=>{b.setMatrixAt(i,mat);b.setColorAt(i,c)});
  b.receiveShadow=parent===scene&&m===opaque;b.computeBoundingSphere();parent.add(b);
 }
 batches.clear();
 return function render(s,dt,cfg={}){
  const t=s.clock,aim=target(s),[tx,tz]=counters[aim],cold=s.z<-4.12&&s.x>2.65;
  camera.position.set(s.x,1.51+(cfg.steady?0:.007*s.velocity*Math.sin(s.walk*3)),s.z);
  camera.rotation.set(s.pitch,s.yaw,0,'YXZ');
  cart.position.set(s.x,0,s.z);cart.rotation.y=s.yaw;
  // Le chariot se rapproche du buste en pivotant près d’une gondole.
  // Chercher une profondeur libre dans la même enveloppe que le déplacement.
  const dx=-Math.sin(s.yaw),dz=-Math.cos(s.yaw);
  let length=.84;
  while(length>0&&!free(s.x+dx*length,s.z+dz*length))length-=.035;
  handle.position.z=.84-Math.max(0,length);
  const [a,b]=weight(s);
  handle.rotation.z=(a-b)*.011+(s.stable?0:.002*s.velocity*Math.sin(s.walk*8));
  cartItems.forEach((g,i)=>{g.visible=i<s.cart.length;g.position.set(s.cart[i]?.155:-.155,.785,-1.116+i*.213)});
  marker.position.set(tx,1.92+.056*Math.sin(3*t),tz+.56);
  if(aim==='cold')marker.position.y-=.31;
  ring.position.set(tx,.021,tz+2);
  people.forEach((p,i)=>{
   p.root.visible=true;
   p.root.rotation.y=Math.atan2(s.x-p.root.position.x,s.z-p.root.position.z);
   p.update(t,{watch:(i===2&&s.heat>0)||s.evidence>0,offer:i===1&&s.held,wave:i===1&&s.phase==='choice',speaking:i===1&&s.speaker==='Nora'});
  });
  for(let i=0;i<2;i++)stack[i].position.set(i?4.107:3.892,s.bases.includes(i)?.915:1.26,s.bases.includes(i)?-1.11:-1.23);
  led.material.color.set(s.evidence||s.heat>=2?0xff370d:0x42c7b1);
  const can=stack[2],drift=.038*Math.sin(t*2.9),float=s.lift*.18;
  can.rotation.z=.035*Math.cos(t*2.8)+s.pulse*Math.sin(t*15)*.27;
  const carrying=(s.phase==='chill'||(s.phase==='checkout'&&s.route!=='nora'&&s.level===0))&&
     Math.hypot(s.x-tx,s.z-tz-2)>.98;
  if(carrying){
   // La boîte suit le joueur du rayon au deuxième poste, y compris en marche libre.
   const reach=1.05-handle.position.z;
   can.position.set(s.x+dx*reach,1.103+drift,s.z+dz*reach);
  }else if(s.phase==='chill')can.position.set(4,1.105+drift,-6.95);
  else if(s.phase==='checkout'&&s.route!=='nora')can.position.set(4.32,1+(s.route==='scale'&&s.level===1?.108+drift:0)+float,3.06);
  else if(s.route==='nora')can.position.set(4,s.phase==='checkout'?1.144:1.268+drift+float,-1.11);
  else can.position.set(4.107,1.68+drift,-1.23);
  halo.position.copy(can.position);halo.rotation.z=t;halo.visible=s.phase!=='checkout'||s.level===1&&s.route==='scale';
  halo.scale.setScalar(1+.045*Math.sin(t*5));
  seal.visible=s.phase==='chill'&&!carrying;seal.position.set(4,s.level?1.158:.964,-6.94);
  mist.visible=cold&&!cfg.eco;mist.rotation.z=.03*Math.sin(t);
  terminal.material=statuses[s.phase==='checkout'?(s.route==='scale'?s.level:s.level?3:0):0];
  receipt.visible=terminal.material===statuses[3];
  fruit.visible=s.route==='scale'&&s.level>=2;
 };
}
