/* Landmark meshes are centred at the foot of the building, with +Y upwards. */
(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const palettes = {
    'integrated-1': { stone:'#dfdfd3', base:'#516c88', roof:'#31628d', edge:'#bbdfdd', brass:'#e4b26b', glass:'#376a83', glow:'#baf8fe' },
    'integrated-2': { stone:'#f5dcb1', base:'#ac786b', roof:'#de7d89', edge:'#f8d5af', brass:'#ddb173', glass:'#3d969d', glow:'#cefff1' },
    physics: { stone:'#c4875d', base:'#5b4946', roof:'#954e40', edge:'#e9a45c', brass:'#f4c477', glass:'#454a62', glow:'#ffdd8b' },
    mechanics: { stone:'#cbb59d', base:'#6f4f49', roof:'#597186', edge:'#eff5f4', brass:'#eab372', glass:'#577b91', glow:'#ffdf9e' },
    'em-quantum': { stone:'#d2b8dc', base:'#5f527c', roof:'#715991', edge:'#c5aee0', brass:'#efbb93', glass:'#7973aa', glow:'#aaf6f4' },
    experiments: { stone:'#d5c9a4', base:'#706e59', roof:'#477d70', edge:'#b8d8b2', brass:'#d8b376', glass:'#519b8f', glow:'#edffc5' }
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
      bridge(lower,upper,color,[x,y+height/2,z]);
      if (top) face(upper,color,[0,1,0]);
      face(lower,color,[0,-1,0]);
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
  function drumObservatory(m,p) {
    trimDrum(m,0,.04,0,.91,.91,.96,p,12);
    m.round(0,.98,0,.99,.94,.15,p.brass,14);
    m.dome(0,1.13,0,.94,.78,p.roof,p.edge,16);
    // Short telescope on the observing slit and an attached rectangular control wing.
    m.rod([.11,1.59,.10],[.67,2.01,.44],.12,p.base,8);
    m.rod([.59,1.95,.39],[.72,2.05,.47],.16,p.brass,8);
    m.box(-.80,0,-.13,.52,.57,1.03,p.stone);m.box(-.80,.57,-.13,.64,.12,1.14,p.roof);
    stair(m,.91,.74,p);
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
  function beacon(m,p) {
    trimDrum(m,0,.01,0,.71,.62,1.32,p,9);
    m.round(0,1.26,0,.68,.82,.19,p.roof,9);
    trimDrum(m,0,1.45,0,.53,.53,.57,p,9);
    m.round(0,2.01,0,.74,.67,.11,p.brass,9);
    m.dome(0,2.12,0,.68,.49,p.roof,p.edge,12);
    flag(m,0,2.56,0,.34,p);
    m.box(-.62,0,-.08,.57,.57,.83,p.stone);
    m.gable(-.62,.57,-.08,.69,.96,.33,p.roof,p.edge);
    stair(m,.71,.49,p);
  }
  function shellMuseum(m,p) {
    trimDrum(m,0,.02,0,.87,.83,.91,p,12);
    const layers=[{x:-.18,z:-.16,r:.79,h:.7},{x:.29,z:-.22,r:.56,h:.51},{x:.30,z:.34,r:.44,h:.40}];
    for(const [i,s] of layers.entries()){
      m.dome(s.x,.96+i*.06,s.z,s.r,s.h,i===1?p.edge:p.roof,i===1?p.roof:p.edge,12);
    }
    m.dome(-.18,1.64,-.16,.18,.22,'#fff1d2','#f7cfae',9);
    stair(m,.85,.73,p);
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
    m.gable(0,top,0,1.62,1.36,.32,p.roof,p.edge);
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
    m.box(-.46,top+.67,-.28,.33,.13,.34,p.brass);
  }
  function forge(m,p) {
    const top=hall(m,p,1.67,1.22,.87);
    m.gable(0,top,0,1.78,1.35,.46,p.roof,p.edge);
    [[-.52,-.23,.89],[.34,-.39,.62]].forEach(([x,z,h])=>{
      m.box(x,top+.10,z,.29,h,.32,p.base);
      m.box(x,top+h+.12,z,.36,.12,.39,p.brass);
    });
    m.pane(0,-.54,.34,.622,.35,.47,'#ffad65',true);
    stair(m,.62,.60,p);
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
  function lodge(m,p) {
    const top=hall(m,p,1.67,1.24,.83);
    m.gable(0,top,0,1.84,1.50,.69,p.edge,p.roof);
    // Exposed half timber, front balcony and a bell dormer over the door.
    for(const side of [0,2]){
      m.pane(side,0,.79,.628,1.68,.075,p.base);
      for(const x of [-.72,.72])m.pane(side,x,.18,.632,.08,.83,p.base);
    }
    m.box(0,.67,.7,1.04,.09,.31,p.base);
    m.box(.48,top+.19,-.30,.21,.77,.23,p.base);
    m.box(.48,top+.91,-.30,.28,.11,.31,p.edge);
    m.box(0,top+.20,.38,.45,.40,.36,p.stone);
    m.gable(0,top+.60,.38,.53,.52,.26,p.roof,p.base);
    stair(m,.76,.70,p);
  }
  function bellTower(m,p) {
    const top=hall(m,p,1.26,1.19,.85);
    m.box(0,top,0,.79,.55,.73,p.stone);
    m.box(0,top+.50,0,.95,.12,.85,p.base);
    for(const x of [-.32,.32])for(const z of [-.27,.27])m.box(x,top+.61,z,.10,.55,.10,p.base);
    m.round(0,top+.67,0,.23,.12,.24,p.brass,8);
    m.round(0,top+.91,0,.13,.07,.09,p.brass,8);
    m.gable(0,top+1.15,0,1.10,1.00,.48,p.roof,p.edge);
    m.box(-.73,0,0,.41,.47,.74,p.stone);m.gable(-.73,.47,0,.57,.85,.34,p.roof,p.edge);
    stair(m,.62,.61,p);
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
      m.face(v,i===0||i===7?'#f8d699':'#fff1c5',[0,1,0]);
      for(const side of [-1,1]){
        const z=zFront*side;
        m.face([[x,height+a,z],[u,height+b,z],[u,height+b-.115,z],[x,height+a-.115,z]],'#dfb275',[0,0,side]);
        m.face([[x,height+a-.115,z],[u,height+b-.115,z],[u,height+b-.19,z],[x,height+a-.19,z]],p.roof,[0,0,side]);
        const gableZ=.59*side;
        m.face([[x*.84,top,gableZ],[u*.84,top,gableZ],[u*.84,height+b-.165,gableZ],[x*.84,height+a-.165,gableZ]],p.stone,[0,0,side]);
      }
      if(i===1||i===6){
        for(const z of [-.36,-.08,.21,.43]){
          m.face([[x+.045,height+a+.006,z],[u-.04,height+b+.006,z],[u-.04,height+b+.006,z+.032],[x+.045,height+a+.006,z+.032]],'#bd9467',[0,1,0]);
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
  const builders={
    'integrated-1':[drumObservatory,relay,beacon],
    'integrated-2':[shellMuseum,beacon,greenhouse],
    physics:[forge,induction,prism],
    mechanics:[lodge,forge,bellTower],
    'em-quantum':[induction,relay,prism],
    experiments:[bellTower,greenhouse,turbine,drumObservatory]
  };
  function make(slug,index,isArchive=false){
    const p=palettes[slug],design=isArchive?archive:builders[slug]?.[index];
    if(!p||!design)return null;
    const m=model();design(m,p);
    let radius=0,height=0;
    for(const {points} of m.faces)for(const [x,y,z] of points){
      radius=Math.max(radius,Math.hypot(x,z));height=Math.max(height,y);
    }
    return {faces:m.faces,radius,height};
  }
  window.PlanetBuildings={make};
})();
