// M02. Mètres et secondes. La progression longitudinale est bornée par les
// véhicules, le feu, la borne puis la barrière, y compris à faible cadence.
export const stop=7.5, booth=19.2, exit=26.5;
const cap=(x,a,b)=>Math.max(a,Math.min(x,b));
const ease=(a,b,v)=>a+cap(b-a,-v,v);
export function start(){
 return {clock:0,walk:0,x:0,speed:0,steer:0,yaw:0,pitch:0,step:1,mode:'drive',heat:0,
  guide:false,stable:false,brace:[false,false],extension:0,pour:-1,thanked:false,
  incidents:0,contact:false,wet:0,wipers:true,sweep:0,seat:0,glass:1,gate:0,focus:false,
  wave:0,route:'',assisted:false,cover:false,evidence:0,delay:0,until:0,line:'',done:false};
}
function say(s,line,time=4){s.line=line;s.until=s.clock+time}
export function green(s){return s.clock>=3.9}
export function approach(s){return 6.35+Math.max(0,s.clock-2.55)*3.02}
function target(s){return s.step===1?stop:s.step===2?booth:exit}
function gauge(s){
 const half=s.mode==='clip'?(s.easy?.26:.15):s.heat>=2?.12:.21;
 const center=s.mode==='clip'?.6:.42;
 const value=s.assisted&&s.mode==='clip'?center:.5-.5*Math.cos(s.clock*(s.easy?1.18:2.23));
 return {value,lo:center-half,hi:center+half};
}
function align(s){const {lo,hi,value}=gauge(s);return value>=lo&&value<=hi}
function acquire(s,route,video=false){
 s.route=route;s.evidence=video?2:0;s.delay=route==='return'?1.25:1.04;s.mode='reach';
 if(route==='arm')s.extension=1;
 say(s,{seat:'Tu l’as ! Et le volant est toujours fixé à la voiture.',clip:'La pince au bureau, le ticket dans la poche. Parfait.',
  arm:video?'Un passager a filmé ton reflet. Deux points au dossier.':'Ton bras est passé derrière le montant. Personne ne t’a vu.',
  return:'Il s’envole ! Le conducteur derrière toi le déposera à l’accueil.'}[route],4);
}
function finish(s){
 s.done=true;s.speed=0;s.guide=false;
 s.result={
  title:{seat:'À deux centimètres près',clip:'Le trombone de service',arm:'Le bras long',return:'Le ticket voyageur'}[s.route],
  summary:({seat:'Tu as avancé le siège juste assez pour attraper le ticket.',clip:s.assisted?'Bulle a guidé ta pince depuis sa navette.':'La pince a attrapé le ticket du premier coup.',
   arm:s.evidence?'Le passager voisin a filmé le coude dans la vitre.':'Le montant a caché ton coude au bon moment.',
   return:'Le voisin a rattrapé le ticket. Il te reconnaîtra à l’accueil.'}[s.route])+
    (s.thanked?' Le conducteur a répondu à ton salut.':' Tu as oublié de remercier la file.'),
  route:s.route,evidence:s.evidence,incidents:s.incidents,objectives:[s.thanked,s.incidents===0,!s.evidence]};
}
function fold(s){s.mode='options';s.assisted=false;s.cover=false;s.focus=true}
export function act(s,i){
 if(s.done)return;
 if(i==='brace'){s.stable=!s.stable;s.brace=[s.stable,s.stable];say(s,s.stable?'Marche lente. Tu peux viser le bord de la voie.':'Appuis libres. Attention à la bordure.',2);return}
 if(i==='radio'){
  if(s.mode==='clip'){s.assisted=true;say(s,'J’ai bloqué la pince dans l’axe depuis le minibus. Saisis !');return}
  if(s.mode==='arm'){s.cover=true;say(s,'Bras derrière le montant. Déploie seulement dans le vert.');return}
  say(s,({drive:'Avance avec le stick ou le guidage. Relâche pour freiner.',thanks:'Ce conducteur nous laisse passer. Fais-lui signe avant de repartir.',
   options:'La pince est dans le vide-poche. Je peux te donner le bon angle.',
   seat:'La vitre reste fermée pour ajuster le siège. Rapproche-toi, puis baisse-la.',
   grab:'Ton épaule est à portée. Le ticket dépasse de deux centimètres.'})[s.mode]||'C’est bon, tu peux passer la barrière.');
  return;
 }
 if(i==='guide'){
  if(s.mode==='drive'){s.guide=!s.guide;s.focus=false}
  else if(s.mode==='thanks')say(s,'Tu es à l’arrêt. Réponds au conducteur avant de repartir.');
  else if(s.step===3){s.focus=true;say(s,'La borne est à ta gauche. Choisis comment t’y prendre.')}
  return;
 }
 if(s.mode==='drive'){
  if(i===0){s.guide=!s.guide;s.focus=false}
  if(i===1){s.wipers=!s.wipers;say(s,s.wipers?'Essuie-glaces relancés.':'Les gouttes vont masquer la route. Relance les balais.',2.5)}
  if(i===2){s.yaw=0;s.pitch=0}
 }else if(s.mode==='thanks'){
  if(i!==0&&i!==1)return;
  s.thanked=i===0;s.wave=s.thanked?1.25:0;s.mode='drive';s.step=2;
  say(s,s.thanked?'Il te fait signe. Prends la file de gauche, vers le parking.':'Il te laisse entrer quand même. Direction la borne.');
 }else if(s.mode==='options'){
  if(![0,1,2].includes(i))return;
  s.mode=['seat','clip','arm'][i];s.focus=true;s.until=0;
 }else if(s.mode==='seat'){
  if(i===0){s.mode='adjust';s.delay=1.28;say(s,'Je vérifie ton angle. Avance un peu… stop !',1.25)}
  if(i===1)fold(s);
 }else if(s.mode==='grab'&&i===0)acquire(s,'seat');
 else if(s.mode==='clip'){
  if(i===0){
   if(align(s))acquire(s,'clip');
   else{s.incidents++;acquire(s,'return')}
  }else if(i===1)act(s,'radio');
  else if(i===2)fold(s);
 }else if(s.mode==='arm'){
  if(i===0)acquire(s,'arm',!s.cover||!align(s));
  else if(i===1){s.cover=true;say(s,'Jette un œil au reflet. Vise la bande verte.',2)}
  else if(i===2)fold(s);
 }
}
export function update(s,dt,input={},cfg={}){
 if(s.done)return;
 const {x=0,y=0,lookX=0,lookY=0}=input;
 s.clock+=dt;s.easy=!!cfg.assist;
 s.delay=Math.max(0,s.delay-dt);s.wave=Math.max(0,s.wave-dt);
 s.wet=cap(s.wet+dt*(s.wipers?-.83:.14),0,1);
 s.sweep=s.wipers?(s.sweep+dt*4.4)%(Math.PI*2):ease(s.sweep,s.sweep>Math.PI?Math.PI*2:0,dt*4.4);
 if(lookX||lookY){s.focus=false;s.guide=false;s.yaw=cap(s.yaw-lookX*dt*1.78*(cfg.speed||1),-1.34,1.42);s.pitch=cap(s.pitch-lookY*dt*1.2*(cfg.speed||1),-.55,.47)}
 if(s.focus||s.guide){
  const framing=s.focus?1:s.step===2?cap((s.walk-booth+2.7)/2.7,0,1):0;
  s.yaw=ease(s.yaw,1.055*framing,dt*2.7);s.pitch=ease(s.pitch,.05*framing,dt*2.5);
 }
 if(s.mode==='drive'){
  if(Math.abs(x)+Math.abs(y)>.05)s.guide=false;
  const goal=target(s);
  const ahead=approach(s)-5.25;
  const barrier=s.step===4&&s.gate<.85?booth:goal;
  const limit=Math.min(ahead,green(s)?goal:stop-1,barrier);
  const gap=Math.max(0,limit-s.walk);
  const cruise=s.stable?1.27:2.9;
  const throttle=s.guide?1:cap(y,0,1);
  const speed=Math.min(cruise*throttle,Math.sqrt(6.6*gap));
  s.speed=ease(s.speed,speed,(speed>s.speed?2.45:4.7)*dt);
  const travel=Math.min(gap,s.speed*dt);
  s.walk+=travel;
  // Couloir étroit. Une roue contre la bande sonore compte un seul incident.
  const steer=s.guide?cap((s.step===2?-.14-s.x:-s.x)*3,-1,1):x;
  s.steer=ease(s.steer,steer,dt*3);
  const nx=s.x+travel*s.steer*.32;
  if(Math.abs(nx)>.46&&!s.contact){
   if(!s.stable&&!s.easy){s.incidents++;say(s,'Tu frottes la bordure. Redresse le volant ou passe en marche lente.')}
   s.contact=true;
  }
  if(Math.abs(nx)<.39||s.speed===0)s.contact=false;
  s.x=cap(nx,-.46,.46);
  if(gap<=travel+.001)s.speed=0;
  if(s.walk>=goal-.001){
   s.walk=goal;s.speed=0;s.steer=0;s.contact=false;
   if(s.step===1){s.mode='thanks';s.until=0}
   else if(s.step===2){s.step=3;s.mode='options';s.until=0;s.focus=s.guide}
   else finish(s);
   s.guide=false;
  }
 }
 if(s.mode==='adjust'){
  s.seat=ease(s.seat,1,dt*1.55);s.x=ease(s.x,-.32,dt*.77);
  if(!s.delay)s.mode='grab';
 }
 const closeWindow=s.step!==3||s.mode==='seat'||s.mode==='adjust';
 s.glass=ease(s.glass,closeWindow?1:0,dt*2.5);
 if(s.mode==='reach'){
  s.extension=s.route==='arm'?Math.sin(Math.PI*s.delay/1.04):0;
  if(!s.delay){s.step=4;s.mode='drive';s.focus=false;s.extension=0}
 }
 if(s.step===4)s.gate=Math.min(1,s.gate+dt*1.18);
}
export function view(s){
 const goal=['','Suivre la file','Rejoindre la borne','Prendre le ticket','Passer la barrière'][s.step];
 const gap=Math.max(0,target(s)-s.walk);
 const desk=s.step===3;
 const moving=s.mode==='drive';
 const labels=['','Avancer','Rejoindre la borne','','Sortir du parking'];
 const actions=({drive:[s.guide?'Freiner':labels[s.step],s.wipers?'Couper les balais':'Relancer les balais','Recentrer'],
  thanks:['Remercier','Passer sans saluer'],options:['Régler le siège','Pince à dossiers','Bras extensible'],
  seat:['Se rapprocher','Retour'],adjust:[],grab:['Prendre le ticket'],clip:['Saisir','Aide de Bulle','Retour'],
  arm:['Déployer','Masquer le coude','Retour'],reach:[]})[s.mode];
 const info=({
  drive:s.step===1&&!green(s)?['Attends le feu vert. Je fais signe aux voitures.','Le frein garde la distance avec la file.']:
   s.step===1?['C’est vert. Un conducteur nous fait une place.','Roule au pas jusqu’au marquage.']:
   s.step===2?['La borne est à gauche. Je la vois depuis mon minibus.','Arrête-toi devant le ticket.']:
   ['Laisse monter la barrière. Tu peux repartir.','Passe sous la flèche verte.'],
  thanks:['Le conducteur à droite te laisse entrer.','Un petit signe de la main ?'],
  options:['Deux centimètres trop loin ! Choisis ton outil.','Siège, pince ou coude mécanique ?'],
  seat:['Ferme la vitre et avance le siège sous la pluie.','Quelques centimètres devraient suffire.'],
  adjust:['Je te guide jusqu’au bord de la voie.','Siège en mouvement…'],
  grab:['La vitre descend. Ta main y arrive maintenant.','Le ticket est à portée.'],
  clip:[s.assisted?'J’ai stabilisé la pince. Vas-y !':'Prends la pince ou demande-moi de la guider.','Saisis dans le vert ou appelle Bulle.'],
  arm:[s.cover?'Le passager surveille encore le reflet.':'Le passager filme la vitre ! Cache ton coude.','Masque le coude, puis déploie dans le vert.'],
  reach:['Le ticket sort de la borne.','Validation du passage…']})[s.mode];
 return {step:s.step,total:4,goal,actions,hint:info[1],speaker:'Bulle',line:s.until>s.clock?s.line:info[0],
  meters:desk?(s.seat===1?'À portée':'2 cm'):gap.toFixed(1)+' m',
  left:moving?Math.round(s.speed*3.6)+' km/h':({arm:'Coude',clip:'Pince',thanks:'Salut',grab:'Ticket'})[s.mode]||'Main libre',
  right:s.stable?'Appui':s.wipers?'Balais':'Pluie',
  camera:s.evidence?'FBI +2':desk?(s.cover?'Reflet':'Caméra'):s.heat>=2?'Filature':'Hors champ',
  gauge:['clip','arm'].includes(s.mode)?gauge(s):undefined};
}
