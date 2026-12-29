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
  function doorway(door,colors,id,slug) {
    const {x,z,width:w,height:h,bottom:y}=door,faces=[];
    const [wood,panels,metal,glass]=colors;
    function rect(left,bottom,right,top,depth,color,leaf,extra={}) {
      faces.push({points:[[left,bottom,depth],[right,bottom,depth],[right,top,depth],[left,top,depth]],color,leaf,...extra});
    }
    rect(x-w/2-.008,y-.008,x+w/2+.008,y+h+.01,z-.017,glass,null,{room:id,emissive:true});
    for(const side of [-1,1]) {
      const edge=x+side*w*.5,mid=x+side*w*.25,left=mid-w*.245,right=mid+w*.245;
      const leaf={x:edge,z,group:-side*(id+1)};
      const timber=slug==='mechanics'||slug==='experiments';
      rect(left,y,right,y+h,z,wood,leaf,{pattern:timber?2:0});
      rect(left,y,right,y+h,z-.018,wood,leaf);
      for(const xx of [left,right]) {
        faces.push({points:[[xx,y,z-.018],[xx,y,z],[xx,y+h,z],[xx,y+h,z-.018]],color:panels,leaf});
      }
      // Local U runs from the hinged edge to the centre seam on either leaf.
      // Keep all inlays on their own moving panel, including the split solar disc.
      function inlay(coords,depth,color,finish=0,pattern=0) {
        const points=coords.map(([u,v])=>[edge-side*w*(.006+.487*u),y+h*v,z+depth]);
        const winding=points.reduce((sum,a,i)=>{
          const b=points[(i+1)%points.length];
          return sum+a[0]*b[1]-a[1]*b[0];
        },0);
        faces.push({points:winding<0?points.reverse():points,color,leaf,finish,pattern});
      }
      function bar(u,v,uu,vv,depth,color,finish=0,pattern=0) {
        inlay([[u,v],[uu,v],[uu,vv],[u,vv]],depth,color,finish,pattern);
      }
      function circle(u,v,r,depth,color,finish) {
        const vertical=r*w*.487/h;
        const points=Array.from({length:12},(_,i)=>{
          const angle=i*turn/12;
          return [u+r*Math.cos(angle),v+vertical*Math.sin(angle)];
        });
        inlay(points,depth,color,finish);
      }
      function diamond(u,v,ru,rv,depth,color,finish) {
        inlay([[u-ru,v],[u,v-rv],[u+ru,v],[u,v+rv]],depth,color,finish);
      }
      if(slug==='mechanics') {
        for(let i=0;i<4;i++)bar(.02+i*.245,.065,.245+i*.245,.965,.003,
          ['#976345','#ae7752','#805339','#a56c49'][i],0,2);
        for(const v of [.22,.82]) {
          inlay([[.025,v-.035],[.50,v-.022],[.68,v],[.50,v+.022],[.025,v+.035]],.008,'#433c3a',2);
          for(const u of [.13,.40])circle(u,v,.025,.010,metal,2);
        }
        diamond(.53,.64,.265,.105,.006,'#513b35',0);
        diamond(.53,.64,.190,.076,.010,'#ffcd83',1);
      } else if(slug==='physics') {
        bar(.04,.06,.97,.95,.003,'#a9743e',2,4);
        for(const v of [.13,.25,.82]) {
          bar(.04,v,.97,v+.05,.006,'#297e84',0);
          bar(.04,v+.05,.97,v+.062,.008,metal,2);
        }
        for(const [radius,color,depth] of [[.67,'#3c8889',.008],[.54,metal,.010],[.36,'#de8650',.012]]) {
          const arc=Array.from({length:11},(_,i)=>{
            const a=Math.PI*.5+Math.PI*i/10;
            return [.985+radius*Math.cos(a),.59+radius*w*.487/h*Math.sin(a)];
          });
          inlay(arc,depth,color,2);
        }
      } else if(slug==='integrated-2') {
        bar(.07,.09,.93,.93,.003,metal,2);
        bar(.11,.115,.89,.90,.005,'#667777');
        circle(.49,.66,.375,.008,'#f0c686',2);
        circle(.49,.66,.292,.010,'#276e7d',1);
        circle(.49,.66,.225,.012,'#80ddcf',1);
        for(let i=0;i<6;i++){
          const a=i*turn/6;
          circle(.49+.336*Math.cos(a),.66+.336*w*.487/h*Math.sin(a),.024,.015,'#946d4f',2);
        }
        for(const v of [.185,.24,.295])bar(.22,v,.76,v+.018,.009,'#e0b187',2);
      } else if(slug==='em-quantum') {
        const pane=(low,shoulder,peak,half,depth,color,finish)=>
          inlay([[.50-half,low],[.50+half,low],[.50+half,shoulder],[.50,peak],[.50-half,shoulder]],depth,color,finish);
        pane(.27,.74,.95,.40,.004,metal,2);
        pane(.31,.72,.90,.33,.007,'#53799e',1);
        diamond(.50,.61,.32,.25,.009,'#b4a0e8',1);
        diamond(.50,.62,.20,.19,.012,'#78dacd',1);
        diamond(.50,.62,.07,.09,.014,'#dbf7e8',1);
        inlay([[.12,.12],[.50,.23],[.88,.12],[.50,.175]],.007,metal,2);
      } else if(slug==='experiments') {
        const arch=[[.12,.30],[.88,.30],[.88,.74],[.80,.83],[.62,.89],[.38,.89],[.20,.83],[.12,.74]];
        inlay(arch,.005,'#80bdb0',1);
        bar(.475,.30,.525,.89,.009,metal,2);
        for(const v of [.46,.64])bar(.12,v,.88,v+.023,.009,'#467568',2);
        for(const sign of [-1,1])inlay([[.50,.68],[.50+sign*.24,.80],[.50+sign*.27,.80],[.50,.71]],.011,'#467568',2);
        bar(.12,.12,.88,.24,.007,panels,0,2);
        diamond(.50,.18,.22,.039,.010,'#bbcd8b',0);
      } else {
        bar(.075,.09,.925,.93,.003,metal,2);
        bar(.12,.116,.88,.901,.005,'#344a66');
        circle(.5,.65,.382,.007,metal,2);
        circle(.5,.65,.316,.010,'#346281',1);
        for(let i=0;i<4;i++){
          const a=i*turn/4, axis=[Math.cos(a),Math.sin(a)], ratio=w*.487/h;
          const tip=[.5+axis[0]*.29,.65+axis[1]*.29*ratio];
          inlay([[.5-axis[1]*.062,.65+axis[0]*.062*ratio],tip,[.5+axis[1]*.062,.65-axis[0]*.062*ratio]],
            .012,i%2?'#bbdfdb':'#ffe193',2);
        }
        for(const v of [.22,.31])bar(.23,v,.77,v+.016,.008,metal,2);
      }
      bar(.025,.035,.97,.060,.009,metal,2);
      bar(.814,.355,.891,.475,.013,metal,2);
      circle(.85,.415,.058,.018,timber?'#674837':'#f4cb89',2);
    }
    return faces;
  }

  function assemble(slug,count) {
    const site=window.IslandTerrain.make(slug,count),triangles=[];
    function addMesh(faces,id,offset=[0,0,0],yaw=0) {
      const cs=Math.cos(yaw),sn=Math.sin(yaw);
      const place=([x,y,z])=>[cs*x+sn*z+offset[0],y+offset[1],cs*z-sn*x+offset[2]];
      for(const face of faces){
        const points=face.points.map(place);
        const pin=face.leaf&&place([face.leaf.x,0,face.leaf.z]);
        const leaf=pin&&{x:pin[0],z:pin[2],group:face.leaf.group};
        const base=parseInt(face.color.slice(1),16);
        const rgb=[base>>16,(base>>8)&255,base&255];
        for(let i=1;i<points.length-1;i++){
          const a=points[0],b=points[i],c=points[i+1];
          const n=cross(sub(b,a),sub(c,a)),length=Math.hypot(...n);
          if(length<.000001)continue;
          const lambert=dot(n,light)/length,up=n[1]/length;
          const direct=face.emissive?1:.65+.41*Math.max(0,lambert)+.065*Math.max(0,up);
          const color=rgb.map(channel=>Math.min(255,Math.round(channel*direct)));
          const finish=face.finish||0,pattern=face.pattern||0;
          triangles.push({a,b,c,id,color,leaf,room:face.room,lit:!!face.emissive,finish,
            layer:leaf?(face.points[0][2]+face.points[i][2]+face.points[i+1][2])/3-face.leaf.z:0,
            normal:finish||pattern?n.map(v=>v/length):null,pattern,css:'rgb('+color.join(',')+')'});
        }
      }
    }
    addMesh(site.faces,-1);
    site.sites.forEach((plot,i)=>{
      const model=window.PlanetBuildings.make(slug,i);
      plot.height=model.height;plot.radius=model.radius;
      const offset=[plot.x,.083,plot.z];
      // Turn the fronts toward the square, leaving a clear view of the side wings.
      plot.yaw=[.36,.22,-.40,-.25][i];
      addMesh(model.faces,i,offset,plot.yaw);
      const d=model.door || {x:0,z:.99,bottom:.16,width:.66,height:.75};
      addMesh(doorway(d,thresholds[slug],i,slug),i,offset,plot.yaw);
      const cs=Math.cos(plot.yaw),sn=Math.sin(plot.yaw);
      plot.door={...d,x:plot.x+cs*d.x+sn*d.z,bottom:d.bottom+offset[1],z:plot.z+cs*d.z-sn*d.x};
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

  let craftImage;
  function hardware(canvas,triangles,repaint) {
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,premultipliedAlpha:true});
    if(!gl)return null;
    const program=gl.createProgram(),buffer=gl.createBuffer(),map=gl.createTexture(),roomTexture=gl.createTexture();
    const craftTexture=gl.createTexture();
    function dispose(){
      craftImage?.removeEventListener('load',uploadCraft);
      gl.deleteTexture(craftTexture);gl.deleteTexture(roomTexture);gl.deleteTexture(map);gl.deleteBuffer(buffer);gl.deleteProgram(program);
    }
    function uploadCraft(event){
      gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,craftTexture);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,craftImage);
      gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      if(event)repaint();
    }
    try {
      function shader(type,text) {
        const s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s);
        if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const reason=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error(reason);}
        gl.attachShader(program,s);gl.deleteShader(s);
      }
      shader(gl.VERTEX_SHADER,`
        attribute vec3 pos,col,hinge,normal; attribute float surface,portal,pattern;
        uniform vec3 right,up,eye,aim; uniform vec2 zoom,center,depthMap;
        uniform float invDistance,selected,angle;
        varying mediump vec3 paint; varying highp vec3 solar;
        varying mediump float emissive,room; varying mediump vec3 craft;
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
          paint=col;emissive=surface<0. ? 1. : 0.;
          craft=vec3(0.,0.,pattern);
          if(pattern>.5){
            vec3 tangent=abs(normal.y)>.995 ? vec3(1.,0.,0.) : normalize(vec3(normal.z,0.,-normal.x));
            craft.xy=vec2(dot(pos,tangent),-dot(pos,cross(normal,tangent)))/1.36;
          }
          // Only glazed and polished faces catch the sky and the warm key light.
          if(surface>.5){
            vec3 incident=normalize(eye-invDistance*delta);
            vec3 n=normal*sign(dot(normal,incident)+.0001);
            float rim=pow(1.-clamp(dot(n,incident),0.,1.),3.);
            vec3 reflected=reflect(-incident,n);
            float shine=pow(max(dot(reflected,normalize(vec3(-.46,.84,.29))),0.),20.);
            if(surface<1.5){
              float sky=smoothstep(-.18,.80,reflected.y);
              paint=mix(col,vec3(.77,.90,1.),.055+.14*sky+.13*rim)+.24*shine;
            }else{
              paint=col*(.96+.10*rim)+vec3(1.,.84,.55)*(.045*rim+.43*shine);
            }
          }
          solar=vec3(.5+(pos.x+pos.y*${lightX.toFixed(6)})/${shadowSpan}.,
                     .5+(pos.z+pos.y*(${lightZ.toFixed(6)}))/${shadowSpan}.,pos.y+.085);
        }`);
      shader(gl.FRAGMENT_SHADER,`
        precision highp float;
        uniform sampler2D heights,interior,painterly;
        uniform vec2 pixels,cover;
        uniform float hasRoom;
        varying mediump vec3 paint; varying highp vec3 solar;
        varying mediump float emissive,room; varying mediump vec3 craft;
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
          float relief=1.;
          if(craft.z>.5){
            vec4 tile=texture2D(painterly,craft.xy);
            float tone=craft.z<1.5?tile.r:craft.z<2.5?tile.g:craft.z<3.5?tile.b:tile.a;
            relief=.61+.78*tone;
          }
          gl_FragColor=vec4(paint*relief*mix(vec3(1.),vec3(.68,.73,.80),s*(1.-emissive)),1.);
        }`);
      gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      const stride=15, values=new Float32Array(triangles.length*3*stride);
      let cursor=0;
      for(const t of triangles)for(const p of [t.a,t.b,t.c]){
        values.set(p,cursor);cursor+=3;
        for(const c of t.color)values[cursor++]=c/255;
        values[cursor++]=t.lit?-1:t.finish;
        values[cursor++]=t.leaf?.x??0;values[cursor++]=t.leaf?.z??0;
        values[cursor++]=t.leaf?.group??0;values[cursor++]=t.room===undefined?0:t.room+1;
        if(t.normal)values.set(t.normal,cursor);
        cursor+=3;
        values[cursor++]=t.pattern;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,values,gl.STATIC_DRAW);
      const attributes=[['pos',3,0],['col',3,12],['surface',1,24],['hinge',3,28],['portal',1,40],['normal',3,44],['pattern',1,56]].map(([name,size,offset])=>[gl.getAttribLocation(program,name),size,offset]);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,map);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,shadowSize,shadowSize,0,gl.RGBA,gl.UNSIGNED_BYTE,bakeShadows(triangles));
      for(const p of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST);
      for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
      const u=name=>gl.getUniformLocation(program,name),right=u('right'),up=u('up'),eye=u('eye'),zoom=u('zoom'),center=u('center');
      const aim=u('aim'),invDistance=u('invDistance'),depthMap=u('depthMap'),selected=u('selected'),angle=u('angle');
      const pixels=u('pixels'),cover=u('cover'),hasRoom=u('hasRoom');
      gl.uniform1i(u('heights'),0);
      gl.uniform1i(u('interior'),1);
      gl.uniform1i(u('painterly'),2);
      gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,craftTexture);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,128,128,128]));
      if(!craftImage){
        craftImage=new Image();
        craftImage.src=new URL('facade-craft.png',document.baseURI).href;
      }
      if(craftImage.complete&&craftImage.naturalWidth)uploadCraft();
      else craftImage.addEventListener('load',uploadCraft,{once:true});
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
  // Mouse picking shares the rendered triangles. Partition the fixed village once
  // so moving across a roof doesn't project every tree and every other building.
  function pickCells(triangles){
    const cells=new Map();
    for(const t of triangles){
      const key=Math.floor((t.a[0]+t.b[0]+t.c[0])/4.5)+','+Math.floor((t.a[2]+t.b[2]+t.c[2])/4.5);
      let cell=cells.get(key);
      if(!cell){
        cell={min:t.a.slice(),max:t.a.slice(),faces:[]};
        cells.set(key,cell);
      }
      cell.faces.push(t);
      for(const p of [t.a,t.b,t.c])for(let i=0;i<3;i++){
        cell.min[i]=Math.min(cell.min[i],p[i]);
        cell.max[i]=Math.max(cell.max[i],p[i]);
      }
    }
    return Array.from(cells.values(),({min,max,faces})=>({
      center:min.map((v,i)=>(max[i]+v)/2),radius:min.map((v,i)=>(max[i]-v)/2),faces
    }));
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
            face.depth=100+face.t.layer;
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
    const cells=pickCells(triangles);
    const surface=canvas.parentElement,sky=horizon(canvas,slug,theme);
    let renderer;
    try{renderer=hardware(canvas,triangles,()=>{dirty=true;schedule();});}catch{}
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
      const scale=Math.min(w/(w<650?13.35:13.75),safeH/(w<650?10.1:9.4));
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
        const heading=Math.atan2(Math.sin(yaw-plot.yaw),Math.cos(yaw-plot.yaw));
        angle=plot.yaw+heading*(1-ease(0,.51));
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
      const uPos=(px-view.cx)/view.scale,vPos=(view.cy-py)/view.scale;
      const absRight=view.right.map(Math.abs),absUp=view.up.map(Math.abs);
      let foremost=-Infinity,index=-1;
      for(const cell of cells){
        if(Math.abs(uPos-dot(cell.center,view.right))>dot(cell.radius,absRight)||
           Math.abs(vPos-dot(cell.center,view.up))>dot(cell.radius,absUp))continue;
        for(const t of cell.faces){
          const a=project(t.a,view),b=project(t.b,view),c=project(t.c,view);
          if(px<Math.min(a[0],b[0],c[0])||px>Math.max(a[0],b[0],c[0])||py<Math.min(a[1],b[1],c[1])||py>Math.max(a[1],b[1],c[1]))continue;
          const dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1],det=dx*ey-dy*ex;
          if(Math.abs(det)<.00001)continue;
          const u=((px-a[0])*ey-(py-a[1])*ex)/det,v=(dx*(py-a[1])-dy*(px-a[0]))/det;
          if(u<0||v<0||u+v>1)continue;
          const depth=a[2]+(b[2]-a[2])*u+(c[2]-a[2])*v;
          if(depth>foremost){foremost=depth;index=t.id;}
        }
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
