(() => {
  'use strict';

  const duration = 2800;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const atmosphere = {
    'integrated-1': {light:'#c1d5f7', shade:'#778dbc'},
    'integrated-2': {light:'#88e9e3', shade:'#319fb3'},
    physics: {light:'#ffc092', shade:'#bc705d'},
    mechanics: {light:'#f4faff', shade:'#b9d6f4'},
    'em-quantum': {light:'#ddcaff', shade:'#83b6d8'},
    experiments: {light:'#def1bc', shade:'#81c7a0'}
  };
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
  function cloudBank(side, weather, slug) {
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
      const color = i % 3 ? weather.light : weather.shade;
      haze.addColorStop(0, color + 'bb');
      haze.addColorStop(.45, color + '87');
      haze.addColorStop(1, color + '00');
      ctx.fillStyle = haze;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
    for (let i = 0; i < 23; i++) {
      const x = (i * 97 + 17) % 245, y = (i * 69 + 13) % 220;
      const size = 1.1 + (i % 4) * .55;
      ctx.beginPath();
      if (slug === 'integrated-2') {
        ctx.arc(x, y, size * 1.55, 0, Math.PI * 2);
        ctx.lineWidth = .65;
        ctx.strokeStyle = '#d9ffffac';
        ctx.stroke();
      } else if (slug === 'mechanics' || slug === 'physics') {
        ctx.ellipse(x, y, size * .75, size * (slug === 'physics' ? 1.8 : .75), .35, 0, Math.PI * 2);
        ctx.fillStyle = slug === 'physics' ? '#ffd991d0' : '#fffdf9dd';
        ctx.fill();
      }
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
    const weather = atmosphere[slug] || atmosphere['integrated-1'];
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
    const width = document.documentElement.clientWidth;
    const height = window.innerHeight;
    visual.append(space, starTrails(width,height), globe,
      cloudBank('left', weather, slug), cloudBank('right', weather, slug));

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
