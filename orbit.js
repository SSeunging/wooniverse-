const stage = document.querySelector('#orbit-scene');
const art = document.querySelector('.orbit-art');
const path = new URL('./orbit-hero.png', import.meta.url);
const still = new Image();
still.onload = () => art.classList.add('has-image');
still.src = path;

const toggle = document.querySelector('#orbit-toggle');
const media = matchMedia('(prefers-reduced-motion: reduce)');
const hero = document.querySelector('.hero');
let frame = 0;

async function start() {
  const {Scene, OrthographicCamera, WebGLRenderer, Group, LineLoop, LineBasicMaterial, BufferGeometry,
    Vector3, Points, PointsMaterial, Float32BufferAttribute, Sprite, SpriteMaterial, CanvasTexture} =
    await import('./vendor/three.module.js');
  const renderer = new WebGLRenderer({alpha:true,antialias:true});
  renderer.domElement.setAttribute('aria-hidden','true');
  renderer.setClearColor(0x000000,0);
  stage.append(renderer.domElement);
  const scene = new Scene();
  const camera = new OrthographicCamera(-5,5,3,-3,0.1,25);
  camera.position.z = 9;
  const assembly = new Group();
  scene.add(assembly);

  function starTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 96;
    const ctx = canvas.getContext('2d');
    const glow = ctx.createRadialGradient(48,48,0,48,48,48);
    glow.addColorStop(0,'#ffffff');
    glow.addColorStop(0.09,'#f9fcff');
    glow.addColorStop(0.18,'#b9e3ff');
    glow.addColorStop(0.36,'#8197ff72');
    glow.addColorStop(1,'#8b9cff00');
    ctx.fillStyle = glow;
    ctx.fillRect(0,0,96,96);
    return new CanvasTexture(canvas);
  }

  const glow = starTexture();
  const rings = [
    {rx:2.73,ry:0.81,angle:-0.34,color:0x9cabff,phase:0.82,rate:0.47,size:0.56},
    {rx:2.42,ry:1.12,angle:0.62,color:0xaeb7ff,phase:4.04,rate:0.35,size:0.42},
    {rx:1.91,ry:1.05,angle:-0.95,color:0x82ccff,phase:5.26,rate:-0.43,size:0.35}
  ].map(({rx,ry,angle,color,phase,rate,size}) => {
    const group = new Group();
    group.rotation.z = angle;
    const geometry = new BufferGeometry().setFromPoints(Array.from({length:160},(_,index) => {
      const t = index*2*Math.PI/160;
      return new Vector3(rx*Math.cos(t),ry*Math.sin(t),0);
    }));
    group.add(new LineLoop(geometry,new LineBasicMaterial({color,transparent:true,opacity:0.4})));
    const light = new Sprite(new SpriteMaterial({map:glow,color,transparent:true,depthWrite:false}));
    light.scale.set(size,size,1);
    group.add(light);
    assembly.add(group);
    return {light,rx,ry,phase,rate};
  });

  const positions = [];
  function fractional(number) {return number-Math.floor(number);}
  for(let i=1;i<110;i++) {
    positions.push((fractional(i*0.6180339887)-0.5)*12,(fractional(i*0.754877666)-0.5)*6.9,-1);
  }
  const stars = new BufferGeometry().setAttribute('position',new Float32BufferAttribute(positions,3));
  scene.add(new Points(stars,new PointsMaterial({color:0xabbcff,size:1.9,sizeAttenuation:false,map:glow,opacity:0.65,transparent:true,depthWrite:false})));

  let visible = true;
  let paused = media.matches;
  let elapsed = 0;
  let last = 0;
  let tilt = 0;

  function paint() {
    for (const {light,rx,ry,phase,rate} of rings) {
      const t = phase + elapsed*rate;
      light.position.set(rx*Math.cos(t),ry*Math.sin(t),0.1);
    }
    assembly.rotation.z = tilt;
    renderer.render(scene,camera);
  }
  function tick(now) {
    if (last) elapsed += Math.min(0.05,(now-last)/1000);
    last = now;
    paint();
    frame = requestAnimationFrame(tick);
  }
  function adjustMotion() {
    cancelAnimationFrame(frame);
    last = 0;
    toggle.textContent = paused ? '모션 재생' : '모션 정지';
    if (visible && !paused && !document.hidden) frame = requestAnimationFrame(tick);
    else if (visible && !document.hidden) paint();
  }
  function size() {
    const {width,height} = stage.getBoundingClientRect();
    if (!width || !height) return;
    const aspect = width/height;
    camera.left = -3*aspect;
    camera.right = 3*aspect;
    camera.updateProjectionMatrix();
    assembly.position.set(aspect > 1.3 ? 3*aspect*0.29 : 0.35,0,0);
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
    renderer.setSize(width,height,false);
    paint();
  }

  new ResizeObserver(size).observe(stage);
  new IntersectionObserver(([entry]) => {visible = entry.isIntersecting; adjustMotion();}).observe(stage);
  document.addEventListener('visibilitychange',adjustMotion);
  media.addEventListener('change',event => {paused = event.matches; adjustMotion();});
  toggle.addEventListener('click',() => {paused = !paused; adjustMotion();});
  hero.addEventListener('pointermove',event => {
    if (paused || event.pointerType !== 'mouse') return;
    const bounds = hero.getBoundingClientRect();
    tilt = ((event.clientX-bounds.left)/bounds.width-0.5)*0.18;
  });
  hero.addEventListener('pointerleave',() => {tilt = 0;});
  renderer.domElement.addEventListener('webglcontextlost',() => {
    cancelAnimationFrame(frame);
    visible = false;
    stage.hidden = true;
    toggle.hidden = true;
  },{once:true});
  size();
  toggle.hidden = false;
  adjustMotion();
}
start().catch(() => {
  document.querySelector('.orbit-caption').style.right = '0';
});
