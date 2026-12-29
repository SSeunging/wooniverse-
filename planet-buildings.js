/* Landmark meshes are centred at the foot of the building, with +Y upwards. */
(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const palettes = {
    'integrated-1': {stone:'#c7d3dd',base:'#3c526e',roof:'#34578c',edge:'#a8d5dd',brass:'#e4b26b',glass:'#326c89',glow:'#bbf4ff',paper:'#e6f3f0',ink:'#51809b'},
    'integrated-2': {stone:'#f4d5aa',base:'#b86f64',roof:'#eb8895',edge:'#ffe4c3',brass:'#deab69',glass:'#39999e',glow:'#c9fff0',paper:'#fff0cf',ink:'#c28374'},
    physics: {stone:'#dca55d',base:'#684432',roof:'#327581',edge:'#f2b75e',brass:'#ffcf62',glass:'#246677',glow:'#ffe7a3',paper:'#ffe4ab',ink:'#986137'},
    mechanics: {stone:'#bf916b',base:'#634e4a',roof:'#657c92',edge:'#edf7fb',brass:'#cd9c70',glass:'#517b91',glow:'#ffe4a2',paper:'#f7fcff',ink:'#6796a6'},
    'em-quantum': {stone:'#c5afd6',base:'#554972',roof:'#765a9c',edge:'#bba9e4',brass:'#d7a5d9',glass:'#7580b9',glow:'#9cfff2',paper:'#eee5ff',ink:'#8b76b1'},
    experiments: {stone:'#cfbc91',base:'#566d52',roof:'#416f56',edge:'#b3d49b',brass:'#cfac71',glass:'#539e8b',glow:'#edffbb',paper:'#f4f1c9',ink:'#869951'}
  };
  const add = (a,b) => a.map((n,i) => n+b[i]);
  const sub = (a,b) => a.map((n,i) => n-b[i]);
  const mul = (a,k) => a.map(n => n*k);
  const cross = ([x,y,z],[u,v,w]) => [y*w-z*v,z*u-x*w,x*v-y*u];
  const dot = (a,b) => a.reduce((sum,x,i) => sum+x*b[i],0);
  const normalized = a => mul(a,1 / (Math.hypot(...a) || 1));
  const average = points => mul(points.reduce(add,[0,0,0]),1 / points.length);

  function model() {
    const faces = [];
    function face(points,color,outward) {
      const n = cross(sub(points[1],points[0]),sub(points[2],points[0]));
      if (Math.hypot(...n)<0.000001) return;
      faces.push({points:dot(n,outward)<0 ? points.slice().reverse() : points, color});
    }
    function hull(points,color,center) { face(points,color,sub(average(points),center)); }
    // Horizontal rings have matching vertex order; the tip of a spire may be a point.
    function bridge(lower,upper,color,center) {
      for (let i=0;i<lower.length;i++) {
        const j=(i+1)%lower.length;
        hull(upper.length===1 ? [lower[i],lower[j],upper[0]] :
          [lower[i],lower[j],upper[j],upper[i]], color, center);
      }
    }
    function circle(x,y,z,r,n,phase=0) {
      return Array.from({length:n},(_,i) => [x+r*Math.cos(phase+i*TAU/n),y,z+r*Math.sin(phase+i*TAU/n)]);
    }
    function round(x,y,z,bottom,top,height,color,n=10,phase=0) {
      const lower=circle(x,y,z,bottom,n,phase);
      const upper=top ? circle(x,y+height,z,top,n,phase) : [[x,y+height,z]];
      const center=[x,y+height/2,z];
      if(bottom)bridge(lower,upper,color,center);
      else for(let i=0;i<upper.length;i++)hull([lower[0],upper[i],upper[(i+1)%upper.length]],color,center);
      if (top) face(upper,color,[0,1,0]);
      if(bottom)face(lower,color,[0,-1,0]);
    }
    function box(x,y,z,w,h,d,color) {
      const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2;
      const lower=[[a,y,c],[b,y,c],[b,y,e],[a,y,e]];
      const upper=lower.map(p=>[p[0],y+h,p[2]]);
      bridge(lower,upper,color,[x,y+h/2,z]);face(upper,color,[0,1,0]);face(lower,color,[0,-1,0]);
    }
    function rod(a,b,r,color,sides=6) {
      const axis=normalized(sub(b,a)),perp=normalized(cross(axis,Math.abs(axis[1])<.85?[0,1,0]:[1,0,0]));
      const tangent=cross(axis,perp);
      const offsets=Array.from({length:sides},(_,i) => add(mul(perp,r*Math.cos(i*TAU/sides)),mul(tangent,r*Math.sin(i*TAU/sides))));
      const lower=offsets.map(v=>add(v,a)),upper=offsets.map(v=>add(v,b));
      bridge(lower,upper,color,mul(add(a,b),.5));face(upper,color,axis);face(lower,color,mul(axis,-1));
    }
    function dome(x,y,z,r,h,bright,shade,n=12) {
      let last=circle(x,y,z,r,n);
      for(let row=1;row<=4;row++) {
        const a=row*Math.PI/8;
        const next=row===4 ? [[x,y+h,z]] : circle(x,y+Math.sin(a)*h,z,r*Math.cos(a),n);
        for(let i=0;i<n;i++){
          const j=(i+1)%n,points=row===4?[last[i],last[j],next[0]]:[last[i],last[j],next[j],next[i]];
          // A fine, contrasting meridian picks out the curved roof at a distance.
          hull(points,i===1||i===2||i===7?shade:bright,[x,y-.01,z]);
        }
        last=next;
      }
    }
    function gable(x,y,z,w,d,h,color,gableColor=color) {
      const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2;
      const top=y+h;
      face([[a,y,c],[x,top,c],[x,top,e],[a,y,e]],color,[-h,w/2,0]);
      face([[b,y,e],[x,top,e],[x,top,c],[b,y,c]],color,[h,w/2,0]);
      face([[a,y,e],[b,y,e],[x,top,e]],gableColor,[0,0,1]);
      face([[b,y,c],[a,y,c],[x,top,c]],gableColor,[0,0,-1]);
      face([[a,y,c],[b,y,c],[b,y,e],[a,y,e]],color,[0,-1,0]);
    }
    function pane(side,offset,y,wall,w,h,color,arched=false) {
      // side runs clockwise from the front. The same details survive a complete orbit.
      const normal=[[0,0,1],[1,0,0],[0,0,-1],[-1,0,0]][side];
      const horizontal=[normal[2],0,-normal[0]];
      const point=(u,v)=>add(mul(normal,wall),add(mul(horizontal,offset+u),[0,y+v,0]));
      const coords=arched?[[-w/2,0],[w/2,0],[w/2,h*.7],[w*.31,h*.92],[0,h],[-w*.31,h*.92],[-w/2,h*.7]]:
        [[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]];
      face(coords.map(([u,v])=>point(u,v)),color,normal);
    }
    return {faces,face,hull,box,round,rod,dome,gable,pane};
  }

  // Stone foundations sit on the shared island. These are part of the footprints,
  // so no building brings along its own piece of floating terrain.
  function hall(m,p,w,d,h,windows=3) {
    m.box(0,0,0,w+.05,.17,d+.05,p.base);
    m.box(0,.17,0,w,h,d,p.stone);
    m.box(0,h+.17,0,w+.10,.11,d+.10,p.edge);
    for(let side=0;side<4;side++){
      const span=side%2?d:w,wall=(side%2?w:d)/2;
      for(let i=0;i<windows;i++){
        const offset=((i+.5)/windows-.5)*span;
        const door=side===0&&i===Math.floor(windows/2);
        const y=door?.17:.26+h*.16;
        const height=door?h*.91:h*.51;
        const width=span/windows*(door?.70:.66);
        m.pane(side,offset,y,wall+.005,width,height,p.base,true);
        m.pane(side,offset,y+.045,wall+.009,width*.76,height*.83,i%3===1?p.glow:p.glass,true);
        if(!door) m.pane(side,offset,y+.06,wall+.014,.026,height*.66,p.edge);
      }
    }
    return h+.28;
  }
  function stair(m,z,width,p) {
    for(let i=0;i<3;i++) m.box(0,i*.045,z+.24-i*.095,width,.055,.16,p.stone);
  }
  function trimDrum(m,x,y,z,r,top,height,p,n=10) {
    m.round(x,y,z,r,top,height,p.stone,n);
    for(let i=0;i<n;i++){
      const a=(i+.5)*TAU/n,norm=[Math.cos(a),0,Math.sin(a)],right=[-norm[2],0,norm[0]];
      const radius=((r+top)*.5)*Math.cos(Math.PI/n)+.022;
      const middle=add([x,y+height*.5,z],mul(norm,radius)),ww=r*Math.sin(Math.PI/n)*.54,hh=height*.27;
      const panel=[[-ww,-hh],[ww,-hh],[ww,hh*.55],[0,hh],[-ww,hh*.55]];
      m.face(panel.map(([u,v])=>add(middle,add(mul(right,u),[0,v,0]))),i%3===1?p.glow:p.glass,norm);
    }
    m.round(x,y+height-.06,z,top+.06,top+.07,.12,p.brass,n);
  }
  function lantern(m,x,y,z,r,h,p) {
    m.round(x,y,z,r,r*.90,h,p.glass,8,Math.PI/8);
    m.round(x,y+h,z,r*1.22,.04,.24,p.roof,8,Math.PI/8);
    [0,2,4,6].forEach(i=>{
      const angle=(i+.5)*TAU/8;
      m.round(x+r*.88*Math.cos(angle),y,z+r*.88*Math.sin(angle),.024,.024,h,p.brass,4);
    });
  }
  function flag(m,x,y,z,h,p) {
    m.rod([x,y,z],[x,y+h,z],.025,p.brass,5);
    const a=[x,y+h-.02,z],b=[x+.31,y+h-.10,z+.05],c=[x,y+h-.21,z];
    m.face([a,b,c],p.glow,[0,0,1]);m.face([a,b,c],p.roof,[0,0,-1]);
  }
  function relay(m,p) {
    const y=hall(m,p,1.59,1.23,.66);
    m.box(-.28,y,0,.65,.21,.64,p.base);
    m.rod([-.29,y+.19,0],[-.29,1.58,0],.12,p.brass,7);
    // A tilted parabolic collector: broad dish, shadowed shell and projecting feed.
    const center=[-.27,1.64,0],axis=normalized([.44,.82,.36]);
    const u=normalized(cross(axis,[0,0,1])),v=cross(axis,u);
    const at=(angle,r,d)=>add(center,add(mul(axis,d),add(mul(u,r*Math.cos(angle)),mul(v,r*Math.sin(angle)))));
    const n=16;
    for(let i=0;i<n;i++){
      const a=i*TAU/n,b=(i+1)*TAU/n,edgeA=at(a,.81,.22),edgeB=at(b,.81,.22);
      m.face([center,edgeA,edgeB],i%4===0?p.edge:'#cededb',axis);
      m.face([at(0,0,-.13),edgeA,edgeB],p.roof,mul(axis,-1));
      if(i%4===0)m.rod(edgeA,at(0,0,.46),.016,p.base,4);
    }
    m.rod(at(0,0,.43),at(0,0,.60),.064,p.brass,6);
    flag(m,.65,y,-.40,.72,p);
  }
  function tidalLaboratory(m,p) {
    trimDrum(m,0,.02,0,.86,.85,.85,p,12);
    const y=.9;
    // Graduated seawater tank, flared dome and return pipe on the reef laboratory.
    m.round(-.16,y,0,.56,.56,.10,p.base,12);
    m.round(-.16,y+.10,0,.47,.47,.58,p.glass,12);
    m.round(-.16,y+.28,0,.48,.48,.05,p.glow,12);
    m.round(-.16,y+.68,0,.53,.53,.08,p.brass,12);
    m.dome(-.16,y+.76,0,.49,.33,p.glass,p.glow,12);
    m.round(-.16,y+1.08,0,.10,.10,.10,p.brass,8);
    m.rod([.31,y+.56,0],[.67,y+.56,0],.065,p.brass,8);
    m.rod([.67,y+.56,0],[.67,y+.02,0],.065,p.brass,8);
    stair(m,.85,.72,p);
  }
  function prism(m,p) {
    const top=hall(m,p,1.62,1.17,.69);
    m.box(0,top,0,1.30,.12,.85,p.base);
    const peaks=[[-.36,.06,.39,1.16],[.33,-.14,.30,.79],[.33,.21,.18,.49]];
    for(const [i,[x,z,r,h]] of peaks.entries()){
      m.round(x,top+.10,z,r*.55,r,h*.65,i===0?p.glass:p.roof,5,.38);
      m.round(x,top+.10+h*.65,z,r,0,h*.44,i===0?p.glow:p.edge,5,.38);
    }
    stair(m,.61,.78,p);
  }
  function turbine(m,p) {
    const top=hall(m,p,1.48,1.24,.79);
    m.gable(0,top,0,1.62,1.36,.43,p.edge,p.base);
    // Wheel axle runs sideways through the mill, with gold vanes on the rim.
    const center=[.79,.74,0],r=.66,n=12;
    const point=(angle,rad,x=0)=>[center[0]+x,center[1]+rad*Math.sin(angle),rad*Math.cos(angle)];
    for(let i=0;i<n;i++){
      const a=i*TAU/n,b=(i+1)*TAU/n;
      m.face([point(a,r,.10),point(b,r,.10),point(b,r-.115,.10),point(a,r-.115,.10)],p.brass,[1,0,0]);
      m.face([point(a,r,-.07),point(b,r,-.07),point(b,r,.10),point(a,r,.10)],p.base,[0,Math.sin((a+b)/2),Math.cos((a+b)/2)]);
      if(i%2===0)m.rod(point(0,0,.06),point(a,r,.06),.035,p.brass,5);
    }
    m.rod([.71,.74,0],[1.02,.74,0],.11,p.edge,8);
    m.box(-.46,top+.05,-.28,.27,.68,.28,p.base);
    m.box(-.46,top+.67,-.28,.33,.13,.34,p.edge);
    // A brass pendulum is visible from the plaza; the working wheel is on the side.
    for(const z of [-.47,.47])m.rod([-.84,.20,z],[-.84,1.42,z],.045,p.base,5);
    m.rod([-.84,1.42,-.53],[-.84,1.42,.53],.048,p.brass,6);
    m.rod([-.84,1.42,0],[-.84,.68,.20],.021,p.base,5);
    m.round(-.84,.49,.20,.075,.153,.13,p.brass,8);
    m.round(-.84,.62,.20,.153,.04,.11,p.brass,8);
  }
  function induction(m,p) {
    const top=hall(m,p,1.65,1.11,.59);
    [-.43,.43].forEach((x,i)=>{
      const h=i===0?1.12:.82;
      m.round(x,top,0,.22,.15,h,p.base,9);
      for(let turn=0;turn<4;turn++)m.round(x,top+.12+turn*h*.19,0,.265,.258,.07,p.brass,10);
      m.dome(x,top+h,0,.23,.21,p.glow,p.edge,10);
    });
    stair(m,.56,.73,p);
  }
  function greenhouse(m,p) {
    m.box(0,0,0,1.74,.26,1.34,p.base);
    const xRadius=.84,depth=1.30,peak=.84,n=8;
    // A faceted barrel vault with opaque teal panes and regularly spaced ribs.
    const point=(angle,z)=>[xRadius*Math.cos(angle),.27+peak*Math.sin(angle),z];
    for(let i=0;i<n;i++){
      const a=i*Math.PI/n,b=(i+1)*Math.PI/n,normal=[Math.cos((a+b)/2),Math.sin((a+b)/2),0];
      for(let j=0;j<3;j++){
        const z=-depth/2+j*depth/3,finish=z+depth/3;
        m.face([point(a,z),point(b,z),point(b,finish),point(a,finish)],(i+j)%4===0?p.edge:p.glass,normal);
      }
    }
    for(const z of [-depth/2,0,depth/2]){
      for(let i=0;i<n;i++)m.rod(point(i*Math.PI/n,z),point((i+1)*Math.PI/n,z),.026,p.brass,4);
    }
    for(const side of [-1,1]){
      const arc=Array.from({length:n+1},(_,i)=>point(i*Math.PI/n,side*depth/2));
      m.face(arc,p.glass,[0,0,side]);
    }
    m.pane(0,0,.27,depth/2+.02,.43,.60,p.glow,true);
    lantern(m,-.67,.28,-.40,.22,.74,p);
    stair(m,.67,.57,p);
  }
  function archive(m,p) {
    const top=hall(m,p,1.75,1.24,.86,3);
    // The open volume is the roof: dark leather, thick warm page edges,
    // slightly curved pages, a gilded spine and printed bands on both leaves.
    const folds=[[-1.01,.43],[-.82,.49],[-.48,.43],[-.21,.32],[0,.20],[.21,.32],[.48,.43],[.82,.49],[1.01,.43]];
    const zFront=.73,zBack=-.73;
    for(let i=0;i<folds.length-1;i++){
      const [x,a]=folds[i],[u,b]=folds[i+1],height=top+.10;
      const v=[[x,height+a,zFront],[u,height+b,zFront],[u,height+b,zBack],[x,height+a,zBack]];
      m.face(v,p.paper,[0,1,0]);
      for(const side of [-1,1]){
        const z=zFront*side;
        m.face([[x,height+a,z],[u,height+b,z],[u,height+b-.115,z],[x,height+a-.115,z]],'#dfb275',[0,0,side]);
        m.face([[x,height+a-.115,z],[u,height+b-.115,z],[u,height+b-.19,z],[x,height+a-.19,z]],p.roof,[0,0,side]);
        const gableZ=.59*side;
        m.face([[x*.84,top,gableZ],[u*.84,top,gableZ],[u*.84,height+b-.165,gableZ],[x*.84,height+a-.165,gableZ]],p.stone,[0,0,side]);
      }
      if(i===1||i===6){
        for(const z of [-.36,-.08,.21,.43]){
          m.face([[x+.045,height+a+.006,z],[u-.04,height+b+.006,z],[u-.04,height+b+.006,z+.032],[x+.045,height+a+.006,z+.032]],p.ink,[0,1,0]);
        }
      }
    }
    for(const side of [-1,1]){
      const x=.8484*side;
      m.face([[x,top,-.59],[x,top,.59],[x,top+.39,.59],[x,top+.39,-.59]],p.stone,[side,0,0]);
      const edge=1.01*side;
      m.face([[edge,top+.415,zBack],[edge,top+.415,zFront],[edge,top+.53,zFront],[edge,top+.53,zBack]],'#f2d39d',[side,0,0]);
      m.face([[edge,top+.34,zBack],[edge,top+.34,zFront],[edge,top+.415,zFront],[edge,top+.415,zBack]],p.roof,[side,0,0]);
    }
    m.rod([0,top+.33,zBack],[0,top+.33,zFront+.03],.043,p.brass,7);
    for(const x of [-.67,.67]){
      m.pane(0,x,.27,.637,.31,.54,p.base);
      for(let j=0;j<3;j++)m.pane(0,x-.08+j*.08,.32,.646,.045,.17+(j%2)*.05,[p.roof,p.glow,p.brass][j]);
      m.pane(0,x,.54,.646,.26,.035,p.brass);
    }
    stair(m,.65,.85,p);
  }
  // Shelved side galleries and a columned entrance distinguish the lesson hall
  // from the open volume on the worksheet building.
  function gallery(m,p,slug) {
    const top=hall(m,p,1.72,1.22,.87);
    for(const side of [1,3]){
      m.pane(side,0,.24,.869,.99,.64,p.base);
      for(let row=0;row<2;row++){
        const y=.27+row*.29;
        for(let i=0;i<6;i++){
          const x=-.40+i*.155;
          m.pane(side,x,y,.881,.10,.16+(i%3)*.026,[p.glow,p.roof,p.brass][(i+row)%3]);
        }
        m.pane(side,0,y-.026,.887,1.01,.036,p.edge);
      }
    }
    m.box(0,.035,.72,1.74,.12,.42,p.base);
    for(const x of [-.74,-.49,.49,.74]){
      m.round(x,.15,.85,.078,.072,.74,p.stone,8);
      m.round(x,.15,.85,.099,.09,.07,p.brass,8);
      m.round(x,.86,.85,.079,.102,.06,p.brass,8);
    }
    m.box(0,.91,.72,1.80,.11,.48,p.base);
    m.gable(0,1.02,.73,1.88,.51,.18,slug==='mechanics'?p.edge:p.roof,p.stone);
    stair(m,.91,.94,p);
    switch(slug){
      case 'mechanics':
        m.gable(0,top,0,1.94,1.45,.72,p.edge,p.base);
        m.box(-.56,top+.12,-.37,.25,.78,.27,p.base);
        m.box(-.56,top+.85,-.37,.31,.11,.33,p.edge);
        break;
      case 'physics':
        // A smooth, gilt pyramid contrasts with the stepped puzzle pyramid.
        m.box(0,top,0,1.91,.12,1.70,p.base);
        m.box(0,top+.12,0,1.82,.075,1.66,p.roof);
        {
          const baseY=top+.195,peak=[0,baseY+1.20,0];
          const corners=[[-.87,baseY,-.80],[.87,baseY,-.80],[.87,baseY,.80],[-.87,baseY,.80]];
          const summit=corners.map(([x,y,z])=>[x*.23,y+.924,z*.23]);
          const gold=['#e1a759','#f5ca73','#eabc69','#c28a47'];
          for(let i=0;i<4;i++){
            const j=(i+1)%4;
            m.hull([corners[i],corners[j],summit[j],summit[i]],gold[i],[0,baseY,0]);
            m.hull([summit[i],summit[j],peak],'#ffe191',[0,baseY,0]);
            m.rod(corners[i],peak,.015,p.brass,4);
          }
        }
        break;
      case 'integrated-2':
        m.dome(-.23,top,0,.68,.53,p.roof,p.edge,12);
        m.dome(.35,top,0,.49,.38,p.edge,p.roof,12);
        m.dome(-.23,top+.52,0,.14,.13,p.paper,p.edge,8);
        break;
      case 'em-quantum':
        m.gable(0,top,0,1.89,1.40,.30,p.roof,p.edge);
        m.round(0,top+.27,0,.31,.31,.22,p.glass,6);
        m.round(0,top+.49,0,.31,0,.35,p.glow,6);
        break;
      case 'experiments':
        m.gable(0,top,0,1.91,1.42,.43,p.roof,p.edge);
        m.dome(0,top+.33,0,.34,.27,p.glass,p.edge,10);
        break;
      default:
        m.round(0,top,0,.65,.64,.15,p.brass,12);
        m.dome(0,top+.15,0,.65,.48,p.roof,p.edge,14);
        m.round(0,top+.63,0,.09,0,.20,p.brass,7);
    }
  }

  // The flag, split stair and target medallions can be read from either side
  // of the puzzle tower, even while the island turns.
  function challengeTower(m,p,slug) {
    if(slug==='physics'){
      sunPyramid(m,p);
      return;
    }
    const top=hall(m,p,1.36,1.22,.83);
    for(const side of [-1,1]){
      const x=side*.72;
      m.box(x,.06,.35,.31,.52,.57,p.base);
      m.box(x,.58,.35,.38,.095,.65,slug==='mechanics'?p.edge:p.brass);
      m.box(x,.67,.35,.22,.22,.31,p.stone);
    }
    stair(m,.63,.83,p);
    m.box(0,top,0,.94,.70,.89,p.stone);
    for(const side of [0,1,2,3]){
      const z=(side%2?.47:.445)+.009;
      m.pane(side,0,top+.19,z,.47,.33,p.base,true);
      m.pane(side,0,top+.224,z+.006,.28,.22,p.glow,true);
    }
    m.box(0,top+.70,0,1.08,.12,.99,p.base);
    const crown=top+.82;
    if(slug==='mechanics'){
      m.gable(0,crown,0,1.18,1.10,.46,p.edge,p.base);
      flag(m,0,crown+.46,.02,.35,p);
    }else if(slug==='integrated-2'){
      m.dome(0,crown,0,.58,.40,p.roof,p.edge,12);
      flag(m,0,crown+.38,0,.36,p);
    }else if(slug==='em-quantum'){
      m.round(0,crown,0,.55,.33,.26,p.roof,4,Math.PI/4);
      m.round(0,crown+.26,0,.33,0,.42,p.glow,4,Math.PI/4);
    }else if(slug==='experiments'){
      m.round(0,crown,0,.67,.15,.40,p.roof,6,Math.PI/6);
      flag(m,0,crown+.4,0,.32,p);
    }else{
      const cap=slug==='physics'?p.brass:p.edge;
      for(const x of [-.42,0,.42])for(const z of [-.37,.37]){
        m.box(x,crown,z,.19,.22,.20,p.stone);
        m.box(x,crown+.21,z,.22,.05,.23,cap);
      }
      flag(m,0,crown,0,.72,p);
    }
  }

  // The four-sided pyramid carries raised masonry courses. Its axis, the
  // processional stair and the bronze double door all share the same centre.
  function sunPyramid(m,p) {
    const square=(y,b,t,h,color)=>m.round(0,y,-.06,b*Math.SQRT2,t*Math.SQRT2,h,color,4,Math.PI/4);
    square(0,1.13,1.13,.13,p.base);
    const sand=['#d3a05d','#e0b56f','#e9bf77','#dca956','#edbc6a','#f4ca78'];
    for(let i=0;i<6;i++){
      const y=.13+i*.284,b=1.105-i*.147,t=b-.125;
      square(y,b,t,.245,sand[i]);
      square(y+.245,t+.026,t+.026,.039,i===2||i===4?p.brass:'#b27c40');
    }
    square(1.834,.223,.221,.09,p.roof);
    square(1.924,.229,0,.40,p.brass);
    // Tall stepped side pylons carry lapis, inlaid gold and a solar coat of arms.
    for(const side of [-1,1]){
      const x=.60*side;
      m.box(x,.13,.85,.36,.77,.35,p.stone);
      m.box(x,.18,1.033,.13,.63,.028,p.roof);
      for(let i=0;i<3;i++)m.box(x,.28+.17*i,1.05,.07,.045,.02,p.brass);
      m.box(x,.9,.85,.41,.09,.41,p.brass);
      m.round(x,.99,.85,.18,.13,.18,p.glass,4,Math.PI/4);
      m.round(x,1.17,.85,.13,0,.16,p.brass,4,Math.PI/4);
    }
    for(let i=0;i<8;i++){
      const half=.84-i*.096,y=.28*i+.20,z=1.02-i*.14;
      for(const side of [-1,1])m.box(half*side,y,z,.062,.045,.032,p.edge);
    }
  }

  function doorway(m,p,slug,index,portal) {
    const laboratoryDepth={'integrated-1':.71,'integrated-2':.935,physics:.685,mechanics:.715,'em-quantum':.705,experiments:.755};
    const legacyDepth=[.71,.955,laboratoryDepth[slug],slug==='physics'?1.12:.72][index];
    const {x=0,z=legacyDepth,width=slug==='physics'&&index===3?.75:.64,bottom=.17,height=.72}=portal || {};
    const start=m.faces.length;
    const half=width/2,top=bottom+height;
    // A short projecting vestibule prevents the open door illuminating solid
    // stone and lets the hinge pins sit proud of every existing front wall.
    const front=z-.032;
    for(const s of [-1,1]){
      m.box(s*(half+.048),bottom,front-.072,.095,height+.045,.17,p.base);
      m.box(s*(half+.05),bottom+.035,front+.008,.041,height-.015,.031,p.brass);
    }
    m.box(0,top+.006,front-.07,width+.22,.075,.19,p.base);
    m.box(0,top+.072,front-.066,width+.26,.035,.22,p.edge);
    m.box(0,bottom-.033,front+.015,width+.13,.035,.23,p.edge);
    if(slug==='mechanics'){
      m.gable(0,top+.10,front-.048,width+.34,.29,.20,'#f6fbff',p.base);
      for(const s of [-1,1]){
        const x=s*(half+.21);
        m.box(x,.59,front-.085,.11,.17,.085,p.glow);
        m.box(x,.75,front-.085,.143,.034,.13,p.base);
        m.box(x,.57,front-.085,.128,.028,.111,p.brass);
      }
    }else if(slug==='physics'){
      const cz=front+.065;
      m.rod([0,top+.166,cz-.025],[0,top+.166,cz+.015],.105,p.brass,12);
      for(const s of [-1,1])m.face([[s*.06,top+.146,cz],[s*.32,top+.21,cz],[s*.26,top+.115,cz],[s*.12,top+.11,cz]],p.roof,[0,0,1]);
    }else if(slug==='integrated-2'){
      for(let i=-2;i<=2;i++){
        const a=i*.30,root=[0,top+.09,front+.03];
        m.rod(root,[.22*Math.sin(a),top+.09+.14*Math.cos(a),front+.03],.025,i%2?p.paper:p.roof,5);
      }
    }else if(slug==='em-quantum'){
      m.round(0,top+.10,front,.09,.11,.09,p.glass,4,Math.PI/4);
      m.round(0,top+.19,front,.11,0,.11,p.glow,4,Math.PI/4);
    }else if(slug==='experiments'){
      for(const s of [-1,1])m.face([[0,top+.13,front+.034],[s*.13,top+.24,front+.025],[s*.23,top+.21,front+.025],[s*.16,top+.12,front+.034]],p.edge,[0,0,1]);
    }else{
      m.rod([0,top+.17,front],[0,top+.17,front+.024],.077,p.brass,8);
    }
    if(portal){
      // The cut stone treads end exactly at the sill, below the swinging leaves.
      for(let i=0;i<3;i++){
        m.box(0,0,z+.22-i*.10,width+.27-i*.055,bottom*(i+1)/3,.13,i===2?p.edge:p.stone);
      }
    }
    if(x) for (const face of m.faces.slice(start)) face.points=face.points.map(([px,py,pz])=>[px+x,py,pz]);
    return {x,z,bottom,width,height};
  }

  function craft(m,p,slug,index) {
    if(slug==='mechanics'){
      const sideZ=[.62,.61,.62,.61][index];
      const halfWidth=[.875,.86,.74,.68][index]+.012;
      // Exposed timber braces and a flower box beneath every side window.
      for(const sign of [-1,1]){
        const x=sign*halfWidth;
        for(const z of [-.84*sideZ,.84*sideZ])m.box(x,.16,z,.05,.68,.074,p.base);
        m.rod([x,.20,-sideZ*.78],[x,.86,-.08],.035,p.base,4);
        m.rod([x,.20,sideZ*.78],[x,.86,.08],.035,p.base,4);
        m.box(x,.34,0,.092,.08,.34,p.brass);
        m.box(x,.415,0,.1,.028,.35,'#f0faff');
      }
    }else if(slug==='integrated-1'){
      // Blue-glass star maps in a brass cartouche.
      const x=.56,z=[.63,.63,.63,.62][index];
      m.rod([x,.67,z],[x,.67,z+.035],.125,p.brass,10);
      m.rod([x,.67,z+.036],[x,.67,z+.047],.099,p.glass,10);
      for(let i=0;i<4;i++){
        const a=i*TAU/4;
        m.face([[x,.67,z+.05],[x+.019*Math.cos(a+.9),.67+.019*Math.sin(a+.9),z+.05],[x+.085*Math.cos(a),.67+.085*Math.sin(a),z+.05],[x+.019*Math.cos(a-.9),.67+.019*Math.sin(a-.9),z+.05]],p.glow,[0,0,1]);
      }
    }else if(slug==='em-quantum'){
      for(const s of [-1,1]){
        const x=.79*s,z=-.44;
        m.round(x,.03,z,.11,.11,.34,p.base,6);
        m.round(x,.37,z,.07,.13,.30,p.glass,5);
        m.round(x,.67,z,.13,0,.21,p.glow,5);
      }
    }else if(slug==='experiments'){
      for(const s of [-1,1]){
        const x=.79*s,z=.31;
        m.rod([x,.14,z],[x+.07*s,.88,z-.42],.024,p.roof,5);
        for(let i=0;i<4;i++){
          const y=.25+i*.135,cz=z-i*.082;
          const tip=[x+s*.12,y+.075,cz-.065];
          m.face([[x,y,cz],[x+s*.055,y+.07,cz+.04],tip,[x+s*.067,y+.052,cz-.08]],i%2?p.roof:p.edge,[s,1,.4]);
          if(i%2===1)m.dome(x+s*.06,y+.03,cz,.052,.08,'#f9bb7f','#d7856e',6);
        }
      }
    }else if(slug==='integrated-2'){
      for(const s of [-1,1]){
        const x=s*.74;
        m.dome(x,.04,.63,.15,.125,'#f1bbac','#f6dcae',10);
        m.dome(x,.15,.63,.078,.075,'#f4f2e4','#d3e6db',8);
      }
    }
  }

  // Each entrance belongs to its biome. Short details flank the doors without
  // obscuring the roofs or the paths between buildings.
  function entrance(m,p,slug,index){
    const z=.59;
    for(const side of [-1,1]){
      const x=side*.87;
      if(slug==='mechanics'){
        m.dome(x,.025,z,.27,.13,'#eef9ff','#d7e9f0',8);
        m.dome(x+side*.11,.025,z+.09,.14,.075,'#eef9ff','#def0f4',7);
      }else if(slug==='integrated-2'){
        const branch=(a,b,r)=>m.rod(a,b,r,p.roof,6);
        branch([x,.05,z],[x+side*.012,.51,z-.04],.045);
        branch([x,.20,z],[x+side*.16,.35,z+.05],.036);
        branch([x+side*.16,.35,z+.05],[x+side*.16,.47,z+.06],.030);
        branch([x,.33,z],[x-side*.12,.46,z+.08],.032);
      }else if(slug==='physics'){
        m.round(x,0,z,.20,.15,.32,p.base,6,.12);
        m.round(x,.32,z,.14,.14,.065,p.glow,6,.12);
        m.round(x,.385,z,.15,.12,.12,p.roof,6,.12);
      }else if(slug==='em-quantum'){
        for(const [dx,dz,h,r] of [[0,0,.46,.12],[.11,.08,.24,.08]]){
          m.round(x+dx*side,.025,z+dz,r*.82,r,h*.65,p.glass,5);
          m.round(x+dx*side,.025+h*.65,z+dz,r,0,h*.35,p.glow,5);
        }
      }else if(slug==='experiments'){
        m.round(x,.02,z,.12,.165,.17,p.base,8);
        const tip=[x+side*.05,.57,z];
        m.rod([x,.18,z],tip,.022,p.roof,5);
        for(let i=0;i<3;i++){
          const s=i%2===0?1:-1,y=.22+i*.095;
          const a=[x,y,z],b=[x+s*.17,y+.13,z+.04];
          m.face([a,[x+s*.12,y+.10,z-.08],b,[x+s*.05,y+.09,z+.08]],i===1?p.edge:p.roof,[0,1,0]);
        }
      }else{
        m.round(x,.02,z,.105,.085,.36,p.base,6);
        m.round(x,.38,z,.11,.11,.13,p.glow,8);
        m.round(x,.51,z,.14,.03,.10,p.brass,8);
      }
    }
    if(slug==='mechanics'){
      const heights=[1.55,1.13,1.06,1.83];
      const eaves=[.73,.72,.68,.50];
      const spread=[.89,.83,.69,.46][index];
      for(const sign of [-1,1]){
        for(let i=0;i<2;i++){
          const x=sign*(spread-i*.11),y=heights[index]+(index===0?.012:0);
          m.round(x,y-.15-i*.038,eaves[index],0,.035,.15+i*.038,'#c0e9f5',6);
        }
      }
    }
  }
  const laboratories={
    'integrated-1':relay,'integrated-2':tidalLaboratory,physics:induction,
    mechanics:turbine,'em-quantum':prism,experiments:greenhouse
  };
  function make(slug,index){
    const p=palettes[slug];
    const design=[archive,gallery,laboratories[slug],challengeTower][index];
    if(!p||!design)return null;
    const m=model();
    const architect=window.PlanetArchitecture?.[slug];
    const portal=architect?.(m,p,index);
    if(!portal) {
      // Cached entry pages can still visit every building while the new assets arrive.
      design(m,p,slug);entrance(m,p,slug,index);craft(m,p,slug,index);
    }
    const door=doorway(m,p,slug,index,portal);
    if(portal){
      const glass=new Set(portal.glass),metal=new Set(portal.metal);
      const patterns=new Map();
      ['masonry','timber','shingles','sheet'].forEach((name,i)=>{
        for(const paint of portal[name]||[])patterns.set(paint,i+1);
      });
      for(const face of m.faces){
        face.pattern=patterns.get(face.color)||0;
        if(glass.has(face.color))face.finish=1;
        else if(metal.has(face.color))face.finish=2;
      }
    }
    let radius=0,height=0;
    for(const {points} of m.faces)for(const [x,y,z] of points){
      radius=Math.max(radius,Math.hypot(x,z));height=Math.max(height,y);
    }
    return {faces:m.faces,radius,height,door};
  }
  window.PlanetBuildings={make};
})();
