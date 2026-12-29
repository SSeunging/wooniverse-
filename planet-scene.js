/* Orthographic miniature settlements. Coordinates are east, elevation and south. */
(() => {
  'use strict';
  const tau = 2 * Math.PI;
  const palettes = {
    'integrated-1': {sky:['#192b52','#83bcdf','#417ca1'], land:'#72a5a5', rock:'#486786', edge:'#a9e0ef', wall:'#e2e2d7', roof:'#6e9dc5', trim:'#e7bc80', glass:'#3b708b', lamp:'#b8ffff'},
    'integrated-2': {sky:['#1b657d','#ace3dc','#1b8d9b'], land:'#e7cda4', rock:'#6e918a', edge:'#c5f3e1', wall:'#ffe1b0', roof:'#e6929e', trim:'#fff2c7', glass:'#66a6a4', lamp:'#fff2a7'},
    'physics': {sky:['#30213d','#dd9966','#634245'], land:'#857266', rock:'#544956', edge:'#eba663', wall:'#a9805a', roof:'#c9904d', trim:'#f3c679', glass:'#463b4d', lamp:'#ffe093'},
    'mechanics': {sky:['#424369','#bbabd8','#7589a6'], land:'#e2e4ef', rock:'#777a96', edge:'#f5f1ff', wall:'#855f58', roof:'#74859b', trim:'#e8c6a0', glass:'#4d6b80', lamp:'#ffe2a6'},
    'em-quantum': {sky:['#281839','#a988c9','#584f83'], land:'#998ca7', rock:'#655978', edge:'#ecb2fe', wall:'#d7c4dd', roof:'#a783c6', trim:'#edc4e8', glass:'#704d96', lamp:'#ffd5ff'},
    'experiments': {sky:['#234c4c','#bed7a4','#638c73'], land:'#a4b984', rock:'#747e73', edge:'#d8e3ad', wall:'#d8ceb3', roof:'#78ada0', trim:'#d9c58e', glass:'#538c82', lamp:'#e1ffc6'}
  };
  const tint = (color,k) => {
    const n = parseInt(color.slice(1),16);
    return 'rgb('+[n>>16,n>>8&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(v*k)))).join(',')+')';
  };
  function random(seed) {
    return () => ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  }
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  function camera(yaw) {
    const c=Math.cos(yaw),s=Math.sin(yaw);
    return {
      project:([x,y,z])=>[(.87*c-.77*s)*x+(-.87*s-.77*c)*z,
        (.40*c+.46*s)*x+(-.40*s+.46*c)*z-y],
      depth:([x,y,z])=>(.66*c+.76*s)*x+.75*y+(-.66*s+.76*c)*z
    };
  }
  const circle=(x,y,z,rx,rz,n,angle=0)=>Array.from({length:n},(_,i)=>[x+rx*Math.cos(angle+i*tau/n),y,z+rz*Math.sin(angle+i*tau/n)]);
  function polygon(ctx,points,fill) {
    ctx.beginPath(); ctx.moveTo(...points[0]);
    for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);
    ctx.closePath();ctx.fillStyle=fill;ctx.fill();
  }
  function mesh({project,depth}) {
    const parts=[];
    function face(vertices,color,n,detail,bias=0) {
      const length=Math.hypot(...n)||1;
      if(depth(n)/length<-.001)return;
      const light=.79+.31*(-n[0]*.60+n[1]*.75+n[2]*.28)/length+.06*n[1]/length;
      parts.push({d:vertices.reduce((sum,p)=>sum+depth(p),0)/vertices.length+bias,points:vertices.map(project),fill:tint(color,light),detail});
    }
    function line(points,color,width=1,bias=0) {
      parts.push({d:points.reduce((sum,p)=>sum+depth(p),0)/points.length+bias,points:points.map(project),color,width});
    }
    function box(x,y,z,w,h,l,color,detail) {
      const a=x-w/2,b=x+w/2,c=z-l/2,d=z+l/2,e=y+h;
      face([[a,e,c],[b,e,c],[b,e,d],[a,e,d]],color,[0,1,0]);
      face([[a,y,d],[b,y,d],[b,e,d],[a,e,d]],color,[0,0,1],detail);
      face([[b,y,d],[b,y,c],[b,e,c],[b,e,d]],color,[1,0,0],detail);
      face([[b,y,c],[a,y,c],[a,e,c],[b,e,c]],color,[0,0,-1],detail);
      face([[a,y,c],[a,y,d],[a,e,d],[a,e,c]],color,[-1,0,0],detail);
    }
    function round(x,y,z,r,top,h,color,n=14,zscale=1,detail) {
      const lo=circle(x,y,z,r,r*zscale,n),hi=circle(x,y+h,z,top,top*zscale,n);
      for(let i=0;i<n;i++){
        const j=(i+1)%n,theta=(i+.5)*tau/n;
        face([lo[i],lo[j],hi[j],hi[i]],color,[Math.cos(theta),h?(r-top)/h:0,Math.sin(theta)/zscale],detail);
      }
      if(top)face(hi,color,[0,1,0]);
    }
    function draw(ctx) {
      parts.sort((a,b)=>a.d-b.d);
      ctx.lineJoin='round';ctx.lineCap='round';
      for(const part of parts){
        if(part.width){
          ctx.beginPath();ctx.moveTo(...part.points[0]);for(const pt of part.points.slice(1))ctx.lineTo(...pt);
          ctx.lineWidth=part.width;ctx.strokeStyle=part.color;ctx.stroke();
        }else{
          polygon(ctx,part.points,part.fill);
          ctx.lineWidth=.28;ctx.strokeStyle=part.fill;ctx.stroke();
          if(part.detail)part.detail(ctx,part.points);
        }
      }
    }
    return {box,face,line,round,draw};
  }
  // Place mullions, stone courses and windows on the projected facade itself.
  function facade(style,p,bays=4) {
    return (ctx,q)=>{
      const uv=(u,v)=>mix(mix(q[0],q[1],u),mix(q[3],q[2],u),v);
      const tile=(l,b,r,t,color)=>polygon(ctx,[uv(l,b),uv(r,b),uv(r,t),uv(l,t)],color);
      tile(0,.06,1,.12,p.trim);tile(0,.89,1,.94,p.trim);
      const glass=style==='glass';
      for(let i=0;i<bays;i++){
        const l=(i+.13)/bays,r=(i+.87)/bays,mid=(l+r)/2;
        const bottom=glass?.10:.23,top=glass?.90:.77;
        tile(l,bottom,r,top,p.glass);
        if(style==='arch'){
          polygon(ctx,[uv(l,top-.02),uv(mid,top+.15),uv(r,top-.02)],p.glass);
          tile(l+.015,.21,l+.030,.74,p.trim);
        }
        tile(l+.012,bottom+.035,mid-.012,top-.06,i%3===0?p.lamp:style==='wood'?'#e9b374':tint(p.roof,1.20));
        if(glass){
          polygon(ctx,[uv(l+.02,bottom+.09),uv(mid,top-.04),uv(r-.025,top-.04),uv(mid,bottom+.09)],tint(p.roof,1.13));
          tile(l, .52,r,.545,p.trim);
        }
        tile(mid-.009,bottom,mid+.009,top,p.trim);
      }
    };
  }
  function dome(m,x,y,z,r,h,color,rib,options={}) {
    const seg=options.seg||20,rings=7;
    for(let j=0;j<rings;j++){
      const a=(j/rings)*Math.PI/2,b=((j+1)/rings)*Math.PI/2;
      const point=(t,ang)=>{
        const fluted=1+(options.flute||0)*Math.cos(ang*8)*Math.cos(t);
        return [x+r*Math.cos(t)*Math.cos(ang)*fluted,y+h*Math.sin(t),z+r*Math.cos(t)*Math.sin(ang)*fluted];
      };
      for(let i=0;i<seg;i++){
        const start=i*tau/seg,end=(i+1)*tau/seg,mid=(start+end)/2,lat=(a+b)/2;
        const v=[point(a,start),point(a,end),point(b,end),point(b,start)];
        const n=[Math.cos(mid)*Math.cos(lat),Math.sin(lat)*(r/h),Math.sin(mid)*Math.cos(lat)];
        m.face(v,color,n,(ctx,q)=>{
          ctx.strokeStyle=rib;ctx.lineWidth=(i%2===0?.50:.20);
          ctx.beginPath();ctx.moveTo(...q[0]);ctx.lineTo(...q[3]);ctx.stroke();
          if(options.grid && j%2===1){ctx.lineWidth=.36;ctx.beginPath();ctx.moveTo(...q[0]);ctx.lineTo(...q[1]);ctx.stroke();}
        });
      }
    }
  }
  function mast(m,x,y,z,h,p) {
    m.round(x,y,z,1.2,.48,h,p.trim,7);m.round(x,y+h,z,1.25,.8,1.7,p.lamp,7);
  }
  function pine(m,x,z,h,snow=false) {
    m.round(x,0,z,.8,.65,h*.27,'#78695a',6);
    ['#496e69','#568377','#689385'].forEach((color,i)=>{
      const y=h*(.17+i*.20),r=h*(.24-.05*i);
      m.round(x,y,z,r,.1,h*(.43-.045*i),color,7);
      if(snow)m.round(x,y+h*.12,z,r*.71,0,h*(.31-.045*i),'#dfebee',7);
    });
  }
  function crystal(m,x,y,z,r,h,color) {
    m.round(x,y,z,r*.7,r,h*.69,color,5,.85);
    m.round(x,y+h*.69,z,r,0,h*.31,color,5,.85);
  }
  function coral(m,x,z,h,color) {
    const tree=(a,height,dir,level)=>{
      const b=[a[0]+dir*height*.30,a[1]+height,a[2]+height*.14];
      m.line([a,b],color,level*1.10);
      if(level>1){tree(b,height*.62,-1.1,level-1);tree(mix(a,b,.7),height*.66,1.7,level-1);}
    };
    tree([x,0,z],h*.47,.4,3);
  }
  function dish(m,x,y,z,r,p) {
    // A tilted parabolic reflector, with a three-strut feed suspended above it.
    m.round(x,y,z,r*.35,r*.18,r*.66,p.wall,10);
    const center=[x,y+r*.68,z];
    const probe=(rad,ang,d)=>[center[0]+rad*Math.cos(ang)+d*.54,center[1]+rad*Math.sin(ang)*.60+d*.80,center[2]-rad*Math.sin(ang)*.80+d*.36];
    const n=20,rings=4;
    for(let i=0;i<n;i++){
      const a=i*tau/n,b=(i+1)*tau/n;
      const near=probe(r,a,r*.28),far=probe(r,b,r*.28);
      for(let j=0;j<rings;j++){
        const t=j/rings,u=(j+1)/rings,ring=(t,angle)=>probe(r*t,angle,r*.28*t*t);
        m.face([ring(t,a),ring(u,a),ring(u,b),ring(t,b)],i%2?'#c9d3db':'#e1ded3',[.32-u*Math.cos((a+b)/2)*.67,.83,.60-u*Math.sin((a+b)/2)*.44],(ctx,q)=>{
          ctx.strokeStyle='#9ba5ad';ctx.lineWidth=.22;ctx.beginPath();ctx.moveTo(...q[1]);ctx.lineTo(...q[2]);ctx.stroke();
        });
      }
      m.line([near,far],p.trim,.72,1);
      if(i%3===0)m.line([center,near],'#798a9e',.38,1);
      if([2,8,15].includes(i))m.line([near,probe(0,0,r*1.06)],'#637284',.65,12);
    }
  }
  function observatory(m,p,i) {
    m.round(0,0,0,18,19,2.1,p.trim,12);
    m.round(0,2,0,16,16,11,p.wall,12,1,facade('band',p,1));
    m.round(0,13,0,17,16.5,2,p.trim,14);
    if(i===1){m.round(0,15,0,7,5,5,p.roof,10);dish(m,0,19,0,16,p);}
    else {dome(m,0,15,0,15,12,i===2?'#93adc9':p.roof,p.trim,{grid:true});mast(m,0,27,0,i===2?12:6,p);}
    m.box(-16,0,-4,12,9,13,p.wall,facade('band',p,3));
    m.box(-16,9,-4,14,1.6,14,p.trim);
    if(i!==1)dish(m,-15,10,-4,i===0?7:5,p);
    else mast(m,-15,10,-4,12,p);
    pine(m,19,-15,17);pine(m,22,-8,12);pine(m,-20,12,10);
  }
  function lagoon(m,p,i) {
    m.round(0,0,0,19,18,2.8,'#e8ce99',14);
    if(i===1){
      m.round(-5,2,0,10,6,23,p.wall,12,1,facade('arch',p,1));
      m.round(-5,25,0,7,9,2,p.roof,12);m.round(-5,27,0,7,7,7,p.wall,10,1,facade('glass',p,1));
      m.round(-5,34,0,8,1,6,p.roof,12);
      m.round(11,3,1,7,7,7,p.wall,10);dome(m,11,10,1,8,6,p.roof,p.trim,{flute:.08});
    }else{
      m.round(0,3,0,16,14,10,p.wall,12,1,facade('arch',p,1));
      dome(m,0,13,0,17,i===0?13:10,i===0?p.roof:'#86c6c1',p.trim,{seg:32,flute:.12});
      if(i===0){dome(m,0,25,0,3.5,3.5,'#fff0dc','#ffdbca');}
      else{m.round(-12,1,-6,5,4,20,p.wall,8);m.round(-12,21,-6,6,0,8,p.roof,8);}
    }
    coral(m,-18,10,16,'#ee9b93');coral(m,-22,4,12,'#d08fa4');coral(m,17,-12,19,'#dd8caa');
    dome(m,17,0,11,3,3,'#f8dabc','#e4b89f');dome(m,20,0,8,2,2,'#e6f4d3','#d1c999');
  }
  function temple(m,p,i) {
    const steps=[21,18.8,16.8];
    steps.forEach((r,j)=>m.round(0,j*2,0,r,r,2,p.wall,8,.84));
    if(i===0 || i===2){
      m.round(0,6,0,14,14,16,p.wall,12,1,facade('arch',p,1));
      m.round(0,21.9,0,15,15,2,p.trim,16);dome(m,0,24,0,14,i===0?12:8,p.roof,p.trim);
      mast(m,0,i===0?36:32,0,6,p);
    }else{
      m.box(0,6,0,25,17,21,p.wall,facade('arch',p,4));m.box(0,23,0,28,2.4,24,p.trim);
      m.round(0,25,0,12,7,4,p.roof,4);m.round(0,29,0,7,6,6,p.wall,8);dome(m,0,35,0,7,6,p.roof,p.trim);
    }
    [-1,1].forEach(sign=>{
      const x=sign*15,z=sign===1?-9:1,h=i===2?18:13;
      m.round(x,3,z,4,3.8,h,p.wall,8);m.round(x,h+3,z,4.6,4.2,1.5,p.trim,8);
      dome(m,x,h+4.5,z,4.3,5,p.roof,p.trim);mast(m,x,h+9.5,z,3,p);
    });
    for(const x of [-7,0,7]){
      m.round(x,5.8,14,1.3,1.1,8.7,p.trim,7);m.round(x,14.5,14,1.5,1.5,.85,p.trim,7);
    }
    m.box(0,15,14,20,1.7,5,p.roof);
  }
  function gable(m,x,y,z,w,h,l,p,roofRise) {
    m.box(x,y,z,w,h,l,p.wall,facade('wood',p,Math.max(2,Math.round(w/6))));
    const base=y+h,top=base+roofRise,a=x-w/2-1.6,b=x+w/2+1.6,c=z-l/2-1.5,d=z+l/2+1.5;
    m.face([[a,base,d],[b,base,d],[x,top,d]],p.wall,[0,0,1]);
    m.face([[b,base,c],[a,base,c],[x,top,c]],p.wall,[0,0,-1]);
    m.face([[a,base,c],[a,base,d],[x,top,d],[x,top,c]],p.land,[-roofRise,w/2,0]);
    m.face([[x,top,c],[x,top,d],[b,base,d],[b,base,c]],p.land,[roofRise,w/2,0],(ctx,q)=>{
      ctx.strokeStyle='#bfcdda';ctx.lineWidth=.55;for(let i=1;i<6;i++){const t=i/6;ctx.beginPath();ctx.moveTo(...mix(q[0],q[1],t));ctx.lineTo(...mix(q[3],q[2],t));ctx.stroke();}
    });
    m.line([[a,base,d],[x,top,d],[b,base,d]],'#f8f4ee',1.6,1);
    m.box(x+w*.26,base+roofRise*.48,z-l*.23,2.8,7,3,'#966e62');
  }
  function alpine(m,p,i) {
    gable(m,-2,1,0,i===0?24:20,i===1?14:12,20,p,8);
    if(i===1){
      m.box(-10,1,-6,9,25,10,p.wall,facade('wood',p,1));m.round(-10,26,-6,8,0,14,'#e7e5ed',4);
      mast(m,-10,40,-6,3,p);
    }else if(i===2){
      m.round(13,0,-6,5,3.5,23,p.wall,6);m.round(13,23,-6,6,5,1.5,p.trim,6);
      dish(m,13,24,-6,6,p);
    }else gable(m,11,1,5,10,7,12,p,4);
    for(const [x,z,h] of [[-19,-8,24],[-14,-16,20],[20,-9,15],[19,7,11],[-19,12,9]])pine(m,x,z,h,true);
  }
  function quantum(m,p,i) {
    m.round(0,0,0,19,18,3,p.trim,8);m.round(0,3,0,15,13,11,p.wall,8,1,facade('glass',p,2));
    m.round(0,14,0,14,13,2,p.trim,8);
    if(i===0){
      crystal(m,-1,16,-1,8,22,'#ba8de7');
      for(const h of [18,25])m.line(circle(-1,h,-1,12,12,32).concat([[11,h,-1]]),'#ffccf4',.8,2);
    }else if(i===1){dome(m,0,16,0,12,11,p.roof,p.trim,{grid:true});dish(m,0,25,0,8,p);}
    else{
      for(const [x,z,h] of [[-6,0,19],[4,-3,22],[3,5,13]])crystal(m,x,16,z,4.6,h,p.roof);
    }
    for(const [x,z,r,h] of [[18,-7,3.5,16],[-16,5,4,12],[-19,1,2,8],[12,13,2.5,5]])crystal(m,x,0,z,r,h,'#bb99df');
  }
  function greenhouse(m,p,i) {
    m.round(0,0,0,19,19,1.7,p.trim,12,.84);
    if(i===1 || i===3){
      m.box(0,1.8,0,26,11,17,p.wall,facade('glass',p,5));
      const cx=0,y=12.8,rz=9,h=7.5;
      for(let j=0;j<8;j++){
        const a=j*Math.PI/8,b=(j+1)*Math.PI/8,k=(j+.5)*Math.PI/8;
        const pt=(x,t)=>[cx+x,y+h*Math.sin(t),rz*Math.cos(t)];
        m.face([pt(-14,a),pt(14,a),pt(14,b),pt(-14,b)],p.roof,[0,Math.sin(k),Math.cos(k)],(ctx,q)=>{
          ctx.strokeStyle=p.trim;ctx.lineWidth=.58;for(let t=0;t<=1;t+=.2){ctx.beginPath();ctx.moveTo(...mix(q[0],q[1],t));ctx.lineTo(...mix(q[3],q[2],t));ctx.stroke();}
        });
      }
      if(i===3){m.round(-10,3,-8,4,3,25,p.wall,8);m.line([[-10,28,-8],[-10,36,-8]],p.trim,1);mast(m,-10,34,-8,3,p);}
    }else{
      m.round(0,2,0,14,14,9,p.wall,12,1,facade('glass',p,1));
      dome(m,0,11,0,15,i===2?16:11,p.roof,p.trim,{grid:true});
      mast(m,0,i===2?27:22,0,4,p);
      m.round(-13,1,-4,7,7,6,p.wall,10);dome(m,-13,7,-4,7,5,p.roof,p.trim,{grid:true});
    }
    for(const [x,z,h] of [[18,-7,16],[-17,6,10],[-13,-15,14],[17,8,8]]){
      m.round(x,0,z,.9,.7,h*.65,'#8d7851',6);
      m.round(x,h*.42,z,1,h*.30,h*.28,'#6b9d73',7);
      m.round(x,h*.70,z,h*.30,0,h*.31,'#9eb780',7);
    }
  }
  const builders={'integrated-1':observatory,'integrated-2':lagoon,physics:temple,mechanics:alpine,'em-quantum':quantum,experiments:greenhouse};
  function entrance(m,p,slug) {
    // Front vestibule and stepping stones make each station a walk-in building.
    const z=slug==='physics'?17:slug==='mechanics'?11:14,w=slug==='physics'?6:5.2;
    for(let j=0;j<3;j++)m.box(1+j*.15,.2, z+3-j*1.25,w+1.9-j*.5,.45+j*.58,1.35,p.trim);
    m.box(1,.8,z-1.9,w,5.4,4,p.wall,(ctx,q)=>{
      const uv=(u,v)=>mix(mix(q[0],q[1],u),mix(q[3],q[2],u),v);
      polygon(ctx,[uv(.13,0),uv(.87,0),uv(.87,.86),uv(.13,.86)],p.glass);
      polygon(ctx,[uv(.22,.35),uv(.47,.35),uv(.47,.76),uv(.22,.76)],p.lamp);
      polygon(ctx,[uv(.53,.35),uv(.78,.35),uv(.78,.76),uv(.53,.76)],tint(p.roof,1.25));
    });
    m.box(1,6.2,z-1.4,w+1.3,.8,5,p.trim);
  }
  function island(ctx,slug,index,p,view) {
    const rng=random(70+index*255),n=15,top=[],middle=[],bottom=[];
    for(let i=0;i<n;i++){
      const a=tau*i/n,r=(.90+.16*rng()),x=31*Math.cos(a)*r,z=26*Math.sin(a)*r;
      top.push([x,0,z]);middle.push([x*(.88+rng()*.10),-4.5-rng()*2.5,z*.96]);
      bottom.push([x*.76,-9-rng()*4,z*.76]);
    }
    const ground=mesh(view);
    for(let i=0;i<n;i++){
      const j=(i+1)%n,a=tau*(i+.5)/n,normal=[Math.cos(a),0,Math.sin(a)];
      ground.face([bottom[i],bottom[j],middle[j]],p.rock,normal);
      ground.face([bottom[i],middle[j],middle[i]],p.rock,[normal[0]-.2,.15,normal[2]]);
      ground.face([middle[i],middle[j],top[j],top[i]],p.rock,[normal[0],.30,normal[2]]);
      ground.face([mix(middle[i],top[i],.73),mix(middle[j],top[j],.73),top[j],top[i]],slug==='physics'&&i%3===0?'#ff985a':p.edge,normal);
    }
    ground.draw(ctx);polygon(ctx,top.map(view.project),p.land);
    const accents=mesh(view);
    for(let k=0;k<30;k++){
      const a=tau*rng(),r=.65+rng()*.26,x=28*r*Math.cos(a),z=24*r*Math.sin(a),s=.35+rng()*1.45;
      accents.face([[x-s,.14,z],[x,.15,z-.7*s],[x+s,.16,z],[x,.14,z+s]],rng()>.45?p.edge:p.rock,[0,1,0]);
    }
    accents.draw(ctx);
    const shadow=ctx.createRadialGradient(2,3,0,2,3,24);shadow.addColorStop(0,'#17263d65');shadow.addColorStop(1,'#17263d00');
    ctx.save();ctx.scale(1,.44);ctx.fillStyle=shadow;ctx.beginPath();ctx.arc(2,3,24,0,tau);ctx.fill();ctx.restore();
    const town=mesh(view);builders[slug](town,p,index);entrance(town,p,slug);town.draw(ctx);
  }
  function terrain(ctx,w,h,p,slug) {
    const gradient=ctx.createLinearGradient(0,0,0,h);p.sky.forEach((color,i)=>gradient.addColorStop(i*.50,color));
    ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
    const seed=Object.keys(palettes).indexOf(slug)+1,rng=random(60+seed);
    for(let j=0;j<3;j++){
      const ridge=[[0,h]];
      for(let i=0;i<=20;i++)ridge.push([w*i/20,h*(.23+j*.14+Math.sin(i*.74+j)*.07+rng()*.09)]);
      ridge.push([w,h]);ctx.globalAlpha=.25+j*.1;polygon(ctx,ridge,p.rock);
    }ctx.globalAlpha=1;
  }
  function pathBetween(ctx,a,b,scale,p) {
    const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
    if(!len)return;
    const start=[a[0]+dx*.055,a[1]+dy*.055],end=[b[0]-dx*.055,b[1]-dy*.055];
    const sag=Math.min(20*scale,Math.abs(dx)*.055);
    function curve(offset,color,weight) {
      ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(start[0],start[1]+offset);
      ctx.quadraticCurveTo((a[0]+b[0])/2,(a[1]+b[1])/2+sag+offset,end[0],end[1]+offset);ctx.stroke();
    }
    curve(2*scale,'#263e4766',2.1*scale);curve(0,p.trim,.85*scale);
    for(let k=1;k<=7;k++){
      const t=k/8,x=start[0]*(1-t)+end[0]*t,y=start[1]*(1-t)+end[1]*t+2*t*(1-t)*sag;
      ctx.fillStyle=p.lamp;ctx.beginPath();ctx.arc(x,y,Math.max(.8,.83*scale),0,tau);ctx.fill();
    }
  }
  const revolution=154000, viewCount=72;
  // A station has a small, bounded cache of adjacent camera views. Its masonry,
  // glass and windows are painted once per view, not on every animation frame.
  function stationSprite(slug,index,p,view,density) {
    const sprite=document.createElement('canvas');
    sprite.width=Math.ceil(92*density);sprite.height=Math.ceil(90*density);
    const ink=sprite.getContext('2d');
    ink.setTransform(density,0,0,density,46*density,57*density);
    ink.save();ink.translate(2,12.5);ink.scale(1.15,.34);
    const shade=ink.createRadialGradient(0,0,4,0,0,36);
    shade.addColorStop(0,'#172532aa');shade.addColorStop(.52,'#17253266');shade.addColorStop(1,'#17253200');
    ink.fillStyle=shade;ink.fillRect(-36,-36,72,72);ink.restore();
    island(ink,slug,index,p,view);
    return sprite;
  }
  function drawHorizon(ctx,picture,w,h,yaw) {
    const iw=picture.naturalWidth||picture.width,ih=picture.naturalHeight||picture.height;
    const fit=Math.max(w/iw,h/ih),bw=iw*fit,bh=ih*fit,top=(h-bh)*.46;
    const origin=(w-bw)*.5 + yaw/tau * 2*bw;
    const first=Math.floor(-origin/bw),last=Math.floor((w-origin)/bw);
    // Adjacent panels share the exact same edge pixels, including at 360°.
    for(let tile=first;tile<=last;tile++){
      const x=origin+tile*bw;
      if(tile%2===0)ctx.drawImage(picture,x,top,bw+.5,bh);
      else {
        ctx.save();ctx.translate(x+bw,top);ctx.scale(-1,1);
        ctx.drawImage(picture,0,0,bw+.5,bh);ctx.restore();
      }
    }
  }
  function mount(canvas,slug,count,onLayout,options={}) {
    const p=palettes[slug],ctx=canvas.getContext('2d');
    if(!p)throw new Error('Unknown planet '+slug);
    const backdrop=new Image(),fallback=document.createElement('canvas');
    fallback.width=768;fallback.height=400;
    const fallbackContext=ctx&&fallback.getContext('2d');
    if(fallbackContext)terrain(fallbackContext,fallback.width,fallback.height,p,slug);
    let w=0,h=0,dpr=1,density=1,scale=1,slender=false,veil;
    let dead=false,frame=0,lastPaint=0,yaw=0,dirty=true;
    let paused=options.paused ?? matchMedia('(prefers-reduced-motion: reduce)').matches;
    const snapshots=new Map();
    const idle=window.requestIdleCallback?.bind(window);
    let preparation=0;

    function cancelPreparation(){
      if(!preparation)return;
      if(idle)window.cancelIdleCallback(preparation);else clearTimeout(preparation);
      preparation=0;
    }
    function nextView(slot){
      return (slot+1)%viewCount;
    }
    function viewsAt(slot){
      if(!snapshots.has(slot))snapshots.set(slot,[]);
      return snapshots.get(slot);
    }
    function prepare(slot){
      if(!ctx||paused||document.hidden||dead||preparation||viewsAt(slot).length===count)return;
      function work(){
        preparation=0;
        if(paused||document.hidden||dead||!snapshots.has(slot))return;
        const sprites=viewsAt(slot);
        if(sprites.length<count){
          sprites.push(stationSprite(slug,sprites.length,p,camera(slot*tau/viewCount),density));
        }
        prepare(slot);
      }
      preparation=idle?idle(work,{timeout:400}):setTimeout(work,24);
    }
    function measure(){
      const width=canvas.clientWidth,height=canvas.clientHeight;
      if(!width||!height)return false;
      const ratio=Math.min(window.devicePixelRatio||1,1.5,Math.sqrt(2300000/(width*height)));
      if(width===w&&height===h&&ratio===dpr)return true;
      w=width;h=height;dpr=ratio;slender=w/h<1.06||w<540;
      scale=Math.min(3.45,w*(slender?.0050:count===4?.00295:.00355),h*(count===4?.0039:.0048));
      density=Math.min(4.5,Math.max(1.25,scale*dpr*1.09));
      cancelPreparation();snapshots.clear();
      if(ctx){
        canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
        ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
        veil=ctx.createLinearGradient(0,0,0,h);
        veil.addColorStop(0,'#14254205');veil.addColorStop(.54,'#15263c0d');veil.addColorStop(1,'#1a25402f');
      }
      return true;
    }
    function draw(){
      const slotPosition=yaw/tau*viewCount;
      const slot=Math.floor(slotPosition)%viewCount,following=nextView(slot);
      const fraction=slotPosition-Math.floor(slotPosition);
      // Project a fixed ring of sites viewed by one camera. The same yaw also
      // rotates each building about its own world axes and samples the horizon.
      const start=slender?(count===4?1.25:7/6)*Math.PI:(count===4?.79:5/6)*Math.PI;
      const radiusX=slender?.30:.32,radiusY=count===4?.275:.245;
      const labelRoom=count===4?(slender?84:68):52;
      const centerY=Math.min(.55,1-labelRoom/h-radiusY);
      const points=Array.from({length:count},(_,i)=>{
        const theta=start+yaw+tau*i/count,depth=Math.sin(theta);
        const x=count===1?.5:.5+radiusX*Math.cos(theta);
        const y=count===1?.63:centerY+radiusY*depth;
        const size=scale*(.90+.13*depth);
        return {x,y,size,base:[w*x,h*y-size*13],width:57*size/w,height:58*size/h};
      });
      const order=points.map((point,i)=>({point,i})).sort((a,b)=>a.point.y-b.point.y);
      order.forEach(({point},i)=>{point.zIndex=i+1;});
      onLayout(points);
      if(!ctx)return;
      const picture=backdrop.complete&&backdrop.naturalWidth?backdrop:fallback;
      drawHorizon(ctx,picture,w,h,yaw);
      ctx.fillStyle=veil;ctx.fillRect(0,0,w,h);
      for(let i=1;i<count;i++)pathBetween(ctx,points[i-1].base,points[i].base,scale,p);
      if(count>2)pathBetween(ctx,points[count-1].base,points[0].base,scale,p);
      const current=viewsAt(slot),next=viewsAt(following);
      for(const key of snapshots.keys())if(key!==slot&&key!==following)snapshots.delete(key);
      for(const {point,i} of order){
        if(!current[i])current[i]=stationSprite(slug,i,p,camera(slot*tau/viewCount),density);
        const left=point.base[0]-46*point.size,top=point.base[1]-57*point.size;
        const width=92*point.size,height=90*point.size;
        ctx.drawImage(current[i],left,top,width,height);
        if(next[i]&&fraction>.015){
          ctx.globalAlpha=fraction;ctx.drawImage(next[i],left,top,width,height);ctx.globalAlpha=1;
        }
      }
      prepare(following);
    }
    function requestFrame(){
      if(!dead&&!frame&&!document.hidden)frame=requestAnimationFrame(tick);
    }
    function tick(stamp){
      frame=0;
      if(dead||document.hidden)return;
      if(dirty||(!paused&&stamp-lastPaint>=32)){
        if(dirty&&!measure())return;
        if(!paused&&lastPaint)yaw=(yaw+tau*Math.min(100,stamp-lastPaint)/revolution)%tau;
        draw();dirty=false;lastPaint=stamp;
      }
      if(!paused&&ctx)requestFrame();
    }
    function refresh(){
      dirty=true;
      requestFrame();
    }
    function visibility(){
      if(frame)cancelAnimationFrame(frame);
      frame=0;lastPaint=0;cancelPreparation();
      if(!document.hidden)refresh();
    }
    function setPaused(value){
      if(paused===Boolean(value))return;
      paused=Boolean(value);lastPaint=0;
      if(paused){
        cancelPreparation();
        if(frame)cancelAnimationFrame(frame);
        frame=0;
        if(dirty)requestFrame();
      }else requestFrame();
    }
    backdrop.onload=refresh;backdrop.src=new URL('surface-'+slug+'.webp',document.baseURI).href;
    const observer=new ResizeObserver(refresh);observer.observe(canvas);
    document.addEventListener('visibilitychange',visibility);
    // Lay out hit regions immediately, including while an arrival overlay is up.
    if(measure()){draw();dirty=false;}
    if(!paused&&ctx)requestFrame();
    return {setPaused,destroy(){
      dead=true;observer.disconnect();document.removeEventListener('visibilitychange',visibility);
      backdrop.onload=null;cancelPreparation();snapshots.clear();if(frame)cancelAnimationFrame(frame);
    }};
  }
  window.PlanetScene={mount};
})();
