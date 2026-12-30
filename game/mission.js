// Distances en mètres, temps en secondes. Pas de dépendance au rendu.
export const places={
 machine:[-.74,1.39,1.84,2.18,'Double espresso'], badge:[1.14,1.08,2.1,1.8,'Badge visiteur'],
 june:[2.68,1.55,.2,2.2,'June'], reader:[1.57,1.34,-2.85,1.85,'Lecteur'],
 door:[0,1.32,-3,1.35,'Conseil'], lane:[-2.25,1.55,-4.25,2.25,'Agente Lane'],
 mic:[0,1.33,-5.15,1.85,'Micro'], cable:[-4.65,.99,-4.55,1.8,'Câble vidéo'],
 lens:[1,.92,-5.92,1.92,'Projecteur']
};
export const roles={gift:'Projectionniste',wave:'Maître de cérémonie',help:'Régisseur'};
export const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
export const angle=x=>Math.atan2(Math.sin(x),Math.cos(x));
export function startState(){
 return {x:0,z:4.35,yaw:.14,pitch:-.17,clock:0,walk:0,coffee:[0,0],spill:0,stains:[],
   pour:-1,level:0,stable:false,brace:[false,false],extension:0,reachHand:1,evidence:false,
   called:false,role:'',badge:false,door:false,talked:false,cleared:false,cable:false,
   step:0,tries:0,wave:0,stumble:0,slosh:0,spillAt:-1,done:false,dialogue:'',speaker:'',until:0,
   notes:[],signal:0,nextHiccup:17};
}
export function ready(s){return s.coffee.every(v=>v>=.45)}
export function objective(s){
 if(!s.role){
  if(!ready(s))return ['machine','Servir deux cafés',1];
  return ['june','Saluer June',2];
 }
 if(!s.badge)return ['badge','Prendre le badge',3];
 if(!s.door)return ['reader','Badger la porte',3];
 if(s.z>-3.05)return ['door','Entrer au conseil',3];
 if(s.evidence&&!s.talked)return ['lane','Répondre à Lane',4];
 if(s.role==='wave')return ['mic','Présenter Piko',4];
 if(s.role==='help'&&!s.cable)return ['cable','Retrouver le câble',4];
 return ['lens',s.role==='help'?'Brancher le câble':'Régler la projection',4];
}
export function bearing(s,id){
 const [x,y,z,reach]=places[id],dx=x-s.x,dz=z-s.z,d=Math.hypot(dx,dz);
 const yaw=Math.atan2(-dx,-dz),pitch=id==='lens'?-.30:Math.atan2(y-1.58,d);
 return {yaw,pitch,d,close:d<=reach,front:Math.abs(angle(yaw-s.yaw))<1.17||d<.65};
}
export const inFrame=s=>s.z>-2.86 && s.z<5.4 && Math.abs(s.x)<1.9+(s.z+2.86)*.38;
export function say(s,who,line,duration=4.5){
 s.dialogue=line;s.speaker=who;s.until=s.clock+duration;
}
export function note(s,line){
 if(s.notes.at(-1)!==line)s.notes.push(line);
 s.notes=s.notes.slice(-6);
}
export function spill(s,i,msg){
 s.spill++;s.spillAt=s.clock;s.coffee[i]=0;s.brace[i]=false;s.slosh=0;
 s.stains.push([s.x-Math.sin(s.yaw)*.38+(i?1:-1)*.19,s.z-Math.cos(s.yaw)*.38]);
 if(s.stains.length>8)s.stains.shift();
 say(s,'Milo',msg);note(s,'Café renversé. Aucune preuve.');
}
export function brew(s,i){
 if(s.role||!bearing(s,'machine').close)return;
 if(s.pour===-1){
  s.pour=i;s.level=0;s.coffee[i]=0;s.brace[i]=false;
  say(s,'Piko','Coupe le débit dans le vert. Le bouton de droite, c’est aussi du café.');
 }else if(s.pour===i){
  if(s.level<.45){say(s,'Milo','Pas assez de café. Continue jusqu’à la bande verte.');return}
  s.coffee[i]=Math.min(1,s.level);s.pour=-1;
  if(s.level>.9)s.stumble=2;
  say(s,'Piko',ready(s)?'June attend à droite. Verrouille tes coudes avant de tourner.':'Un de fait. Maintenant l’autre main.');
 }
}
export function extend(s,i){
 if(s.pour>=0||s.extension>0||s.z< -3)return;
 s.extension=1.5;s.reachHand=i;
 const b=bearing(s,'badge');
 const grab=!s.badge&&b.d<3.65&&b.front;
 if(grab){s.badge=true;note(s,'Badge attrapé à distance.')}
 if(inFrame(s)){
  if(!s.evidence||s.cleared){
   s.exposure={x:s.x,z:s.z,yaw:grab?b.yaw:s.yaw,clock:s.clock};
   s.frame=null;s.talked=false;s.cleared=false;
  }
  s.evidence=true;note(s,'Caméra du hall. Coude déployé. Vidéo +2.');
  say(s,'Piko','La caméra t’a filmé. Lane voudra voir ce bras de plus près.');
 }else say(s,'Piko',s.badge?'Tu as le badge. La caméra ne voit rien.':'Hors champ. Vise le badge à moins de 3,6 m pour le prendre.');
}
export function update(s,dt,speed,turn,assist){
 s.clock+=dt;s.walk+=speed*dt;
 for(let k of ['extension','wave','stumble'])s[k]=Math.max(0,s[k]-dt);
 if(s.pour>=0){
  s.level+=dt*(assist?.23:.36);
  if(!bearing(s,'machine').close){s.pour=-1;s.level=0;say(s,'Piko','Approche-toi de la machine pour resservir.')}
  else if(s.level>=1){spill(s,s.pour,'Ça déborde ! Recommence ce café.');s.pour=-1;s.level=0}
 }
 if(!s.role&&s.clock>=s.nextHiccup&&ready(s)&&!s.stable){
  s.signal=4;s.nextHiccup=s.clock+27;say(s,'Milo','Hoquet imminent ! Stabilise avec Espace ou le bouton Appui.',4);
 }
 if(s.signal>0){
   s.signal=Math.max(0,s.signal-dt);
   if(!s.signal&&!s.stable){s.stumble=1.7;say(s,'Milo','Hic ! Ralentis le temps que le café se calme.')}
 }
 const risk=s.stable||assist ? 0 : (speed>2.65?.99:0)+(s.stumble>0?.7:0)+Math.min(turn,6)*.24;
 s.slosh=clamp(s.slosh+dt*(risk-.4),0,1);
 if(!s.role&&s.slosh>=.999 && s.coffee.some((v,i)=>v>0&&!s.brace[i])){
  const i=s.coffee.findIndex((v,i)=>v>0&&!s.brace[i]);
  spill(s,i,'La tasse a glissé. Reviens à la machine ou utilise un appui.');
 }
 if(s.role||!s.coffee.some(Boolean))s.slosh=0;
}
export function social(s,r){
 if(!ready(s)||s.role||!bearing(s,'june').close)return;
 if(r==='call'){s.called=true;s.wave=4;say(s,'Piko','Je lève la main derrière toi. Fais-moi signe quand tu veux.');return}
 if(!roles[r]||(r==='wave'&&!s.called))return;
 s.role=r;s.signal=0;s.stable=false;s.brace=[false,false];s.coffee=[0,0];s.wave=r==='wave'?3:0;
 const line={gift:'Un café pour moi ? Merci ! Tu peux régler le projecteur ?',wave:'Tu connais Bernard ? Parfait, tu vas le présenter au micro.',help:'Je garde tes cafés. Retrouve le câble dans le meuble bleu.'}[r];
 note(s,'June te confie le rôle de '+roles[r].toLowerCase()+'.');say(s,'June',line,6);
}
export const beats={
 mic:[['Présenter le directeur','Bernard Hale','Martin Cole','June Avery'],['Il dirige…','Le ferry','Le festival','La laverie'],['Il ferme les yeux. Tu proposes…','Un réveil brutal','De tout annuler','Une minute de réflexion']],
 cable:[['Quel câble porte le signal vidéo ?','Audio • rouge','Vidéo • cyan','Secteur • noir']],
 lane:[['« D’où viennent ces deux mètres de bras ? »','Du reflet du hall','De ma manche','Montrer le coude']]
};
export function choose(s,id,which){
 if(objective(s)[0]!==id||!bearing(s,id).close)return;
 if(id==='lane'){
  s.talked=true;s.cleared=which===0;s.tries+=which===0?0:1;
  note(s,s.cleared?'La vidéo est classée après examen du reflet.':'Lane conserve la vidéo et poursuit la filature.');
  say(s,'Lane',s.cleared?'Une vitre doublée… Je vais classer la vidéo.':'On se reverra à la sortie, monsieur Cole.');
 }else if(id==='mic'){
  if(which===s.step){
   s.step++;s.wave=1.5;
   if(s.step===3){s.done=true;note(s,'Bernard a terminé son discours en dormant.')}
   else say(s,'Piko',s.step===1?'Je dirige la fête du port, tu te rappelles ?':'Je vais réfléchir. Les yeux fermés.');
  }else{s.tries++;say(s,'Piko',['Bernard Hale ! Regarde ma fiche.','Je dirige le festival.','Une minute pour réfléchir. Je dors debout !'][s.step])}
 }else if(id==='cable'){
  if(which===1){s.cable=true;say(s,'Piko','Câble vidéo en main. La prise cyan est sur le projecteur.')}
  else{s.tries++;say(s,'Milo','Cette prise ne convient pas. Cherche le cyan.')}
 }
}
export function tune(s,assist){
 const value=.5-.5*Math.cos(s.clock*(assist?1.18:2.2));
 const center=(s.role==='help'?[.29,.70]:[.67,.33,.57])[s.step]??.5;
 const half=assist?.24:.155;
 return {value,lo:clamp(center-half,0,1),hi:clamp(center+half,0,1)};
}
export function lock(s,assist){
 if(objective(s)[0]!=='lens'||!bearing(s,'lens').close)return;
 const {lo,hi,value}=tune(s,assist);
 if(value>=lo&&value<=hi){
  s.step++;s.done=s.step===(s.role==='help'?2:3);
  if(s.done)note(s,s.role==='gift'?'Image nette. June te réserve une place.':'Signal rétabli. Ta première réunion peut débuter.');
  else say(s,'Piko','Parfait. Maintenant, le réglage suivant.');
 }else{s.tries++;say(s,'Piko','Un peu à côté. Attends que l’aiguille rentre dans la zone verte.')}
}
// La même enveloppe sert au guidage et aux déplacements manuels.
export function free(x,z,blocks,door){
 if(Math.abs(x)>7.55||z>6.48||z< -8.34)return false;
 if(!door&&Math.abs(z+3)<.36)return false;
 for(const [x0,x1,z0,z1] of blocks)if(x>x0-.31&&x<x1+.31&&z>z0-.31&&z<z1+.31)return false;
 return true;
}
export function route(s,blocks){
 const id=objective(s)[0];
 // Un quart de mètre par cellule. Interdire les diagonales à travers un coin.
 const dest={machine:[-.75,3.25],june:[2.75,1.5],badge:[1.25,3],reader:[1.5,-1.75],door:[0,-3.75],lane:[-1,-4.25],mic:[0,-4],lens:[1,-4.75],cable:[-3.5,-4.5]}[id];
 const cells=[[Math.round(s.x*4),Math.round(s.z*4),-1]];
 const seen=new Set([cells[0][0]+cells[0][1]*100]),dirs=[[0,-1],[1,0],[-1,0],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]];
 let best=0,dist=Infinity;
 for(let n=0;n<cells.length;n++){
  const [a,b]=cells[n],x=a/4,z=b/4;
  const d=Math.hypot(x-dest[0],z-dest[1]);
  if(d<dist){best=n;dist=d}
  if(d===0)break;
  for(const [dx,dz] of dirs){
   const u=a+dx,v=b+dz,k=u+v*100;
   if(seen.has(k)||!free(u/4,v/4,blocks,s.door))continue;
   if(dx&&dz&&(!free(x,v/4,blocks,s.door)||!free(u/4,z,blocks,s.door)))continue;
   seen.add(k);cells.push([u,v,n]);
  }
 }
 const points=[];
 for(let n=best;n>0;n=cells[n][2])points.push([cells[n][0]/4,cells[n][1]/4]);
 return points.reverse();
}
