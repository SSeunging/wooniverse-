import * as T from './three.module.js';

const turn = Math.PI * 2;
const eccentricity = .28;
const semimajorAxis = 5.0;
const minorFactor = Math.sqrt(1 - eccentricity * eccentricity);
const period = 25; // One model orbit lasts 25 seconds on screen.
const bodies = [
  {share:-1/3, radius:.91, track:0x8adaff, base:[.07,.32,.67], mid:[.29,.73,1], hot:[.96,.995,1], seed:2.8},
  {share: 2/3, radius:.60, track:0xffbb72, base:[.68,.13,.035], mid:[1,.54,.14], hot:[1,.975,.77], seed:11.3}
];
const initialMeanAnomaly = 3.65;

function eccentricAnomaly(meanAnomaly) {
  let E = meanAnomaly;
  for (let i = 0; i < 5; i++) E -= (E - eccentricity*Math.sin(E) - meanAnomaly)/(1 - eccentricity*Math.cos(E));
  return E;
}

function positionAt(E, share, target) {
  return target.set(share*semimajorAxis*(eccentricity-Math.cos(E)), -share*semimajorAxis*minorFactor*Math.sin(E), 0);
}

const stellarVertex = `
  varying vec3 surface;
  varying vec3 viewNormal;
  void main() {
    surface=normal;
    viewNormal=normalMatrix*normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`;

const stellarFragment = `
  uniform vec3 base, mid, hot;
  uniform float seed;
  varying vec3 surface;
  varying vec3 viewNormal;
  float hash(vec3 p) {
    p=fract(p*.3183099+vec3(.11,.47,.29));
    p*=21.;
    return fract(p.x*p.y*p.z*(p.x+p.y+p.z));
  }
  float noise3(vec3 p) {
    vec3 i=floor(p), f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),
                   mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),
                   mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
  }
  float cloud(vec3 p) {
    return .54*noise3(p)+.28*noise3(p*2.07+3.2)+.13*noise3(p*4.23-1.7)+.05*noise3(p*8.61);
  }
  void main(){
    vec3 n=normalize(surface), p=n*3.7+seed;
    vec3 warp=vec3(cloud(p),cloud(p+11.7),cloud(p-8.4));
    float folds=cloud(2.4*p+3.6*warp);
    float filaments=1.-abs(2.*noise3(n*15.+7.*warp)-1.);
    float granules=noise3(n*65.+4.*warp);
    float facing=clamp(normalize(viewNormal).z,0.,1.);
    float heat=.64*folds+.16*filaments+.09*granules+.20*facing;
    vec3 plasma=mix(base,mid,smoothstep(.26,.54,heat));
    plasma=mix(plasma,hot,smoothstep(.43,.79,heat));
    plasma*=.65+.35*sqrt(facing);
    plasma=mix(plasma,mid,.25*pow(1.-facing,4.));
    gl_FragColor=vec4(plasma,1.);
  }`;

function spriteTexture(draw) {
  const canvas=document.createElement('canvas'); canvas.width=canvas.height=256;
  draw(canvas.getContext('2d'));
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  return texture;
}

function haloMap() {
  return spriteTexture(ctx=>{
    const gradient=ctx.createRadialGradient(128,128,1,128,128,127);
    for (const [stop,alpha] of [[0,1],[.32,.87],[.40,.65],[.50,.22],[.65,.078],[.85,.019],[1,0]]) {
      gradient.addColorStop(stop,'rgba(255,255,255,'+alpha+')');
    }
    ctx.fillStyle=gradient;ctx.fillRect(0,0,256,256);
  });
}

function makeStar(body, glowTexture) {
  const star=new T.Group();
  const uniforms={seed:{value:body.seed}};
  for(const key of ['base','mid','hot']) uniforms[key]={value:new T.Vector3(...body[key])};
  const surface=new T.Mesh(new T.SphereGeometry(body.radius,64,40),new T.ShaderMaterial({
    uniforms,vertexShader:stellarVertex,fragmentShader:stellarFragment
  }));
  star.add(surface);
  const glow=new T.Sprite(new T.SpriteMaterial({map:glowTexture,color:body.track,transparent:true,opacity:.87,depthWrite:false,toneMapped:false}));
  glow.scale.setScalar(body.radius*5); glow.renderOrder=0; star.add(glow);

  // Narrow coronal arches have two footpoints on the rotating photosphere.
  const arches=[];
  for(let i=0;i<9;i++) {
    const angle=i*2.39996+body.seed;
    const latitude=Math.sin(i*2.25+body.seed)*.64;
    const radial=new T.Vector3(Math.cos(angle)*Math.cos(latitude),Math.sin(latitude),Math.sin(angle)*Math.cos(latitude));
    const across=new T.Vector3(-Math.sin(angle),0,Math.cos(angle));
    across.applyAxisAngle(radial,.95*Math.sin(i*1.89));
    const side=new T.Vector3().crossVectors(radial,across);
    const height=.035+.17*(.5+.5*Math.sin(i*2.48+.5));
    for(let strand=0;strand<3;strand++) {
      let previous;
      for(let j=0;j<=26;j++){
        const f=j/26, s=Math.sin(Math.PI*f);
        const p=radial.clone().multiplyScalar(1.003+s*height*(1-strand*.11))
          .addScaledVector(across,(f-.5)*.31)
          .addScaledVector(side,s*(strand-1)*.019)
          .multiplyScalar(body.radius);
        if(previous) arches.push(...previous.toArray(),...p.toArray());
        previous=p;
      }
    }
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(arches,3));
  surface.add(new T.LineSegments(geom,new T.LineBasicMaterial({color:body.track,transparent:true,opacity:.54,depthWrite:false})));
  return {star,surface};
}

function makeOrbit(body) {
  const positions=[], coordinates=[], edges=[], indices=[];
  const segments=384, layers=[-1,0,1], width=.055;
  const point=new T.Vector3();
  for(let i=0;i<=segments;i++){
    const E=turn*i/segments;
    positionAt(E,body.share,point);
    const nx=minorFactor*Math.cos(E), ny=Math.sin(E), length=Math.hypot(nx,ny);
    for(const edge of layers){
      positions.push(point.x+edge*width*nx/length,point.y+edge*width*ny/length,0);
      coordinates.push((E-eccentricity*Math.sin(E))/turn); edges.push(edge);
    }
    if(i===segments) continue;
    for(let j=0;j<2;j++){
      const k=i*3+j;indices.push(k,k+1,k+3,k+1,k+4,k+3);
    }
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geom.setAttribute('phase',new T.Float32BufferAttribute(coordinates,1));
  geom.setAttribute('edge',new T.Float32BufferAttribute(edges,1));
  geom.setIndex(indices);
  const color=new T.Color(body.track);
  color.convertLinearToSRGB();
  const material=new T.ShaderMaterial({
    uniforms:{uPhase:{value:0},tint:{value:color}},
    vertexShader:`attribute float phase, edge; varying float vPhase,vEdge;
      void main(){vPhase=phase;vEdge=edge;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float uPhase;uniform vec3 tint;varying float vPhase,vEdge;
      void main(){
        float behind=fract(uPhase-vPhase+1.);
        float trail=1.-smoothstep(.01,.33,behind);
        float core=1.-smoothstep(.04,.42,abs(vEdge));
        float haze=1.-smoothstep(.10,1.,abs(vEdge));
        gl_FragColor=vec4(mix(tint,vec3(1.),trail*.39),(.56+.40*trail)*core+.24*trail*haze);
      }`,
    transparent:true,side:T.DoubleSide,depthWrite:false
  });
  const track=new T.Mesh(geom,material);
  track.renderOrder=1;
  // Each bead denotes the same fraction of one orbital period.
  const beadGeometry=new T.SphereGeometry(.026,6,4);
  const beads=new T.InstancedMesh(beadGeometry,new T.MeshBasicMaterial({color:body.track}),24);
  const matrix=new T.Matrix4();
  for(let i=0;i<24;i++){
    positionAt(eccentricAnomaly(turn*i/24),body.share,point);
    beads.setMatrixAt(i,matrix.makeTranslation(point.x,point.y,point.z));
  }
  track.add(beads);
  return track;
}

function centerMarker() {
  const map=spriteTexture(ctx=>{
    ctx.strokeStyle='#ffe3af';ctx.fillStyle='#ffefd2';ctx.lineWidth=7;
    ctx.beginPath();ctx.moveTo(128,65);ctx.lineTo(191,128);ctx.lineTo(128,191);ctx.lineTo(65,128);ctx.closePath();ctx.stroke();
    ctx.beginPath();ctx.arc(128,128,10,0,turn);ctx.fill();
    for(let i=0;i<4;i++){
      ctx.save();ctx.translate(128,128);ctx.rotate(i*Math.PI/2);
      ctx.beginPath();ctx.moveTo(79,0);ctx.lineTo(101,0);ctx.stroke();ctx.restore();
    }
  });
  const mark=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}));
  mark.scale.setScalar(.44);mark.renderOrder=2;return mark;
}

export const defaultView = {inclination:1.03,azimuth:.05};
export function createBinaryScene(holder) {
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setClearColor(0,0);renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65));
  const camera=new T.OrthographicCamera(-5,5,3,-3,.1,60);
  camera.position.z=16;
  const scene=new T.Scene(), roll=new T.Group(), tilt=new T.Group(), plane=new T.Group();
  scene.add(roll);roll.add(tilt);tilt.add(plane);roll.rotation.z=.26;
  const halo=haloMap();
  const pair=bodies.map(body=>{
    const {star,surface}=makeStar(body,halo), orbit=makeOrbit(body);
    plane.add(star,orbit);return {body,star,surface,orbit};
  });
  plane.add(centerMarker());
  const fitPoint=new T.Vector3();
  let width=0,height=0,oldTilt,oldAzimuth;
  function draw(time=0,inclination=defaultView.inclination,azimuth=defaultView.azimuth) {
    const w=holder.clientWidth,h=holder.clientHeight;if(!w||!h)return;
    const resized=(width!==w||height!==h);
    if(resized){width=w;height=h;renderer.setSize(w,h,false);}
    if(resized||oldTilt!==inclination||oldAzimuth!==azimuth){
      oldTilt=inclination;oldAzimuth=azimuth;tilt.rotation.x=inclination;plane.rotation.z=azimuth;
      plane.updateWorldMatrix(true,false);
      let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
      for(const body of bodies){
        const pad=body.radius*1.4+.16;
        for(let i=0;i<40;i++){
          positionAt(turn*i/40,body.share,fitPoint).applyMatrix4(plane.matrixWorld);
          minX=Math.min(minX,fitPoint.x-pad);maxX=Math.max(maxX,fitPoint.x+pad);
          minY=Math.min(minY,fitPoint.y-pad);maxY=Math.max(maxY,fitPoint.y+pad);
        }
      }
      const cy=(minY+maxY)/2,cx=(minX+maxX)/2;
      const halfH=Math.max((maxY-minY)/2,(maxX-minX)*h/(2*w));
      const halfW=halfH*w/h;
      camera.left=cx-halfW;camera.right=cx+halfW;camera.top=cy+halfH;camera.bottom=cy-halfH;camera.updateProjectionMatrix();
    }
    const mean=(initialMeanAnomaly+turn*time/period)%turn,E=eccentricAnomaly(mean);
    for(const {body,star,surface,orbit} of pair){
      positionAt(E,body.share,star.position);
      // The star's rotation is independent of its motion around the barycenter.
      surface.rotation.set(.15,body.seed+time*.042,.21);
      orbit.material.uniforms.uPhase.value=mean/turn;
    }
    renderer.render(scene,camera);
  }
  renderer.domElement.setAttribute('aria-hidden','true');
  holder.append(renderer.domElement);draw();
  return {draw,canvas:renderer.domElement};
}
