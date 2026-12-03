const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const markup = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const items = entries => entries.map(text => '<li>'+markup(text)+'</li>').join('');
const unitTag = key => '<span class="tag '+markup(key)+'">'+markup(units[key].label)+'</span>';
const dialog = $('#modal');
const modalBody = $('#modal-body');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let releaseModal = () => {};

function openModal(tag,title,html) {
  $('#modal-tag').textContent = tag;
  $('#modal-title').textContent = title;
  modalBody.innerHTML = html;
  dialog.showModal();
}

dialog?.addEventListener('close', () => {
  releaseModal();
  releaseModal = () => {};
});

if ($('#sim-list')) {
  const equations = {motion:'y = v₀ᵧt − ½gt²', wave:'v = fλ', circuit:'V = IR'};
  const builtInCards = Object.keys(labSettings).map(key => {
    const unit = units[key];
    const featured = key === 'motion';
    const art = featured
      ? '<img class="cover" src="./projectile-study.webp" width="1200" height="800" loading="lazy" alt="">'
      : '<canvas class="cover" data-cover="'+key+'" aria-hidden="true"></canvas>';
    return '<article class="sim-card '+(featured ? 'feature' : 'companion')+'"><figure class="sim-figure">'+art+
      '<figcaption class="formula">'+equations[key]+'</figcaption></figure><div class="card-body">'+unitTag(key)+
      '<h3>'+markup(unit.title)+'</h3><p>'+markup(unit.summary)+'</p><button type="button" class="sim-link" data-lab="'+key+'" aria-label="'+
      markup(unit.title)+' 실행">실험하기 <span aria-hidden="true">↗</span></button></div></article>';
  });
  const externalCards = extraSimulations.map(simulation => {
    const cover = simulation.image ? '<img class="cover" src="'+markup(simulation.image)+'" loading="lazy" alt="">' : '';
    return '<article class="sim-card extra">'+cover+'<div class="card-body">'+unitTag(simulation.unit)+'<h3>'+markup(simulation.title)+
      '</h3><p>'+markup(simulation.summary)+'</p><a class="sim-link" href="'+markup(simulation.url)+'" target="_blank" rel="noopener">새 탭에서 실험하기 <span aria-hidden="true">↗</span></a></div></article>';
  });
  $('#sim-list').innerHTML = '<div class="lab-spread">'+builtInCards.join('')+'</div>'+
    (externalCards.length ? '<div class="additional-labs">'+externalCards.join('')+'</div>' : '');

  const covers = new ResizeObserver(entries => {
    for (const {target} of entries) {
      const key = target.dataset.cover;
      const values = labSettings[key].controls.map(control => control[4]);
      drawLab(target,key,...values,key === 'motion' ? 0.38 : 0.34,true);
    }
  });
  $$('[data-cover]').forEach(canvas => covers.observe(canvas));
  $$('[data-lab]').forEach(button => button.addEventListener('click',() => openLab(button.dataset.lab)));

  function openLab(key) {
    const unit = units[key];
    const settings = labSettings[key];
    const controlHtml = settings.controls.map(([label,min,max,step,value],index) =>
      '<label for="param-'+index+'"><span>'+label+' <output for="param-'+index+'"></output></span><input type="range" id="param-'+index+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"></label>'
    ).join('');
    openModal(unit.label+' · 실험실',unit.title,
      '<p>'+unit.summary+'</p><canvas class="lab-chart" aria-label="'+unit.title+' 시각화" role="img"></canvas><div class="lab-controls">'+controlHtml+
      '</div><p class="lab-result" role="status"></p><div class="quiz-actions"><button type="button" id="sim-play" class="btn bright"></button><button type="button" id="sim-reset" class="btn paper">초기화</button></div><p class="study-note">'+settings.model+'</p>');
    const chart = $('.lab-chart',dialog);
    const inputs = $$('.lab-controls input',dialog);
    const outputs = $$('.lab-controls output',dialog);
    const play = $('#sim-play',dialog);
    const observer = new ResizeObserver(paint);
    let running = key !== 'motion' && !reducedMotion.matches;
    let phase = 0;
    let frame = 0;
    let last = performance.now();
    let values;

    function paint() {
      drawLab(chart,key,...values,phase);
    }
    function read() {
      values = inputs.map((input,index) => {
        const value = Number(input.value);
        const step = settings.controls[index][3];
        outputs[index].value = (step < 1 ? value.toFixed(1) : value)+settings.controls[index][5];
        return value;
      });
      if (key === 'motion') phase = 0;
      $('.lab-result',dialog).textContent = resultText(key,...values);
      paint();
    }
    function buttonLabel() {
      play.textContent = running ? '일시 정지' : key === 'motion' ? (phase > 0 && phase < 1 ? '이어서 재생' : '발사') : '재생';
    }
    function tick(now) {
      const dt = Math.min(0.08, (now-last)/1000);
      const [a,b] = values;
      last = now;
      if (key === 'motion') {
        phase = Math.min(1,phase + dt/projectile(a,b).duration);
        if (phase === 1) {
          running = false;
          buttonLabel();
        }
      } else {
        const rate = key === 'wave' ? a : Math.min(6,a/b)/2;
        phase = (phase+dt*rate)%1;
      }
      paint();
      if (running) frame = requestAnimationFrame(tick);
    }
    play.addEventListener('click',() => {
      if (key === 'motion' && reducedMotion.matches) {
        phase = 1;
        paint();
        buttonLabel();
        return;
      }
      running = !running;
      if (running) {
        if (phase === 1) phase = 0;
        last = performance.now();
        frame = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(frame);
      }
      buttonLabel();
    });
    $('#sim-reset',dialog).addEventListener('click',() => {
      running = false;
      cancelAnimationFrame(frame);
      phase = 0;
      inputs.forEach((input,index) => {input.value = settings.controls[index][4];});
      read();
      buttonLabel();
    });
    inputs.forEach(input => input.addEventListener('input',read));
    releaseModal = () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
    read();
    observer.observe(chart);
    buttonLabel();
    if (running) frame = requestAnimationFrame(tick);
  }
}

if ($('#material-list')) {
  const filters = $('#material-filters');
  const search = $('#material-search');
  const materialList = $('#material-list');
  let activeUnit = 'all';

  filters.innerHTML = [['all','전체'], ...Object.entries(units).map(([key,unit]) => [key,unit.label])].map(([key,label]) =>
    '<button type="button" data-unit="'+key+'" aria-pressed="'+String(key === activeUnit)+'">'+label+'</button>'
  ).join('');
  $$('[data-unit]',filters).forEach(button => button.addEventListener('click',() => {
    activeUnit = button.dataset.unit;
    $$('[data-unit]',filters).forEach(option => option.setAttribute('aria-pressed', String(option === button)));
    renderMaterials();
  }));
  search.addEventListener('input',renderMaterials);

  function renderMaterials() {
    const query = search.value.trim().toLocaleLowerCase();
    const matches = materials.map((material,index) => ({material,index})).filter(({material}) => {
      const searchable = [material.title,material.summary,units[material.unit].label,...(material.concepts || [])].join(' ').toLocaleLowerCase();
      return (activeUnit === 'all' || activeUnit === material.unit) && searchable.includes(query);
    });
    materialList.innerHTML = matches.map(({material,index}) => {
      const hasNotes = material.concepts?.length || material.activity?.length;
      const extension = material.file?.split(/[?#]/)[0].split('/').pop().match(/\.([a-z0-9]+)$/i)?.[1].toUpperCase();
      const format = material.file ? (extension === 'HTM' ? 'HTML' : extension || '파일') : '노트';
      return '<article class="material-row"><div class="archive-meta"><span class="file-format">'+markup(format)+'</span>'+unitTag(material.unit)+'</div>'+
        '<div class="archive-description"><h3>'+markup(material.title)+'</h3><p>'+markup(material.summary || '')+'</p></div><div class="material-actions">'+
        (hasNotes ? '<button type="button" data-notes="'+index+'" class="archive-link">자료 읽기 <span aria-hidden="true">→</span></button>' : '')+
        (material.file ? '<a class="archive-link" href="'+markup(material.file)+'">'+markup(material.fileLabel || format+' 열기')+' <span aria-hidden="true">→</span></a>' : '')+
        '</div></article>';
    }).join('');
    $('#material-state').textContent = matches.length ? '' : '검색 조건에 맞는 자료가 없습니다.';
    $$('[data-notes]',materialList).forEach(button => button.addEventListener('click',() => {
      const material = materials[button.dataset.notes];
      openModal(units[material.unit].label+' · 수업 자료',material.title,
        '<p>'+markup(material.summary)+'</p>'+(material.concepts?.length ? '<h3>핵심 개념</h3><ul>'+items(material.concepts)+'</ul>' : '')+
        (material.activity?.length ? '<h3>탐구 활동</h3><ol>'+items(material.activity)+'</ol>' : '')+
        '<div class="quiz-actions"><button type="button" class="btn paper" id="print-notes">자료 인쇄</button></div>');
      $('#print-notes').addEventListener('click',() => window.print());
    }));
  }
  renderMaterials();

  $('#teacher').addEventListener('click',() => {
    const owner = location.hostname.endsWith('.github.io') ? location.hostname.slice(0,-10) : '';
    const project = location.pathname.split('/').filter(Boolean)[0];
    const repo = project && !project.includes('.') ? project : owner+'.github.io';
    const github = owner ? 'https://github.com/'+encodeURIComponent(owner)+'/'+encodeURIComponent(repo) : '';
    openModal('교사용 · 자료 등록','수업 자료 올리기',
      '<div class="teacher-guide"><p>GitHub 저장소를 편집할 수 있는 교사가 아래 순서로 자료를 등록합니다.</p><ol><li>PDF 학습지나 HTML 수업자료를 올립니다. HTML이 그림이나 스타일 파일을 사용한다면 같은 폴더 구조로 함께 올립니다.</li><li><code>content.js</code>의 <code>materials</code> 목록에 제목, 단원, 파일 경로를 추가합니다.</li><li>변경 사항을 커밋하고 홈페이지 수업 자료실에서 자료를 열어 봅니다.</li></ol><h3>등록할 항목 예시</h3><pre>{ unit: "motion", title: "운동 활동지", summary: "속도 그래프 해석", file: "./motion.pdf" },</pre>'+
      (github ? '<a href="'+github+'/upload/main/" target="_blank" rel="noopener" class="btn paper teacher-link">GitHub에서 파일 올리기</a> ' : '')+
      '<a href="./README.md" class="btn paper teacher-link">운영 안내 읽기</a></div>');
  });
}

if ($('#quiz')) {
  const quiz = $('#quiz');
  let selectedQuestion = 0;
  const attempts = questions.map(() => ({choice:null,hint:false,checked:false}));
  $('#question-nav').innerHTML = questions.map((question,index) =>
    '<button type="button" data-question="'+index+'">'+markup(units[question.unit].label+' · '+question.title)+'</button>'
  ).join('');
  $$('[data-question]').forEach(button => button.addEventListener('click',() => {
    selectedQuestion = Number(button.dataset.question);
    renderQuestion();
  }));

  function renderQuestion() {
    const question = questions[selectedQuestion];
    const attempt = attempts[selectedQuestion];
    $$('[data-question]').forEach((button,index) => button.setAttribute('aria-pressed',String(index === selectedQuestion)));
    quiz.innerHTML = unitTag(question.unit)+'<h3 id="problem-title">'+markup(question.prompt)+'</h3><div class="answers" role="group" aria-labelledby="problem-title">'+
      question.choices.map((choice,index) => '<button type="button">'+(index+1)+'. '+markup(choice)+'</button>').join('')+
      '</div><div class="quiz-actions"><button type="button" class="btn bright" id="check-answer">정답과 풀이 확인</button><button type="button" class="btn paper" id="hint" aria-controls="hint-text">힌트 보기</button></div>'+
      '<p id="hint-text" class="feedback" hidden>'+markup(question.hint)+'</p><div id="solution" class="feedback" role="status" hidden></div>';
    const choiceButtons = $$('.answers button',quiz);
    const check = $('#check-answer');
    const hint = $('#hint');
    const solution = $('#solution');
    function reflect() {
      choiceButtons.forEach((button,index) => button.setAttribute('aria-pressed',String(index === attempt.choice)));
      check.disabled = attempt.choice === null;
      hint.setAttribute('aria-expanded',String(attempt.hint));
      hint.textContent = attempt.hint ? '힌트 닫기' : '힌트 보기';
      $('#hint-text').hidden = !attempt.hint;
      solution.hidden = !attempt.checked;
      if (attempt.checked) {
        solution.innerHTML = '<strong>'+(attempt.choice === question.correct ? '정답이에요.' : '정답은 '+(question.correct+1)+'번입니다.')+'</strong><ol>'+items(question.steps)+'</ol>';
      }
    }
    choiceButtons.forEach((button,index) => button.addEventListener('click',() => {
      attempt.choice = index;
      attempt.checked = false;
      reflect();
    }));
    hint.addEventListener('click',() => {attempt.hint = !attempt.hint; reflect();});
    check.addEventListener('click',() => {attempt.checked = true; reflect();});
    reflect();
  }
  renderQuestion();
}

if ($('#career-form')) {
  const careerForm = $('#career-form');
  const careerInput = $('#career-input');
  const careerResults = $('#career-results');
  const exampleCareer = careers.find(career => career.terms.includes('건축')) || careers[0];
  if (exampleCareer?.ideas.length) {
    const idea = exampleCareer.ideas[1] || exampleCareer.ideas[0];
    careerResults.innerHTML = '<div class="career-empty"><p>예시 탐구 · '+markup(exampleCareer.name)+'</p><b>'+markup(idea.title)+'</b>'+
      '<button type="button" class="example-link" id="career-example">이 분야 탐구 보기 <span aria-hidden="true">→</span></button></div>';
    $('#career-example').addEventListener('click',() => {
      careerInput.value = exampleCareer.name;
      careerForm.requestSubmit();
    });
  }
  $('#career-chips').innerHTML = careers.map((career,index) => '<button type="button" data-track="'+index+'">'+markup(career.name)+'</button>').join('');
  $$('[data-track]').forEach(button => button.addEventListener('click',() => {
    const career = careers[Number(button.dataset.track)];
    careerInput.value = career.name;
    careerForm.requestSubmit();
  }));

  function careerMatches(raw) {
    const normalized = raw.normalize('NFKC').toLowerCase();
    const compact = normalized.replace(/[\s·/&+_-]+/g,'');
    const words = normalized.split(/[^a-z0-9]+/).filter(Boolean);
    return careers.filter(career =>
      compact === career.name.toLowerCase().replace(/[·\s]/g,'') ||
      career.terms.some(term => /^[a-z]+$/.test(term) ? words.includes(term) : compact.includes(term))
    );
  }

  function ideaHtml(idea) {
    return '<dl class="career-result"><dt>탐구 질문</dt><dd>'+markup(idea.title)+'</dd><dt>실험 방법</dt><dd>'+markup(idea.method)+
      '</dd><dt>기록할 데이터</dt><dd>'+markup(idea.measure)+'</dd><dt>연결 개념</dt><dd>'+markup(idea.concept)+'</dd></dl>';
  }

  careerForm.addEventListener('submit',event => {
    event.preventDefault();
    const query = careerInput.value.trim();
    if (!query) {
      careerInput.setCustomValidity('관심 진로나 전공을 입력해 주세요.');
      careerInput.reportValidity();
      return;
    }
    const matches = careerMatches(query);
    if (!matches.length) {
      careerResults.innerHTML = '<h3>“'+markup(query)+'”에 맞는 주제가 아직 없어요.</h3><p class="career-note">왼쪽의 관심 분야를 골라 보세요. 아래 질문으로 원하는 진로에 맞는 주제를 직접 좁힐 수도 있습니다.</p><ol><li>그 분야에서 측정하는 물리량은 무엇인가요?</li><li>한 가지 조건만 바꾸면 어떤 값이 달라질까요?</li><li>학교에서 어떤 도구로 그 값을 반복해서 잴 수 있을까요?</li></ol>';
      return;
    }
    careerResults.innerHTML = '<h3>“'+markup(query)+'”에 연결되는 물리 탐구</h3>'+matches.map((career,index) =>
      '<details'+(index === 0 ? ' open' : '')+'><summary>'+markup(career.name)+' · '+career.ideas.length+'개 주제</summary>'+career.ideas.map(ideaHtml).join('')+'</details>'
    ).join('');
  });
  careerInput.addEventListener('input',() => careerInput.setCustomValidity(''));
}
