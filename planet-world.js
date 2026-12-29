(() => {
  'use strict';

  const courses = window.PLANET_COURSES;
  const homeTitle = document.title;
  const byId = id => document.getElementById(id);
  const galaxy = byId('main');
  const world = byId('planet-world');
  const surface = byId('planet-surface');
  const buildings = byId('planet-buildings');
  const dock = byId('island-dock');
  const dialog = byId('unit-dialog');
  const entryDialog = byId('building-entry');
  const motionButton = byId('surface-motion');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const stations = [
    {id:'worksheets', title:'학습지', directory:'./', icon:'M3 4.5c3-.7 6-.5 9 1.6 3-2.1 6-2.3 9-1.6V18c-3-.8-6-.6-9 1.5-3-2.1-6-2.3-9-1.5ZM12 6v13'},
    {id:'lessons', title:'수업자료', directory:'../wooniverse-core/', icon:'M3 20.5h18M4 5h4v12H4zM9 5h4v12H9zM15 5.7l3.7-1 3 11.6-3.7 1z'},
    {id:'labs', title:'시뮬레이션', directory:'../wooniverse-base/', icon:'M9 3h6M10 3v6.5L4 18.3c-.8 1.1 0 2.7 1.5 2.7h13c1.5 0 2.3-1.6 1.5-2.7l-6-8.8V3M7.7 15h8.6'},
    {id:'problems', title:'문제풀이', page:'./practice.html', icon:'M9 4H5v17h14V4h-4M9 2h6v4H9zM8 12l2.5 2.5 5-5M8 17h7'}
  ];
  const stationById = new Map(stations.map(station => [station.id, station]));
  function roomUrl(slug, kind, unit) {
    const station = stationById.get(kind);
    const page = new URL(station.page || station.directory + 'classroom.html', location.href);
    page.searchParams.set('course',slug);
    if (unit) page.hash = 'unit/' + unit;
    return page.href;
  }
  const modeLinks = Array.from(dialog.querySelectorAll('[data-mode]'));
  const planetLinks = new Map(Array.from(galaxy.querySelectorAll('a.planet'), link => [
    link.hash.split('/')[1], link
  ]));
  let currentCourse = '';
  let scene;
  let flight;
  let passage;
  let pressedPointer = null;
  let modelPress = null;
  let suppressDragClick = false;
  let hoveredStation = -1;
  let motionPaused = reducedMotion.matches;
  let skipEntryMotion = false;

  function syncRotation() {
    const keyFocus = buildings.querySelector('.unit-building:focus-visible');
    scene?.setPaused?.(motionPaused || document.hidden || !!flight || !!passage || dialog.open ||
      pressedPointer !== null || !!keyFocus);
  }

  function setMotionPaused(paused) {
    motionPaused = paused;
    motionButton.dataset.paused = String(paused);
    motionButton.querySelector('span').textContent = paused ? '회전 재생' : '회전 멈춤';
    window.dispatchEvent(new CustomEvent('planetmotionchange', {detail:{paused}}));
    if (paused && flight) finishFlight(flight);
    if (paused && passage) visitRoom(passage);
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

  function resetEntry(restoreFocus) {
    const trip = passage;
    if (!trip) return;
    passage = null;
    clearTimeout(trip.guard);
    trip.animation?.cancel();
    trip.prefetch?.remove();
    if (entryDialog.open) entryDialog.close();
    entryDialog.classList.remove('at-threshold');
    entryDialog.style.removeProperty('--room-art');
    world.classList.remove('entering-building');
    if (restoreFocus && trip.link.isConnected) trip.link.focus({preventScroll:true});
    syncRotation();
  }

  function visitRoom(trip) {
    if (!trip || passage !== trip || trip.leaving) return;
    trip.leaving = true;
    clearTimeout(trip.guard);
    location.assign(trip.href);
  }

  function followBuilding(event) {
    const link = event.target.closest('a[data-station]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
        event.metaKey || event.shiftKey || event.altKey) return;
    // Normal anchors also handle new tabs, reduced motion, and non-3D browsers.
    if (skipEntryMotion || reducedMotion.matches || !scene?.enter || !entryDialog.showModal) return;
    const index = Number(link.dataset.station);
    const station = stations[index];
    const roomImage = courses[currentCourse].rooms?.[station.id]?.image;
    if (!roomImage) return;
    event.preventDefault();
    if (passage) return;
    const trip = {href:link.href, link};
    passage = trip;
    setHovered(-1);
    byId('entry-name').textContent = courses[currentCourse].name + ' · ' + station.title + ' 입장 중';
    entryDialog.style.setProperty('--room-art', 'url("' + roomImage + '")');
    world.classList.add('entering-building');
    try {
      // Fetch the selected page while the camera travels to its entrance.
      trip.prefetch = document.createElement('link');
      trip.prefetch.rel = 'prefetch';
      trip.prefetch.href = trip.href;
      document.head.append(trip.prefetch);
      entryDialog.showModal();
      trip.animation = scene.enter(index, {
        roomImageUrl:roomImage,
        onThreshold:() => {
          if (trip === passage) entryDialog.classList.add('at-threshold');
        },
        onFinish:() => visitRoom(trip)
      });
      if (!trip.animation) visitRoom(trip);
      else if (!trip.leaving) trip.guard = setTimeout(() => visitRoom(trip), 4500);
    } catch {
      visitRoom(trip);
    }
  }

  function coursePath(slug, unit, mode) {
    return ['#course', slug, unit, mode].filter(Boolean).join('/');
  }

  function showGalaxy() {
    if (!currentCourse) return;
    const planet = planetLinks.get(currentCourse);
    clearFlight();
    resetGesture();
    if (dialog.open) dialog.close();
    scene?.destroy();
    scene = null;
    currentCourse = '';
    world.hidden = true;
    galaxy.hidden = false;
    document.title = homeTitle;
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

  function makeStation(slug, station, index, isDock) {
    const link = document.createElement('a');
    link.className = isDock ? 'dock-building' : 'unit-building';
    link.dataset.station = String(index);
    link.dataset.id = station.id;
    link.href = roomUrl(slug, station.id);
    link.setAttribute('aria-label', station.title + ' 건물');
    const badge = document.createElement('span');
    badge.className = 'station-badge';
    badge.setAttribute('aria-hidden', 'true');
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('viewBox', '0 0 24 24');
    const mark = document.createElementNS(icon.namespaceURI, 'path');
    mark.setAttribute('d', station.icon);
    icon.append(mark);
    badge.append(icon);
    const title = document.createElement('span');
    title.className = 'station-name';
    title.textContent = station.title;
    link.append(badge, title);
    return link;
  }

  function enterCourse(slug, course, origin) {
    clearFlight();
    resetGesture();
    setHovered(-1);
    if (dialog.open) dialog.close();
    scene?.destroy();
    scene = null;
    currentCourse = slug;
    const planet = planetLinks.get(slug);
    const tone = planet.style.getPropertyValue('--tone');
    for (const container of [world, dialog]) {
      container.dataset.course = slug;
      container.style.setProperty('--tone', tone);
    }
    const symbol = byId('planet-symbol');
    symbol.src = planet.querySelector('img').src;
    byId('planet-title').textContent = course.name;
    byId('planet-place').textContent = course.world;
    buildings.classList.remove('on-map');
    buildings.replaceChildren(...stations.map((station, i) => makeStation(slug, station, i, false)));
    dock.replaceChildren(...stations.map((station, i) => makeStation(slug, station, i, true)));
    galaxy.hidden = true;
    world.hidden = false;
    const arriving = !!origin && !!window.PlanetArrival && !motionPaused;
    world.inert = arriving;
    window.dispatchEvent(new Event('galaxyvisibility'));
    window.scrollTo(0, 0);
    // The building links also work as a list when the canvas is unavailable.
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

  // Previously shared unit-only links still let students choose how to study.
  function showUnit(slug, course, unit) {
    const index = course.units.indexOf(unit);
    byId('unit-place').textContent = course.name + ' · ' + (index + 1) + '단원';
    byId('unit-title').textContent = unit.title;
    for (const link of modeLinks) link.href = roomUrl(slug, link.dataset.mode, unit.id);
    if (!dialog.open) dialog.showModal();
    byId('unit-title').focus({preventScroll:true});
  }

  function route(origin) {
    resetEntry(false);
    const [section, slug, unitId, view] = location.hash.slice(1).split('/');
    const course = section === 'course' && planetLinks.has(slug) && courses?.[slug];
    if (!course) {
      showGalaxy();
      return;
    }
    const unit = course.units.find(item => item.id === unitId);
    if (stationById.has(unitId)) {
      location.replace(roomUrl(slug, unitId));
      return;
    }
    if (unit && modeLinks.some(link => link.dataset.mode === view)) {
      location.replace(roomUrl(slug, view, unit.id));
      return;
    }
    const canonical = coursePath(slug, unit?.id);
    if (location.hash !== canonical) history.replaceState(null, '', canonical);
    if (slug !== currentCourse) enterCourse(slug, course, origin);
    else if (flight) clearFlight();
    if (unit) showUnit(slug, course, unit);
    else if (dialog.open) {
      dialog.close();
      byId('planet-title').focus({preventScroll:true});
    }
    document.title = [unit?.title, course.name, 'WOONIVERSE'].filter(Boolean).join(' · ');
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
    button.addEventListener('click', () => {
      // A stationary island can still be entered through its front door.
      skipEntryMotion = button.id === 'motion' && !motionPaused;
      setMotionPaused(!motionPaused);
    });
  }
  reducedMotion.addEventListener('change', event => setMotionPaused(event.matches));
  setMotionPaused(motionPaused);

  buildings.addEventListener('click', followBuilding);
  dock.addEventListener('click', followBuilding);
  byId('entry-skip').addEventListener('click', () => visitRoom(passage));
  entryDialog.addEventListener('cancel', event => {
    event.preventDefault();
    if (!passage?.leaving) resetEntry(true);
  });
  window.addEventListener('pagehide', () => resetEntry(false));
  window.addEventListener('pageshow', event => {
    if (event.persisted) { resetEntry(false); syncRotation(); }
  });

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
    if (!link) return scene?.pick?.(event.clientX, event.clientY) ?? -1;
    const linkedIndex = Number(link.dataset.station);
    if (event.pointerType !== 'touch') return linkedIndex;
    // Touch browsers can expand a nearby plaque's hit area onto a different
    // building. Honor a plaque directly under the finger, then the visible mesh.
    const underFinger = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-station]');
    if (underFinger) return Number(underFinger.dataset.station);
    const meshIndex = scene?.pick?.(event.clientX, event.clientY) ?? -1;
    return meshIndex >= 0 ? meshIndex : linkedIndex;
  }
  function resetGesture() {
    modelPress = null;
    pressedPointer = null;
    surface.classList.remove('is-dragging');
  }
  byId('turn-island-left').addEventListener('click', () => scene?.turnBy(Math.PI / 8));
  byId('turn-island-right').addEventListener('click', () => scene?.turnBy(-Math.PI / 8));
  surface.addEventListener('pointermove', event => {
    if (event.pointerType !== 'touch' && pressedPointer === null) setHovered(stationAt(event));
  });
  window.addEventListener('pointermove', event => {
    if (event.pointerId !== pressedPointer || !modelPress) return;
    const press = modelPress;
    const dx = event.clientX - press.x, dy = event.clientY - press.y;
    if (!press.axis && Math.max(Math.abs(dx),Math.abs(dy)) > 9) {
      press.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      suppressDragClick = true;
      if (press.axis === 'x') {
        setHovered(-1);
        surface.classList.add('is-dragging');
        surface.setPointerCapture(event.pointerId);
      }
    }
    if (press.axis === 'x') {
      const delta = event.clientX - press.previousX;
      scene?.turnBy(-delta * Math.PI / Math.max(260,surface.clientWidth * .76));
      press.previousX = event.clientX;
    }
  });
  surface.addEventListener('pointerleave', () => setHovered(-1));
  dock.addEventListener('pointerover', event => {
    const link = event.target.closest('[data-station]');
    if (link) setHovered(Number(link.dataset.station));
  });
  dock.addEventListener('pointerleave', () => setHovered(-1));
  surface.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || event.ctrlKey || event.metaKey ||
        event.altKey || event.shiftKey || !scene || passage || flight) return;
    suppressDragClick = false;
    pressedPointer = event.pointerId;
    const index = stationAt(event);
    const nativeLink = event.target.closest('.unit-building');
    const adjusted = !!nativeLink && Number(nativeLink.dataset.station) !== index;
    modelPress = {index,anchor:adjusted ? null : nativeLink,adjusted,
      x:event.clientX,y:event.clientY,previousX:event.clientX,axis:null};
    syncRotation();
  });
  surface.addEventListener('dragstart', event => event.preventDefault());
  surface.addEventListener('click', event => {
    if (!suppressDragClick || !event.detail) return;
    event.preventDefault();
    event.stopPropagation();
    suppressDragClick = false;
  },true);
  function releasePointer(event) {
    if (pressedPointer !== event.pointerId) return;
    const press = modelPress;
    resetGesture();
    // The browser may still send a compatibility click to the adjusted plaque,
    // even when the touch ended on a different mesh or was cancelled.
    if (press?.adjusted) suppressDragClick = true;
    if (press && !press.anchor && !press.axis && press.index >= 0 &&
        event.type === 'pointerup' && surface.contains(event.target) &&
        Math.hypot(event.clientX - press.x, event.clientY - press.y) < 12 &&
        stationAt(event) === press.index) {
      suppressDragClick = true;
      buildings.children[press.index].click();
    }
    syncRotation();
  }
  window.addEventListener('pointerup', releasePointer);
  window.addEventListener('pointercancel', releasePointer);
  window.addEventListener('blur', () => { resetGesture(); syncRotation(); });
  buildings.addEventListener('focusin', syncRotation);
  buildings.addEventListener('focusout', () => queueMicrotask(syncRotation));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      resetGesture();
      if (flight) finishFlight(flight);
      if (passage && !passage.leaving) resetEntry(false);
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
