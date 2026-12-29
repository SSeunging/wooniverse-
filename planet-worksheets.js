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
    mechanics: {
      unit: 'heat', title: '움직이는 피스톤의 에너지 장부',
      setup: '마찰을 무시할 수 있는 피스톤 안의 기체가 열을 받고 팽창했다. 표에서 일은 기체가 외부에 한 일을 뜻한다.',
      columns: ['과정', '받은 열 (J)', '외부에 한 일 (J)'],
      rows: [['A', '150', '40'], ['B', '150', '90']],
      questions: [
        '기체가 얻은 에너지와 외부로 전달한 에너지를 각각 어떤 항목에서 읽을 수 있나요?',
        '과정 A와 B에서 기체의 내부 에너지가 얼마나 변했는지 계산하고 증가 또는 감소를 표시하세요.',
        '피스톤을 고정하고 기체에 열 150 J을 공급한다면 결과가 어떻게 바뀔까요? 기체가 하는 일과 내부 에너지 변화를 연결해 설명하세요.'
      ]
    },
    'em-quantum': {
      unit: 'optics', title: '볼록 렌즈로 맺은 상 관찰하기',
      setup: '높이 2.0 cm인 물체와 볼록 렌즈를 놓고 스크린을 움직여 선명한 실상을 찾았다. 거리는 렌즈 중심에서 측정했고, 상의 높이는 크기만 기록했다.',
      columns: ['물체 거리 (cm)', '상 거리 (cm)', '상 높이 (cm)'],
      rows: [['30', '15', '1.0'], ['20', '20', '2.0'], ['15', '30', '4.0']],
      questions: [
        '물체를 렌즈 쪽으로 옮기면 선명한 상을 얻기 위해 스크린을 어느 방향으로 옮겨야 했나요?',
        '상 높이를 물체 높이로 나누어 세 경우의 배율을 구하세요. 상 거리를 물체 거리로 나눈 값과 비교하세요.',
        '이 실험에서 물체보다 큰 실상을 얻은 배치를 고르고, 그때 필요한 렌즈와 스크린 사이의 거리를 쓰세요.'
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

  function render(container, slug, course) {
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
    const links = slug === 'mechanics' ? libraryLinks(course) : null;
    container.replaceChildren(...(links ? [links] : []), toolbar, paper);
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
    if (!paper) return;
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
