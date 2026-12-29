(() => {
  'use strict';

  const courses = window.PLANET_COURSES;
  const byId = id => document.getElementById(id);
  const galaxy = byId('main');
  const world = byId('planet-world');
  const buildings = byId('planet-buildings');
  const dialog = byId('unit-dialog');
  const content = byId('unit-content');
  const motionButton = byId('surface-motion');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const modeNames = {problems: '문제풀이', lessons: '수업자료', labs: '시뮬레이션'};
  const modeLinks = Array.from(dialog.querySelectorAll('[data-mode]'));
  const planetLinks = new Map(Array.from(galaxy.querySelectorAll('a.planet'), link => [
    link.hash.split('/')[1], link
  ]));
  let currentCourse = '';
  let currentUnit = '';
  let scene;
  let flight;
  let pressedPointer = null;
  let motionPaused = reducedMotion.matches;

  function syncRotation() {
    const keyFocus = buildings.querySelector('.unit-building:focus-visible');
    scene?.setPaused?.(motionPaused || document.hidden || !!flight || dialog.open ||
      pressedPointer !== null || !!keyFocus);
  }

  function setMotionPaused(paused) {
    motionPaused = paused;
    motionButton.dataset.paused = String(paused);
    motionButton.querySelector('span').textContent = paused ? '회전 재생' : '회전 멈춤';
    window.dispatchEvent(new CustomEvent('planetmotionchange', {detail:{paused}}));
    if (paused && flight) finishFlight(flight);
    syncRotation();
  }

  function clearFlight() {
    const previous = flight;
    flight = null;
    previous?.player?.cancel();
    world.inert = false;
  }

  function finishFlight(completed) {
    if (completed !== flight) return;
    clearFlight();
    byId('planet-title').focus({preventScroll:true});
    syncRotation();
  }

  function coursePath(slug, unit, mode) {
    return ['#course', slug, unit, mode].filter(Boolean).join('/');
  }

  function showGalaxy() {
    if (!currentCourse) return;
    const planet = planetLinks.get(currentCourse);
    clearFlight();
    pressedPointer = null;
    if (dialog.open) dialog.close();
    scene?.destroy();
    scene = null;
    currentCourse = '';
    currentUnit = '';
    world.hidden = true;
    galaxy.hidden = false;
    document.title = 'WOONIVERSE · 물리우주';
    window.dispatchEvent(new Event('galaxyvisibility'));
    planet?.focus({preventScroll: true});
    window.scrollTo(0, 0);
  }

  function placeBuildings(layout) {
    if (layout.length !== buildings.children.length) return;
    for (const [index, point] of layout.entries()) {
      const button = buildings.children[index];
      button.style.left = (point.x * 100) + '%';
      button.style.top = (point.y * 100) + '%';
      button.style.setProperty('--hit-w', (point.width * 100) + 'cqw');
      button.style.setProperty('--hit-h', (point.height * 100) + 'cqh');
      const depth = String(point.zIndex ?? index + 1);
      if (button.style.zIndex !== depth) button.style.zIndex = depth;
    }
    buildings.classList.add('on-map');
  }

  function enterCourse(slug, course, origin) {
    clearFlight();
    pressedPointer = null;
    if (dialog.open) dialog.close();
    scene?.destroy();
    scene = null;
    currentCourse = slug;
    currentUnit = '';
    const planet = planetLinks.get(slug);
    const tone = planet.style.getPropertyValue('--tone');
    for (const container of [world, dialog]) {
      container.dataset.course = slug;
      container.style.setProperty('--tone', tone);
    }
    const symbol = byId('planet-symbol');
    symbol.src = planet.querySelector('img').src;
    symbol.style.setProperty('--hue', planet.style.getPropertyValue('--hue') || '0deg');
    byId('planet-title').textContent = course.name;
    byId('planet-place').textContent = course.world;
    buildings.classList.remove('on-map');
    buildings.replaceChildren(...course.units.map((unit, index) => {
      const link = document.createElement('a');
      link.className = 'unit-building';
      link.href = coursePath(slug, unit.id);
      link.setAttribute('aria-haspopup', 'dialog');
      const label = document.createElement('span');
      label.className = 'building-label';
      const number = document.createElement('small');
      number.textContent = (index + 1) + '단원';
      const title = document.createElement('b');
      title.textContent = unit.title;
      label.append(number, title);
      link.append(label);
      return link;
    }));
    galaxy.hidden = true;
    world.hidden = false;
    const arriving = !!origin && !!window.PlanetArrival && !motionPaused;
    world.inert = arriving;
    window.dispatchEvent(new Event('galaxyvisibility'));
    window.scrollTo(0, 0);
    // The unit links also work as a list when the canvas is unavailable.
    if (window.PlanetScene) scene = window.PlanetScene.mount(
      byId('planet-landscape'), slug, course.units.length, placeBuildings, {paused:true}
    );
    if (arriving) {
      const visit = {};
      flight = visit;
      try {
        visit.player = window.PlanetArrival.start({planet, slug, course, origin,
          onFinish:() => finishFlight(visit)});
      } catch {
        finishFlight(visit);
      }
    } else byId('planet-title').focus({preventScroll:true});
  }

  function renderLinks(resources, mode) {
    const list = document.createElement('ul');
    list.className = 'unit-files';
    for (const {label, href} of resources) {
      const row = document.createElement('li');
      const link = document.createElement('a');
      link.href = href;
      link.target = '_blank';
      link.rel = 'noopener';
      link.setAttribute('aria-label', label + ' (새 탭)');
      const tag = document.createElement('small');
      tag.textContent = mode === 'labs' ? '실험' : /\.pdf(?:$|[?#])/i.test(href) ? 'PDF' : 'HTML';
      const name = document.createElement('strong');
      name.textContent = label;
      const arrow = document.createElement('span');
      arrow.className = 'file-open';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '↗';
      link.append(tag, name, arrow);
      row.append(link);
      list.append(row);
    }
    content.append(list);
  }

  function renderMode(slug, unit, mode) {
    content.replaceChildren();
    content.hidden = !mode;
    if (!mode) return;
    content.setAttribute('aria-label', unit.title + ' ' + modeNames[mode]);
    const quiz = mode === 'problems' && window.PlanetPractice?.render(content, slug, unit.id);
    if (unit[mode]?.length) renderLinks(unit[mode], mode);
    else if (!quiz) {
      const message = document.createElement('p');
      message.className = 'unit-empty';
      message.textContent = mode === 'lessons' ? '이 단원의 수업자료를 준비하고 있어요.' :
        mode === 'labs' ? '이 단원의 시뮬레이션을 준비하고 있어요.' : '이 단원의 문제를 준비하고 있어요.';
      content.append(message);
    }
  }

  function showUnit(slug, course, unit, mode) {
    const index = course.units.indexOf(unit);
    currentUnit = unit.id;
    byId('unit-place').textContent = course.name + ' · ' + (index + 1) + '단원';
    byId('unit-title').textContent = unit.title;
    for (const link of modeLinks) {
      const key = link.dataset.mode;
      link.href = coursePath(slug, unit.id, key);
      if (key === mode) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    renderMode(slug, unit, mode);
    if (!dialog.open) {
      dialog.showModal();
      byId('unit-title').focus({preventScroll: true});
    }
  }

  function route(origin) {
    const [section, slug, unitId, view] = location.hash.slice(1).split('/');
    const course = section === 'course' && planetLinks.has(slug) && courses?.[slug];
    if (!course) {
      showGalaxy();
      return;
    }
    if (slug !== currentCourse) enterCourse(slug, course, origin);
    else if (flight) clearFlight();
    const unit = course.units.find(item => item.id === unitId);
    const mode = Object.hasOwn(modeNames, view) ? view : '';
    const canonical = coursePath(slug, unit?.id, unit && mode);
    if (location.hash !== canonical) history.replaceState(null, '', canonical);
    if (unit) showUnit(slug, course, unit, mode);
    else if (dialog.open) {
      dialog.close();
      const index = course.units.findIndex(item => item.id === currentUnit);
      buildings.children[index]?.focus({preventScroll: true});
      currentUnit = '';
    }
    document.title = [modeNames[mode], unit?.title, course.name, 'WOONIVERSE'].filter(Boolean).join(' · ');
    syncRotation();
  }

  for (const planet of planetLinks.values()) {
    planet.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
          event.shiftKey || event.altKey) return;
      event.preventDefault();
      const origin = planet.querySelector('img').getBoundingClientRect().toJSON();
      history.pushState(null, '', planet.hash);
      route(origin);
    });
  }
  for (const button of [motionButton, byId('motion')]) {
    button.addEventListener('click', () => setMotionPaused(!motionPaused));
  }
  reducedMotion.addEventListener('change', event => setMotionPaused(event.matches));
  setMotionPaused(motionPaused);

  // Keep the selected building under a finger or keyboard focus while the user acts.
  buildings.addEventListener('pointerdown', event => {
    if (!event.isPrimary || !event.target.closest('.unit-building')) return;
    pressedPointer = event.pointerId;
    syncRotation();
  });
  function releasePointer(event) {
    if (pressedPointer !== event.pointerId) return;
    pressedPointer = null;
    syncRotation();
  }
  window.addEventListener('pointerup', releasePointer);
  window.addEventListener('pointercancel', releasePointer);
  buildings.addEventListener('focusin', syncRotation);
  buildings.addEventListener('focusout', () => queueMicrotask(syncRotation));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pressedPointer = null;
      if (flight) finishFlight(flight);
    }
    syncRotation();
  });
  function closeUnit() { location.hash = coursePath(currentCourse); }
  byId('unit-close').addEventListener('click', closeUnit);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    closeUnit();
  });
  window.addEventListener('hashchange', () => route());
  route();
})();
