import * as T from './vendor/three.module.js';

// M03 • Bellhaven, étage de la direction. Les dimensions et obstacles sont en mètres.
export function buildOffice(scene) {
  const door = new T.Group(), blocks = [], batches = new Map(), props = new T.Group();
  scene.add(props, door);
  props.name = 'Bellhaven • agence'; door.name = 'Porte du conseil';
  const PI = Math.PI, TAU = 2 * PI;
  let seed = 3693;
  const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
  const pick = a => a[Math.floor(rand()*a.length)];
  const dark = 0x1e3338, trim = 0x355054, ink = 0x142932, ivory = 0xf3edda,
    brass = 0xd8a465, teal = 0x126164, orange = 0xe37036, red = 0xc65337;
  const mat = (options = {}) => new T.MeshStandardMaterial({ roughness:.74, ...options });
  const plain = mat(), metal = mat({metalness:.25, roughness:.4});
  const lit = new T.MeshBasicMaterial({toneMapped:false});
  const glass = new T.MeshBasicMaterial({color:0x90d5db, opacity:.095, transparent:true, depthWrite:false, side:T.DoubleSide});
  const frosting = new T.MeshBasicMaterial({color:0xd9edec, opacity:.35, transparent:true, depthWrite:false, side:T.DoubleSide});
  const cube = new T.BoxGeometry(), cyl = new T.CylinderGeometry(.5,.5,1,16),
    potGeo = new T.CylinderGeometry(.5,.38,1,18), ball = new T.SphereGeometry(.5,10,7), plane = new T.PlaneGeometry();
  const temp = new T.Object3D();
  // Un seul appel de dessin par combinaison de géométrie, matériau et type d'ombre.
  function put(g,m,c,x,y,z,w,h,d,ry=0,rx=0,rz=0,cast=true,container=props) {
    const k = [g.id,m.id,cast,container.id].join('/');
    if (!batches.has(k)) batches.set(k,{g,m,cast,container,items:[]});
    temp.position.set(x,y,z); temp.rotation.set(rx,ry,rz,'YXZ'); temp.scale.set(w,h,d); temp.updateMatrix();
    batches.get(k).items.push([temp.matrix.clone(),new T.Color(c)]);
  }
  function box(x,y,z,w,h,d,c,m=plain,ry=0,cast=true) {
    put(cube,m,c,x,y,z,w,h,d,ry,0,0,cast);
  }
  function cylinder(x,y,z,w,h,c,m=plain) {
    put(cyl,m,c,x,y,z,w,h,w);
  }
  function panel(x,y,z,w,h,m,ry=0,rx=0) {
    put(plane,m,0xffffff,x,y,z,w,h,1,ry,rx,0,false);
  }
  function obstacle(x1,x2,z1,z2) { blocks.push([x1,x2,z1,z2]); }
  function paint(w,h,draw) {
    const canvas = document.createElement('canvas');
    canvas.width=w; canvas.height=h;
    const ctx=canvas.getContext('2d'); draw(ctx,w,h);
    const tex=new T.CanvasTexture(canvas); tex.colorSpace=T.SRGBColorSpace;
    tex.anisotropy=4; tex.wrapS=tex.wrapT=T.RepeatWrapping;
    return tex;
  }
  function artwork(w,h,draw) {
    return new T.MeshBasicMaterial({map:paint(w,h,draw),side:T.DoubleSide});
  }
  const grain = paint(512,512,(c,w,h)=>{
    c.fillStyle='#ffecdb'; c.fillRect(0,0,w,h);
    for(let i=0;i<2000;i++){
      const y=rand()*h;
      c.strokeStyle=rand()<.48?'rgba(75,26,4,.09)':'rgba(255,235,191,.18)';
      c.lineWidth=.25+rand()*2.2;
      const k=3*Math.sin(y*.076); c.beginPath(); c.moveTo(0,y);
      c.bezierCurveTo(224,y+k,276,y-2*k,w,y); c.stroke();
    }
  });
  const oak=mat({map:grain,roughness:.48});
  function stoneTex(c,w,h) {
    c.fillStyle='#faf9f2';c.fillRect(0,0,w,h);
    for(let i=0;i<20000;i++){
      c.fillStyle=pick(['#292c251c','#5a563719','#a75b2e26','#fff8']);
      c.fillRect(rand()*w,rand()*h,.5+rand()*2,.4+rand()*1.7);
    }
  }
  const terrazzo=mat({map:paint(512,512,stoneTex), roughness:.45});
  const floorTex=paint(512,512,(c,w,h)=>{
    stoneTex(c,w,h); c.strokeStyle='#58544950';c.lineWidth=1.5;
    c.strokeRect(0,0,w,h); c.strokeStyle='#65686036';c.strokeRect(w*.5,0,w*.5,h*.5);c.strokeRect(0,h*.5,w*.5,h*.5);
  });
  floorTex.repeat.set(6,6);
  const stone=mat({map:floorTex,roughness:.64});
  const ao = new T.MeshBasicMaterial({transparent:true,opacity:.65,depthWrite:false,
    map:paint(128,128,c=>{
      const g=c.createRadialGradient(64,64,5,64,64,64);
      g.addColorStop(0,'rgba(33,18,14,0.82)');g.addColorStop(.7,'rgba(46,27,17,0.38)');g.addColorStop(1,'rgba(36,20,17,0)');
      c.fillStyle=g;c.fillRect(0,0,128,128);
    })});
  const shadow=(x,z,w,d,y=.007)=>panel(x,y,z,w,d,ao,0,-PI/2);
  const logo=artwork(1536,460,(c,w,h)=>{
    c.fillStyle='#104348'; c.fillRect(0,0,w,h);
    c.fillStyle='#ff9c54';c.beginPath();c.arc(208,206,125,PI,TAU);c.fill();
    for(let i=0;i<4;i++){
      c.strokeStyle=i===0?'#ffeac9':'#6dc7b6';c.lineWidth=13;
      c.beginPath();for(let j=0;j<=100;j++)c.lineTo(83+2.5*j,226+i*26+11*Math.sin(j*.08));c.stroke();
    }
    c.fillStyle='#fff0cc';c.font='bold 164px Arial,sans-serif';c.fillText('BELLHAVEN',404,247);
    c.fillStyle='#80cdc4';c.font='bold 44px monospace';c.fillText('F E S T I V A L   D U   P O R T',416,330);
  });
  function sign(title,color='#142e33',text='#fff3ce') {
    return artwork(768,92,(c,w,h)=>{
      c.fillStyle=color;c.fillRect(0,0,w,h);
      c.font='bold 53px monospace'; c.fillStyle=text; c.textAlign='center';c.fillText(title,w/2,65,730);
    });
  }
  const poster=artwork(384,540,(c,w,h)=>{
    c.fillStyle='#ffebca';c.fillRect(0,0,w,h); c.fillStyle='#123e40';c.font='bold 38px sans-serif';c.fillText('BELLHAVEN',30,66);
    c.fillStyle='#b84826';c.font='bold 22px monospace';c.fillText('FÊTE DU PORT    /  08',30,103);
    c.fillStyle='#ee7e3a';c.beginPath();c.arc(215,282,123,0,TAU);c.fill();
    for(let j=0;j<4;j++){
      c.beginPath();c.moveTo(0,540);for(let i=0;i<=w;i+=2)c.lineTo(i,326+46*j+42*Math.sin(i/110+j));
      c.lineTo(w,540);c.fillStyle=['#bc512f','#ffdea0','#438e83','#143d44'][j];c.fill();
    }
  });
  scene.background=new T.Color(0xfae8c5);
  scene.fog=new T.FogExp2(0xffecd3,.019);
  scene.add(new T.HemisphereLight(0xfff9ed,0xe3c4a0,1.96));
  const sun=new T.DirectionalLight(0xffe6bf,2.38);
  sun.position.set(-12,7,5.5);sun.target.position.set(.1,.4,-1.3);
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-12,right:12,bottom:-8,top:8,near:.5,far:36});
  sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias=-.0002;sun.shadow.normalBias=.018;
  scene.add(sun,sun.target);
  const fill=new T.DirectionalLight(0xbeeaff,.72);fill.position.set(6,3,-7);scene.add(fill);
  // Murs, baies, lames de stores et rails des plafonniers.
  box(0,-.055,-1,16,.11,16,0xd9cbb6,stone,0,false);
  box(0,3.87,-1,16.3,.14,16.3,0xf5ebd6,plain,0,false);
  for(const z of [-9.08,7.08])box(0,1.9,z,16.3,3.8,.16,0xead8bb,plain,0,false);
  for(const s of [-1,1]){
    box(s*8,.22,-1,.18,.44,16,0xdbcdb6);
    box(s*7.93,.44,-1,.36,.065,16,ivory);
    for(let i=0;i<=8;i++)box(s*8,2,-9+i*2,.11,3.6,.09,trim,metal);
    for(const y of [.5,2.94,3.64])box(s*8,y,-1,.085,.075,16,dark,metal);
    for(let i=0;i<9;i++)put(cube,plain,ivory,s*7.91,3.63-i*.094,-1,.13,.022,16,0,0,s*.45);
    for(let i=0;i<8;i++)box(s*7.97,3.22,-8+i*2,.025,1.12,.025,0xe5d6be);
  }
  for(let i=-8;i<=8;i++)box(i,3.79,-1,.016,.026,16,0xb7b09c,plain,0,false);
  for(let i=-9;i<=7;i++)box(0,3.79,i,16,.026,.016,0xb7b09c,plain,0,false);
  for(const x of [-5.55,0,5.55])for(const z of [-6.65,-.92,4.7]){
    const width=x===0?3.5:2.55;
    for(const s of [-1,1])box(x+s*width*.4,3.53,z,.012,.48,.012,ink,metal,0,false);
    box(x,3.29,z,width,.09,.19,trim,metal,0,false);box(x,3.242,z,width-.08,.018,.157,0xffedc4,lit,0,false);
  }
  for(const x of [-3.23,3.23])for(const z of [-5,1.5,5.5]){
    box(x,3.76,z,.81,.037,.77,0x998e7c,plain,0,false);
    for(let i=0;i<8;i++)box(x,3.731,z-.31+i*.09,.717,.021,.047,0xe8dbc4,plain,0,false);
  }
  // Sas libre sur 2,8 m. Battant coulissant vers la droite devant la seconde vitre.
  for(const s of [-1,1]){
    const x=s*4.7;
    panel(x,1.81,-3,6.6,3.56,glass);
    for(const y of [.8,.84,1.14])panel(x,y,-3,6.6,.019,frosting);
    panel(x,.986,-3,6.6,.21,frosting);
    for(const xx of [1.435,3.65,5.78,7.95])box(s*xx,1.9,-3,.067,3.8,.083,dark,metal);
    for(const yy of [.05,2.66,3.72])box(x,yy,-3,6.6,.084,.085,dark,metal);
    obstacle(s<0?-8:1.4,s<0?-1.4:8,-3.04,-2.96);
  }
  box(0,3.25,-3,2.84,1.1,.12,teal);
  box(0,2.67,-3,2.91,.145,.2,dark,metal);
  panel(0,3.09,-2.929,2.33,.28,sign('01   /   CONSEIL','#126160'));
  box(0,2.76,-2.926,2.82,.024,.038,0xffb653,lit);
  for(const x of [-1.368,1.368])put(cube,metal,trim,x,1.308,-3.09,.052,2.60,.05,0,0,0,true,door);
  for(const y of [.04,2.573])put(cube,metal,trim,0,y,-3.09,2.78,.07,.05,0,0,0,true,door);
  put(plane,glass,0xffffff,0,1.31,-3.09,2.71,2.49,1,0,0,0,false,door);
  for(const y of [.83,.9,1.11])put(plane,frosting,0xffffff,0,y,-3.09,2.71,y===.9?.1:.027,1,0,0,0,false,door);
  put(cube,metal,brass,-1.22,1.23,-3.022,.032,.6,.046,0,0,0,false,door);
  for(const y of [.965,1.5])put(cube,metal,brass,-1.22,y,-3.057,.032,.04,.074,0,0,0,false,door);
  // Îlot de préparation, face avant cannelée et arêtes en laiton brossé.
  obstacle(-1.85,1.85,1.2,2.4);
  shadow(0,1.8,5.9,2.54);shadow(0,1.86,5.7,1.86);
  box(0,.09,1.8,3.46,.18,1,dark);
  box(0,.14,1.8,3.5,.038,1.025,brass,metal);
  box(0,.505,1.8,3.55,.724,1.07,0x234f4c);
  for(let i=0;i<49;i++)box(-1.73+i*.072,.5,2.34,.039,.69,.038,0x356662);
  for(let i=0;i<4;i++){
    box(-1.3125+.875*i,.5,1.252,.863,.69,.036,0xc38953,oak);
    box(-1.3125+.875*i,.738,1.215,.31,.026,.036,brass,metal);
  }
  box(0,.847,1.8,3.64,.044,1.143,brass,metal);
  box(0,.901,1.8,3.7,.078,1.2,0xfff4df,terrazzo);
  box(0,.491,2.373,1.44,.318,.04,0x153e40);
  panel(0,.493,2.396,1.38,.166,sign('PAUSE   /   CAFÉ','#153e40'));

  // Fauteuils à cinq branches, dossier incliné et accoudoirs.
  function chair(x,z,s,color) {
    shadow(x,z,1.1,1.1,.022);
    cylinder(x,.242,z,.07,.38,trim,metal);
    for(let i=0;i<5;i++){
      const a=i*TAU/5;
      box(x+Math.sin(a)*.126,.115,z+Math.cos(a)*.126,.04,.034,.26,trim,metal,a);
      put(ball,plain,dark,x+Math.sin(a)*.253,.069,z+Math.cos(a)*.253,.07,.1,.07);
    }
    box(x,.419,z,.55,.098,.5,color);
    put(cube,plain,color,x,.743,z+s*.24,.52,.62,.084,0,.146*s,0);
    for (const t of [-1,1]){
      box(x+t*.251,.537,z,.027,.194,.027,trim,metal);
      box(x+t*.251,.642,z,.058,.046,.262,dark);
    }
  }
  function plant(x,z,size,y=0) {
    const s=size;
    shadow(x,z,s*1.05,s*1.05,y+.008);
    put(potGeo,plain,0xf5dfbd,x,y+s*.215,z,s*.47,s*.43,s*.47);
    cylinder(x,y+s*.429,z,s*.445,s*.014,0x443020);
    for (let i=0;i<16;i++){
      const a=i*2.4,k=rand(),r=.072+k*.325;
      const h=.65+rand()*.36;
      const angle=Math.asin(Math.min(.96,r/(h*.5)));
      const shift=Math.sin(angle)*h*.412;
      put(ball,plain,pick([0x286748,0x559554,0x32704b,0x759a4b]),x+s*shift*Math.sin(a),y+s*(.422+h*.412*Math.cos(angle)),z+s*shift*Math.cos(a),s*.17,s*h,s*.054,a,angle,0,false);
    }
  }
  // Salle du conseil. Un large passage devant la table mène au pupitre et au câble.
  box(0,.004,-6.76,9.3,.008,4.2,0x356269);
  for (const s of [-1,1]){
    box(0,.009,-6.76+s*1.97,9.1,.004,.019,brass);
    box(s*4.52,.009,-6.76,.019,.004,3.95,brass);
  }
  box(0,1.9,-8.92,16,3.8,.14,0x946043,oak);
  for(let i=-49;i<=49;i++)box(i*.159,1.9,-8.804,.12,3.8,.094,0xd19a6f,oak,0,false);
  box(0,1.98,-8.697,5.19,1.588,.13,brass,metal);
  panel(0,1.98,-8.62,5.14,1.54,logo);
  for(const s of [-1,1]){
    box(s*2.72,1.98,-8.7,.04,1.49,.055,0xffde9c,lit);
    plant(s*5.87,-8,1.84);obstacle(s*5.87-.48,s*5.87+.48,-8.6,-7.53);
    panel(s*4.16,1.91,-8.725,.91,1.32,poster);
    box(s*2.4,.375,-6.75,.44,.74,1.29,dark);
  }
  obstacle(-3.64,3.64,-7.79,-5.71);
  shadow(0,-6.75,9.24,3.91,.013);
  box(0,.747,-6.75,7.28,.093,2.08,0xb87d4d,oak);
  box(0,.696,-6.75,7.23,.017,2,brass,metal);
  box(0,.797,-6.75,6.37,.012,.22,dark);
  for(const s of [-1,1]) for(const x of [-2.99,-1.76,-.60,.60,1.76,2.99]){
    if(s<0) {
      chair(x,-8.066,s,0x39646a);
      obstacle(x-.3,x+.3,-8.43,-7.775);
    }
    box(x,.8,-6.75+s*.735,.3,.012,.219,ivory,plain,rand()*.15);
    box(x+.174,.806,-6.75+s*.735,.012,.014,.15,trim,metal,rand()*.2);
    cylinder(x-.295,.86,-6.75+s*.54,.078,.132,teal);
  }
  // Bureaux près des baies.
  const screen=artwork(384,220,(c,w,h)=>{
    c.fillStyle='#182f3a';c.fillRect(0,0,w,h);
    c.fillStyle='#63bbb0';c.font='bold 17px sans-serif';c.fillText('BELLHAVEN    /    PLANNING',19,31);
    for(let i=0;i<5;i++){
      c.fillStyle='#416167';c.fillRect(18,53+i*31,343,19);
      c.fillStyle=i===2?'#ff8b4e':'#8fc2ba';c.fillRect(29+i*31,57+i*31,80+rand()*129,11);
    }
  });
  for (const x of [-5.7,5.7]) for(const z of [-1.22,3.54]){
    obstacle(x-1.42,x+1.42,z-.55,z+.55);
    shadow(x,z,4.1,2.1);
    box(x,.742,z,2.84,.058,1.1,0xd3a16b,oak);
    for(const s of [-1,1]){
      box(x+s*1.25,.354,z,.075,.71,.88,trim,metal);
      const xx=x+s*.64;
      chair(xx,z+.87,1,pick([red,trim,trim,teal]));
      obstacle(xx-.3,xx+.3,z+.55,z+1.21);
      box(xx,.789,z-.154,.273,.026,.188,dark);
      box(xx,.908,z-.164,.095,.244,.079,trim,metal);
      box(xx,1.153,z-.144,.726,.431,.046,dark);
      panel(xx,1.153,z-.119,.683,.39,screen);
      box(xx,.785,z+.203,.394,.021,.153,0x354549,plain,rand()*.1);
      put(ball,plain,ivory,xx+.303,.793,z+.215,.063,.042,.118);
      for(let j=0;j<4;j++)box(xx,.798,z+.147+j*.033,.36,.006,.02,0x80857c);
      for(let j=0;j<4;j++)box(xx+.471*s,.785+j*.025,z-.097,.212,.024,.285,pick([orange,ivory,ivory,red,trim]),plain,.13*rand());
    }
    plant(x,z-.22,.39,.772);
  }
  for(const x of [-7.19,7.19]){
    plant(x,1.71,1.73);obstacle(x-.385,x+.385,1.29,2.13);
    plant(x,5.94,1.63);obstacle(x-.36,x+.36,5.53,6.35);
  }
  // Rangements de la cuisine. Les rails de lumière soulignent la crédence.
  for(const s of [-1,1]){
    const x=s*3.35;
    box(x,1.48,6.95,4.24,2.96,.1,teal);
    obstacle(x-2.12,x+2.12,6.31,7);
    for(let i=0;i<6;i++) {
      const xx=x-1.75+i*.7;
      box(xx,.46,6.65,.685,.91,.62,0xc58249,oak);
      box(xx,2.401,6.765,.687,.83,.47,0xd0a16b,oak);
      for(const y of [.807,2.105]) box(xx,y,y<1?6.304:6.495,.26,.024,.03,brass,metal);
    }
    box(x,.93,6.642,4.25,.073,.708,ivory,terrazzo);
    box(x,1.978,6.655,4.165,.032,.144,0xffde9c,lit);
    plant(x+.99,6.627,.67,.969);
    for(let j=0;j<3;j++){
      cylinder(x-.7+j*.235,1.12,6.621,.19,.3,j===1?ivory:red);
      cylinder(x-.7+j*.235,1.284,6.621,.197,.039,brass,metal);
    }
  }
  box(0,1.46,6.933,2.42,2.92,.133,dark);
  for(const s of [-1,1]) box(s*.56,1.364,6.845,1.099,2.707,.044,0x69787a,metal);
  panel(0,2.541,6.815,1.44,.174,sign('ASCENSEUR   /   05'),PI);
  for(const x of [-6.6,6.6])panel(x,1.9,6.947,1.17,1.68,poster,PI);
  // Affichage de l’horloge du hall et signal de déverrouillage physique.
  const clockFace=artwork(256,256,(c,w,h)=>{
    c.clearRect(0,0,w,h);c.fillStyle='#153238';c.beginPath();c.arc(128,128,124,0,TAU);c.fill();
    c.fillStyle='#fcf5dd';c.beginPath();c.arc(128,128,110,0,TAU);c.fill();
    c.translate(128,128);
    for(let i=0;i<60;i++){
      c.rotate(PI/30);c.fillStyle=i%5===4?'#153238':'#939689';
      c.fillRect(i%5===4?-4:-1,-100,i%5===4?8:2,i%5===4?17:8);
    }
    for(const [a,w,h] of [[-.5*PI-.022,11,56],[-.1*PI,6,78]]){
      c.save();c.rotate(a);c.fillStyle='#19383e';c.fillRect(-w/2,-h,w,h+11);c.restore();
    }
  });
  clockFace.alphaTest=.46;
  panel(-3.64,2.598,-2.889,.55,.55,clockFace);
  const led = new T.Mesh(new T.BoxGeometry(.83,.045,.02),new T.MeshBasicMaterial({color:0xff9d36}));
  led.position.set(0,2.649,-2.885);props.add(led);
  const closed = new T.Color(0xff9d36), open = new T.Color(0x55ffb7);
  // Panorama extérieur, silhouettes et palmiers séparés pour conserver la parallaxe.
  const backdrop=artwork(1536,512,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#83c6e7');g.addColorStop(.57,'#ffefd0');g.addColorStop(.63,'#d7e3da');g.addColorStop(1,'#5897a0');c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<4;i++){
      c.fillStyle=['#bbcacb','#9eb3b7','#819ea6','#72919a'][i];c.beginPath();c.moveTo(0,320);
      for(let x=0;x<=w;x+=4)c.lineTo(x,231+20*i+24*Math.sin(x/90+i)+12*Math.cos(x/27+i)+rand()*5);
      c.lineTo(w,324);c.lineTo(0,324);c.fill();
    }
    for(let i=0;i<100;i++){const x=rand()*w;c.fillStyle=rand()>.5?'#ffffff66':'#5f899844';c.fillRect(x,330+rand()*180,rand()*160,1+rand()*3);}
  });
  const windowTex=artwork(128,192,(c,w,h)=>{
    c.fillStyle='#62838b';c.fillRect(0,0,w,h);
    for(let j=0;j<8;j++)for(let i=0;i<5;i++){
      c.fillStyle=pick(['#90adb0','#ffefd6','#526d77','#c5d0c9']);c.fillRect(4+25*i,4+24*j,17,13);
    }
  });
  // Feuilles de palmiers arquées. Un seul profil courbe instancié sur tous les troncs.
  const frond = new T.BufferGeometry(), verts=[], inds=[];
  for(let n=0;n<=12;n++){
    const t=n/12, h=Math.sin(PI*t)*.245-.188*t, z=t*1.94;
    const r=Math.pow(Math.sin(PI*t),.75)*.227;
    verts.push(-r,h-r*.44,z, 0,h,z, r,h-r*.44,z);
    if(n===12)continue;
    const j=n*3;inds.push(j,j+3,j+1,j+1,j+3,j+4,j+1,j+4,j+2,j+2,j+4,j+5);
  }
  frond.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  frond.setIndex(inds);frond.computeVertexNormals();
  const leafMat=mat({side:T.DoubleSide});
  for (const side of [-1,1]) {
    const rot=-side*PI/2;
    panel(side*29,5,0,120,43,backdrop,rot);
    for(let j=0;j<26;j++){
      const x=side*(15+rand()*11),z=rand()*65-32.5,w=2+rand()*3,h=rand()*10+8;
      box(x,h/2-13,z,w,h,w,pick([0xa3bdbe,0xd7bba4,0xe5d6c3]),plain,0,false);
      panel(x-side*(w/2+.01),h/2-13,z,w*.95,h*.93,windowTex,rot);
      box(x,h-12.65,z,w*.45,.68,w*.5,0x829fa2,plain,0,false);
    }
    for(let j=0;j<5;j++){
      const x=side*(10+rand()*2.2),z=-10+5.25*j,y=rand()*2.6+1;
      put(cyl,plain,0x7d654a,x,y-4,z,.15,8,.15,0,0,0,false);
      for(let k=0;k<11;k++) put(frond,leafMat,pick([0x628958,0x8e9952,0x436d51]),x,y,z,1,1,.86+.18*rand(),k*2.4,.066*k-.25,0,false);
    }
  }
  for (const {g,m,cast,container,items} of batches.values()) {
    const mesh=new T.InstancedMesh(g,m,items.length);
    items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);});
    mesh.castShadow=cast;mesh.receiveShadow=m.isMeshStandardMaterial===true;
    mesh.computeBoundingSphere();container.add(mesh);
  }
  batches.clear();
  return {blocks, door, update() {
    led.material.color.lerpColors(closed,open,T.MathUtils.clamp(door.position.x/2.8,0,1));
  }};
}
