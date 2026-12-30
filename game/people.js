import * as T from './vendor/three.module.js';

// Anatomie en mètres. Les groupes articulés gardent leurs propres repères.
// Un seul maillage indexé par pièce rigide, même pour les mèches et les coutures.
const cloth = new T.MeshStandardMaterial({vertexColors:true, roughness:.74});
const V = (x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const palette = {
  martin: {skin:0xe6a075, lip:0x9b593f, cheek:0xca825d, hair:0x603824, lock:0x814828, iris:0x366865,
    coat:0xe5edec, trim:0xfffaed, shirt:0x148489, pant:0x384554, shoe:0x6d482b},
  june: {skin:0xe6a57b, lip:0xa74c48, cheek:0xd88969, hair:0x49271e, lock:0x723e2a, iris:0x54867d,
    coat:0xefe3c7, trim:0xfff6df, shirt:0x8db7ab, pant:0x254751, shoe:0x653f2d},
  piko: {skin:0xe9b58e, lip:0x9d5348, cheek:0xd39374, hair:0x48322a, lock:0x7d5840, iris:0x4b798c,
    coat:0x273b57, trim:0x374e68, shirt:0xf9f3dd, pant:0x213248, shoe:0x382a26},
  lane: {skin:0x935538, lip:0x652c2a, cheek:0x7c3d29, hair:0x241920, lock:0x48302f, iris:0x8c5124,
    coat:0xc39c70, trim:0xe1bb87, shirt:0x143746, pant:0x223342, shoe:0x29212a}
};
const gold=0xe6af55, ink=0x221b20, ivory=0xfff7dc;
function group(parent,x=0,y=0,z=0){
  const g=new T.Group(); g.position.set(x,y,z); parent.add(g); return g;
}
function part(parent,x=0,y=0,z=0){
  const node=group(parent,x,y,z);
  const pts=[],indices=[],colors=[];
  const rgb=new T.Color(), eul=new T.Euler();
  function grid(n,m,color,point,loop=true){
    const base=pts.length/3, count=n+(loop?0:1);
    rgb.setHex(color);
    for(let i=0;i<=m;i++) for(let j=0;j<count;j++){
      const v=i/m,p=point(j/n,v);
      pts.push(p.x,p.y,p.z);
      const shade=.83+.17*Math.min(1,v*3);
      colors.push(rgb.r*shade,rgb.g*shade,rgb.b*shade);
      if(i){
        const a=base+(i-1)*count+j,b=base+(i-1)*count+(j+1)%count;
        if(loop||j<n) indices.push(a,b,a+count,a+count,b,b+count);
      }
    }
  }
  function ell(c,x,y,z,w,h,d,rz=0,rx=0,ry=0,n=12){
    eul.set(rx,ry,rz,'ZXY');
    grid(n,Math.max(6,Math.round(n*.6)),c,(u,v)=>{
      const s=Math.sin(v*Math.PI),a=u*2*Math.PI;
      const p=V(w*s*Math.sin(a),-h*Math.cos(v*Math.PI),d*s*Math.cos(a));
      if(rx||ry||rz)p.applyEuler(eul);
      return p.add(V(x,y,z));
    });
  }
  // Sections successives [hauteur, demi-largeur, profondeur, décalage Z, décalage X].
  function shape(c,rows,n=18,sculpt){
    grid(n,rows.length-1,c,(u,v)=>{
      const [y,w,d,z=0,x=0]=rows[Math.round(v*(rows.length-1))],a=u*Math.PI*2;
      const p=V(x+w*Math.sin(a),y,z+d*Math.cos(a));
      if(sculpt)sculpt(p,Math.cos(a));return p;
    });
  }
  function line(c,path,r,segments=8,sides=6){
    const curve=new T.CatmullRomCurve3(path.map(q=>V(...q)));
    const frames=curve.computeFrenetFrames(segments,false);
    const centers=curve.getSpacedPoints(segments);
    grid(sides,segments,c,(u,v)=>{
      const i=Math.round(v*segments),a=u*Math.PI*2;
      const radius=typeof r==='function'?r(v):r;
      return centers[i].clone().addScaledVector(frames.normals[i],radius*Math.cos(a))
        .addScaledVector(frames.binormals[i],radius*Math.sin(a));
    });
  }
  // Morceau de tissu taillé à la main avec bords légèrement bombés.
  function patch(c,corners){
    const base=pts.length/3;rgb.setHex(c);
    const points=corners.map(v=>V(...v)),center=points.reduce((p,q)=>p.add(q),V()).divideScalar(points.length);
    center.z+=.003;
    const edge=points[1].clone().sub(points[0]);
    if(edge.cross(center.clone().sub(points[0])).z<0)points.reverse();
    for(const p of [center,...points]){pts.push(p.x,p.y,p.z);colors.push(rgb.r,rgb.g,rgb.b)}
    points.forEach((p,i)=>indices.push(base,base+i+1,base+1+(i+1)%points.length));
  }
  function done(shadow=false){
    const geo=new T.BufferGeometry();
    geo.setIndex(indices);geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,cloth);mesh.castShadow=shadow;mesh.receiveShadow=shadow;
    node.add(mesh);return node;
  }
  return {node,ell,shape,line,patch,done};
}

function suit(parent,p,role){
  const june=role==='june',lane=role==='lane',bow=role==='piko';
  const base=part(parent),w=bow?.21:.176,hip=bow?.091:.086;
  for(const s of [-1,1]){
    const x=s*hip;
    base.shape(p.pant,[[.089,0,0,0,x+s*.026],[.09,.059,.06,0,x+s*.026],
      [.17,.056,.055,0,x+s*.024],[.31,.062,.066,0,x+s*.016],[.434,.064,.07,.013,x+s*.012],
      [.466,.071,.068,.011,x+s*.011],[.492,.064,.07,.009,x+s*.01],
      [.59,.075,.078,0,x+s*.009],[.755,.09,.095,0,x],[.842,.09,.093,0,x],[.89,.072,.076,0,x],[.907,0,0,0,x]]);

    const heel=x+s*.026;
    base.shape(p.shoe,[[.015,.057,.118,.043,heel],[.035,.068,.13,.048,heel],
      [.063,.062,.128,.045,heel],[.083,.06,.098,.025,heel],[.115,.051,.056,0,heel],[.123,0,0,0,heel]]);
    base.ell(ink,heel,.02,.046,.069,.021,.135);
    base.line(june?gold:0x54515b,[[heel-.046,.08,.066],[heel,.096,.07],[heel+.046,.08,.066]],.003);
    base.ell(p.shoe,heel,.058,-.025,.057,.055,.05);
  }
  base.ell(p.pant,0,.837,0,.164,.1,.098);
  base.done(true);
  const body=part(parent),{ell,line,shape,patch}=body;
  shape(p.coat,[[lane?.586:.798,0,0],[lane?.592:.799,w+.023,.13],
    [.846,w+.012,.128],[.956,w-.024,.106],[1.028,w-.04,.103],[1.142,w-.023,.123,.006],
    [1.223,w-.013,.132,.006],[1.305,w-.004,.112,0],[1.346,w-.018,.099,0],
    [1.388,.088,.074,0],[1.396,0,0]],28);
  shape(p.skin,[[1.334,.058,.06],[1.36,.059,.06],[1.45,.055,.058],[1.5,.073,.06]],20);
  shape(p.shirt,[[1.363,.083,.073],[1.4,.073,.065],[1.411,.065,.065],[1.413,0,0]]);
  patch(p.shirt,[[0,1.056,.123],[-.036,1.194,.143],[-.054,1.305,.136],
    [.054,1.305,.136],[.036,1.194,.143]]);
  patch(p.shirt,[[-.054,1.305,.136],[-.058,1.396,.09],[.058,1.396,.09],[.054,1.305,.136]]);
  for(const s of [-1,1]){
    const q=(x,y,z)=>[x*s,y,z];
    patch(p.trim,[q(.002,1.052,.123),q(.084,1.186,.145),q(.126,1.258,.13),
      q(.073,1.29,.136),q(.048,1.307,.141),q(.033,1.193,.148)]);
    patch(p.trim,[q(.081,1.267,.138),q(.14,1.314,.1),q(.076,1.375,.082),q(.047,1.328,.141)]);
    patch(june?p.shirt:ivory,[q(.004,1.363,.143),q(.052,1.291,.151),q(.074,1.346,.145),q(.052,1.407,.093)]);
    line(p.trim,[q(.086,.907,.113),q(.115,.918,.094),q(.14,.924,.073)],.006);
    if(lane){
      patch(p.trim,[q(.094,1.356,.084),q(.196,1.33,.034),q(.184,1.303,.046),q(.11,1.332,.092)]);
      ell(gold,s*.14,1.329,.078,.009,.009,.006);
    }
    if(bow)ell(0xb64935,s*.04,1.352,.153,.043,.027,.014,s*.16);
  }
  if(bow){
    ell(0x883126,0,1.35,.164,.02,.023,.014);
    for(const y of [1.18,1.23,1.28])ell(0x886844,0,y,.147,.005,.005,.004);
    patch(ivory,[[.109,1.205,.132],[.136,1.234,.123],[.147,1.222,.117],[.161,1.229,.106],[.174,1.205,.098]]);
    line(p.trim,[[.105,1.204,.134],[.14,1.205,.128],[.17,1.205,.106]],.004);
  }
  for(const y of [1.031,.965,.889])ell(lane?ink:gold,0,y,y<.95?.13:.112,.009,.009,.005);
  if(lane){
    shape(0x9b6e4a,[[.94,.153,.12],[.981,.149,.112]]);
    patch(gold,[[-.033,.94,.13],[.033,.94,.13],[.033,.982,.123],[-.033,.982,.123]]);
    patch(0x694633,[[-.023,.946,.134],[.023,.946,.134],[.023,.976,.13],[-.023,.976,.13]]);
  }
  if(!bow){
    for(const s of [-1,1])line(lane?ink:0x195761,[[s*.063,1.415,.028],[s*.077,1.364,.135],[s*.064,1.309,.157],[s*.045,1.225,.164],[0,1.128,.155]],.0048);
    if(june||role==='martin'){
      patch(0x164550,[[-.049,1.133,.154],[.049,1.133,.154],[.049,1.007,.128],[-.049,1.007,.128]]);
      patch(ivory,[[-.042,1.112,.157],[.042,1.112,.157],[.042,1.016,.138],[-.042,1.016,.138]]);
      ell(p.hair,0,1.089,.156,.016,.018,.004);
      ell(p.skin,0,1.085,.159,.012,.014,.003);
      ell(0x146072,0,1.061,.155,.026,.008,.003);
      for(const y of [1.042,1.032])line(0x295363,[[-.025,y,.146],[.025,y,.146]],.002,2);
    }else{
      ell(0x473633,0,1.088,.151,.049,.063,.012);
      patch(gold,[[-.035,1.124,.162],[0,1.116,.165],[.035,1.124,.162],[.03,1.067,.164],[0,1.043,.164],[-.03,1.067,.164]]);
      ell(0x15465a,0,1.088,.17,.019,.019,.005);
      ell(gold,0,1.088,.175,.011,.011,.004);
    }
  }
  return body.done(true);
}

function portrait(parent,p,role){
  const june=role==='june',lane=role==='lane',bow=role==='piko';
  const skull=part(parent,0,1.561,.005),{ell,line,shape}=skull;
  shape(p.skin,[[-.145,.01,.018,.051],[-.141,.035,.051,.043],[-.129,.061,.071,.034],
    [-.105,bow?.098:.085,.09,.023],[-.076,.105,.108,.012],[-.046,.117,.117,.006],
    [-.02,.12,.121,0],[.008,.123,.121,-.003],[.034,.125,.129,-.006],
    [.064,.126,.127,-.011],[.097,.12,.112,-.013],[.126,.103,.096,-.012],
    [.148,.071,.076,-.01],[.158,.032,.038,-.012],[.16,0,0,-.013]],36,
    (v,f)=>{if(f>0)v.z+=Math.max(0,1-Math.abs(v.y+.05)*22)*.012*Math.sin(v.x*18)**2*f});
  // Arête, pointe et ailes du nez.
  shape(p.skin,[[-.066,0,0,.122],[-.062,.018,.018,.127],[-.055,bow?.028:.02,.024,bow?.141:.134],
    [-.044,.019,.026,bow?.142:.133],[-.024,.012,.016,.122],[.011,.011,.011,.115],[.022,0,0,.115]],16);
  ell(p.skin,0,-.048,.144,bow?.028:.019,bow?.021:.014,.018);
  const eyes=[],irises=[],brows=[],lids=[];
  for(const s of [-1,1]){
    ell(p.skin,s*.119,-.031,-.006,.023,.037,.021,-s*.2);
    ell(p.cheek,s*.13,-.031,.008,.011,.019,.007);
    if(!bow)ell(gold,s*.128,-.06,.009,.007,.01,.007);
    ell(p.skin,s*.013,-.056,.137,.013,.009,.012);
    ell(p.cheek,s*.011,-.062,.144,.005,.003,.004);
    const eye=part(skull.node,s*.051,-.009,.111);
    eye.node.rotation.y=s*.36; eye.node.rotation.z=s*.06;
    eye.ell(0xfff8ea,0,0,0,.032,.022,.012,0,0,0,18);
    eye.line(p.hair,[[-.032*s,-.002,.003],[-.017*s,.017,.007],[.005*s,.022,.006],[.025*s,.014,.004],[s*.037,.007,.002]],
      u=>.0006+.0027*Math.sin(u*Math.PI),10);
    eye.line(p.cheek,[[-.024,-.014,.003],[0,-.022,.003],[.025,-.014,.003]],.0017);
    const iris=part(eye.node,-s*.003,0,.012);
    iris.ell(ink,0,0,0,.0148,.0174,.003);
    iris.ell(p.iris,0,-.001,.002,.013,.015,.003);
    iris.ell(ink,0,.001,.005,.008,.011,.002);
    iris.ell(0xffffff,-.004,.008,.007,.004,.004,.002);
    eyes.push(eye.done());irises.push(iris.done());
    const lid=part(skull.node,s*.051,-.012,.112);
    lid.node.rotation.y=s*.36;lid.line(p.hair,[[-.032,.003,.001],[0,-.006,.005],[.032,.003,.001]],u=>.001+.0018*Math.sin(Math.PI*u));
    lids.push(lid.done());
    const brow=part(skull.node,s*.052,.032,.11);
    brow.node.rotation.y=s*.37;
    brow.line(p.hair,[[-.03*s,0,.005],[-.021*s,.004,.007],[.004*s,.01,.006],[.022*s,.009,.005],[.037*s,.002,.003]],
      u=>.001+Math.sin(Math.PI*Math.pow(u,.74))*(bow?.007:.005),12);
    brows.push(brow.done());
    if(june)for(let k=0;k<4;k++){
      const x=.036+.008*k;
      ell(0xaf6a50,s*x,-.046-.006*(k%2),.128-.24*x,.0016,.0015,.002);
    }
    if(bow){
      const ring=Array.from({length:25},(_,i)=>{const a=i*Math.PI/12;return [s*(.052+.042*Math.cos(a)),-.009+.033*Math.sin(a),.143-.017*Math.cos(a)]});
      line(0x473231,ring,.0038,24);
      line(0x473231,[[s*.094,.005,.129],[s*.119,.005,.067],[s*.124,.003,-.012]],.0036);
    }
  }
  if(bow)line(0x473231,[[-.016,0,.155],[0,.008,.155],[.016,0,.155]],.0036);
  const mouth=part(skull.node,0,-.088,.113);
  mouth.ell(0x421f26,0,0,0,.033,.01,.006);
  mouth.ell(ivory,0,.004,.003,.025,.0035,.004);
  mouth.line(p.lip,[[-.037,.008,-.004],[-.02,.008,.006],[0,.009,.008],[.02,.008,.006],[.037,.008,-.004]],u=>.001+.002*Math.sin(Math.PI*u));
  mouth.line(p.lip,[[-.037,.008,-.004],[-.019,-.007,.004],[0,-.01,.006],[.019,-.007,.004],[.037,.008,-.004]],u=>.001+.0035*Math.sin(Math.PI*u));
  // Volume de cheveux avec implantation sur le front, les tempes et la nuque.
  shape(p.hair,[[-.111,.055,.042,-.067],[-.034,.118,.091,-.057],[.034,.132,.123,-.033],
    [.078,.14,.133,-.025],[.118,.126,.129,-.013],[.153,.103,.104,-.01],[.18,.067,.067,-.02],[.187,0,0,-.023]],28,
    (v,f)=>{if(f>0&&v.y<.085)v.z-=f*.078});
  if(lane){
    for(let i=0;i<38;i++){
      const a=i*2.399963,cy=i/37*1.22-.33,r=Math.sqrt(1-cy*cy);
      const x=.123*r*Math.cos(a),z=.126*r*Math.sin(a)-.021;
      const y=.054+.099*cy+(z>0?.045:.001)*Math.sin(a)**2;
      const w=.045+.009*Math.sin(13*i);
      ell(i%5?p.hair:0x35222a,x,y,z,w,w*1.07,w,0,0,0,9);
      if(z>.025||Math.abs(x)>.09)
        line(p.lock,[[x-w*.72,y,z+w*.6],[x-w*.39,y+w*.65,z+w*.66],[x+w*.43,y+w*.55,z+w*.73],[x+w*.49,y,z+w*.87]],.0021,6);
    }
  }else if(bow){
    // Banane du directeur et tempes poivre et sel.
    ell(p.hair,-.006,.128,.018,.142,.069,.119,-.15,0,0,22);
    ell(p.hair,-.042,.131,.071,.104,.068,.076,.24,0,0,18);
    for(let i=0;i<5;i++){
      const y=.09+.012*i;
      line(i===3?p.lock:0x5b4034,[[.1,y-.02,.088],[.028,y+.019,.136],[-.058,y+.018,.136],[-.113,y+.009,.093],[-.123,y,.034]],
        u=>.001+.004*Math.sin(u*Math.PI),15);
    }
    for(const s of [-1,1]){
      ell(p.hair,.116*s,.071,-.01,.023,.067,.083,s*.25);
      for(let j=0;j<4;j++)line(0xa89885,[[.111*s,.044+j*.008,.061],[.131*s,.026+j*.01,.028],[.129*s,.012+j*.013,-.009]],.0022);
    }
  }else{
    if(june){
      ell(p.hair,.006,.12,-.134,.099,.092,.098,0,0,0,16);
      ell(0x337678,0,.122,-.112,.091,.077,.064);
      ell(p.hair,.004,.143,-.144,.098,.086,.084);
      for(let j=-2;j<3;j++)line(p.lock,[[j*.025,.195,-.11],[j*.021,.221-.004*j*j,-.153],[j*.019,.2,-.198]],.003);
    }
    for(const s of [-1,1]){
      const sweep=s===1;
      const lock=[[.037,.123,.081],[sweep?.077:-.04,sweep?.124:.108,.092],[s*.114,.077,.055],[s*.127,.037,-.006],[s*.105,.05,-.094],[s*.046,.105,-.145]];
      line(p.hair,lock,v=>.012+.029*Math.sin((v*.85+.12)*Math.PI),18,10);
      for(let j=0;j<4;j++){
        const points=[[.037,.123+j*.013,.106-j*.008],[sweep?.079:-.047,.083+j*.014,.112-j*.006],
          [s*.111,.05+j*.011,.077-j*.006],[s*.139,.023+j*.013,.012-j*.013],[s*.118,.028+j*.012,-.09],[s*.05,.101+j*.011,-.155]];
        line(j%2?p.hair:p.lock,points,v=>.0015+.0024*Math.sin(v*Math.PI),14);
      }
      line(p.hair,[[s*.105,.082,.06],[s*.12,.028,.026],[s*.115,-.028,.024]],v=>.016*(1-v)+.003);
      if(june)line(p.lock,[[s*.101,.085,.081],[s*.12,.036,.056],[s*.124,-.03,.053],[s*.117,-.061,.047]],v=>.006*(1-v)+.0007);
    }
  }
  return {head:skull.done(true),eyes,irises,brows,lids,mouth:mouth.done()};
}

function arm(parent,p,s,bow,telescopic=false){
  const upper=part(parent,s*(bow?.218:.191),1.307,0);
  upper.shape(p.coat,[[-.315,0,0],[-.308,.042,.044],[-.288,.057,.058],[-.23,.057,.061],[-.11,.066,.072],[-.024,.071,.074],[.029,.056,.058],[.044,.034,.04],[.053,0,0]]);
  const fore=part(parent);
  fore.shape(p.coat,[[-.241,0,0],[-.24,.046,.048],[-.207,.048,.048],[-.19,.043,.045],[-.112,.055,.057],[-.027,.058,.06],[.01,.058,.058],[.044,.041,.046],[.059,0,0]]);
  fore.shape(ivory,[[-.254,0,0],[-.253,.041,.039],[-.23,.042,.044]]);
  fore.ell(gold,s*.042,-.228,.012,.007,.008,.008);
  const glove=part(parent);
  glove.ell(p.skin,0,-.038,0,.03,.065,.044);
  for(let i=0;i<4;i++){
    const z=(i-1.5)*.021,len=[.057,.072,.076,.068][i];
    glove.line(p.skin,[[0,-.062,z],[-s*.003,-.092,z*1.07],[-s*.01,-.074-len,z*1.2]],u=>.0115-.0025*u,6,7);
    glove.ell(p.skin,-s*.01,-.074-len,z*1.2,.009,.01,.009);
  }
  glove.line(p.skin,[[0,-.02,.022],[-s*.017,-.05,.05],[-s*.03,-.078,.063]],u=>.017-.005*u);
  glove.ell(p.skin,-s*.03,-.078,.063,.012,.013,.012);
  const a=upper.done(true),b=fore.done(true),hand=glove.done();
  const down=V(0,-1,0),x=V(),y=V(),z=V(),matrix=new T.Matrix4(),d=V(),e=V();
  const piston=telescopic?part(b):null;
  if(piston){
    piston.shape(0x8097a0,[[-1.42,.034,.034],[-.205,.034,.034]]);
    for(let i=0;i<5;i++){
      const y=-.29-i*.245;
      piston.shape(0xd88637,[[y-.044,.042,.042],[y,.042,.042]]);
      piston.shape(0x12323b,[[y-.018,.044,.044],[y,.044,.044]]);
    }
    piston.done();
  }
  return (wave,offer,drink,t,cup)=>{
    d.set(s*(.087+.91*wave+.15*offer+.15*drink),-1+.83*wave+.3*offer+.12*drink,.055+.55*wave+.74*offer+.45*drink).normalize();
    if(piston)d.set(-.2,.06,.98).normalize();
    a.quaternion.setFromUnitVectors(down,d);
    b.position.copy(a.position).addScaledVector(d,.286);
    e.set(s*(-.1-.14*wave+.34*wave*Math.sin(t*7)-.14*offer-.58*drink),-.85+1.85*wave+1.1*offer+1.54*drink,.24+.025*Math.cos(t*2)+.052*wave+.79*offer+.4*drink).normalize();
    if(piston)e.set(-.10,-.1,.99).normalize();
    b.quaternion.setFromUnitVectors(down,e);
    hand.position.copy(b.position).addScaledVector(e,piston?1.42:.25);
    y.set(s*(.06+.34*wave*Math.sin(t*7+.7)) ,1-2*wave-1.16*offer-.97*drink,-.22+.21*wave-.79*offer-.75*drink).normalize();
    x.set(1-wave,s*.27*offer,-s*wave);z.crossVectors(x,y).normalize();x.crossVectors(y,z);
    hand.quaternion.setFromRotationMatrix(matrix.makeBasis(x,y,z));
    if(cup)cup.position.set(hand.position.x-s*.056,hand.position.y+.015,hand.position.z+.082);
  };
}

export function makePerson(role){
  const p=palette[role];
  if(!p)throw new Error('Personnage inconnu '+role);
  const root=new T.Group();root.name=role;
  const rig=group(root),body=suit(rig,p,role),face=portrait(rig,p,role);
  const right=arm(rig,p,-1,role==='piko',role==='martin'),left=arm(rig,p,1,role==='piko');
  const vessel=part(rig);
  vessel.shape(ivory,[[-.065,0,0],[-.065,.033,.033],[.066,.045,.045],[.07,.043,.043],[.07,0,0]]);
  vessel.shape(0x216469,[[-.041,.037,.037],[.035,.045,.045]]);
  vessel.shape(ink,[[.063,.047,.047],[.07,.048,.048],[.074,.042,.042],[.083,.04,.04],[.084,0,0]]);
  vessel.ell(gold,0,0,.042,.014,.014,.003);
  const coffee=vessel.done();
  const phase=role==='june'?1.31:role==='lane'?2.4:.24;
  let previous, wave=0,offer=0,drink=0,sleep=0,talk=0,watch=0;
  function update(t,opts={}){
    const dt=previous===undefined?.1:Math.max(0,Math.min(.2,t-previous));
    previous=t;
    const k=1-Math.exp(-dt*11),fade=(n,target)=>n+(Number(!!target)-n)*k;
    wave=fade(wave,opts.wave);offer=fade(offer,opts.offer&&!opts.wave);
    drink=fade(drink,opts.coffee);sleep=fade(sleep,opts.sleepy&&!opts.speaking&&!opts.wave);
    talk=fade(talk,opts.speaking);watch=fade(watch,opts.watch);
    const age=t+phase,idle=Math.sin(age*1.7),gaze=Math.sin(age*1.06);
    rig.position.y=.0035*idle;
    body.scale.y=1+.002*idle;
    const {head,eyes,irises,brows,mouth}=face;
    head.rotation.set(.025*idle+.37*sleep+.04*talk*Math.sin(t*6)+.035*watch,.095*gaze*(1-watch),.045*Math.sin(age*.9)+.15*sleep-.085*watch+.091*wave);
    const blink=Math.max(0,1-Math.abs(((age+.22*Math.sin(age))%3.8)-1.9)/.105);
    const opening=Math.max(.035,(1-blink)*(1-.98*sleep)*(1-.22*watch));
    for(let i=0;i<2;i++){
      eyes[i].scale.y=opening;eyes[i].visible=opening>.23;face.lids[i].visible=!eyes[i].visible;
      irises[i].position.x=(i?-.003:.003)+.0045*gaze*(1-watch);
      brows[i].position.y=.032+.009*wave+.005*talk*Math.sin(t*4)+.011*watch*(i?1:-.39);
      brows[i].rotation.z=(i?1:-1)*(.18*watch-.19*sleep);
    }
    mouth.scale.y=.29+.55*wave+(.78+.46*Math.sin(t*22)+.39*Math.sin(t*13))*talk+.37*sleep;
    mouth.scale.x=1+.14*wave-.28*sleep-.19*talk*Math.sin(t*13);
    right(wave,offer,0,t);
    coffee.visible=drink>.02;left(0,0,drink,t,coffee);
  }
  update(0);
  return {root,update};
}
