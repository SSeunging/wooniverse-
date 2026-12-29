(() => {
  'use strict';

  const main = new URL('.', document.currentScript.src);
  const kind = document.body.dataset.kind;
  const rooms = {
    worksheets: {name: '학습지'},
    lessons: {name: '수업자료', site: 'wooniverse-core', hash: 'library', catalog: '수업자료 전체 목록'},
    labs: {name: '시뮬레이션', site: 'wooniverse-base', hash: 'base', catalog: '시뮬레이션 탐험 기지'},
    problems: {name: '문제풀이', catalog: '문제풀이 전체 목록'}
  };
  const room = rooms[kind];
  const courses = window.PLANET_COURSES;
  const slug = new URLSearchParams(location.search).get('course');
  const course = courses && Object.hasOwn(courses, slug) ? courses[slug] : null;
  const byId = id => document.getElementById(id);
  const nav = byId('room-units');
  const content = byId('room-content');
  const heading = byId('room-unit-title');
  const catalog = byId('room-catalog');
  if (!room || !courses) return;

  // These topic IDs are the public routes in Base's 전자기와 양자 실험실.
  // The topic labels also identify the existing untagged lessons in Core.
  const emTopics = {
    fields: {
      field:'전기장과 전위', polar:'정전기 유도와 유전 분극', wire:'전류에 의한 자기장',
      lorentz:'로런츠 힘', flux:'전자기 유도', resonance:'회로 소자와 반도체 소자'
    },
    optics: {
      slits:'파동의 간섭과 회절', lens:'렌즈와 상', polarizer:'편광의 원리와 활용', laser:'레이저의 원리와 활용'
    },
    quantum: {
      photo:'광전 효과', matter:'물질파', qubit:'양자 기술', tunnel:'양자 터널 효과',
      atom:'현대 원자 모형', star:'별의 에너지와 스펙트럼'
    }
  };
  const catalogGroups = {
    'em-quantum': {fields:'electromagnetism', optics:'waves', quantum:'modern'},
    mechanics: {motion:'mechanics'}
  };
  const normalized = value => value.normalize('NFC').replace(/[\s_]+/g,'');

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  byId('room-title').textContent = room.name;
  if (!course) {
    document.title = room.name + ' · 과목 선택 · WOONIVERSE';
    byId('room-back').href = new URL('./#home', main);
    byId('room-course').textContent = '과목 선택';
    byId('room-world').hidden = true;
    byId('room-globe').hidden = true;
    if (catalog) catalog.hidden = true;
    heading.textContent = '과목을 선택하세요';
    nav.setAttribute('aria-label', '과목 선택');
    for (const [id, item] of Object.entries(courses)) {
      const link = element('a', '', item.name);
      const address = new URL(location.href);
      address.searchParams.set('course',id);
      address.hash = '';
      link.href = address;
      nav.append(link);
    }
    return;
  }

  document.body.dataset.course = slug;
  document.body.style.setProperty('--tone', course.tone);
  const interior = course.rooms?.[kind];
  const artwork = interior?.image || new URL('interior-' + slug + '.webp', main).href;
  document.body.style.setProperty('--scene', 'url("' + artwork + '")');
  byId('room-course').textContent = course.name;
  byId('room-world').textContent = interior?.title || course.world;
  byId('room-globe').src = new URL(course.globe, main);
  byId('room-back').href = new URL('./#course/' + slug, main);
  byId('room-back').setAttribute('aria-label', course.name + ' 공중섬으로 돌아가기');
  document.title = course.name + ' ' + room.name + ' · WOONIVERSE';

  const viewLink = element('a', 'room-view-link', '실내 크게 보기');
  viewLink.href = artwork;
  document.querySelector('.room-bar .room-brand').before(viewLink);
  if (typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
    const viewer = document.createElement('dialog');
    viewer.id = 'room-view';
    const placeName = interior?.title || course.world;
    viewer.setAttribute('aria-label', placeName + ' 실내 전경');
    const picture = document.createElement('img');
    picture.alt = placeName + ' 전체 모습';
    const close = element('button', '', '닫기');
    close.type = 'button';
    close.autofocus = true;
    close.addEventListener('click', () => viewer.close());
    viewer.append(picture, close);
    document.body.append(viewer);
    viewLink.setAttribute('aria-haspopup', 'dialog');
    viewLink.addEventListener('click', event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      if (!picture.getAttribute('src')) picture.src = artwork;
      viewer.showModal();
    });
  }

  if (kind === 'worksheets') {
    nav.hidden = true;
    heading.hidden = true;
    if (catalog) catalog.hidden = true;
    content.setAttribute('aria-label', course.name + ' 학습지');
    window.PlanetWorksheets.render(content, slug, course);
    return;
  }

  const site = kind === 'problems' ? main : new URL('../' + room.site + '/', main);
  const currentIndex = kind === 'lessons' ? window.CORE_FILES : null;
  const indexed = Array.isArray(currentIndex) ? new Set(
    currentIndex.filter(path => typeof path === 'string').map(path => path.replace(/^\//, '').normalize('NFC'))
  ) : null;

  function belongs(topic, unit) {
    const tags = topic.courses || (topic.course ? [topic.course] : []);
    if (tags.length) return tags.includes(slug);
    const title = normalized(topic.title);
    if (slug === 'em-quantum') return Object.values(emTopics[unit.id] || {}).some(name => normalized(name) === title);
    return slug === 'mechanics' && unit.id === 'motion' && ['힘의합성','힘의합성학생용'].includes(title);
  }

  function catalogFiles(unit) {
    const files = [];
    const groupId = catalogGroups[slug]?.[unit.id] || unit.id;
    for (const group of window.UNITS || []) {
      for (const topic of group.topics) {
        if ((topic.courseUnit ? topic.courseUnit !== unit.id : group.id !== groupId) || !belongs(topic, unit)) continue;
        for (const format of ['html', 'pdf']) {
          if (!topic[format]) continue;
          const path = topic[format].replace(/^\.\//,'').normalize('NFC');
          const parts = path.split('/');
          if (!parts.every(part => part && part !== '.' && part !== '..') || /[\\:\x00-\x1f]|%[\da-f]{2}/i.test(path)) continue;
          if (indexed && /(^|\/)0[1-4]_/.test(path) && !indexed.has(path)) continue;
          files.push({label: topic.title, type: format.toUpperCase(), href: new URL(parts.map(encodeURIComponent).join('/'), site).href});
        }
      }
    }
    return files;
  }

  function resourcesFor(unit) {
    const resources = (unit[kind] || []).map(link => ({
      ...link, href: new URL(link.href, main).href,
      type: kind === 'labs' ? '실험' : /\.pdf(?:$|[?#])/i.test(link.href) ? 'PDF' : 'HTML'
    }));
    if (kind === 'labs' && slug === 'em-quantum') {
      for (const [id, label] of Object.entries(emTopics[unit.id] || {})) {
        resources.push({label, type:'실험', href:new URL('em-lab.html#' + id, site).href});
      }
    } else if (kind === 'lessons') {
      resources.push(...catalogFiles(unit));
    }
    return [...new Map(resources.map(resource => [resource.href, resource])).values()];
  }

  const resourcesByUnit = new Map(course.units.map(unit => [unit.id, resourcesFor(unit)]));
  if (catalog && kind === 'problems') {
    catalog.hidden = !course.problemIndex || !course.units.some(unit => resourcesByUnit.get(unit.id).length);
    if (!catalog.hidden) {
      catalog.href = new URL(course.problemIndex, main);
      catalog.textContent = room.catalog;
    }
  }
  const tabs = course.units.map((unit, index) => {
    const link = element('a', 'room-unit');
    link.href = '#unit/' + unit.id;
    link.append(element('small', '', (index + 1) + '단원'), element('strong', '', unit.title));
    nav.append(link);
    return link;
  });

  function fileList(resources) {
    const list = element('ul','room-resource-list');
    for (const resource of resources) {
      const row = element('li');
      const link = element('a', 'room-resource');
      link.href = resource.href;
      link.target = '_blank';
      link.rel = 'noopener';
      link.setAttribute('aria-label', resource.label + ' · ' + resource.type + ' (새 탭)');
      const arrow = element('span', '', '↗');
      arrow.setAttribute('aria-hidden','true');
      link.append(element('small','',resource.type), element('strong','',resource.label), arrow);
      row.append(link);
      list.append(row);
    }
    return list;
  }

  function renderUnit() {
    const match = /^#unit\/([\w-]+)$/.exec(location.hash);
    const firstAvailable = kind !== 'problems' && course.units.find(unit => resourcesByUnit.get(unit.id).length);
    const unit = course.units.find(item => item.id === match?.[1]) || firstAvailable || course.units[0];
    const canonical = '#unit/' + unit.id;
    if (location.hash !== canonical) history.replaceState(history.state, '', canonical);
    tabs.forEach((tab, index) => {
      if (course.units[index] === unit) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    });
    heading.textContent = unit.title;
    document.title = [unit.title, course.name + ' ' + room.name, 'WOONIVERSE'].join(' · ');
    content.setAttribute('aria-label', unit.title + ' ' + room.name);
    if (catalog && kind !== 'problems') {
      const destination = new URL(site);
      destination.searchParams.set('course',slug);
      // The external catalogs display all currently tagged topics in the subject.
      destination.hash = room.hash;
      catalog.href = destination;
      catalog.textContent = room.catalog;
    }
    content.replaceChildren();
    const files = resourcesByUnit.get(unit.id);
    if (files.length) content.append(fileList(files));
    else if (kind === 'problems') {
      const pending = element('p', 'room-empty', '문제풀이 준비 중');
      pending.setAttribute('role', 'status');
      content.append(pending);
    } else {
      content.append(element('p','room-empty', unit.title + ' 단원에 등록된 ' + room.name + (kind === 'labs' ? '이' : '가') + ' 아직 없어요.'));
    }
  }
  window.addEventListener('hashchange', renderUnit);
  renderUnit();
})();
