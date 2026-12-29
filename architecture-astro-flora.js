/* The observatory and glasshouse villages share a scale, but have different building traditions. */
(() => {
  'use strict';
  const tau = 2 * Math.PI;
  const sky = {
    wall:'#e8d7b2', plinth:'#536b78', trim:'#ffdc95', metal:'#b77c44',
    roof:'#245668', seam:'#70abae', frame:'#36566a', glass:'#65b6c6', light:'#ffdf97'
  };
  const garden = {
    wall:'#f2ddb4', plinth:'#866851', trim:'#ffedc3', metal:'#c78450',
    roof:'#366d59', seam:'#9fcca9', frame:'#336955', glass:'#79c8b0', light:'#fce59a'
  };

  function point(x,y,z,r,angle) { return [x+r*Math.cos(angle),y,z+r*Math.sin(angle)]; }

  // A single shell follows the cross-section. Adjacent rings need no hidden caps.
  function turned(m,x,z,rings,colors,sides=12,phase=Math.PI/12) {
    for (let k=0;k<rings.length-1;k++) {
      const [y,r]=rings[k], [nextY,nextR]=rings[k+1];
      for (let i=0;i<sides;i++) {
        const a=phase+i*tau/sides, b=phase+(i+1)*tau/sides;
        const vertices=[point(x,y,z,r,a),point(x,y,z,r,b),point(x,nextY,z,nextR,b)];
        if (nextR) vertices.push(point(x,nextY,z,nextR,a));
        const outward=[Math.cos((a+b)/2), (r-nextR)/Math.max(.001,nextY-y), Math.sin((a+b)/2)];
        m.face(vertices, typeof colors[k]==='string'?colors[k]:colors[k][i%colors[k].length],outward);
      }
    }
    const [y,r]=rings[rings.length-1];
    if (r) m.face(Array.from({length:sides},(_,i)=>point(x,y,z,r,phase+i*tau/sides)),colors.at(-1) instanceof Array?colors.at(-1)[0]:colors.at(-1),[0,1,0]);
  }

  // Window polygons sit on a facade plane so slender tracery reads from any angle.
  function windowBay(m,x,y,z,nx,nz,w,h,p,arched=false,alternating=false) {
    function panel(coords,offset,color) {
      m.face(coords.map(([u,v])=>[x+nz*u+nx*offset,y+v,z-nx*u+nz*offset]),color,[nx,0,nz]);
    }
    const hw=w/2;
    const outline=(inset)=>{
      const a=hw-inset, b=h-inset;
      return arched?[[-a,inset],[a,inset],[a,h*.69],[a*.70,h*.87],[0,b],[-a*.70,h*.87],[-a,h*.69]]:
        [[-a,inset],[a,inset],[a,b],[-a,b]];
    };
    panel(outline(0),.005,p.frame);
    panel(outline(Math.min(.035,w*.09)),.009,alternating?p.light:p.glass);
    panel([[-.012,.035],[.012,.035],[.012,h-.045],[-.012,h-.045]],.014,p.trim);
    panel([[-hw+.024,h*.56],[hw-.024,h*.56],[hw-.024,h*.60],[-hw+.024,h*.60]],.016,p.trim);
  }

  function stoneWing(m,x,z,w,d,h,p,frontBays,sideBays) {
    m.box(x,0,z,w+.07,.16,d+.07,p.plinth);
    m.box(x,.16,z,w,h-.16,d,p.wall);
    m.box(x,h-.085,z,w+.075,.085,d+.075,p.trim);
    for (const s of [-1,1]) {
      for(let i=0;i<frontBays;i++) {
        const xx=x+((i+.5)/frontBays-.5)*w;
        windowBay(m,xx,.27,z+s*d/2,0,s,w/frontBays*.72,h*.56,p,true,(i+(s>0?1:0))%3===0);
      }
      for(let i=0;i<sideBays;i++) {
        const zz=z+((i+.5)/sideBays-.5)*d;
        windowBay(m,x+s*w/2,.27,zz,s,0,d/sideBays*.66,h*.54,p,true,i%2===0);
      }
    }
  }

  function radialWindows(m,x,y,z,r,sides,w,h,p,phase=Math.PI/12) {
    for (let i=0;i<sides;i++) {
      const a=phase+(i+.5)*tau/sides, c=Math.cos(a), s=Math.sin(a), inset=r*Math.cos(Math.PI/sides);
      windowBay(m,x+c*inset,y,z+s*inset,c,s,w,h,p,true,i%3===0);
    }
  }

  function hip(m,x,y,z,w,d,h,p) {
    const a=w/2,b=d/2,r=Math.max(.06,a-b*.74);
    const front=[[x-a,y,z+b],[x+a,y,z+b],[x+r,y+h,z],[x-r,y+h,z]];
    const back=[[x+a,y,z-b],[x-a,y,z-b],[x-r,y+h,z],[x+r,y+h,z]];
    m.face(front,p.roof,[0,1,1]);m.face(back,p.roof,[0,1,-1]);
    for(const s of [-1,1]) {
      m.face([[x+s*a,y,z-b],[x+s*a,y,z+b],[x+s*r,y+h,z]],p.seam,[s,1,0]);
    }
    m.box(x,y-.055,z,w,.055,d,p.metal);
    m.rod([x-r,y+h,z],[x+r,y+h,z],.028,p.trim,5);
  }

  function crown(m,x,y,z,size,p) {
    turned(m,x,z,[[y,size*.32],[y+.06,size*.25],[y+size*.48,size*.16],[y+size*.74,size*.33],[y+size,0]],
      [p.metal,p.trim,p.light,p.metal],7,0);
  }

  // A ring suspended in a tilted plane (armillary or planetarium meridian).
  function hoop(m,c,r,band,angle,pitch,color,segments=18) {
    const ct=Math.cos(angle),st=Math.sin(angle),cp=Math.cos(pitch),sp=Math.sin(pitch);
    const ring=(a,b)=>[c[0]+b*(ct*Math.cos(a)-st*cp*Math.sin(a)),
      c[1]+b*sp*Math.sin(a),c[2]+b*(st*Math.cos(a)+ct*cp*Math.sin(a))];
    for(let i=0;i<segments;i++) {
      const a=i*tau/segments,b=(i+1)*tau/segments;
      const verts=[ring(a,r-band),ring(a,r+band),ring(b,r+band),ring(b,r-band)];
      const normal=[st*sp,cp,-ct*sp];
      m.face(verts,color,normal);m.face(verts,color,normal.map(v=>-v));
    }
  }

  function porch(m,z,p,h=1.18) {
    for(const s of [-1,1]) {
      m.box(s*.48,.11,z-.04,.13,.16,.19,p.plinth);
      m.box(s*.48,.27,z-.04,.083,h-.30,.12,p.wall);
      m.box(s*.48,h-.13,z-.04,.15,.13,.19,p.trim);
    }
    m.box(0,h,z-.10,1.16,.08,.40,p.metal);
    m.gable(0,h+.065,z-.10,1.19,.43,.26,p.roof,p.wall);
    m.face([[-.32,h+.10,z+.118],[.32,h+.10,z+.118],[0,h+.245,z+.118]],p.glass,[0,0,1]);
  }

  function atlasArchive(m) {
    const p=sky;
    stoneWing(m,0,-.07,2.32,1.35,1.02,p,5,3);
    hip(m,0,1.03,-.07,2.52,1.53,.48,p);
    stoneWing(m,0,.11,1.08,1.23,1.49,p,2,2);
    m.gable(0,1.49,.10,1.30,1.44,.56,p.roof,p.wall);
    for(const s of [-1,1]) {
      m.rod([s*.65,1.50,.835],[0,2.05,.835],.039,p.trim,4);
      m.rod([s*.65,1.50,-.63],[0,2.05,-.63],.033,p.trim,4);
      m.box(s*.49,.22,.74,.095,1.2,.075,p.trim);
    }
    const rosette=[0,1.66,.835];
    hoop(m,rosette,.15,.027,0,Math.PI/2,p.metal,14);
    for(let i=0;i<8;i++) {
      const a=i*Math.PI/4;
      m.face([[0,1.66,.843],[Math.cos(a-.46)*.038,1.66+Math.sin(a-.46)*.038,.843],
        [Math.cos(a)*.14,1.66+Math.sin(a)*.14,.843],[Math.cos(a+.46)*.038,1.66+Math.sin(a+.46)*.038,.843]],p.trim,[0,0,1]);
    }
    for(const x of [-.93,.93]) {
      turned(m,x,-.38,[[1.12,.285],[1.39,.285],[1.44,.329],[1.48,.31]], [p.wall,p.metal,p.trim],8,Math.PI/8);
      turned(m,x,-.38,[[1.48,.34],[1.61,.27],[1.82,.09],[1.86,0]],[p.roof,p.seam,p.trim],8,Math.PI/8);
    }
    crown(m,0,2.03,-.44,.24,p);
    return {x:0,z:.81,bottom:.17,width:.62,height:.89};
  }

  function planetarium(m) {
    const p=sky, z=-.12, r=.94;
    for(const x of [-.99,.99]) {
      stoneWing(m,x,-.01,.51,.92,.67,p,1,2);
      hip(m,x,.68,-.01,.66,1.06,.24,p);
    }
    turned(m,0,z,[[0,r+.07],[.14,r+.07],[.21,r],[1.07,r],[1.13,r+.04],[1.22,r+.04]],
      [p.plinth,p.trim,p.wall,p.metal,p.trim]);
    radialWindows(m,0,.27,z,r,12,.32,.66,p);
    m.dome(0,1.22,z,1.01,.92,p.roof,'#438897',16);
    // The shallow meridian ribs lie directly on the roof rather than behind it.
    for(let i=0;i<8;i++) {
      const az=i*tau/8;
      for(let j=0;j<4;j++) {
        const a=j*Math.PI/8,b=(j+1)*Math.PI/8;
        m.rod(point(0,1.22+Math.sin(a)*.925,z,1.018*Math.cos(a),az),
          point(0,1.22+Math.sin(b)*.925,z,1.018*Math.cos(b),az),.020,p.metal,4);
      }
    }
    turned(m,0,z,[[2.12,.16],[2.20,.15],[2.25,.10]],[p.trim,p.metal],8);
    hoop(m,[0,2.42,z],.19,.025,-.35,1.08,p.trim,15);
    hoop(m,[0,2.42,z],.168,.016,.65,-.65,p.metal,14);
    m.dome(0,2.385,z,.056,.075,p.light,p.trim,6);
    porch(m,.86,p,1.11);
    return {x:0,z:.896,bottom:.17,width:.63,height:.82};
  }

  function opticsLab(m) {
    const p=sky;
    stoneWing(m,-.13,-.09,1.79,1.40,1.03,p,4,3);
    stoneWing(m,.76,-.18,.90,1.26,.79,p,2,2);
    hip(m,.76,.80,-.18,1.00,1.36,.34,p);
    turned(m,-.18,-.14,[[.99,.72],[1.07,.83],[1.16,.77],[1.22,.71],[1.33,.68]],
      [p.metal,p.trim,p.plinth,p.seam],12);
    turned(m,-.18,-.14,[[1.32,.35],[1.46,.27],[1.63,.17]],[p.metal,p.frame],8);
    const pivot=[-.17,1.77,-.12];
    for(const side of [-1,1]) m.rod([-.19,1.43,-.14+side*.19],[pivot[0],pivot[1],pivot[2]+side*.18],.065,p.metal,6);
    const axis=[.78,.60,.17],pos=t=>pivot.map((v,i)=>v+t*axis[i]);
    m.rod(pos(-.79),pos(-.57),.135,p.frame,10);
    m.rod(pos(-.60),pos(.16),.19,p.seam,12);
    m.rod(pos(.12),pos(.82),.227,p.roof,12);
    for(const [a,b,r] of [[-.73,-.67,.151],[-.57,-.50,.204],[-.17,-.10,.209],[.15,.22,.241],[.74,.85,.267]])
      m.rod(pos(a),pos(b),r,p.trim,12);
    m.rod(pos(.852),pos(.863),.211,'#9ce5eb',12);
    m.rod(pos(.864),pos(.869),.145,'#5099bb',12);
    crown(m,.93,.99,-.46,.35,p);
    porch(m,.72,p,1.03);
    return {x:0,z:.69,bottom:.17,width:.62,height:.78};
  }

  function astronomerStudy(m) {
    const p=sky;
    stoneWing(m,-.06,.05,2.13,1.32,1.00,p,4,3);
    hip(m,-.06,1.01,.05,2.32,1.48,.52,p);
    const x=-.62,z=-.26,r=.54;
    turned(m,x,z,[[0,r+.04],[.17,r+.04],[.21,r],[1.57,r],[1.64,r+.07],[1.71,r+.07],[1.76,r+.015]],
      [p.plinth,p.trim,p.wall,p.metal,p.trim,p.seam],8,Math.PI/8);
    radialWindows(m,x,1.0,z,r,8,.26,.49,p,Math.PI/8);
    turned(m,x,z,[[1.76,.63],[1.83,.65],[1.94,.47],[2.21,.32],[2.45,.18],[2.65,.04]],
      [p.metal,p.trim,p.roof,p.seam,p.roof],8,Math.PI/8);
    crown(m,x,2.62,z,.25,p);
    const ox=.64,oz=.15;
    turned(m,ox,oz,[[.92,.37],[1.05,.38],[1.34,.34],[1.38,.38]], [p.metal,p.wall,p.trim],8);
    radialWindows(m,ox,1.02,oz,.35,8,.16,.23,p);
    m.dome(ox,1.38,oz,.40,.33,p.roof,p.seam,10);
    hoop(m,[ox,1.91,oz],.185,.029,-.54,1.23,p.trim);
    hoop(m,[ox,1.91,oz],.149,.020,.54,-.82,p.metal);
    porch(m,.78,p,1.06);
    return {x:0,z:.78,bottom:.17,width:.61,height:.80};
  }

  const panes=['#78bca3','#99d9ba','#a6ddc9','#6eac95'];
  function glassRoof(m,x,y,z,w,d,h,bays) {
    const profile=[[-.50,0],[-.43,.47],[-.25,.85],[0,1],[.25,.85],[.43,.47],[.50,0]];
    const station=(i,v)=>[x+profile[i][0]*w,y+profile[i][1]*h,z+v*d];
    function glazingBar(i,v) {
      const a=station(i,v),b=station(i+1,v),n=[(i-2.5)/3,1,0];
      const front=q=>[q[0]+n[0]*.013,q[1]+.013,q[2]+.022];
      const back=q=>[q[0]+n[0]*.013,q[1]+.013,q[2]-.022];
      m.face([front(a),front(b),back(b),back(a)],garden.trim,n);
      m.face([a,b,front(b),front(a)],garden.metal,[0,0,1]);
    }
    for(let j=0;j<bays;j++) {
      const a=j/bays-.5,b=(j+1)/bays-.5;
      for(let i=0;i<profile.length-1;i++){
        const normal=[(i-2.5)/3,1,0];
        m.face([station(i,a),station(i,b),station(i+1,b),station(i+1,a)],panes[(i+j)%4],normal);
        if(j===0) glazingBar(i,a);
        glazingBar(i,b);
        if(j===0 && (i===1||i===3||i===5))m.rod(station(i,-.5),station(i,.5),i===3?.034:.018,garden.metal,4);
      }
    }
    for(const s of [-1,1]){
      m.face(profile.map((v,i)=>station(i,s*.5)),s===1?'#9ed7bc':'#76b39b',[0,0,s]);
      for(const i of [1,2,3,4,5]) {
        const tip=station(i,s*.5);
        m.rod([tip[0],y,tip[2]+s*.005],tip,.018,garden.frame,4);
      }
    }
  }

  function botanicalCrest(m,x,y,z,size) {
    const a=[x-size*.23,y-size*.44,z], b=[x+size*.22,y+size*.48,z], center=[x,y,z+.065];
    m.face([a,[x-size*.35,y+size*.06,z],b,center],'#76aa70',[0,0,1]);
    m.face([a,center,b,[x+size*.33,y-size*.04,z]],'#b3d784',[0,0,1]);
    m.rod(a,b,.016,garden.trim,4);
  }

  function herbarium(m) {
    const p=garden;
    stoneWing(m,0,-.06,2.18,1.42,.98,p,4,3);
    hip(m,0,.99,-.06,2.34,1.54,.44,p);
    stoneWing(m,0,.19,1.13,1.05,1.39,p,2,2);
    glassRoof(m,0,1.39,.14,1.28,1.24,.62,3);
    m.box(0,1.36,.76,1.37,.09,.10,p.metal);
    botanicalCrest(m,0,1.62,.79,.37);
    for(const x of [-.91,.91]) {
      m.box(x,.39,.68,.35,.14,.19,'#ad6e52');
      for(const dx of [-.09,0,.10]) m.dome(x+dx,.50,.72,.075,.10,dx===0?'#faaf83':'#609667','#acc27a',6);
    }
    crown(m,0,2.01,-.40,.20,p);
    return {x:0,z:.80,bottom:.17,width:.62,height:.87};
  }

  function lilyPavilion(m) {
    const p=garden,z=-.13,r=.90;
    turned(m,0,z,[[0,1.05],[.14,1.05],[.20,r],[.99,r],[1.08,r+.04],[1.15,r+.06]],
      [p.plinth,p.trim,p.wall,p.metal,p.trim],10,0);
    radialWindows(m,0,.26,z,r,10,.42,.65,p,0);
    // Folded pink water-lily petals, gold midribs and darker undersides.
    for(let i=0;i<10;i++){
      const a=i*tau/10;
      const root=point(0,1.43,z,.09,a),crease=point(0,1.89,z,.66,a),tip=point(0,1.70,z,1.23,a);
      const left=point(0,1.36,z,.75,a-.35),right=point(0,1.36,z,.75,a+.35);
      const n=[Math.cos(a),1,Math.sin(a)];
      m.face([root,left,crease],i%2?'#ffcfaa':'#fed7b9',n);
      m.face([root,crease,right],i%2?'#dd927f':'#e5a89a',n);
      m.face([left,tip,crease],'#f2b09b',n);
      m.face([crease,tip,right],'#cb8278',n);
      m.face([left,root,right,tip],p.seam,[n[0],-1,n[2]]);
      m.rod(root,crease,.021,p.trim,4);m.rod(crease,tip,.018,p.trim,4);
    }
    turned(m,0,z,[[1.41,.26],[1.67,.25],[1.92,.16],[2.04,.05]], [p.metal,p.light,p.trim],8);
    crown(m,0,2.02,z,.20,p);
    porch(m,.85,p,1.06);
    return {x:0,z:.86,bottom:.17,width:.62,height:.80};
  }

  function propagationHouse(m) {
    const p=garden;
    for(const x of [-.89,.89]) {
      stoneWing(m,x,-.06,.65,1.18,.70,p,2,2);
      glassRoof(m,x,.71,-.06,.75,1.29,.42,2);
    }
    stoneWing(m,0,-.03,1.28,1.65,1.11,p,2,3);
    glassRoof(m,0,1.11,-.03,1.45,1.81,.75,4);
    m.box(0,1.83,-.15,.35,.12,.96,p.trim);
    m.box(0,1.95,-.15,.27,.17,.90,p.glass);
    m.gable(0,2.12,-.15,.44,1.02,.15,p.roof,p.trim);
    for(const s of [-1,1]) {
      m.box(s*.65,.23,.79,.078,.88,.09,p.trim);
      m.box(s*.65,.23,-.86,.078,.88,.09,p.trim);
    }
    botanicalCrest(m,0,1.43,.90,.33);
    return {x:0,z:.87,bottom:.17,width:.63,height:.84};
  }

  function gardenStudy(m) {
    const p=garden;
    stoneWing(m,-.31,-.04,1.45,1.40,1.07,p,3,3);
    m.gable(-.31,1.07,-.08,1.66,1.59,.75,p.roof,p.wall);
    for(const s of [-1,1])m.rod([-.31+s*.83,1.07,.725],[-.31,1.82,.725],.036,p.trim,4);
    botanicalCrest(m,-.31,1.40,.73,.35);
    const x=.69,z=-.32,r=.46;
    turned(m,x,z,[[0,r+.085],[.15,r+.085],[.22,r],[1.20,r],[1.27,r+.04],[1.34,r+.04]],
      [p.plinth,p.trim,p.wall,p.metal,p.trim],8,Math.PI/8);
    radialWindows(m,x,.38,z,r,8,.24,.62,p,Math.PI/8);
    turned(m,x,z,[[1.34,.53],[1.43,.55],[1.55,.41],[1.77,.36],[2.00,.19],[2.17,.04]],
      [p.metal,p.trim,p.roof,p.seam,p.roof],8,Math.PI/8);
    crown(m,x,2.14,z,.23,p);
    for(const xx of [.38,1.14])for(const zz of [.12,.70])m.box(xx,.05,zz,.064,.94,.064,p.metal);
    for(let i=0;i<5;i++)m.box(.35+i*.20,1.00,.42,.07,.09,.81,p.trim);
    for(const zz of [.12,.71])m.box(.75,.93,zz,.97,.07,.07,p.metal);
    // A flowering vine follows the outer corner of the garden study's pergola.
    for(let i=0;i<4;i++){
      const y=.31+i*.17,xx=1.13+Math.sin(i*1.2)*.07;
      m.rod([xx,y,.68],[1.13+Math.sin((i+1)*1.2)*.07,y+.19,.68],.031,p.roof,5);
      m.dome(xx+.035,y+.14,.70,.086,.068,i%2?'#b67686':'#77a572',i%2?'#dda7a6':'#9abe87',7);
    }
    return {x:0,z:.75,bottom:.17,width:.58,height:.80};
  }

  const buildings=window.PlanetArchitecture ||= {};
  const stars=[atlasArchive,planetarium,opticsLab,astronomerStudy];
  const plants=[herbarium,lilyPavilion,propagationHouse,gardenStudy];
  buildings['integrated-1']=(m,p,index)=>({...stars[index](m),glass:[sky.glass,sky.light,'#9ce5eb','#5099bb'],metal:[sky.trim,sky.metal],
    masonry:[sky.wall,sky.plinth],sheet:[sky.roof,sky.metal]});
  buildings.experiments=(m,p,index)=>({...plants[index](m),glass:[garden.glass,garden.light,...panes,'#9ed7bc','#76b39b'],metal:[garden.metal],
    masonry:[garden.wall],timber:[garden.plinth],shingles:[garden.roof]});
})();
