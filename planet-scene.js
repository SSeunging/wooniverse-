/* The camera, every mesh and all building markers use the same world space. */
(() => {
  'use strict';
  const turn = 2 * Math.PI, orbitTime = 154000;
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const sub=(a,b)=>a.map((v,i)=>v-b[i]);
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const light=[-.46,.84,.29];

  function assemble(slug,count) {
    const site=window.IslandTerrain.make(slug,count),triangles=[];
    function addMesh(faces,id,offset=[0,0,0]) {
      for(const face of faces){
        const points=face.points.map(p=>p.map((v,j)=>v+offset[j]));
        const base=parseInt(face.color.slice(1),16);
        const rgb=[base>>16,(base>>8)&255,base&255];
        for(let i=1;i<points.length-1;i++){
          const a=points[0],b=points[i],c=points[i+1];
          const n=cross(sub(b,a),sub(c,a)),length=Math.hypot(...n);
          if(length<.000001)continue;
          const lambert=dot(n,light)/length,up=n[1]/length;
          const direct=face.emissive?1:.65+.41*Math.max(0,lambert)+.065*Math.max(0,up);
          const color=rgb.map(channel=>Math.min(255,Math.round(channel*direct)));
          triangles.push({a,b,c,id,color,lit:!!face.emissive,css:'rgb('+color.join(',')+')'});
        }
      }
    }
    addMesh(site.faces,-1);
    site.sites.forEach((plot,i)=>{
      const model=window.PlanetBuildings.make(slug,i);
      plot.height=model.height;plot.radius=model.radius;
      addMesh(model.faces,i,[plot.x,.083,plot.z]);
    });
    return {triangles,sites:site.sites,theme:site.theme};
  }

  const shadowSize=256,shadowSpan=19,lightX=-light[0]/light[1],lightZ=-light[2]/light[1];
  // An orthographic light projection baked once per island also supplies contact
  // shadows for balconies, towers, trees and the scalloped rim.
  function bakeShadows(triangles) {
    const n=shadowSize,raw=new Float32Array(n*n).fill(-8);
    const coord=p=>[(.5+(p[0]+lightX*p[1])/shadowSpan)*n,(.5+(p[2]+lightZ*p[1])/shadowSpan)*n,p[1]];
    for(const t of triangles) {
      const a=coord(t.a),b=coord(t.b),c=coord(t.c),dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1];
      const det=dx*ey-dy*ex;
      if(Math.abs(det)<.0001)continue;
      const x0=clamp(Math.floor(Math.min(a[0],b[0],c[0])),0,n-1),x1=clamp(Math.ceil(Math.max(a[0],b[0],c[0])),0,n-1);
      const z0=clamp(Math.floor(Math.min(a[1],b[1],c[1])),0,n-1),z1=clamp(Math.ceil(Math.max(a[1],b[1],c[1])),0,n-1);
      for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++) {
        const u=((x+.5-a[0])*ey-(z+.5-a[1])*ex)/det;
        const v=(dx*(z+.5-a[1])-dy*(x+.5-a[0]))/det;
        if(u<0||v<0||u+v>1)continue;
        const y=a[2]+(b[2]-a[2])*u+(c[2]-a[2])*v,idx=z*n+x;
        if(y>raw[idx])raw[idx]=y;
      }
    }
    const texture=new Uint8Array(n*n*4);
    raw.forEach((v,i)=>{
      const depth=Math.round(clamp((v+8)/16,0,1)*65535);
      texture[i*4]=depth>>8;texture[i*4+1]=depth&255;texture[i*4+3]=255;
    });
    return texture;
  }

  function hardware(canvas,triangles) {
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,premultipliedAlpha:true});
    if(!gl)return null;
    const program=gl.createProgram(),buffer=gl.createBuffer(),map=gl.createTexture();
    function dispose(){gl.deleteTexture(map);gl.deleteBuffer(buffer);gl.deleteProgram(program);}
    try {
      function shader(type,text) {
        const s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s);
        if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const reason=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error(reason);}
        gl.attachShader(program,s);gl.deleteShader(s);
      }
      shader(gl.VERTEX_SHADER,`
        attribute vec3 pos,col; attribute float glow;
        uniform vec3 right,up,eye; uniform vec2 zoom,center;
        varying mediump vec3 paint; varying highp vec3 solar;
        varying mediump float emissive;
        void main(){
          vec2 uv=vec2(dot(pos,right),dot(pos,up));
          gl_Position=vec4(center+uv*zoom,-dot(pos,eye)/16.,1.);
          paint=col;emissive=glow;
          solar=vec3(.5+(pos.x+pos.y*${lightX.toFixed(6)})/${shadowSpan}.,
                     .5+(pos.z+pos.y*(${lightZ.toFixed(6)}))/${shadowSpan}.,pos.y+.085);
        }`);
      shader(gl.FRAGMENT_SHADER,`
        precision highp float;
        uniform sampler2D heights;
        varying mediump vec3 paint; varying highp vec3 solar;
        varying mediump float emissive;
        float shade(vec2 uv){
          vec2 t=texture2D(heights,uv).rg;
          float terrain=(t.x*65280.+t.y*255.)*16./65535.-8.;
          return smoothstep(.015,.095,terrain-solar.z);
        }
        void main(){
          vec2 d=vec2(.57/${shadowSize}.,0.);
          float s=.25*(shade(solar.xy+d)+shade(solar.xy-d)+shade(solar.xy+d.yx)+shade(solar.xy-d.yx));
          gl_FragColor=vec4(paint*mix(vec3(1.),vec3(.68,.73,.80),s*(1.-emissive)),1.);
        }`);
      gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      const values=new Float32Array(triangles.length*3*7);
      let cursor=0;
      for(const t of triangles)for(const p of [t.a,t.b,t.c]){
        values.set(p,cursor);cursor+=3;
        for(const c of t.color)values[cursor++]=c/255;
        values[cursor++]=t.lit?1:0;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,values,gl.STATIC_DRAW);
      const attributes=[['pos',3,0],['col',3,12],['glow',1,24]].map(([name,size,offset])=>[gl.getAttribLocation(program,name),size,offset]);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,map);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,shadowSize,shadowSize,0,gl.RGBA,gl.UNSIGNED_BYTE,bakeShadows(triangles));
      for(const p of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST);
      for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
      const u=name=>gl.getUniformLocation(program,name),right=u('right'),up=u('up'),eye=u('eye'),zoom=u('zoom'),center=u('center');
      gl.uniform1i(u('heights'),0);
      gl.clearColor(0,0,0,0);
      return {fast:true,dispose,draw(view){
        gl.viewport(0,0,canvas.width,canvas.height);
        gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
        gl.bindTexture(gl.TEXTURE_2D,map);
        for(const [loc,size,offset] of attributes){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,28,offset);}
        gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
        gl.uniform3fv(right,view.right);gl.uniform3fv(up,view.up);gl.uniform3fv(eye,view.eye);
        gl.uniform2f(zoom,view.scale*2/view.w,view.scale*2/view.h);
        gl.uniform2f(center,view.cx*2/view.w-1,1-view.cy*2/view.h);
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES,0,triangles.length*3);
      }};
    }catch(error){dispose();console.warn('Island graphics fallback:',error.message);return null;}
  }

  function project(p,view) {return [view.cx+view.scale*dot(p,view.right),view.cy-view.scale*dot(p,view.up),dot(p,view.eye)];}
  function software(canvas,triangles){
    const ctx=canvas.getContext('2d');
    if(!ctx)return null;
    const drawn=triangles.map(t=>({t,a:[],b:[],c:[],depth:0}));
    return {fast:false,dispose(){},draw(view){
      ctx.setTransform(canvas.width/view.w,0,0,canvas.height/view.h,0,0);
      ctx.clearRect(0,0,view.w,view.h);
      for(const face of drawn){
        face.a=project(face.t.a,view);face.b=project(face.t.b,view);face.c=project(face.t.c,view);
        face.depth=face.a[2]+face.b[2]+face.c[2];
      }
      drawn.sort((a,b)=>a.depth-b.depth);
      ctx.lineWidth=.4;ctx.lineJoin='round';
      for(const f of drawn){
        ctx.beginPath();ctx.moveTo(f.a[0],f.a[1]);ctx.lineTo(f.b[0],f.b[1]);ctx.lineTo(f.c[0],f.c[1]);ctx.closePath();
        ctx.fillStyle=ctx.strokeStyle=f.t.css;ctx.fill();ctx.stroke();
      }
    }};
  }

  // The matte paintings are single landscape views. Mirrored neighbors join
  // edge-to-edge through a full camera turn without a cut or a texture seam.
  function horizon(canvas,slug,theme) {
    const frame=document.createElement('div'),track=document.createElement('div');
    frame.setAttribute('aria-hidden','true');
    frame.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none;background:'+theme.sky+';';
    track.style.cssText='position:absolute;inset:0 auto 0 0;display:flex;will-change:transform;';
    const picture='url("./surface-'+slug+'.webp")';
    for(let i=0;i<3;i++){
      const panel=document.createElement('div');
      panel.style.cssText='flex:0 0 var(--horizon-width);height:100%;background:'+picture+' center / cover no-repeat;';
      if(i===1)panel.style.transform='scaleX(-1)';
      track.append(panel);
    }
    const air=document.createElement('div');
    air.style.cssText='position:absolute;inset:0;background:linear-gradient(180deg,#08172533,transparent 29%,'+theme.sky+'30 65%,#0b182c8f),radial-gradient(ellipse at 50% 62%,'+theme.sky+'55,transparent 68%);';
    frame.append(track,air);canvas.before(frame);
    let panelWidth=1,screenWidth=1;
    return {
      size(w,h){
        screenWidth=w;panelWidth=Math.ceil(Math.max(w,h*2));
        track.style.setProperty('--horizon-width',panelWidth+'px');
      },
      turn(yaw){
        const period=2*panelWidth;
        const travelled=(panelWidth-screenWidth)/2-(yaw+.18)/turn*period;
        const offset=((travelled%period)+period)%period;
        track.style.transform='translate3d('+(-offset).toFixed(2)+'px,0,0)';
      },
      remove(){frame.remove();}
    };
  }

  function mount(canvas,slug,count,onLayout,options={}) {
    const {triangles,sites,theme}=assemble(slug,count);
    const surface=canvas.parentElement,sky=horizon(canvas,slug,theme);
    let renderer;
    try{renderer=hardware(canvas,triangles);}catch{}
    let overlayCanvas;
    if(!renderer){
      try{renderer=software(canvas,triangles);}catch{}
      if(!renderer){
        overlayCanvas=document.createElement('canvas');
        overlayCanvas.setAttribute('aria-hidden','true');
        overlayCanvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
        canvas.after(overlayCanvas);renderer=software(overlayCanvas,triangles);
      }
    }
    const rendered=overlayCanvas||canvas;
    canvas.dataset.renderer=renderer?.fast?'webgl':'canvas';
    let frame=0,last=0,yaw=-.18,dirty=true,dead=false;
    let paused=options.paused??matchMedia('(prefers-reduced-motion: reduce)').matches;
    let view={w:1,h:1,scale:1,cx:0,cy:0,right:[1,0,0],up:[0,1,0],eye:[0,0,1]};
    const head=surface.closest('main')?.querySelector('.planet-head');
    const dock=surface.closest('main')?.querySelector('#island-dock');
    function measure(){
      const host=canvas.getBoundingClientRect(),w=host.width,h=host.height;
      if(!w||!h)return false;
      const headBox=head?.getBoundingClientRect(),dockBox=dock?.getBoundingClientRect();
      const safeTop=headBox?clamp(headBox.bottom-host.top,0,h*.35):0;
      const safeBottom=dockBox?clamp(host.bottom-dockBox.top,0,h*.36):0;
      const safeH=Math.max(h*.45,h-safeTop-safeBottom);
      const scale=Math.min(w/(w<650?14.05:14.65),safeH/(w<650?10.8:10.9));
      const ratio=Math.min(window.devicePixelRatio||1,renderer?.fast?1.8:1.15,Math.sqrt(2400000/(w*h)));
      const targetW=Math.max(1,Math.round(w*ratio)),targetH=Math.max(1,Math.round(h*ratio));
      if(rendered.width!==targetW||rendered.height!==targetH){rendered.width=targetW;rendered.height=targetH;}
      const tilt=w<650?.62:.51;
      view={...view,w,h,scale,cx:w*.5,cy:safeTop+safeH*.5,tilt};
      sky.size(w,h);
      return true;
    }
    function draw(){
      const {w,h,tilt,scale}=view,cs=Math.cos(yaw),sn=Math.sin(yaw),ct=Math.cos(tilt),st=Math.sin(tilt);
      view.right=[cs,0,-sn];view.up=[-sn*st,ct,-cs*st];view.eye=[sn*ct,st,cs*ct];
      sky.turn(yaw);
      const positions=sites.map(s=>{
        const anchor=project([s.x,.064,s.z],view);
        const center=project([s.x,s.height*.46,s.z],view);
        return {x:anchor[0]/w,y:(anchor[1]+Math.min(scale*.48,18))/h,
          modelX:center[0]/w,modelY:center[1]/h,width:2*s.radius*scale/w,height:(s.height+s.radius*.7)*scale/h,
          depth:anchor[2]};
      });
      [...positions].sort((a,b)=>a.depth-b.depth).forEach((e,i)=>e.zIndex=i+1);
      onLayout(positions); renderer?.draw(view);
    }
    function tick(now){
      frame=0;
      if(dead||document.hidden)return;
      const gap=renderer?.fast?32:65;
      if(dirty||(!paused&&now-last>=gap)){
        if(dirty&&!measure())return;
        if(!paused&&last)yaw=(yaw+turn*Math.min(120,now-last)/orbitTime)%turn;
        draw();last=now;dirty=false;
      }
      if(!paused&&renderer)schedule();
    }
    function schedule(){if(!dead&&!frame&&!document.hidden)frame=requestAnimationFrame(tick);}
    function refresh(){dirty=true;schedule();}
    function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;}
    function setPaused(value){
      if(paused===Boolean(value))return;
      paused=Boolean(value);stop();if(!paused||dirty)schedule();
    }
    function visibility(){stop();if(!document.hidden)refresh();}
    function pick(clientX,clientY){
      const rect=canvas.getBoundingClientRect(),px=clientX-rect.left,py=clientY-rect.top;
      if(px<0||px>rect.width||py<0||py>rect.height)return -1;
      let foremost=-Infinity,index=-1;
      for(const t of triangles){
        const a=project(t.a,view),b=project(t.b,view),c=project(t.c,view);
        if(px<Math.min(a[0],b[0],c[0])||px>Math.max(a[0],b[0],c[0])||py<Math.min(a[1],b[1],c[1])||py>Math.max(a[1],b[1],c[1]))continue;
        const dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1],det=dx*ey-dy*ex;
        if(Math.abs(det)<.00001)continue;
        const u=((px-a[0])*ey-(py-a[1])*ex)/det,v=(dx*(py-a[1])-dy*(px-a[0]))/det;
        if(u<0||v<0||u+v>1)continue;
        const depth=a[2]+(b[2]-a[2])*u+(c[2]-a[2])*v;
        if(depth>foremost){foremost=depth;index=t.id;}
      }
      return index;
    }
    const observer=new ResizeObserver(refresh);observer.observe(canvas);if(head)observer.observe(head);if(dock)observer.observe(dock);
    document.addEventListener('visibilitychange',visibility);
    if(measure()){draw();dirty=false;}
    if(!paused&&renderer)schedule();
    return {setPaused,pick,destroy(){
      dead=true;stop();observer.disconnect();renderer?.dispose();sky.remove();overlayCanvas?.remove();
      document.removeEventListener('visibilitychange',visibility);
    }};
  }
  window.PlanetScene={mount};
})();
