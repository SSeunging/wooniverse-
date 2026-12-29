/* The camera, every mesh and all building markers use the same world space. */
(() => {
  'use strict';
  const turn = 2 * Math.PI, orbitTime = 154000;
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const sub=(a,b)=>a.map((v,i)=>v-b[i]);
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const light=[-.46,.84,.29];
  const thresholds = {
    'integrated-1':['#364a6b','#526f8d','#ddc38d','#a6eafa'],
    'integrated-2':['#986b65','#c79383','#edd4a4','#a5f2da'],
    physics:['#62503c','#93723e','#f6cf70','#67d9bd'],
    mechanics:['#694a38','#966843','#dbb981','#ffdc95'],
    'em-quantum':['#504867','#806693','#e3c6f0','#86eedb'],
    experiments:['#37584d','#54816a','#dabd7f','#d6f29d']
  };

  // The panels, their inlay and the handles pivot as one piece on each jamb.
  function doorway(door,colors,id) {
    const {x,z,width:w,height:h,bottom:y}=door,faces=[];
    const [wood,panels,metal,glass]=colors;
    function rect(left,bottom,right,top,depth,color,leaf,extra={}) {
      faces.push({points:[[left,bottom,depth],[right,bottom,depth],[right,top,depth],[left,top,depth]],color,leaf,...extra});
    }
    rect(x-w/2-.008,y-.008,x+w/2+.008,y+h+.01,z-.017,glass,null,{room:id,emissive:true});
    for(const side of [-1,1]) {
      const edge=x+side*w*.5,mid=x+side*w*.25,left=mid-w*.245,right=mid+w*.245;
      const leaf={x:edge,z,group:-side*(id+1)};
      rect(left,y,right,y+h,z,wood,leaf);
      rect(left,y,right,y+h,z-.018,wood,leaf);
      for(const xx of [left,right]) {
        faces.push({points:[[xx,y,z-.018],[xx,y,z],[xx,y+h,z],[xx,y+h,z-.018]],color:panels,leaf});
      }
      for(const [low,high] of [[.09,.39],[.45,.92]]) {
        rect(left+w*.032,y+h*low,right-w*.032,y+h*high,z+.003,metal,leaf);
        rect(left+w*.046,y+h*low+.012,right-w*.046,y+h*high-.012,z+.005,panels,leaf);
      }
      const line=y+h*.72,spread=w*.10;
      faces.push({points:[[mid-spread,line,z+.008],[mid,line-h*.13,z+.008],
        [mid+spread,line,z+.008],[mid,line+h*.13,z+.008]],color:glass,leaf,emissive:true});
      const handle=x+side*w*.066;
      rect(handle-w*.017,y+h*.36,handle+w*.017,y+h*.54,z+.018,metal,leaf);
      rect(left,y+h*.031,right,y+h*.068,z+.009,metal,leaf);
    }
    return faces;
  }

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
          const leaf=face.leaf&&{x:face.leaf.x+offset[0],z:face.leaf.z+offset[2],group:face.leaf.group};
          triangles.push({a,b,c,id,color,leaf,room:face.room,lit:!!face.emissive,css:'rgb('+color.join(',')+')'});
        }
      }
    }
    addMesh(site.faces,-1);
    site.sites.forEach((plot,i)=>{
      const model=window.PlanetBuildings.make(slug,i);
      plot.height=model.height;plot.radius=model.radius;
      const offset=[plot.x,.083,plot.z];
      addMesh(model.faces,i,offset);
      const d=model.door || {x:0,z:.99,bottom:.16,width:.66,height:.75};
      addMesh(doorway(d,thresholds[slug],i),i,offset);
      plot.door={...d,x:d.x+plot.x,bottom:d.bottom+offset[1],z:d.z+plot.z};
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
    const program=gl.createProgram(),buffer=gl.createBuffer(),map=gl.createTexture(),roomTexture=gl.createTexture();
    function dispose(){gl.deleteTexture(roomTexture);gl.deleteTexture(map);gl.deleteBuffer(buffer);gl.deleteProgram(program);}
    try {
      function shader(type,text) {
        const s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s);
        if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const reason=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error(reason);}
        gl.attachShader(program,s);gl.deleteShader(s);
      }
      shader(gl.VERTEX_SHADER,`
        attribute vec3 pos,col,hinge; attribute float glow,portal;
        uniform vec3 right,up,eye,aim; uniform vec2 zoom,center,depthMap;
        uniform float invDistance,selected,angle;
        varying mediump vec3 paint; varying highp vec3 solar;
        varying mediump float emissive,room;
        void main(){
          vec3 world=pos;
          if(hinge.z!=0. && abs(hinge.z)==selected){
            float s=sin(angle)*sign(hinge.z),c=cos(angle);vec2 dxz=pos.xz-hinge.xy;
            world.xz=hinge.xy+vec2(c*dxz.x-s*dxz.y,s*dxz.x+c*dxz.y);
          }
          vec3 delta=world-aim;
          vec2 uv=vec2(dot(delta,right),dot(delta,up));
          float d=dot(delta,eye),w=1.-d*invDistance;
          gl_Position=vec4(center*w+uv*zoom,depthMap.y-depthMap.x*d,w);
          room=portal==selected && selected>0. ? 1. : 0.;
          paint=col;emissive=glow;
          solar=vec3(.5+(pos.x+pos.y*${lightX.toFixed(6)})/${shadowSpan}.,
                     .5+(pos.z+pos.y*(${lightZ.toFixed(6)}))/${shadowSpan}.,pos.y+.085);
        }`);
      shader(gl.FRAGMENT_SHADER,`
        precision highp float;
        uniform sampler2D heights,interior;
        uniform vec2 pixels,cover;
        uniform float hasRoom;
        varying mediump vec3 paint; varying highp vec3 solar;
        varying mediump float emissive,room;
        float shade(vec2 uv){
          vec2 t=texture2D(heights,uv).rg;
          float terrain=(t.x*65280.+t.y*255.)*16./65535.-8.;
          return smoothstep(.015,.095,terrain-solar.z);
        }
        void main(){
          if(room>.5 && hasRoom>.5){
            vec2 screen=gl_FragCoord.xy/pixels;
            vec2 uv=(vec2(screen.x,1.-screen.y)-.5)*cover+.5;
            gl_FragColor=vec4(texture2D(interior,uv).rgb,1.);
            return;
          }
          vec2 d=vec2(.57/${shadowSize}.,0.);
          float s=.25*(shade(solar.xy+d)+shade(solar.xy-d)+shade(solar.xy+d.yx)+shade(solar.xy-d.yx));
          gl_FragColor=vec4(paint*mix(vec3(1.),vec3(.68,.73,.80),s*(1.-emissive)),1.);
        }`);
      gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      const stride=11, values=new Float32Array(triangles.length*3*stride);
      let cursor=0;
      for(const t of triangles)for(const p of [t.a,t.b,t.c]){
        values.set(p,cursor);cursor+=3;
        for(const c of t.color)values[cursor++]=c/255;
        values[cursor++]=t.lit?1:0;
        values[cursor++]=t.leaf?.x??0;values[cursor++]=t.leaf?.z??0;
        values[cursor++]=t.leaf?.group??0;values[cursor++]=t.room===undefined?0:t.room+1;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,values,gl.STATIC_DRAW);
      const attributes=[['pos',3,0],['col',3,12],['glow',1,24],['hinge',3,28],['portal',1,40]].map(([name,size,offset])=>[gl.getAttribLocation(program,name),size,offset]);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,map);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,shadowSize,shadowSize,0,gl.RGBA,gl.UNSIGNED_BYTE,bakeShadows(triangles));
      for(const p of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST);
      for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
      const u=name=>gl.getUniformLocation(program,name),right=u('right'),up=u('up'),eye=u('eye'),zoom=u('zoom'),center=u('center');
      const aim=u('aim'),invDistance=u('invDistance'),depthMap=u('depthMap'),selected=u('selected'),angle=u('angle');
      const pixels=u('pixels'),cover=u('cover'),hasRoom=u('hasRoom');
      gl.uniform1i(u('heights'),0);
      gl.uniform1i(u('interior'),1);
      gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,roomTexture);
      for(const p of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);
      for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,209,145,255]));
      gl.clearColor(0,0,0,0);
      let imageReady=false;
      return {fast:true,dispose,setRoom(img){
        if(!img){imageReady=false;return;}
        gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,roomTexture);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
        imageReady=true;
      },draw(view){
        gl.viewport(0,0,canvas.width,canvas.height);
        gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
        gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,roomTexture);
        gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,map);
        for(const [loc,size,offset] of attributes){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,stride*4,offset);}
        gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
        gl.uniform3fv(right,view.right);gl.uniform3fv(up,view.up);gl.uniform3fv(eye,view.eye);
        gl.uniform2f(zoom,view.scale*2/view.w,view.scale*2/view.h);
        gl.uniform2f(center,view.cx*2/view.w-1,1-view.cy*2/view.h);
        gl.uniform3fv(aim,view.aim);gl.uniform1f(invDistance,view.invDistance);
        gl.uniform2fv(depthMap,view.depthMap);gl.uniform1f(selected,view.selected);
        gl.uniform1f(angle,view.swing);gl.uniform2f(pixels,canvas.width,canvas.height);
        gl.uniform2fv(cover,view.cover);gl.uniform1f(hasRoom,imageReady?1:0);
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES,0,triangles.length*3);
      }};
    }catch(error){dispose();console.warn('Island graphics fallback:',error.message);return null;}
  }

  function project(p,view) {
    const delta=view.selected?sub(p,view.aim):p,depth=dot(delta,view.eye);
    const scale=view.scale/(1-depth*view.invDistance);
    return [view.cx+scale*dot(delta,view.right),view.cy-scale*dot(delta,view.up),depth];
  }
  function moveLeaf(p,leaf,view) {
    if(!leaf||Math.abs(leaf.group)!==view.selected||!view.swing)return p;
    const s=Math.sin(view.swing)*Math.sign(leaf.group),c=Math.cos(view.swing),dx=p[0]-leaf.x,dz=p[2]-leaf.z;
    return [leaf.x+c*dx-s*dz,p[1],leaf.z+s*dx+c*dz];
  }
  function visiblePolygon(points,view) {
    const depths=points.map(p=>dot(sub(p,view.aim),view.eye));
    if(depths.every(d=>d<=view.nearDepth))return points;
    const clipped=[];
    for(let i=0;i<points.length;i++){
      const j=(i+1)%points.length,a=depths[i],b=depths[j];
      if(a<=view.nearDepth)clipped.push(points[i]);
      if((a<=view.nearDepth)!==(b<=view.nearDepth)){
        const t=(view.nearDepth-a)/(b-a);
        clipped.push(points[i].map((v,k)=>v+(points[j][k]-v)*t));
      }
    }
    return clipped;
  }
  function software(canvas,triangles){
    const ctx=canvas.getContext('2d');
    if(!ctx)return null;
    let roomImage;
    const drawn=triangles.map(t=>({t,points:[],depth:0}));
    return {fast:false,dispose(){},setRoom(img){roomImage=img;},draw(view){
      ctx.setTransform(canvas.width/view.w,0,0,canvas.height/view.h,0,0);
      ctx.clearRect(0,0,view.w,view.h);
      for(const face of drawn){
        const {a,b,c,leaf}=face.t;
        const points=view.selected?visiblePolygon([a,b,c].map(p=>moveLeaf(p,leaf,view)),view):[a,b,c];
        face.points=points.map(p=>project(p,view));
        face.depth=face.points.reduce((sum,p)=>sum+p[2],0)/(points.length||1);
        // In the frontal close-up the thin inlay and door panels are coplanar
        // to within millimetres. A painter sorted by triangle centroid can
        // otherwise paint half a back panel over the hardware. Once the
        // doorstep is in front of the camera, paint that portal's own strata
        // from the recess to the handles in their local front-to-back order.
        if(view.frontal){
          if(face.t.room===view.selected-1)face.depth=90;
          if(leaf&&Math.abs(leaf.group)===view.selected)
            face.depth=100+(a[2]+b[2]+c[2])/3-leaf.z;
        }
      }
      drawn.sort((a,b)=>a.depth-b.depth);
      ctx.lineWidth=.4;ctx.lineJoin='round';
      for(const f of drawn){
        const pts=f.points;
        if(pts.length<3||pts.every(p=>p[0]<0)||pts.every(p=>p[0]>view.w)||pts.every(p=>p[1]<0)||pts.every(p=>p[1]>view.h))continue;
        ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);
        for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);
        ctx.closePath();
        if(view.selected&&f.t.room===view.selected-1&&roomImage){
          const w=view.w/view.cover[0],h=view.h/view.cover[1];
          ctx.save();ctx.clip();ctx.drawImage(roomImage,(view.w-w)/2,(view.h-h)/2,w,h);ctx.restore();
        }else{
          ctx.fillStyle=ctx.strokeStyle=f.t.css;ctx.fill();ctx.stroke();
        }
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
    let frame=0,last=0,yaw=-.18,dirty=true,turned=false,dead=false,passage=null,roomImage=null;
    let paused=options.paused??matchMedia('(prefers-reduced-motion: reduce)').matches;
    let view={w:1,h:1,scale:1,cx:0,cy:0,orbitCy:0,orbitScale:1,orbitTilt:.5,
      right:[1,0,0],up:[0,1,0],eye:[0,0,1],aim:[0,0,0],invDistance:0,depthMap:[1/16,0],
      selected:0,swing:0,cover:[1,1]};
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
      view={...view,w,h,orbitScale:scale,cx:w*.5,orbitCy:safeTop+safeH*.5,orbitTilt:tilt};
      sky.size(w,h);
      return true;
    }
    function draw(p=0){
      const {w,h,orbitScale,orbitTilt,orbitCy}=view;
      let angle=yaw,tilt=orbitTilt;
      view.scale=orbitScale;view.cy=orbitCy;view.aim=[0,0,0];view.invDistance=0;
      view.swing=0;view.selected=0;view.depthMap=[1/16,0];view.frontal=false;
      if(passage){
        const {index}=passage,plot=sites[index],d=plot.door;
        const ease=(from,to)=>{
          const t=clamp((p-from)/(to-from),0,1);
          return t*t*(3-2*t);
        };
        // Bank around the roofs first, then descend to the visitor's eye line.
        // Moving the target as well as the camera keeps an off-centre hall in sight.
        const heading=Math.atan2(Math.sin(yaw),Math.cos(yaw));
        angle=heading*(1-ease(0,.51));
        tilt=orbitTilt*(1-ease(.21,.63))+.025*ease(.21,.63);
        tilt+=.19*Math.sin(Math.PI*ease(0,.46));
        const focus=ease(0,.56),floor=d.bottom+d.height*.51;
        view.aim=[d.x*focus,(floor+.31*(1-ease(.21,.58)))*focus,d.z*focus];
        view.cy=orbitCy+(h*.5-orbitCy)*ease(0,.35);
        const focal=Math.min(h*.91,w*1.18);
        const fullBuilding=Math.max(focal*plot.height/(h*.68),focal*plot.radius*2/(w*.82));
        const atSteps=Math.max(focal*d.height/(h*.58),focal*d.width/(w*.66));
        const atSill=Math.min(focal*d.height/(h*1.1),focal*d.width/(w*1.1));
        const zoom=(a,b,t)=>a*Math.pow(b/a,t);
        let distance=zoom(focal/orbitScale,fullBuilding,ease(0,.46));
        distance=zoom(distance,atSteps,ease(.32,.66));
        distance=zoom(distance,atSill,ease(.71,.875));
        distance=zoom(distance,.046,ease(.875,1));
        view.scale=focal/distance;
        view.invDistance=ease(0,.42)/distance;
        view.selected=index+1;view.swing=1.49*ease(.53,.79);view.frontal=p>=.51;
        // GL clips triangles that straddle the eye instead of drawing their
        // back faces across the screen as the camera passes the open leaves.
        const q=view.invDistance,near=Math.min(16,q?1/q-.023:16),far=22;
        const nearW=1-q*near,farW=1+q*far,a=(nearW+farW)/(near+far);
        view.nearDepth=near;view.depthMap=[a,a*near-nearW];
        const aspect=roomImage?.naturalWidth/roomImage?.naturalHeight||1;
        const ratio=w/h/aspect;
        view.cover=[Math.min(1,ratio),Math.min(1,1/ratio)];
      }
      const cs=Math.cos(angle),sn=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt);
      view.right=[cs,0,-sn];view.up=[-sn*st,ct,-cs*st];view.eye=[sn*ct,st,cs*ct];
      sky.turn(angle);
      if(passage){renderer?.draw(view);return;}
      const scale=view.scale;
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
      if(passage?.done)return;
      const gap=renderer?.fast?32:passage?42:65;
      if(dirty||turned||((passage||!paused)&&now-last>=gap)){
        if(dirty&&!measure())return;
        turned=false;
        if(passage){
          const current=passage,p=clamp((now-current.started)/2500,0,1);
          draw(p);last=now;dirty=false;
          if(p>=.872&&!current.crossed){current.crossed=true;current.onThreshold?.();}
          if(p>=1&&passage===current)current.finish();
        }else{
          if(!paused&&last)yaw=(yaw+turn*Math.min(120,now-last)/orbitTime)%turn;
          draw();last=now;dirty=false;
        }
      }
      if(passage?!passage.done:!paused&&renderer)schedule();
    }
    function schedule(){if(!dead&&!frame&&!document.hidden)frame=requestAnimationFrame(tick);}
    function refresh(){dirty=true;schedule();}
    function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;}
    function setPaused(value){
      if(paused===Boolean(value))return;
      paused=Boolean(value);if(passage)return;
      stop();if(!paused||dirty||turned)schedule();
    }
    function turnBy(radians){
      if(dead||passage||!renderer)return;
      yaw=(yaw+radians)%turn;
      turned=true;schedule();
    }
    function visibility(){
      stop();
      if(document.hidden&&passage&&!passage.done)passage.hiddenAt=performance.now();
      if(!document.hidden){
        if(passage?.hiddenAt){passage.started+=performance.now()-passage.hiddenAt;passage.hiddenAt=0;}
        refresh();
      }
    }
    function resetView(){
      if(!passage||dead)return;
      passage=null;stop();refresh();
    }
    function enter(index,{onFinish,onThreshold,roomImageUrl}={}){
      if(dead||passage||!sites[index]||!renderer)return null;
      const source=roomImageUrl || new URL('./interior-'+slug+'.webp',document.baseURI).href;
      if(!roomImage || roomImage.src!==source){
        if(roomImage)roomImage.onload=null;
        renderer.setRoom(null);
        const next=new Image();
        roomImage=next;
        next.onload=()=>{if(!dead&&roomImage===next)renderer.setRoom(next);};
        next.onerror=()=>{if(roomImage===next)roomImage=null;};
        next.src=source;
      }
      stop();
      const current={index,started:performance.now(),crossed:false,done:false,onThreshold,finish(){
        if(dead||passage!==current||current.done)return;
        current.done=true;stop();onFinish?.();
      }};
      passage=current;refresh();
      return {finish:current.finish,cancel(){if(passage===current)resetView();}};
    }
    function pick(clientX,clientY){
      if(passage)return -1;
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
    return {setPaused,turnBy,pick,enter,resetView,destroy(){
      dead=true;stop();observer.disconnect();renderer?.dispose();sky.remove();overlayCanvas?.remove();
      if(roomImage)roomImage.onload=null;
      document.removeEventListener('visibilitychange',visibility);
    }};
  }
  window.PlanetScene={mount};
})();
