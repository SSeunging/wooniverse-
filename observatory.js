(() => {
  'use strict';
  const stage = document.querySelector('#binary-stage');
  const controls = document.querySelector('.binary-controls');
  const hint = document.querySelector('#binary-hint');
  const play = document.querySelector('#binary-play');
  const view = document.querySelector('#binary-view');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !reduced.matches;
  let visible = false, loading = false, ready = false;
  let model, defaultView, inclination, azimuth, pointer;
  let elapsed = 0, previous = null, frame = 0;

  function reflect() {
    play.textContent = playing ? '공전 멈춤' : '공전 재생';
    view.textContent = inclination < .01 ? '기본 시점' : '위에서 보기';
  }
  function draw() {
    if (ready && visible && !document.hidden) model.draw(elapsed,inclination,azimuth);
  }
  function animate(now) {
    frame = 0;
    if (!ready || !playing || !visible || document.hidden) return;
    if (previous === null) previous = now;
    if (now - previous >= 1000/30 - 1) {
      elapsed += Math.min((now - previous)/1000,.12);
      previous = now;
      draw();
    }
    frame = requestAnimationFrame(animate);
  }
  function sync() {
    cancelAnimationFrame(frame);
    frame = 0;previous = null;
    draw();reflect();
    if (ready && playing && visible && !document.hidden) frame = requestAnimationFrame(animate);
  }
  function setReady(value) {
    ready = value;
    stage.classList.toggle('ready',value);
    controls.hidden = hint.hidden = !value;
    if (value) {
      stage.tabIndex = 0;
      stage.setAttribute('aria-describedby',hint.id);
    } else {
      stage.removeAttribute('tabindex');
      stage.removeAttribute('aria-describedby');
      pointer = null;
    }
    sync();
  }
  async function load() {
    if (loading) return;
    loading = true;
    try {
      const module = await import('./binary-stars.js');
      defaultView = module.defaultView;
      ({inclination,azimuth} = defaultView);
      model = module.createBinaryScene(stage);
      model.canvas.addEventListener('webglcontextlost',event => {
        event.preventDefault(); setReady(false);
      });
      model.canvas.addEventListener('webglcontextrestored',() => setReady(true));
      setReady(true);
    } catch {
      // Keep the portrait and its explanation visible without WebGL.
      stage.querySelector('canvas')?.remove();
      setReady(false);
    }
  }
  function changeView(pitch,spin) {
    inclination = Math.max(0,Math.min(1.49,pitch));
    azimuth = spin % (Math.PI*2);
    draw();reflect();
  }
  view.addEventListener('click',() => {
    if (inclination < .01) changeView(defaultView.inclination,defaultView.azimuth);
    else changeView(0,defaultView.azimuth);
  });
  play.addEventListener('click',() => {playing = !playing;sync();});
  stage.addEventListener('pointerdown',event => {
    if (!ready || !event.isPrimary || event.button !== 0) return;
    pointer = {id:event.pointerId,x:event.clientX,y:event.clientY};
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointermove',event => {
    if (!pointer || pointer.id !== event.pointerId) return;
    const dx=event.clientX-pointer.x, dy=event.clientY-pointer.y;
    pointer.x=event.clientX;pointer.y=event.clientY;
    changeView(inclination+dy*.008,azimuth+dx*.009);
  });
  stage.addEventListener('lostpointercapture',()=>{pointer=null;});
  stage.addEventListener('keydown',event => {
    if (!ready) return;
    const step = .13;
    switch(event.key) {
      case 'ArrowLeft': changeView(inclination,azimuth-step);break;
      case 'ArrowRight': changeView(inclination,azimuth+step);break;
      case 'ArrowUp': changeView(inclination-step,azimuth);break;
      case 'ArrowDown': changeView(inclination+step,azimuth);break;
      case 'Home': changeView(defaultView.inclination,defaultView.azimuth);break;
      default: return;
    }
    event.preventDefault();
  });
  new ResizeObserver(draw).observe(stage);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible) load();
    sync();
  }).observe(stage);
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',event=>{playing=!event.matches;sync();});
})();
