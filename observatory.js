(() => {
  'use strict';
const hero = document.querySelector('.hero');
const stage = document.querySelector('#spacetime');
const film = document.querySelector('#horizon-film');
const toggle = document.querySelector('#motion');
const mass = document.querySelector('#mass');
const massControl = document.querySelector('#mass-control');
const sceneButtons = [...document.querySelectorAll('[data-scene]')];
const preference = matchMedia('(prefers-reduced-motion: reduce)');
let paused = preference.matches;
let inView = true;
let phase = 0.28;
let lastTime = 0;
let frame = 0;
let well;
let loadingWell;
let playAttempt = 0;

// Normalized Newtonian potential. r is sampled outside the point mass.
const radii = Array.from({length:33},(_,i) => 0.65 * (8/0.65)**(i/32));
function height(r) { return -2.3 * Number(mass.value) / r; }
function ringPoints(r, steps) {
  return Array.from({length:steps+1},(_,i) => {
    const angle = i*2*Math.PI/steps;
    return [r*Math.cos(angle),height(r),r*Math.sin(angle)];
  });
}
function center() {
  return stage.clientWidth <= 700 ? [0.65,0.31] : [0.73,0.45];
}

function flatWell() {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  stage.replaceChildren(canvas);
  function draw() {
    const width = stage.clientWidth, h = stage.clientHeight;
    const density = Math.min(window.devicePixelRatio || 1,1.5);
    if (canvas.width !== Math.round(width*density) || canvas.height !== Math.round(h*density)) {
      canvas.width = Math.round(width*density);
      canvas.height = Math.round(h*density);
    }
    context.setTransform(density,0,0,density,0,0);
    context.clearRect(0,0,width,h);
    const [cx,cy] = center();
    const scale = Math.min(width/(width <= 700 ? 13 : 20),h/8);
    function line(points,color) {
      context.beginPath();
      for(const [i,[x,y,z]] of points.entries()) {
        const u = x*Math.cos(phase)-z*Math.sin(phase);
        const v = x*Math.sin(phase)+z*Math.cos(phase);
        const px = cx*width+u*scale;
        const py = cy*h+scale*(v*0.42-y*0.9);
        if(i) context.lineTo(px,py); else context.moveTo(px,py);
      }
      context.strokeStyle = color;
      context.stroke();
    }
    radii.forEach((r,i) => line(ringPoints(r,96), i%4 === 0 ? '#cf985c' : '#657176'));
    for(let i=0;i<52;i++) {
      const a = i*2*Math.PI/52;
      line(radii.map(r => [r*Math.cos(a),height(r),r*Math.sin(a)]),'#59676e');
    }
  }
  return {draw};
}

async function buildWell() {
  try {
    const T = await import('./three.module.js');
    const renderer = new T.WebGLRenderer({alpha:true,antialias:true});
    renderer.setClearColor(0x070b10,0);
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
    stage.replaceChildren(renderer.domElement);
    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(-10,10,5,-5,0.1,80);
    camera.position.set(0,8,19);
    camera.lookAt(0,-0.65,0);
    const mesh = new T.Group();
    scene.add(mesh);
    const wires = [];
    const neutral = new T.LineBasicMaterial({color:0x81abae,transparent:true,opacity:0.48});
    const copper = new T.LineBasicMaterial({color:0xf4b471,transparent:true,opacity:0.88});
    function wire(points,material) {
      const geometry = new T.BufferGeometry().setFromPoints(points.map(([x,y,z]) => new T.Vector3(x,y,z)));
      wires.push(geometry);
      mesh.add(new T.Line(geometry,material));
    }
    radii.forEach((r,i) => wire(ringPoints(r,128),i%4 === 0 ? copper : neutral));
    for(let i=0;i<64;i++) {
      const a = 2*Math.PI*i/64;
      wire(radii.map(r => [r*Math.cos(a),height(r),r*Math.sin(a)]),neutral);
    }
    let previousMass = Number(mass.value), oldWidth=0, oldHeight=0;
    function draw() {
      const w = stage.clientWidth,h = stage.clientHeight;
      if (!w || !h) return;
      if (w !== oldWidth || h !== oldHeight) {
        oldWidth = w; oldHeight = h;
        renderer.setSize(w,h,false);
        const spanY = w<=700 ? Math.max(10,13*h/w) : 9;
        const spanX = spanY*w/h;
        const [cx,cy] = center();
        camera.left=-cx*spanX; camera.right=(1-cx)*spanX;
        camera.top=cy*spanY; camera.bottom=-(1-cy)*spanY;
        camera.updateProjectionMatrix();
      }
      if (previousMass !== Number(mass.value)) {
        previousMass = Number(mass.value);
        for(const geometry of wires) {
          const p = geometry.attributes.position;
          for(let i=0;i<p.count;i++) p.setY(i,height(Math.hypot(p.getX(i),p.getZ(i))));
          p.needsUpdate=true;
          geometry.computeBoundingSphere();
        }
      }
      mesh.rotation.y = phase;
      renderer.render(scene,camera);
    }
    renderer.domElement.addEventListener('webglcontextlost',event => {
      event.preventDefault();
      well = flatWell();
      well.draw();
    },{once:true});
    return {draw};
  } catch {
    return flatWell();
  }
}

function paintButton() {
  toggle.hidden = false;
  toggle.querySelector('b').textContent = paused ? '장면 재생' : '장면 정지';
  toggle.querySelector('span').textContent = paused ? '▷' : 'Ⅱ';
}
function tick(time) {
  if(lastTime) phase += Math.min((time-lastTime)/1000,0.08)*0.13;
  lastTime=time;
  well.draw();
  frame=requestAnimationFrame(tick);
}
function sync() {
  const attempt = ++playAttempt;
  cancelAnimationFrame(frame);
  lastTime=0;
  paintButton();
  const active = inView && !document.hidden && !paused;
  if (hero.dataset.view === 'well') {
    film.pause();
    if (well && inView && !document.hidden) {
      well.draw();
      if(active) frame=requestAnimationFrame(tick);
    }
    return;
  }
  if (!active) {
    film.pause();
    return;
  }
  if(!film.getAttribute('src')) film.src=film.dataset.src;
  film.play().catch(() => {
    if(attempt !== playAttempt) return;
    paused=true;
    paintButton();
  });
}
film.addEventListener('playing',() => hero.classList.add('playing-film'));
film.addEventListener('error',() => {hero.classList.remove('playing-film');});
sceneButtons.forEach(button => button.addEventListener('click',async () => {
  const key = button.dataset.scene;
  hero.dataset.view = key;
  sceneButtons.forEach(option => option.setAttribute('aria-pressed',String(option===button)));
  massControl.hidden = key !== 'well';
  document.querySelector('#scene-en').textContent = key==='film' ? 'ACCRETION DISK' : 'GRAVITATIONAL POTENTIAL';
  document.querySelector('#scene-ko').textContent = key==='film' ? '블랙홀을 둘러싼 강착 원반 · 예술적 재구성' : '점질량의 뉴턴 퍼텐셜 Φ = −GM/r · 높이는 퍼텐셜 값';
  sync();
  if(key==='well' && !well) {
    loadingWell ??= buildWell();
    well = await loadingWell;
    sync();
  }
}));
toggle.addEventListener('click',() => {paused=!paused; sync();});
mass.addEventListener('input',() => {
  massControl.querySelector('output').value = Number(mass.value).toFixed(1);
  well?.draw();
});
preference.addEventListener('change',e => {paused=e.matches;sync();});
document.addEventListener('visibilitychange',sync);
new IntersectionObserver(([entry]) => {inView=entry.isIntersecting;sync();}).observe(hero);
new ResizeObserver(() => {if(hero.dataset.view==='well') well?.draw();}).observe(stage);
sync();

})();
