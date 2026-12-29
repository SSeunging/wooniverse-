(() => {
  'use strict';

  const alps = {
    plaster:'#f0cc96', stone:'#998a81', timber:'#694638', dark:'#493734', cedar:'#ac6747',
    shutter:'#41858a', glass:'#f4bc6b', pane:'#ffdf98', snow:'#f4fbff', ice:'#c4e2ea',
    shadow:'#819bab', copper:'#a36448'
  };
  const egypt = {
    sand:'#e6ae68', sunstone:'#ffcf81', shadow:'#a26543', basalt:'#483c4e', obsidian:'#292d3b',
    gold:'#ffcf55', ivory:'#fff1a3', copper:'#cf7650', teal:'#1d8288', turquoise:'#61c2b3',
    enamel:'#256074'
  };

  function taper(m,x,y,z,w,d,topW,topD,h,side,cap=side) {
    const ring=(yy,ww,dd)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>
      [x+a*ww/2,yy,z+b*dd/2]);
    const bottom=ring(y,w,d), top=ring(y+h,topW,topD);
    for(let i=0;i<4;i++) {
      const j=(i+1)%4;
      m.hull([bottom[i],bottom[j],top[j],top[i]],side,[x,y+h/2,z]);
    }
    m.face(top,cap,[0,1,0]);
  }

  // A thick snow mantle follows each roof face. Its front and back edges trace
  // shallow scallops, leaving the ochre timber gable and bargeboards exposed.
  function snowyGable(m,x,y,z,w,d,h) {
    const c=alps;
    m.gable(x,y,z,w,d,h,c.dark,c.cedar);
    const zz=d/2+.034;
    for(const side of [-1,1]) {
      const ridge=[x,y+h+.065], eave=[x+side*(w/2+.044),y+.036];
      const top=[[ridge[0],ridge[1],z-zz],[eave[0],eave[1],z-zz],
        [eave[0],eave[1],z+zz],[ridge[0],ridge[1],z+zz]];
      m.face(top,c.snow,[side,1,0]);
      for(const end of [-1,1]) {
        const front=z+end*zz;
        const coords=[0,.20,.39,.59,.81,1].map((t,i)=>[
          ridge[0]*(1-t)+eave[0]*t,ridge[1]*(1-t)+eave[1]*t,front]);
        for(let i=0;i<coords.length-1;i++) {
          const a=coords[i],b=coords[i+1];
          const drop=i%2 ? .065 : .042, next=i%2 ? .042 : .065;
          m.face([a,b,[b[0],b[1]-next,front],[a[0],a[1]-drop,front]],c.ice,[0,0,end]);
        }
        m.rod([x,y+h-.065,front],[x+side*(w/2-.02),y-.038,front],.032,c.dark,4);
      }
      m.face([top[1],top[2],[top[2][0],eave[1]-.10,z+zz],[top[1][0],eave[1]-.08,z-zz]],
        c.ice,[side,0,0]);
    }
  }

  function flue(m,x,z,y,height) {
    const c=alps;
    m.box(x,y,z,.22,height,.24,c.stone);
    m.box(x,y+height-.06,z,.29,.08,.30,c.dark);
    m.box(x,y+height+.02,z,.32,.045,.33,c.snow);
  }

  // Dormers run across the roof ridge. Their cheeks are partly buried in the
  // parent roof and the three-dimensional framing remains visible side-on.
  function dormer(m,side,x,z,y,span,width,height) {
    const c=alps, face=x+side*span/2, ridgeY=y+height+.21;
    m.box(x,y,z,span,height,width,c.cedar);
    const depth=[x-span/2-.04,x+span/2+.04];
    const eaves=[z-width/2-.065,z+width/2+.065];
    for(const [i,e] of eaves.entries()) {
      m.face([[depth[0],y+height,e],[depth[1],y+height,e],[depth[1],ridgeY,z],[depth[0],ridgeY,z]],
        c.snow,[0,1,i?1:-1]);
    }
    for(const [i,xx] of depth.entries()) {
      m.face([[xx,y+height,eaves[0]],[xx,y+height,eaves[1]],[xx,ridgeY,z]],c.timber,[i?1:-1,0,0]);
      for(const e of eaves)
        m.rod([xx,y+height+.021,e],[xx,ridgeY+.02,z],.027,c.ice,4);
    }
    windowBay(m,side>0?1:3,-side*z,side*face,y+.055,width*.66,height-.059,false);
  }

  // side=0 fronts +Z, 1 faces +X, 2 faces -Z, 3 faces -X.
  function windowBay(m,side,offset,wall,y,w,h,shutters=true) {
    const c=alps;
    m.pane(side,offset,y,wall+.009,w,h,c.dark);
    m.pane(side,offset,y+.038,wall+.014,w-.067,h-.074,c.glass);
    m.pane(side,offset+.013,y+h*.50,wall+.018,w*.71,h*.24,c.pane);
    m.pane(side,offset,y+.032,wall+.021,.024,h-.058,c.timber);
    m.pane(side,offset,y+h*.50,wall+.024,w-.060,.024,c.timber);
    if(shutters) for(const hand of [-1,1]) {
      m.pane(side,offset+hand*w*.66,y+.006,wall+.013,w*.25,h-.009,c.shutter);
      m.pane(side,offset+hand*w*.66,y+h*.30,wall+.020,w*.23,.023,c.dark);
    }
  }

  function chaletBody(m,x,z,w,d,h,roofRise) {
    const c=alps, top=.20+h, shelf=top-.23;
    m.box(x,0,z,w+.08,.22,d+.06,c.stone);
    m.box(x,.20,z,w,h,d,c.plaster);
    m.box(x,shelf,z,w+.045,.066,d+.043,c.timber);
    m.box(x,top-.057,z,w+.07,.078,d+.085,c.dark);
    for(const a of [-1,1]) for(const b of [-1,1])
      m.box(x+a*(w/2-.027),.20,z+b*(d/2-.027),.09,h,.09,c.timber);
    snowyGable(m,x,top+.01,z,w+.25,d+.25,roofRise);
    return top;
  }

  function balcony(m,x,y,z,w) {
    const c=alps;
    m.box(x,y,z,w,.075,.25,c.timber);
    m.box(x,y+.26,z+.112,w+.05,.050,.057,c.cedar);
    m.box(x,y+.305,z+.112,w+.07,.029,.07,c.snow);
    const count=Math.max(4,Math.floor(w/.20));
    for(let i=0;i<count;i++)
      m.box(x+(i/(count-1)-.5)*(w-.07),y+.06,z+.112,.047,.21,.048,c.dark);
  }

  function bookLodge(m) {
    const c=alps;
    const h=chaletBody(m,-.29,-.10,1.59,1.36,1.08,.87);
    chaletBody(m,.75,.025,.74,1.18,.82,.46);
    // A glazed two-storey bay and high gallery give the archive its deep frontage.
    m.box(-.65,.23,.642,.58,1.00,.29,c.cedar);
    windowBay(m,0,-.65,.787,.52,.35,.52);
    snowyGable(m,-.65,1.24,.638,.77,.43,.29);
    windowBay(m,0,.71,.615,.39,.34,.38);
    windowBay(m,0,-.29,.702,h+.095,.30,.40,false);
    balcony(m,-.29,h+.073,.707,.85);
    windowBay(m,3,.12,1.085,.48,.45,.51);
    windowBay(m,1,-.02,1.12,.40,.34,.37);
    windowBay(m,2,.46,.78,.53,.48,.42);
    windowBay(m,2,-.01,.78,.53,.27,.42,false);
    dormer(m,1,.14,-.27,1.45,.63,.38,.29);
    flue(m,-.81,-.39,1.53,.64);
    return {x:0,z:.68,bottom:.17,width:.59,height:.81};
  }

  function clockFace(m,side,offset,wall,y,r) {
    const point=(u,v,delta)=>side===0?[offset+u,y+v,wall+delta]:[wall+delta,y+v,-offset-u];
    m.rod(point(0,0,0),point(0,0,.02),r,'#624439',12);
    m.rod(point(0,0,.021),point(0,0,.032),r*.81,'#ffe09c',12);
    m.rod(point(0,0,.041),point(-r*.33,r*.34,.041),.016,alps.dark,4);
    m.rod(point(0,0,.043),point(r*.40,r*.14,.043),.013,alps.dark,4);
  }

  function villageSchool(m) {
    const c=alps;
    chaletBody(m,0,-.02,2.26,1.38,.83,.53);
    // Belfry cuts through the roof, so the clock is visible from the square.
    m.box(.49,.83,-.16,.67,1.21,.66,c.plaster);
    m.box(.49,1.93,-.16,.76,.115,.76,c.dark);
    for(const x of [.225,.755])for(const z of [-.43,.11])
      m.box(x,2.04,z,.078,.30,.078,c.timber);
    m.round(.49,2.095,-.16,.127,.064,.13,'#e8ae68',8);
    taper(m,.49,2.34,-.16,.84,.83,.16,.16,.38,c.ice,c.snow);
    m.round(.49,2.72,-.16,.085,0,.15,c.copper,5);
    clockFace(m,0,.49,.171,1.69,.207);
    clockFace(m,1,.16,.826,1.68,.177);
    for(const s of [-1,1]){
      windowBay(m,0,s*.77,.67,.36,.43,.39);
      windowBay(m,s<0?3:1,0,1.13,.37,.45,.39);
      windowBay(m,2,s*.68,.71,.37,.47,.40);
    }
    flue(m,-.82,-.32,1.13,.55);
    return {x:0,z:.76,bottom:.17,width:.63,height:.77};
  }

  function waterWheel(m,x,y,z,r) {
    const c=alps, n=12;
    const radial=(radius,i)=>[x,y+radius*Math.cos(i*2*Math.PI/n),z+radius*Math.sin(i*2*Math.PI/n)];
    for(let i=0;i<n;i++) {
      const a=radial(r,i),b=radial(r,i+1);
      m.rod(a,b,.046,c.dark,4);
      const aa=[x+.15,a[1],a[2]],bb=[x+.15,b[1],b[2]];
      m.rod(aa,bb,.042,c.copper,4);
      const inner=radial(r*.84,i);
      m.face([a,aa,[x+.15,inner[1],inner[2]],inner],c.cedar,[0,a[1]-y,a[2]-z]);
      if(i%2===0) m.rod([x+.07,y,z],[x+.07,a[1],a[2]],.035,c.cedar,4);
    }
    m.rod([x-.21,y,z],[x+.205,y,z],.082,c.copper,8);
  }

  function millWorkshop(m) {
    const c=alps;
    chaletBody(m,-.26,-.045,1.54,1.37,.87,.61);
    // The gantry, wheel trough and copper vent distinguish the mill at island scale.
    m.box(.68,.04,-.07,.65,.38,1.25,c.stone);
    m.box(.77,.45,-.07,.45,.23,.99,c.cedar);
    waterWheel(m,.96,.65,-.07,.56);
    m.box(.99,.052,-.08,.41,.04,1.43,'#83c1ca');
    for(const z of [-.57,.43]) m.box(.73,.45,z,.080,1.00,.085,c.timber);
    m.box(.70,1.39,-.07,.52,.12,1.18,c.cedar);
    m.box(.70,1.51,-.07,.56,.045,1.20,c.snow);
    m.round(-.62,1.46,-.33,.17,.16,.56,c.copper,8);
    m.round(-.62,1.99,-.33,.22,.22,.095,c.dark,8);
    m.round(-.62,2.085,-.33,.20,.14,.065,c.ice,8);
    windowBay(m,0,-.70,.640,.39,.36,.43);
    windowBay(m,3,.02,1.03,.38,.47,.45);
    windowBay(m,2,.34,.731,.40,.48,.44);
    return {x:0,z:.733,bottom:.17,width:.61,height:.78};
  }

  function readingCabin(m) {
    const c=alps;
    chaletBody(m,.045,-.10,1.72,1.44,.68,1.30);
    // Tall glazed A-frame, readable even from the far side of the island.
    for(const side of [0,2]) {
      const sign=side===0?1:-1, z=side===0?.751:-.951;
      const base=1.015, x=.045, peak=1.975;
      const triangle=(rad,b,y,color,depth)=>m.face([[x-rad,b,z+sign*depth],[x+rad,b,z+sign*depth],
        [x,y,z+sign*depth]],color,[0,0,sign]);
      triangle(.64,base,peak,c.dark,.001);
      triangle(.52,base+.056,peak-.13,'#f1bd79',.009);
      m.rod([x,base,z+sign*.016],[x,peak-.09,z+sign*.016],.032,c.dark,4);
      m.rod([x-.37,1.34,z+sign*.017],[x+.37,1.34,z+sign*.017],.029,c.dark,4);
    }
    m.box(-.89,.16,-.24,.32,1.71,.41,c.stone);
    flue(m,-.89,-.24,1.87,.32);
    dormer(m,1,.55,-.27,1.23,.45,.45,.35);
    dormer(m,-1,-.44,.24,1.29,.47,.37,.30);
    balcony(m,.045,.936,.805,1.44);
    windowBay(m,1,.07,.905,.35,.42,.34);
    windowBay(m,0,.64,.62,.38,.29,.31,false);
    windowBay(m,2,-.47,.82,.39,.33,.31,false);
    return {x:0,z:.72,bottom:.14,width:.57,height:.67};
  }

  function plinth(m,x,z,w,d) {
    const c=egypt;
    taper(m,x,0,z,w,d,w-.10,d-.10,.15,c.basalt,c.copper);
    m.box(x,.15,z,w-.07,.075,d-.07,c.sunstone);
  }

  function papyrus(m,x,z,y,h,r) {
    const c=egypt;
    m.round(x,y,z,r*1.29,r*1.27,h*.09,c.basalt,8);
    m.round(x,y+h*.09,z,r,r*.77,h*.67,c.sand,8);
    m.round(x,y+h*.66,z,r*.88,r*.89,h*.06,c.teal,8);
    m.round(x,y+h*.75,z,r*.78,r*1.52,h*.17,c.turquoise,8);
    m.round(x,y+h*.91,z,r*1.54,r*1.42,h*.09,c.gold,8);
  }

  function cornice(m,x,y,z,w,d) {
    const c=egypt;
    m.box(x,y,z,w,.072,d,c.teal);
    taper(m,x,y+.07,z,w,d,w+.10,d+.10,.10,c.sunstone,c.gold);
    m.box(x,y+.17,z,w+.13,.043,d+.13,c.gold);
  }

  function stoneScreen(m,side,offset,wall,y,w,h) {
    const c=egypt;
    m.pane(side,offset,y,wall,w,h,c.copper);
    m.pane(side,offset,y+.039,wall+.006,w-.084,h-.081,c.enamel);
    m.pane(side,offset,y+.068,wall+.012,.024,h-.13,c.gold);
    m.pane(side,offset,y+h*.60,wall+.017,w-.11,.027,c.turquoise);
  }

  function obelisk(m,x,z,y,h,r) {
    const c=egypt;
    m.box(x,y,z,r*2.36,.105,r*2.36,c.basalt);
    taper(m,x,y+.10,z,r*1.91,r*1.91,r*1.12,r*1.12,h*.71,c.sunstone,c.gold);
    taper(m,x,y+.10+h*.71,z,r*1.14,r*1.14,.006,.006,h*.24,c.gold,c.ivory);
  }

  function wingedSun(m,x,y,z,scale) {
    const c=egypt;
    for(const side of [-1,1]) {
      const pts=coords=>coords.map(([u,v])=>[x+side*u*scale,y+v*scale,z]);
      m.face(pts([[.06,.006],[.21,-.032],[.37,.006],[.53,.115],[.31,.082],[.13,.079]]),
        c.turquoise,[0,0,1]);
      m.face(pts([[.10,.044],[.29,.074],[.53,.12],[.46,.062],[.22,.025]]),
        c.gold,[0,0,1]);
    }
    m.rod([x,y+.052*scale,z],[x,y+.052*scale,z+.023],.094*scale,c.copper,12);
    m.rod([x,y+.052*scale,z+.025],[x,y+.052*scale,z+.030],.070*scale,c.ivory,10);
  }

  function scrollTemple(m) {
    const c=egypt;
    plinth(m,0,-.015,2.27,1.61);
    m.box(0,.22,-.19,1.79,.90,1.03,c.sand);
    for(const side of [-1,1]) {
      for(const z of [-.60,.05,.55]) papyrus(m,side*.91,z,.22,.92,.115);
      stoneScreen(m,2,side*.49,.709,.41,.48,.50);
      stoneScreen(m,side>0?1:3,.20,.897,.42,.42,.50);
    }
    cornice(m,0,1.13,-.055,2.16,1.53);
    taper(m,-.11,1.35,-.24,1.43,1.04,1.23,.85,.45,c.sunstone);
    cornice(m,-.11,1.80,-.24,1.34,.95);
    m.round(-.11,2.00,-.24,.46,.42,.11,c.teal,12);
    m.dome(-.11,2.11,-.24,.42,.23,c.gold,c.copper,12);
    for(const x of [-.89,.89]) {
      m.box(x,.23,.55,.29,.48,.32,c.basalt);
      m.box(x,.71,.55,.32,.06,.34,c.gold);
    }
    // A sandstone entrance pier joins the open colonnade back to the solid cella.
    m.box(0,.215,.46,.82,.83,.37,c.sand);
    wingedSun(m,0,1.205,.752,.92);
    return {x:0,z:.705,bottom:.20,width:.59,height:.75};
  }

  function gateTower(m,x) {
    const c=egypt,z=.26,y=.22,h=1.38,d=.79,td=.60;
    taper(m,x,y,z,.89,d,.72,td,h,c.sand);
    cornice(m,x,y+h,z,.78,.67);
    // Flush polychrome panels sit on the sloped front face of each pylon.
    const front=yy=>z+d/2-(d-td)*(yy-y)/(2*h)+.008;
    function emblem(y0,y1,w0,w1,pigment,dz) {
      m.face([[x-w0/2,y0,front(y0)+dz],[x+w0/2,y0,front(y0)+dz],
        [x+w1/2,y1,front(y1)+dz],[x-w1/2,y1,front(y1)+dz]],pigment,[0,0,1]);
    }
    emblem(.49,1.49,.46,.38,c.copper,0);
    emblem(.53,1.45,.405,.332,c.teal,.004);
    emblem(.67,1.31,.056,.062,c.turquoise,.008);
    for(const yy of [.72,.93,1.16]) emblem(yy,yy+.049,.24,.19,c.gold,.011);
  }

  function sunAcademy(m) {
    const c=egypt;
    plinth(m,0,0,2.61,1.67);
    m.box(0,.22,-.27,1.94,1.08,.93,c.sunstone);
    cornice(m,0,1.30,-.27,1.99,1.04);
    gateTower(m,-.78);gateTower(m,.78);
    m.box(0,.22,.34,.74,.83,.48,c.sunstone);
    m.box(0,1.04,.36,.89,.23,.51,c.teal);
    m.box(0,1.27,.36,.99,.065,.57,c.gold);
    wingedSun(m,0,1.105,.628,.72);
    taper(m,0,1.51,-.39,1.26,.66,1.09,.56,.37,c.sand);
    cornice(m,0,1.88,-.39,1.12,.59);
    for(const x of [-.79,.79]) obelisk(m,x,-.54,1.48,.74,.112);
    stoneScreen(m,2,0,.740,.46,.78,.52);
    return {x:0,z:.675,bottom:.21,width:.59,height:.78};
  }

  function sunWheel(m,x,y,z,r) {
    const c=egypt,n=16,points=[];
    for(let i=0;i<n;i++) {
      const a=2*Math.PI*i/n;
      points.push([x+r*Math.cos(a),y+r*.90*Math.sin(a),z+r*.43*Math.sin(a)]);
    }
    for(let i=0;i<n;i++)m.rod(points[i],points[(i+1)%n],.047,i%4===0?c.ivory:c.gold,5);
    for(const i of [0,4,8,12])m.rod([x,y,z],points[i],.025,c.copper,4);
    m.rod([x,y-.06,z-.14],[x,y+.06,z+.14],.159,c.copper,12);
    m.rod([x,y+.06,z+.14],[x,y+.07,z+.16],.126,c.gold,12);
  }

  function solarWorkshop(m) {
    const c=egypt;
    plinth(m,-.02,-.075,2.16,1.56);
    m.round(-.14,.21,-.11,.88,.78,.78,c.sand,8,Math.PI/8);
    m.round(-.14,.89,-.11,.83,.83,.10,c.teal,8,Math.PI/8);
    m.round(-.14,.99,-.11,.87,.90,.14,c.gold,8,Math.PI/8);
    m.round(-.14,1.13,-.11,.81,.67,.20,c.obsidian,8,Math.PI/8);
    m.round(-.14,1.33,-.11,.68,.70,.08,c.turquoise,8,Math.PI/8);
    m.box(0,.22,.445,.91,.75,.38,c.sunstone);
    cornice(m,0,.98,.445,.98,.42);
    for(const x of [-.70,.45]) {
      taper(m,x,1.37,-.16,.29,.46,.15,.20,.66,c.copper,c.gold);
    }
    sunWheel(m,-.13,2.00,-.16,.66);
    // A lower instrument house and slender thermal stack break the circular silhouette.
    taper(m,.80,.17,-.20,.59,.88,.54,.74,.55,c.shadow);
    cornice(m,.80,.72,-.20,.59,.79);
    m.round(.82,.94,-.31,.13,.095,.52,c.copper,8);
    m.round(.82,1.43,-.31,.141,.125,.09,c.gold,8);
    return {x:0,z:.722,bottom:.19,width:.59,height:.76};
  }

  function steppedStudy(m) {
    const c=egypt;
    plinth(m,0,-.11,2.46,1.89);
    const tiers=[
      {y:.21,w:2.31,d:1.72,h:.41},{y:.62,w:1.96,d:1.46,h:.38},
      {y:1.00,w:1.64,d:1.23,h:.34},{y:1.34,w:1.30,d:.99,h:.30},
      {y:1.64,w:.96,d:.74,h:.25},{y:1.89,w:.63,d:.51,h:.19}
    ];
    for(const [i,t] of tiers.entries()) {
      taper(m,0,t.y,-.11,t.w,t.d,t.w-.12,t.d-.10,t.h,i%2?c.sunstone:c.sand);
      m.box(0,t.y+t.h-.025,-.11,t.w-.09,.044,t.d-.072,i===4?c.teal:c.gold);
    }
    taper(m,0,2.09,-.11,.56,.44,.012,.012,.49,c.gold,c.ivory);
    m.box(0,.21,.65,.91,.81,.37,c.obsidian);
    cornice(m,0,1.01,.64,.94,.40);
    wingedSun(m,0,1.068,.859,.72);
    for(const x of [-.83,.83]) obelisk(m,x,.75,.15,.97,.134);
    return {x:0,z:.907,bottom:.21,width:.60,height:.76};
  }

  const library=window.PlanetArchitecture ||= {};
  const lodges=[bookLodge,villageSchool,millWorkshop,readingCabin];
  const temples=[scrollTemple,sunAcademy,solarWorkshop,steppedStudy];
  library.mechanics=(m,_palette,index)=>({
    ...lodges[index](m), glass:[alps.glass,alps.pane,'#f1bd79'], metal:[alps.copper,'#e8ae68'],
    masonry:[alps.stone],timber:[alps.cedar,alps.timber,alps.dark,alps.shutter]
  });
  library.physics=(m,_palette,index)=>({
    ...temples[index](m), glass:[egypt.enamel], metal:[egypt.gold,egypt.copper,egypt.ivory],
    masonry:[egypt.sand,egypt.sunstone,egypt.shadow,egypt.basalt],sheet:[egypt.teal,egypt.copper]
  });
})();
