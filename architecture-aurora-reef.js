/* The crystal observatories and reef village are built in the island's native
   world coordinates. +Z is the approach from the animated entrance. */
(() => {
  'use strict';
  const tau=Math.PI*2;
  const ice={
    plinth:'#393553', wall:'#77719b', chalk:'#ddd4ea', metal:'#e9c48c',
    shadow:'#463776', violet:'#9056b5', lilac:'#cb99da', frost:'#aeedf8',
    sea:'#53cfcf', jewel:'#3877a3', light:'#fff2b5'
  };
  const reef={
    plinth:'#805b5c', stone:'#ebba8c', sand:'#fff0c5', copper:'#b56d40',
    gold:'#ffd193', pink:'#ec9588', rose:'#cc6076', foam:'#a3eed9',
    blue:'#2b8794', dark:'#305766', pearl:'#ffeddb'
  };

  function ring(x,y,z,rx,rz,n,shift=0) {
    return Array.from({length:n},(_,i)=>{
      const a=tau*i/n+shift;
      return [x+rx*Math.cos(a),y,z+rz*Math.sin(a)];
    });
  }
  function skin(m,lower,upper,colors,center) {
    for (let i=0;i<lower.length;i++) {
      const j=(i+1)%lower.length;
      const face=upper.length===1?[lower[i],lower[j],upper[0]]:[lower[i],lower[j],upper[j],upper[i]];
      m.hull(face,colors[i%colors.length],center);
    }
  }
  function elliptical(m,x,y,z,rx,rz,h,topRatio,colors,n=8) {
    const bottom=ring(x,y,z,rx,rz,n),top=ring(x,y+h,z,rx*topRatio,rz*topRatio,n);
    skin(m,bottom,top,colors,[x,y+h/2,z]);
    m.face(top,colors[0],[0,1,0]);
  }
  // Real projecting bays with an inset panel on every polygon face.
  function arcade(m,x,y,z,rx,rz,h,sides,p) {
    const lower=ring(x,y,z,rx,rz,sides);
    for(let i=0;i<sides;i++) {
      const a=lower[i],b=lower[(i+1)%sides];
      const mid=[(a[0]+b[0])/2,y,(a[2]+b[2])/2];
      const nx=(mid[0]-x)/(rx*rx),nz=(mid[2]-z)/(rz*rz);
      const norm=Math.hypot(nx,nz),normal=[nx/norm,0,nz/norm];
      function point(u,v,d) {
        return [mid[0]+(b[0]-a[0])*u+normal[0]*d,y+h*v,mid[2]+(b[2]-a[2])*u+normal[2]*d];
      }
      const lancet=(width,lo,hi,d,arch)=>{
        return [point(-width,lo,d),point(width,lo,d),point(width,hi-arch,d),
          point(0,hi,d),point(-width,hi-arch,d)];
      };
      const wall=lancet(.50,0,1,0,0),rim=lancet(.37,.13,.90,.027,.23);
      const glass=lancet(.29,.20,.81,.021,.21);
      for(let k=0;k<5;k++){
        const j=(k+1)%5;
        m.face([wall[k],wall[j],rim[j],rim[k]],i%4===2?p.chalk:p.wall,normal);
        m.face([rim[k],rim[j],glass[j],glass[k]],p.metal,normal);
      }
      // Divide the actual openings around their mullion rather than laying detail
      // over a solid wall. These panes also read correctly in the 2D painter.
      const middleLeft=point(-.024,.20,.021),middleRight=point(.024,.20,.021);
      const topLeft=point(-.024,.791,.021),topRight=point(.024,.791,.021);
      m.face([glass[0],middleLeft,topLeft,glass[4]],i%3===1?p.sea:p.jewel,normal);
      m.face([middleRight,glass[1],glass[2],topRight],i%3===1?p.jewel:p.sea,normal);
      m.face([middleLeft,middleRight,topRight,glass[3],topLeft],p.chalk,normal);
    }
  }
  function jewel(m,x,y,z,rx,rz,h,leanX,leanZ,colors,n=6) {
    const foot=ring(x,y,z,rx*.65,rz*.65,n,.21);
    const waist=ring(x+leanX*.23,y+h*.33,z+leanZ*.23,rx,rz,n,.21);
    const shoulder=ring(x+leanX*.54,y+h*.72,z+leanZ*.54,rx*.81,rz*.81,n,.21);
    const center=[x+leanX*.4,y+h*.44,z+leanZ*.4];
    skin(m,foot,waist,colors,center);
    skin(m,waist,shoulder,colors,center);
    skin(m,shoulder,[[x+leanX,y+h,z+leanZ]],colors.slice(1).concat(colors[0]),center);
  }
  function bezel(m,x,y,z,r,color,inside,n=12) {
    m.rod([x,y,z],[x,y,z+.040],r,color,n);
    m.rod([x,y,z+.043],[x,y,z+.051],r*.74,inside,n);
  }
  function footing(m,rx,rz,color,edge,n=8) {
    elliptical(m,0,.015,0,rx,rz,.095,.96,[color],n);
    elliptical(m,0,.11,0,rx*.96,rz*.96,.055,.97,[edge],n);
  }
  function porch(m,p,z=.81) {
    // The actual door and threshold will attach to the front of this shallow bay.
    m.box(0,.14,z-.18,.85,.89,.28,p.wall);
    m.box(0,.98,z-.17,1.00,.08,.35,p.metal);
    return {x:0,z:z+.025,bottom:.17,width:.62,height:.80};
  }
  const quartz=[ice.violet,ice.lilac,ice.frost,ice.sea,ice.jewel,ice.shadow];
  const glasshouse={wall:reef.stone,chalk:reef.sand,metal:reef.copper,sea:reef.foam,jewel:reef.blue};

  // Two hinged leaves of an enormous codex become the rooves of the archive.
  function crystalArchive(m) {
    footing(m,1.34,.91,ice.plinth,ice.chalk);
    arcade(m,0,.18,-.03,1.22,.75,.93,8,ice);
    for(const side of [-1,1]) {
      const outline=[[0,1.17],[.50,1.36],[1.10,1.73],[1.18,1.65],[.53,1.15],[0,1.03]];
      const leaf=(i,z)=>[side*outline[i][0],outline[i][1],z];
      const middle=[side*.57,1.33,0];
      for(let i=0;i<outline.length;i++){
        const j=(i+1)%outline.length;
        m.hull([leaf(i,-.70),leaf(j,-.70),leaf(j,.65),leaf(i,.65)],
          [ice.violet,ice.lilac,ice.metal,ice.chalk,ice.shadow,ice.metal][i],middle);
      }
      m.face(outline.map((_,i)=>leaf(i,.65)),ice.chalk,[0,0,1]);
      m.face(outline.map((_,i)=>leaf(i,-.70)),ice.lilac,[0,0,-1]);
      for(const z of [-.62,.04,.58]){
        m.rod([side*.03,1.18,z],[side*.50,1.37,z],.021,ice.metal,4);
        m.rod([side*.50,1.37,z],[side*1.10,1.74,z],.021,ice.metal,4);
      }
      for(const z of [-.44,.35]) {
        m.round(side*1.01,.16,z,.19,.15,.62,ice.plinth,6);
        jewel(m,side*1.01,.76,z,.18,.19,z<0?1.07:.75,side*.09,0,quartz);
      }
    }
    jewel(m,0,.99,-.42,.32,.30,1.39,.07,-.06,quartz);
    const door=porch(m,ice);
    m.gable(0,1.06,.60,.97,.48,.35,ice.shadow,ice.chalk);
    bezel(m,0,1.22,.848,.085,ice.metal,ice.jewel,8);
    return door;
  }

  // This vertical crescent is a continuous pierced metal casting with thickness.
  function crescent(m,x,y,z,r) {
    const steps=14;
    function ribbon(a,inner,d) {
      const s=Math.sin(a),c=Math.cos(a);
      const width=.03+.20*Math.max(0,Math.sin((a-.71)/(tau-1.42)*Math.PI))**1.45;
      const rr=inner?r*(1-width):r;
      return [x+rr*c,y+rr*s,z+d];
    }
    for(let i=0;i<steps;i++){
      const a=.71+(tau-1.42)*i/steps,b=.71+(tau-1.42)*(i+1)/steps;
      for(const d of [-.035,.035])
        m.face([ribbon(a,false,d),ribbon(b,false,d),ribbon(b,true,d),ribbon(a,true,d)],ice.metal,[0,0,d]);
      m.face([ribbon(a,false,-.035),ribbon(b,false,-.035),ribbon(b,false,.035),ribbon(a,false,.035)],
        ice.light,[Math.cos((a+b)/2),Math.sin((a+b)/2),0]);
    }
  }
  function auroraTheatre(m) {
    footing(m,1.33,.94,ice.plinth,ice.metal,10);
    arcade(m,0,.20,-.02,1.20,.80,.83,10,ice);
    elliptical(m,0,1.02,-.02,1.23,.85,.12,.96,[ice.shadow,ice.jewel],10);
    const lower=ring(0,1.13,-.02,1.20,.81,12);
    const upper=ring(0,1.55,-.02,.85,.56,12);
    const crown=ring(0,1.79,-.03,.36,.26,12);
    const center=[0,1.18,-.02],panels=[ice.jewel,ice.sea,ice.jewel,ice.violet,ice.lilac,ice.violet];
    skin(m,lower,upper,panels,center);skin(m,upper,crown,panels,center);
    for(let i=0;i<12;i+=2) {
      m.rod(lower[i],upper[i],.023,ice.chalk,4);m.rod(upper[i],crown[i],.022,ice.metal,4);
    }
    for(const side of [-1,1]) {
      const fin=[[1.26,.18],[1.26,.82],[1.08,1.38],[.78,1.56],
        [.99,1.22],[1.08,.76],[1.08,.18]];
      for(const z of [-.16,.12])for(const band of [[0,1,5,6],[1,2,4,5],[2,3,4]])
        m.face(band.map(i=>[side*fin[i][0],fin[i][1],z]),z>0?ice.chalk:ice.lilac,[0,0,z]);
      // Bridge each exposed edge of the curved buttress, leaving an open
      // triangular gap between the blade and the upper glazed drum.
      for(let k=0;k<fin.length;k++){
        const j=(k+1)%fin.length,a=fin[k],b=fin[j];
        const face=[[side*a[0],a[1],-.16],[side*b[0],b[1],-.16],
          [side*b[0],b[1],.12],[side*a[0],a[1],.12]];
        m.hull(face,k===1||k===2?ice.metal:ice.wall,[side*1.11,.68,0]);
      }
    }
    elliptical(m,0,1.77,-.03,.37,.28,.11,.79,[ice.metal],10);
    crescent(m,0,2.22,-.05,.40);
    jewel(m,.035,2.06,-.05,.105,.09,.30,.01,0,[ice.frost,ice.sea,ice.lilac],5);
    return porch(m,ice,.91);
  }

  // The central triangular optical prism is the roof of the laboratory itself.
  function prismLab(m) {
    footing(m,1.36,.94,ice.plinth,ice.metal,8);
    arcade(m,0,.2,-.04,1.17,.75,.79,8,ice);
    m.box(0,.96,-.03,1.82,.11,1.18,ice.shadow);
    const front=[[-.86,1.05,.49],[.82,1.05,.49],[.18,2.10,.49]];
    const back=front.map(([x,y])=>[x-.14,y+.10,-.59]);
    const core=[0,1.41,0];
    m.hull(front,ice.jewel,core);m.hull(back,ice.lilac,core);
    for(let i=0;i<3;i++){
      const j=(i+1)%3;
      m.hull([front[i],front[j],back[j],back[i]],[ice.plinth,ice.violet,ice.sea][i],core);
      m.rod(front[i],front[j],.04,ice.metal,5);m.rod(back[i],back[j],.035,ice.metal,5);
      m.rod(front[i],back[i],.033,ice.chalk,5);
    }
    const glaze=[[-.62,1.14,.499],[.65,1.14,.499],[.16,1.93,.499]];
    m.face(glaze,ice.sea,[0,0,1]);
    // Fixed colored glass bands form the white incident ray and emerging spectrum.
    m.face([[-.55,1.34,.506],[-.54,1.39,.506],[.15,1.49,.506],[.15,1.45,.506]],ice.light,[0,0,1]);
    for(const [i,c] of ['#ffb4bd','#ffdd9d','#aff6ce'].entries()){
      const exit=.26+i*.11;
      m.face([[.13,1.47,.512],[.16,1.45,.512],[exit+.05,1.17,.512],[exit,1.17,.512]],c,[0,0,1]);
    }
    for(const s of [-1,1]){
      const x=s*.99,z=s<0?-.17:-.30;
      m.round(x,.17,z,.27,.21,.62,ice.plinth,7);
      m.round(x,.75,z,.24,.23,.1,ice.metal,7);
      jewel(m,x,.84,z,.21,.21,s<0?.80:1.23,s*.10,0,quartz);
    }
    return porch(m,ice,.85);
  }
  function clock(m,x,y,z) {
    bezel(m,x,y,z,.225,ice.metal,ice.shadow,12);
    m.rod([x,y,z+.064],[x-.089,y+.083,z+.064],.018,ice.frost,4);
    m.rod([x,y,z+.064],[x+.105,y+.025,z+.064],.015,ice.light,4);
  }
  function studyKeep(m) {
    footing(m,1.26,.93,ice.plinth,ice.chalk,8);
    arcade(m,-.13,.18,.02,1.02,.73,.83,8,ice);
    const tx=.38,tz=-.24;
    elliptical(m,tx,.23,tz,.57,.57,1.26,.87,[ice.wall,ice.violet,ice.chalk],8);
    elliptical(m,tx,1.46,tz,.56,.56,.13,1,[ice.metal],8);
    arcade(m,tx,1.58,tz,.49,.49,.49,8,ice);
    const lower=ring(tx,2.07,tz,.65,.60,8),shoulder=ring(tx,2.21,tz,.43,.41,8);
    skin(m,lower,shoulder,[ice.violet,ice.lilac], [tx,2.09,tz]);
    skin(m,shoulder,[[tx,2.75,tz]],quartz,[tx,2.17,tz]);
    m.round(tx,2.71,tz,.052,0,.17,ice.metal,6);
    m.round(tx,2.035,tz,.55,.56,.045,ice.metal,8);
    m.gable(-.48,.97,.02,1.04,1.42,.63,ice.violet,ice.chalk);
    m.gable(-.48,1.02,.025,.9,1.46,.47,ice.shadow,ice.lilac);
    clock(m,-.48,1.20,.76);
    jewel(m,-.96,.31,-.40,.20,.21,.90,-.09,.04,quartz);
    return porch(m,ice,.84);
  }

  function reefFront(m,depth=.86) { return porch(m,glasshouse,depth); }
  function seaCoral(m,x,z,toRight) {
    const s=toRight?1:-1;
    const p=(dx,y,dz)=>[x+s*dx,y,z+dz];
    const stems=[
      [p(0,.16,0),p(.005,.43,-.028),.055],
      [p(.005,.43,-.028),p(.09,.65,-.03),.043],
      [p(.09,.65,-.03),p(.075,.77,-.01),.031],
      [p(.01,.40,-.025),p(-.14,.52,.035),.038],
      [p(-.14,.52,.035),p(-.15,.64,.025),.029],
      [p(.059,.58,-.031),p(.19,.64,-.07),.032],
      [p(.19,.64,-.07),p(.23,.74,-.055),.025]
    ];
    for(const [a,b,r] of stems)m.rod(a,b,r,reef.rose,5);
  }
  // Cross-sections sweep out a growing volute, striped like a chambered nautilus.
  function conchArchive(m) {
    footing(m,1.30,.91,reef.plinth,reef.sand,10);
    arcade(m,0,.20,0,1.16,.72,.76,10,glasshouse);
    const sections=32,sides=8;
    function shellRing(i) {
      const t=i/sections,a=1.11-(1-t)*tau*1.38;
      const radius=.98*Math.exp((t-1)*2.60),rib=i%3===0?1.07:1;
      const size=(.08+.245*t)*rib,depth=.12+.43*t;
      return Array.from({length:sides},(_,k)=>{
        const b=tau*k/sides,d=radius+size*Math.cos(b);
        return [-.07+d*Math.cos(a),1.35+d*Math.sin(a),-.05+depth*Math.sin(b)];
      });
    }
    const tones=[reef.sand,reef.pearl,'#f5b69f',reef.pink,reef.rose,reef.pink,'#f3c2a6',reef.sand];
    let last=shellRing(0);
    for(let i=1;i<=sections;i++){
      const next=shellRing(i);
      for(let k=0;k<sides;k++){
        const j=(k+1)%sides;
        const b=tau*(k+.5)/sides,a=1.11-(1-(i-.5)/sections)*tau*1.38;
        const normal=[Math.cos(b)*Math.cos(a),Math.cos(b)*Math.sin(a),Math.sin(b)];
        m.face([last[k],last[j],next[j],next[k]],i%5===0&&k!==4?reef.pink:tones[k],normal);
      }
      last=next;
    }
    const middle=last.reduce((a,p)=>a.map((v,j)=>v+p[j]/sides),[0,0,0]);
    const inset=last.map(p=>p.map((v,j)=>middle[j]+(v-middle[j])*.76));
    const mouth=[-Math.sin(1.11),Math.cos(1.11),0];
    for(let k=0;k<sides;k++)m.face([last[k],last[(k+1)%sides],inset[(k+1)%sides],inset[k]],reef.sand,mouth);
    m.face(inset,reef.blue,mouth);
    for(const x of [-.84,.78]){
      m.round(x,.17,.30,.23,.19,.60,reef.stone,8);
      m.round(x,.74,.30,.22,.22,.07,reef.copper,8);
      m.dome(x,.8,.30,.22,.20,reef.foam,reef.pearl,8);
    }
    return reefFront(m,.85);
  }

  // Two ridged fans form a scallop-shell auditorium. Its structure is the roof,
  // with radial ribs visible from the theatre entrance as well as from the sea.
  function scallopAcademy(m) {
    footing(m,1.34,.91,reef.plinth,reef.sand,10);
    arcade(m,0,.18,-.015,1.19,.75,.79,10,glasshouse);
    elliptical(m,0,.95,0,1.22,.77,.11,.97,[reef.copper],10);
    function fan(back) {
      const segments=20;
      const root=[0,1.025,back?-.61:.56];
      function point(i,r) {
        const a=-1.16+2.32*i/segments;
        const rib=i%2===0?.055:-.018,scallop=i%2===0?-.045:.045;
        return [r*(1.31+scallop)*Math.sin(a),
          1.025+r*(1.32+scallop)*Math.cos(a),
          root[2]+(back?-1:1)*r*(rib+.04)-root[2]*.83*r*r];
      }
      for(let i=0;i<segments;i++){
        const q=[point(i,.42),point(i+1,.42),point(i+1,1),point(i,1)],n=[.48*Math.sin(-1.16+2.32*(i+.5)/segments),.55,back?-1:1];
        m.face([root,q[0],q[1]],i%2?reef.rose:reef.pink,n);
        m.face(q,[reef.rose,reef.pink,'#f9b19e',reef.pearl][i%4],n);
        if(i%2===0)m.rod(q[0],q[3],.022,reef.sand,4);
        if(!back){
          const backA=point(i,1),backB=point(i+1,1);
          m.face([backA,backB,[backB[0],backB[1],-backB[2]],[backA[0],backA[1],-backA[2]]],reef.sand,[n[0],1,0]);
        }
      }
    }
    fan(false);fan(true);
    const door=reefFront(m,.88);
    m.dome(0,1.06,.69,.27,.22,reef.pearl,reef.pink,10);
    seaCoral(m,-.90,.43,false);
    return door;
  }
  function seaDome(m,x,y,z,r,h) {
    const small=r<.55,n=small?8:12;
    const bands=small?[[0,1],[.55,.86],[.86,.50],[1,.13]]:[[0,1],[.39,.94],[.72,.73],[.91,.44],[1,.13]];
    const rings=bands.map(([t,k])=>ring(x,y+h*t,z,r*k,r*k,n));
    for(let i=1;i<rings.length;i++)skin(m,rings[i-1],rings[i],[reef.blue,'#489fa3',reef.foam,reef.blue],[x,y+.01,z]);
    for(let i=0;i<n;i+=small?4:3)for(let j=1;j<rings.length;j++)m.rod(rings[j-1][i],rings[j][i],.023,reef.gold,4);
    m.round(x,y+h-.025,z,r*.16,r*.12,.085,reef.copper,8);
  }
  function tideLab(m) {
    footing(m,1.34,.94,reef.dark,reef.gold,10);
    const x=-.29,z=-.12;
    arcade(m,x,.18,z,.81,.74,1.01,10,glasshouse);
    elliptical(m,x,1.17,z,.85,.80,.10,.98,[reef.copper,reef.gold],12);
    seaDome(m,x,1.27,z,.79,.72);
    m.round(x,2.0,z,.135,.10,.13,reef.copper,8);
    m.dome(x,2.11,z,.11,.13,reef.pearl,reef.foam,8);
    arcade(m,.66,.19,-.10,.52,.58,.68,8,glasshouse);
    elliptical(m,.66,.85,-.10,.55,.59,.085,.96,[reef.gold],10);
    seaDome(m,.66,.92,-.10,.51,.42);
    for(const zz of [-.49,.19]){
      const turns=[[.45,1.52,zz],[.65,1.52,zz],[.84,1.39,zz],[.94,1.19,zz]];
      for(let i=1;i<turns.length;i++)m.rod(turns[i-1],turns[i],.046,reef.copper,6);
    }
    const door=reefFront(m,.89);
    bezel(m,.67,.57,.48,.133,reef.gold,reef.blue,10);
    return door;
  }
  function lighthouseStudy(m) {
    footing(m,1.25,.90,reef.plinth,reef.sand,10);
    arcade(m,-.27,.18,.015,.81,.67,.82,8,glasshouse);
    m.gable(-.39,1.00,-.04,1.27,1.24,.48,reef.blue,reef.sand);
    const x=.37,z=-.19,n=12;
    m.round(x,.18,z,.54,.5,.31,reef.stone,n);
    for(let b=0;b<5;b++){
      const ya=.49+b*.245,r=.495-b*.030;
      const lo=ring(x,ya,z,r,r,n),hi=ring(x,ya+.245,z,r-.030,r-.030,n);
      // Sloped joints make a continuous barber-pole band around the taper.
      for(let i=0;i<n;i++){
        const j=(i+1)%n,center=[x,ya+.12,z];
        m.hull([lo[i],lo[j],hi[j]],(i-b+12)%4<2?reef.rose:reef.sand,center);
        m.hull([lo[i],hi[j],hi[i]],(i-b+11)%4<2?reef.rose:reef.sand,center);
      }
    }
    m.round(x,1.70,z,.37,.53,.13,reef.copper,n);
    m.round(x,1.83,z,.53,.52,.07,reef.sand,n);
    const rail=ring(x,2.04,z,.487,.487,8);
    for(let i=0;i<rail.length;i++){
      if(i%2===0)m.rod([rail[i][0],1.88,rail[i][2]],rail[i],.021,reef.copper,4);
      m.rod(rail[i],rail[(i+1)%rail.length],.018,reef.gold,4);
    }
    m.round(x,1.91,z,.32,.32,.41,reef.foam,8);
    for(let i=0;i<8;i++){
      const a=tau*i/8,px=x+.33*Math.cos(a),pz=z+.33*Math.sin(a);
      m.round(px,1.89,pz,.029,.029,.44,reef.dark,4);
    }
    m.round(x,2.32,z,.49,.39,.08,reef.copper,10);
    m.round(x,2.40,z,.42,.075,.32,reef.blue,10);
    m.round(x,2.72,z,.075,0,.13,reef.gold,6);
    bezel(m,x,1.39,.215,.093,reef.copper,reef.dark,8);
    return reefFront(m,.86);
  }
  const aurora=[crystalArchive,auroraTheatre,prismLab,studyKeep];
  const lagoon=[conchArchive,scallopAcademy,tideLab,lighthouseStudy];
  const architecture=window.PlanetArchitecture ||= {};
  architecture['em-quantum']=(m,p,index)=>({
    ...aurora[index](m),glass:[ice.jewel,ice.sea,ice.frost],metal:[ice.metal],
    masonry:[ice.wall,ice.plinth,ice.chalk],shingles:[ice.shadow,ice.violet]
  });
  architecture['integrated-2']=(m,p,index)=>({
    ...lagoon[index](m),glass:[reef.blue,reef.foam,'#489fa3'],metal:[reef.copper,reef.gold],
    masonry:[reef.stone,reef.plinth],sheet:[reef.copper]
  });
})();
