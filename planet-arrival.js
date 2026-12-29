(() => {
  'use strict';

  const duration = 2800;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let activeFlight;

  function layer(tag, className) {
    const node = document.createElement(tag);
    node.className = 'arrival-' + className;
    return node;
  }

  // A small star field stretches away from the point the camera is flying toward.
  // A single bitmap moves on the compositor throughout the flight.
  function starTrails(width, height) {
    const canvas = layer('canvas', 'trails');
    const ratio = Math.min(1, 960 / Math.max(width, height));
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    const ctx = canvas.getContext('2d');
    if (!ctx) return canvas;
    ctx.scale(ratio, ratio);
    ctx.lineCap = 'round';
    const cx = width * .5, cy = height * .46;
    const count = width < 550 ? 72 : 132;
    for (let i = 0; i < count; i++) {
      const x = Math.random() * width, y = Math.random() * height;
      const dx = x - cx, dy = y - cy;
      const depth = Math.hypot(dx / width, dy / height);
      const length = .009 + depth * depth * .16;
      ctx.strokeStyle = i % 7 === 0 ? '#ffe3bcb0' : '#d8eeffb0';
      ctx.lineWidth = .35 + Math.random() * 1.05;
      ctx.beginPath();
      ctx.moveTo(x - dx * length, y - dy * length);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    return canvas;
  }

  // Each bank is painted once, then translated away from the landing site.
  // Layered translucent puffs give the atmospheric passage a feathered edge.
  function cloudBank(side, tone) {
    const canvas = layer('canvas', 'cloud ' + 'arrival-' + side);
    canvas.width = 300;
    canvas.height = 220;
    const ctx = canvas.getContext('2d');
    if (!ctx) return canvas;
    if (side === 'right') {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    for (let i = 0; i < 35; i++) {
      const x = (i * 83 % 225) + 5;
      const y = (i * 47 % 245) - 12;
      const radius = 42 + (i * 17 % 62);
      const haze = ctx.createRadialGradient(x - radius * .13, y - radius * .20, 0, x, y, radius);
      haze.addColorStop(0, i % 3 ? '#eaf3ffb3' : tone + 'bb');
      haze.addColorStop(.45, i % 3 ? '#dde7f287' : tone + '70');
      haze.addColorStop(1, tone + '00');
      ctx.fillStyle = haze;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
    return canvas;
  }

  function moveToPlanet(globe, origin, width, height) {
    const diameter = Math.min(300, Math.min(width,height) * .55);
    const center = {x: width * .5, y: height * .46};
    const size = origin?.width > 0 ? origin.width : diameter * .42;
    const x = origin?.width > 0 ? origin.left + origin.width / 2 - center.x : 0;
    const y = origin?.height > 0 ? origin.top + origin.height / 2 - center.y : 0;
    globe.style.width = globe.style.height = diameter + 'px';
    globe.style.left = (center.x - diameter / 2) + 'px';
    globe.style.top = (center.y - diameter / 2) + 'px';
    const scale = size / diameter;
    const approach = Math.min(width * .86, height * .94) / diameter;
    const move = (dx, dy, zoom) => 'translate3d(' + dx + 'px,' + dy + 'px,0) scale(' + zoom + ')';
    globe.animate([
      {offset: 0,    transform: move(x, y, scale), opacity: 1, easing: 'cubic-bezier(.2,.56,.35,1)'},
      {offset: .30,  transform: move(x * .05, y * .05, approach * .77), opacity: 1, easing: 'ease-in'},
      {offset: .49,  transform: move(0, 0, approach * 1.13), opacity: 1, easing: 'ease-in'},
      {offset: .66,  transform: move(0, height * .12, approach * 2.45), opacity: .86, easing: 'ease-out'},
      {offset: .77,  transform: move(0, height * .24, approach * 3.15), opacity: 0},
      {offset: 1,    transform: move(0, height * .24, approach * 3.15), opacity: 0}
    ], {duration, fill: 'both'});
  }

  function start({planet, slug, course, origin, onFinish}, callback) {
    activeFlight?.cancel();
    let settled = false;
    let modal, timer;
    const completed = onFinish || callback;

    function end(notify) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reducedMotion.removeEventListener('change', motionChanged);
      document.removeEventListener('visibilitychange', visibilityChanged);
      window.removeEventListener('pagehide', finish);
      if (modal?.open) modal.close();
      modal?.remove();
      if (activeFlight === flight) activeFlight = null;
      if (notify) completed?.();
    }
    function finish() { end(true); }
    function motionChanged(e) { if (e.matches) finish(); }
    function visibilityChanged() { if (document.hidden) finish(); }
    const flight = {cancel: () => end(false)};
    activeFlight = flight;

    if (reducedMotion.matches || document.hidden || !Element.prototype.animate) {
      queueMicrotask(finish);
      return flight;
    }

    const image = planet.querySelector('img');
    const styles = getComputedStyle(planet);
    const tint = styles.getPropertyValue('--tone').trim();
    const tone = /^#[\da-f]{6}$/i.test(tint) ? tint : '#aacfff';
    modal = layer('dialog', 'flight');
    modal.setAttribute('aria-label', course.name + ' 행성으로 착륙 중');
    modal.style.setProperty('--flight-tone', tone);
    modal.style.setProperty('--flight-time', duration + 'ms');
    const visual = layer('div', 'visual');
    visual.setAttribute('aria-hidden', 'true');
    const space = layer('div', 'space');
    const globe = layer('img', 'globe');
    globe.src = image.currentSrc || image.src;
    globe.alt = '';
    globe.style.setProperty('--globe-hue', styles.getPropertyValue('--hue').trim() || '0deg');
    const landscape = layer('div', 'landscape');
    landscape.style.backgroundImage = 'url("surface-' + encodeURIComponent(slug) + '.webp")';
    const width = document.documentElement.clientWidth;
    const height = window.innerHeight;
    visual.append(space, starTrails(width,height), globe, landscape,
      cloudBank('left', tone), cloudBank('right', tone));

    const caption = layer('div', 'caption');
    const subject = layer('small', 'subject');
    subject.textContent = course.name;
    const destination = layer('strong', 'destination');
    destination.textContent = course.world + ' 착륙 중';
    caption.append(subject, destination);
    const skip = layer('button', 'skip');
    skip.type = 'button';
    skip.textContent = '건너뛰기';
    skip.autofocus = true;
    skip.addEventListener('click', finish);
    modal.addEventListener('cancel', e => {
      e.preventDefault();
      finish();
    });
    modal.append(visual, caption, skip);
    document.body.append(modal);
    try {
      modal.showModal();
      moveToPlanet(globe, origin, width, height);
      skip.focus({preventScroll: true});
    } catch {
      queueMicrotask(finish);
      return flight;
    }

    reducedMotion.addEventListener('change', motionChanged);
    document.addEventListener('visibilitychange', visibilityChanged);
    window.addEventListener('pagehide', finish);
    timer = setTimeout(finish, duration);
    return flight;
  }

  window.PlanetArrival = {start};
})();
