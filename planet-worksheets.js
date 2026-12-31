(() => {
  'use strict';

  // Each worksheet uses sample observations so students can work from the same evidence.
  const sheets = {
    'integrated-1': {
      unit: 'foundations', title: '한 번의 진동에 걸리는 시간',
      setup: '세 모둠이 같은 진자를 작은 각도에서 놓았다. 추가 출발점으로 열 번 되돌아오는 데 걸린 시간을 비교해 보자.',
      columns: ['측정 모둠', '10회 왕복 시간 (s)'],
      rows: [['가', '15.8'], ['나', '16.0'], ['다', '16.2']],
      questions: [
        '세 측정값 중 가장 큰 값과 가장 작은 값의 차이를 단위와 함께 쓰세요.',
        '세 모둠의 평균 왕복 10회 시간으로부터 왕복 1회에 걸린 시간을 구하고 계산 과정을 쓰세요.',
        '같은 진자를 측정했는데도 값이 조금씩 달랐습니다. 가능한 원인 한 가지와 그 영향을 줄일 측정 방법을 쓰세요.'
      ]
    },
    'integrated-2': {
      unit: 'environment', title: '전구 두 개의 에너지 사용 설명서',
      setup: '두 전구가 같은 시간 동안 각각 전기 에너지 600 J을 사용했다. 이 모형에서는 전기에너지가 빛과 열 두 형태로만 전환된다고 가정한다.',
      columns: ['전구', '전기 에너지 (J)', '빛에너지 (J)'],
      rows: [['A', '600', '60'], ['B', '600', '150']],
      questions: [
        '전구 A와 B에서 열로 전환된 에너지를 각각 구하세요. 어떤 원리를 이용했나요?',
        '빛에너지를 유용한 출력으로 볼 때, 두 전구의 에너지 효율을 각각 백분율로 나타내세요.',
        '같은 양의 빛에너지를 얻는 데 전기 에너지가 덜 필요한 전구를 고르세요. 표의 수치로 이유를 설명하세요.'
      ]
    },
    physics: {
      unit: 'electricity', title: '전압과 전류에서 찾는 규칙',
      setup: '저항 하나를 전원에 연결한 모형 실험이다. 저항의 온도를 일정하게 유지하며 전압을 바꿔 전류를 측정했다.',
      columns: ['전압 (V)', '전류 (A)'],
      rows: [['1.0', '0.10'], ['2.0', '0.20'], ['3.0', '0.30']],
      questions: [
        '전압이 처음의 두 배, 세 배가 될 때 전류는 각각 어떻게 변했나요?',
        '세 측정에서 전압을 전류로 나눈 값을 구하고, 그 값이 나타내는 물리량과 단위를 쓰세요.',
        '같은 조건에서 전압을 4.5 V로 바꾸면 전류가 얼마일지 예상하세요. 예상에 사용한 관계를 식이나 문장으로 쓰세요.'
      ]
    },
    experiments: {
      unit: 'methods', title: '컵의 보온 효과를 어떻게 비교할까?',
      setup: '같은 컵 두 개에 같은 양의 따뜻한 물을 담았다. 한 컵만 천으로 감싸고 같은 방에 두었다. 아래는 모형 측정 자료다.',
      columns: ['시간 (분)', '감싸지 않은 컵 (°C)', '천으로 감싼 컵 (°C)'],
      rows: [['0', '60', '60'], ['5', '51', '55'], ['10', '45', '51']],
      questions: [
        '이 실험에서 의도적으로 바꾼 조건 하나와 같게 유지해야 하는 조건 두 가지를 쓰세요.',
        '10분 동안 각 컵의 물 온도가 얼마나 내려갔는지 구하고, 천의 보온 효과를 수치로 설명하세요.',
        '한 번만 측정한 결과로 결론을 내리기 전 어떤 자료를 더 모을까요? 반복 측정을 포함하여 후속 실험을 설계하세요.'
      ]
    }
  };

  const drafts = new Map();
  const draftKey = slug => 'wooniverse.worksheet.v1.' + slug;

  function loadDraft(slug) {
    if (drafts.has(slug)) return drafts.get(slug);
    let values = [];
    try {
      const stored = JSON.parse(sessionStorage.getItem(draftKey(slug)));
      if (Array.isArray(stored)) values = stored.map(v => typeof v === 'string' ? v : '');
    } catch { /* A tab without storage can still hold answers while it is open. */ }
    drafts.set(slug, values);
    return values;
  }

  function node(tag, className, value) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (value !== undefined) el.textContent = value;
    return el;
  }

  function dataTable(sheet) {
    const table = node('table', 'worksheet-table');
    table.createCaption().textContent = '탐구 자료';
    const head = table.createTHead().insertRow();
    for (const title of sheet.columns) {
      const th = node('th', '', title);
      th.scope = 'col';
      head.append(th);
    }
    const body = table.createTBody();
    for (const row of sheet.rows) {
      const tr = body.insertRow();
      for (const cell of row) tr.append(node('td', '', cell));
    }
    return table;
  }

  function libraryLinks(course) {
    // These teacher-published files are already cataloged under 시공간과 운동.
    const unit = course.units.find(item => item.id === 'motion');
    const links = unit?.lessons.filter(link => link.label.includes('힘의 합성') && link.label.includes('학생용')) || [];
    if (!links.length) return null;
    const section = node('section', 'worksheet-catalog');
    section.append(node('h3', '', '기존 배부 학습지'));
    for (const { label, href } of links) {
      const a = node('a', '', label + ' ↗');
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener';
      a.setAttribute('aria-label', label + ' (새 탭)');
      section.append(a);
    }
    return section;
  }


  const mechanicsBooks = [
    { id: 'motion', numeral: 'Ⅰ', topics: [
      ['힘과 운동', 3], ['포물선 운동', 3], ['원운동', 2],
      ['케플러 법칙과 중력', 3], ['탈출 속도', 2], ['일반 상대성 이론', 2]
    ] },
    { id: 'heat', numeral: 'Ⅱ', topics: [
      ['단열과 열팽창', 2], ['이상 기체 법칙', 3], ['열역학 제1법칙', 2],
      ['열기관과 열효율', 2], ['열역학 제2법칙', 2]
    ] },
    { id: 'sound', numeral: 'Ⅲ', topics: [
      ['단진동', 4], ['탄성파', 2], ['도플러 효과', 3], ['소리의 간섭', 3], ['정상파', 3]
    ] }
  ];

  const emBooks = [
    { id: 'fields', numeral: 'Ⅰ', topics: [
      ['전기장과 전위', 3], ['정전기 유도와 유전 분극', 2], ['전류에 의한 자기장', 3],
      ['로런츠 힘', 3], ['전자기 유도', 3], ['회로 소자와 반도체 소자', 3]
    ] },
    { id: 'optics', numeral: 'Ⅱ', topics: [
      ['파동의 간섭과 회절', 3], ['렌즈와 상', 3], ['편광의 원리와 활용', 2],
      ['레이저의 원리와 활용', 2]
    ] },
    { id: 'quantum', numeral: 'Ⅲ', topics: [
      ['광전 효과', 3], ['물질파', 3], ['양자 기술', 2],
      ['양자 터널 효과', 2], ['현대 원자 모형', 3], ['별의 에너지와 스펙트럼', 3]
    ] },
  ];

  // Original line drawings for each volume.
  function figure(kind) {
    const drawings = {
      motion: '<g transform="rotate(-25 50 40)"><circle cx="50" cy="40" r="22" fill="#f6d399" stroke="none"/><path d="M31 32q16-13 38 0M28 39q22-11 44-1M31 49q17-9 39-3" stroke="#a67949"/><ellipse cx="50" cy="40" rx="46" ry="11" stroke-dasharray="150 37" transform="rotate(180 50 40)"/><path d="M4 40a46 11 0 0 0 92 0" stroke-width="2"/><circle cx="87" cy="34" r="4" fill="#fff3d9"/></g>',
      heat: '<g stroke-width="1.8"><path d="M34 15h26m-20 0v21L19 65q-5 8 5 8h48q10 0 5-8L55 36V15"/><path fill="#f8c37a" stroke="none" d="M34 51q6-5 14-1t14 0l12 17q1 2-3 2H25q-3 0-2-2Z"/><circle cx="38" cy="61" r="3" stroke="#a04e33"/><circle cx="52" cy="55" r="2" fill="#fff3d9"/><path d="M54 27h-6m6 6h-4m7 6h-8M32 32q-9-5-3-11m38 12c10-10-5-13 4-22"/></g>',
      sound: Array.from({length:6}, (_,i) => '<path opacity="'+(1-.115*i)+'" d="M3 '+(40+i)+' C24 '+(40-i*12)+' 26 '+(4+i*11)+' 49 40 S74 '+(78-i*12)+' 97 40" stroke-width="1.65"/>').join('')+'<circle cx="49" cy="40" r="3.5" fill="#f3cf89"/><circle cx="20" cy="19" r="3" fill="#fff2c0"/>',
      fields: '<g stroke-width="1.5"><path d="M18 40C-8 -6 108 -6 82 40M18 40C-8 86 108 86 82 40M18 40Q50 -5 82 40M18 40Q50 85 82 40M18 40H82"/><path d="m48 14 5 4-5 4m0 14 5 4-5 4m0 14 5 4-5 4"/><circle cx="18" cy="40" r="11" fill="#ffa58f"/><circle cx="82" cy="40" r="11" fill="#8ddcfe"/><path d="M13 40h10m-5-5v10M77 40h10" stroke="#342443" stroke-width="2.5"/></g>',
      optics: '<g stroke-width="1.8"><path d="M12 67 45 11 77 67Z" fill="#cdb8ff" fill-opacity=".23"/><path d="M45 11 39 60 12 67m27-7 38 7" opacity=".55"/><path d="m3 53 24-12 33-4" stroke="#fffceb" stroke-width="2.5"/><path d="m60 37 36-3" stroke="#f89f8d"/><path d="m61 38 35 2" stroke="#ffdb8a"/><path d="m62 39 34 7" stroke="#98f1da"/><path d="m63 40 33 12" stroke="#88d4ff"/><path d="m64 41 32 17" stroke="#d8b8ff"/></g>',
      quantum: '<g stroke-width="1.65"><ellipse cx="50" cy="40" rx="44" ry="14"/><ellipse cx="50" cy="40" rx="44" ry="14" transform="rotate(60 50 40)"/><ellipse cx="50" cy="40" rx="44" ry="14" transform="rotate(-60 50 40)"/><circle cx="50" cy="40" r="8" fill="#ffcf89"/><circle cx="12" cy="33" r="3.5" fill="#bfedff"/><circle cx="84" cy="49" r="3" fill="#ffddda"/><circle cx="28" cy="78" r="2" fill="#d3bfff"/></g>',
      save: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5" stroke-width="1.8"/>'
    };
    const wrap = node('span', 'me-figure');
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML = '<svg viewBox="0 0 '+ (kind === 'save' ? '24 24' : '100 80') +
      '" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">' +
      drawings[kind] + '</svg>';
    return wrap;
  }

  function sheetLink(em, code, title, save = false) {
    const a = node('a', save ? 'me-save' : 'me-open');
    const version = em && (code === '12' || code === 'all') ? 3 : 2;
    a.href = (em ? './eq-sheet-' : './me-sheet-') + code + '.pdf?v=' + version;
    const description = title + ' PDF ' + (save ? '저장' : '열기 (새 탭)');
    a.title = description;
    a.setAttribute('aria-label', description);
    if (save) {
      a.download = (em ? 'WOONIVERSE_전자기와양자_' : 'WOONIVERSE_역학과에너지_') + title.replaceAll(' ', '_') + '_학생용.pdf';
      a.append(figure('save'));
    } else {
      a.target = '_blank';
      a.rel = 'noopener';
    }
    return a;
  }

  function showBooks(container, course, slug) {
    const em = slug === 'em-quantum';
    const books = em ? emBooks : mechanicsBooks;
    const pdfLink = (code, title, save) => sheetLink(em, code, title, save);
    const shelf = node('div', 'me-shelf');
    const intro = node('header', 'me-intro');
    const lead = node('div');
    const all = books.flatMap(book => book.topics);
    const count = all.reduce((sum, item) => sum + item[1], 0);
    lead.append(node('h2', '', '개념 학습지'), node('p', '', '학생용  ·  ' + all.length + '개 주제  ·  A4 ' + count + '쪽'));
    const total = node('div', 'me-total');
    const open = pdfLink('all', '전체 학습지');
    open.textContent = '전체 PDF 열기 ↗';
    total.append(open, pdfLink('all', '전체 학습지', true));
    intro.append(lead, total);
    const volumes = node('div', 'me-volumes');
    for (const [i, book] of books.entries()) {
      const unit = course.units.find(item => item.id === book.id);
      const volume = node('section', 'me-volume me-' + book.id);
      volume.id = 'unit/' + book.id;
      const head = node('header');
      const title = node('h3', '', unit.title);
      title.id = 'me-' + book.id;
      volume.setAttribute('aria-labelledby', title.id);
      head.append(node('small', '', book.numeral + ' 단원'), title, figure(book.id));
      const list = node('ol');
      for (const [j, [name, pages]] of book.topics.entries()) {
        const code = String(i + 1) + (j + 1);
        const li = node('li');
        const view = pdfLink(code, name);
        view.append(node('span', 'me-order', String(j + 1).padStart(2, '0')),
          node('strong', '', name), node('span', 'me-pages', pages + '쪽'));
        li.append(view, pdfLink(code, name, true));
        list.append(li);
      }
      volume.append(head, list);
      volumes.append(volume);
    }
    shelf.append(intro, volumes);
    const links = libraryLinks(course);
    container.replaceChildren(shelf, ...(links ? [links] : []));
    // The island also links directly to a volume from a lesson marker.
    const target = document.getElementById(location.hash.slice(1));
    if (target && volumes.contains(target)) requestAnimationFrame(() => target.scrollIntoView());
  }

  function render(container, slug, course) {
    if (slug === 'mechanics' || slug === 'em-quantum') {
      showBooks(container, course, slug);
      return true;
    }
    const sheet = sheets[slug];
    if (!sheet) return false;
    const draft = loadDraft(slug);
    const paper = node('article', 'worksheet-paper');
    paper.setAttribute('aria-label', sheet.title + ' 학습지');
    const unit = course.units.find(item => item.id === sheet.unit);
    paper.append(
      node('p', 'worksheet-subject', [course.name, unit?.title].filter(Boolean).join(' · ')),
      node('h3', 'worksheet-title', sheet.title),
      node('p', 'worksheet-context', sheet.setup),
      dataTable(sheet)
    );
    for (const [i, question] of sheet.questions.entries()) {
      const label = node('label', 'worksheet-question');
      label.append(node('span', '', (i + 1) + '. ' + question));
      const input = node('textarea', 'worksheet-answer');
      input.rows = 3;
      input.value = draft[i] || '';
      input.addEventListener('input', () => {
        draft[i] = input.value;
        try { sessionStorage.setItem(draftKey(slug), JSON.stringify(draft)); }
        catch { /* Keep the in-memory copy for navigation within this tab. */ }
      });
      label.append(input);
      paper.append(label);
    }
    const toolbar = node('div', 'worksheet-tools');
    const print = node('button', '', '학습지 인쇄');
    print.type = 'button';
    print.addEventListener('click', () => window.print());
    toolbar.append(print);
    container.replaceChildren(toolbar, paper);
    return true;
  }

  function clearPrintSheet() {
    document.querySelector('.worksheet-print-copy')?.remove();
    document.body.classList.remove('worksheet-printing');
  }

  // Print outside the modal's scroll container so long student responses can paginate.
  window.addEventListener('beforeprint', () => {
    clearPrintSheet();
    const paper = document.querySelector('#room-content .worksheet-paper, dialog[open] .worksheet-paper');
    if (!paper || paper.closest('details:not([open])')) return;
    const copy = paper.cloneNode(true);
    const answers = paper.querySelectorAll('textarea');
    copy.querySelectorAll('textarea').forEach((input, i) => {
      input.replaceWith(node('span', 'worksheet-print-answer', answers[i].value));
    });
    copy.classList.add('worksheet-print-copy');
    document.body.append(copy);
    document.body.classList.add('worksheet-printing');
  });
  window.addEventListener('afterprint', clearPrintSheet);
  window.PlanetWorksheets = { render };
})();
