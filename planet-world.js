(() => {
  'use strict';

  const courses = window.PLANET_COURSES;
  const byId = id => document.getElementById(id);
  const galaxy = byId('main');
  const world = byId('planet-world');
  const surface = byId('planet-surface');
  const buildings = byId('planet-buildings');
  const dock = byId('island-dock');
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
  let modelPress = null;
  let hoveredStation = -1;
  let returnLink = null;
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
    modelPress = null;
    returnLink = null;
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
      const depth = String(point.zIndex ?? index + 1);
      if (button.style.zIndex !== depth) button.style.zIndex = depth;
    }
    buildings.classList.add('on-map');
  }

  function bookMark() {
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('viewBox','0 0 24 24');
    icon.setAttribute('aria-hidden','true');
    const pages = document.createElementNS(icon.namespaceURI, 'path');
    pages.setAttribute('d','M12 6c-3-2.3-6.6-2.6-10-1.6V18c3.4-1 7-.6 10 1.5 3-2.1 6.6-2.5 10-1.5V4.4C18.6 3.4 15 3.7 12 6Zm0 0v13');
    icon.append(pages);
    return icon;
  }

  function makeStation(slug, station, index, isDock) {
    const archive = station.id === 'worksheets';
    const link = document.createElement('a');
    link.className = isDock ? 'dock-building' : 'unit-building';
    link.dataset.station = String(index);
    link.dataset.id = station.id;
    link.href = coursePath(slug, station.id);
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-label', archive ? '학습지 건물' : (index + 1) + '단원 ' + station.title);
    const badge = document.createElement('span');
    badge.className = 'station-badge';
    badge.setAttribute('aria-hidden','true');
    if (archive) badge.append(bookMark());
    else badge.textContent = String(index + 1).padStart(2,'0');
    const title = document.createElement('span');
    title.className = 'station-name';
    title.textContent = station.title;
    link.append(badge, title);
    return link;
  }

  function enterCourse(slug, course, origin) {
    clearFlight();
    pressedPointer = null;
    modelPress = null;
    returnLink = null;
    setHovered(-1);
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
    const stations = [...course.units, {id:'worksheets', title:'학습지'}];
    buildings.replaceChildren(...stations.map((station, i) => makeStation(slug, station, i, false)));
    dock.replaceChildren(...stations.map((station, i) => makeStation(slug, station, i, true)));
    galaxy.hidden = true;
    world.hidden = false;
    const arriving = !!origin && !!window.PlanetArrival && !motionPaused;
    world.inert = arriving;
    window.dispatchEvent(new Event('galaxyvisibility'));
    window.scrollTo(0, 0);
    // The unit links also work as a list when the canvas is unavailable.
    if (window.PlanetScene) scene = window.PlanetScene.mount(
      byId('planet-landscape'), slug, stations.length, placeBuildings, {paused:true}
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
    dialog.dataset.kind = 'unit';
    dialog.querySelector('.unit-modes').hidden = false;
    for (const link of modeLinks) {
      const key = link.dataset.mode;
      link.href = coursePath(slug, unit.id, key);
      if (key === mode) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    renderMode(slug, unit, mode);
    openRoom();
  }

  function openRoom() {
    if (!dialog.open) {
      dialog.showModal();
      byId('unit-title').focus({preventScroll: true});
    }
  }

  function showWorksheets(slug, course) {
    currentUnit = 'worksheets';
    dialog.dataset.kind = 'worksheets';
    byId('unit-place').textContent = course.name;
    byId('unit-title').textContent = '학습지';
    dialog.querySelector('.unit-modes').hidden = true;
    content.hidden = false;
    content.setAttribute('aria-label', course.name + ' 학습지');
    content.replaceChildren();
    window.PlanetWorksheets.render(content, slug, course);
    openRoom();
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
    const archive = unitId === 'worksheets';
    const mode = unit && Object.hasOwn(modeNames, view) ? view : '';
    const canonical = coursePath(slug, archive ? 'worksheets' : unit?.id, mode);
    if (location.hash !== canonical) history.replaceState(null, '', canonical);
    if (archive) showWorksheets(slug, course);
    else if (unit) showUnit(slug, course, unit, mode);
    else if (dialog.open) {
      dialog.close();
      const fallback = Array.from(dock.children).find(link => link.dataset.id === currentUnit);
      (returnLink?.isConnected ? returnLink : fallback)?.focus({preventScroll:true});
      currentUnit = '';
      returnLink = null;
      content.replaceChildren();
    }
    document.title = [modeNames[mode], archive ? '학습지' : unit?.title, course.name, 'WOONIVERSE'].filter(Boolean).join(' · ');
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

  function setHovered(index) {
    if (index === hoveredStation) return;
    for (const list of [buildings, dock]) {
      list.children[hoveredStation]?.classList.remove('is-highlighted');
      list.children[index]?.classList.add('is-highlighted');
    }
    hoveredStation = index;
    surface.classList.toggle('over-building', index >= 0);
  }
  function stationAt(event) {
    const link = event.target.closest('[data-station]');
    if (link) return Number(link.dataset.station);
    return scene?.pick?.(event.clientX, event.clientY) ?? -1;
  }
  surface.addEventListener('pointermove', event => {
    if (event.pointerType !== 'touch' && pressedPointer === null) setHovered(stationAt(event));
  });
  surface.addEventListener('pointerleave', () => setHovered(-1));
  dock.addEventListener('pointerover', event => {
    const link = event.target.closest('[data-station]');
    if (link) setHovered(Number(link.dataset.station));
  });
  dock.addEventListener('pointerleave', () => setHovered(-1));
  for (const nav of [buildings, dock]) {
    nav.addEventListener('click', event => {
      const link = event.target.closest('[data-station]');
      if (link) returnLink = link;
    });
  }
  surface.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    const index = stationAt(event);
    if (index < 0) return;
    pressedPointer = event.pointerId;
    modelPress = event.target.closest('.unit-building') ? null : {index,x:event.clientX,y:event.clientY};
    syncRotation();
  });
  function releasePointer(event) {
    if (pressedPointer !== event.pointerId) return;
    const press = modelPress;
    modelPress = null;
    pressedPointer = null;
    if (press && event.type === 'pointerup' && surface.contains(event.target) &&
        Math.hypot(event.clientX - press.x, event.clientY - press.y) < 12 &&
        stationAt(event) === press.index) {
      const entry = buildings.children[press.index];
      returnLink = entry;
      location.hash = entry.hash;
    }
    syncRotation();
  }
  window.addEventListener('pointerup', releasePointer);
  window.addEventListener('pointercancel', releasePointer);
  buildings.addEventListener('focusin', syncRotation);
  buildings.addEventListener('focusout', () => queueMicrotask(syncRotation));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pressedPointer = null;
      modelPress = null;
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
