(() => {
  'use strict';

  // Add a published HTML or PDF to the matching unit's lessons or problems array.
  // Each entry uses { label: '학생에게 보이는 이름', href: '공개 파일 주소' }.
  function unit(id, title, { problems = [], lessons = [], labs = [] } = {}) {
    return { id, title, problems, lessons, labs };
  }

  const base = 'https://sseunging.github.io/wooniverse-base/';
  const lab = (station, label) => ({ label, href: base + '#' + station + '/0' });
  const projectile = lab('launch', '포물선 운동');
  const satellite = lab('orbit', '중력과 위성 운동');
  const collision = lab('impact', '운동량과 충격량');
  const interference = lab('wave', '두 파원의 간섭');
  const refraction = lab('light', '빛의 굴절과 전반사');

  const lessonDirectory = 'https://sseunging.github.io/wooniverse-/' + encodeURIComponent('수업자료 업데이트 용') + '/';
  const forceLessons = ['html', 'pdf'].map(format => ({
    label: '힘의 합성 · 학생용 ' + format.toUpperCase(),
    href: lessonDirectory + encodeURIComponent('01_힘의_합성_학생용.' + format)
  }));

  const problemSets = {
    change: [
      {label:'지질 시대의 환경과 생물', href:'./통합과학2_1_지질 시대의 환경과 생물.html'},
      {label:'자연선택과 진화', href:'./통합과학2_1_자연선택과 진화.html'},
      {label:'생물다양성과 보전', href:'./통합과학2_1_생물다양성과 보전.html'},
      {label:'산화와 환원', href:'./통합과학2_1_산화와 환원.html'},
      {label:'산과 염기의 중화 반응', href:'./통합과학2_1_산과 염기의 중화 반응.html'},
      {label:'물질 변화에서 에너지 출입', href:'./통합과학2_1_물질 변화에서 에너지 출입.html'},
      {label:'변화와 다양성 종합', href:'./통합과학2_1_변화와 다양성 종합.html'}
    ],
    environment: [
      {label:'생태계의 구성 요소', href:'./통합과학2_2_생태계의 구성 요소.html'},
      {label:'생태계의 평형', href:'./통합과학2_2_생태계의 평형.html'},
      {label:'환경 변화가 생태계에 미치는 영향', href:'./통합과학2_2_환경 변화가 생태계에 미치는 영향.html'},
      {label:'온실 효과와 지구 온난화', href:'./통합과학2_2_온실 효과와 지구 온난화.html'},
      {label:'지구 환경 변화와 인간 생활', href:'./통합과학2_2_지구 환경 변화와 인간 생활.html'},
      {label:'태양 에너지의 생성과 전환', href:'./통합과학2_2_태양 에너지의 생성과 전환.html'},
      {label:'발전', href:'./통합과학2_2_발전.html'},
      {label:'에너지 효율과 신재생 에너지', href:'./통합과학2_2_에너지 효율과 신재생 에너지.html'},
      {label:'환경과 에너지 종합', href:'./통합과학2_2_환경과 에너지 종합.html'}
    ],
    future: [
      {label:'과학의 유용성과 빅데이터의 활용', href:'./통합과학2_3_과학의 유용성과 빅데이터의 활용.html'},
      {label:'과학 기술의 발전과 과학 윤리', href:'./통합과학2_3_과학 기술의 발전과 과학 윤리.html'},
      {label:'과학과 미래 사회 종합', href:'./통합과학2_3_과학과 미래 사회 종합.html'}
    ],
    foundations: [
      {label:'기본량과 측정', href:'./통합과학1_1_기본량과 측정.html'},
      {label:'신호와 디지털 정보', href:'./통합과학1_1_신호와 디지털 정보.html'},
      {label:'과학의 기초 종합', href:'./통합과학1_1_과학의 기초 종합.html'}
    ],
    matter: [
      {label:'우주 초기의 원소', href:'./통합과학1_2_우주 초기의 원소.html'},
      {label:'지구와 생명체를 이루는 원소의 생성', href:'./통합과학1_2_지구와 생명체를 이루는 원소의 생성.html'},
      {label:'원소의 주기성', href:'./통합과학1_2_원소의 주기성.html'},
      {label:'화학 결합과 물질의 성질', href:'./통합과학1_2_화학 결합과 물질의 성질.html'},
      {label:'자연의 구성 물질', href:'./통합과학1_2_자연의 구성 물질.html'},
      {label:'물질의 전기적 성질과 활용', href:'./통합과학1_2_물질의 전기적 성질과 활용.html'},
      {label:'물질과 규칙성 종합', href:'./통합과학1_2_물질과 규칙성 종합.html'}
    ],
    systems: [
      {label:'지구시스템의 구성 요소', href:'./통합과학1_3_지구시스템의 구성 요소.html'},
      {label:'지구시스템의 상호작용', href:'./통합과학1_3_지구시스템의 상호작용.html'},
      {label:'지권의 변화', href:'./통합과학1_3_지권의 변화.html'},
      {label:'중력장 내의 운동', href:'./통합과학1_3_중력장 내의 운동.html'},
      {label:'운동량과 충격량', href:'./통합과학1_3_운동량과 충격량.html'},
      {label:'생명 시스템의 기본 단위', href:'./통합과학1_3_생명 시스템의 기본 단위.html'},
      {label:'물질대사와 효소', href:'./통합과학1_3_물질대사와 효소.html'},
      {label:'세포 내 정보의 흐름', href:'./통합과학1_3_세포 내 정보의 흐름.html'},
      {label:'시스템과 상호작용 종합', href:'./통합과학1_3_시스템과 상호작용 종합.html'}
    ],
    forces: [
      {label:'평형과 안정성', href:'./물리학1_평형과 안정성.html'},
      {label:'등가속도 운동', href:'./물리학1_등가속도 운동.html'},
      {label:'작용 반작용과 운동량 보존', href:'./물리학1_작용 반작용과 운동량 보존.html'},
      {label:'역학적 에너지 보존', href:'./물리학1_역학적 에너지 보존.html'},
      {label:'열과 에너지 보존', href:'./물리학1_열과 에너지 보존.html'},
      {label:'열기관과 열효율', href:'./물리학1_열기관과 열효율.html'},
      {label:'힘과 에너지 종합', href:'./물리학1_힘과 에너지 종합.html'}
    ],
    electricity: [
      {label:'전기장과 전위차', href:'./물리학2_전기장과 전위차.html'},
      {label:'소비 전력', href:'./물리학2_소비 전력.html'},
      {label:'축전기의 활용', href:'./물리학2_축전기의 활용.html'},
      {label:'물질의 자성', href:'./물리학2_물질의 자성.html'},
      {label:'전류의 자기 작용', href:'./물리학2_전류의 자기 작용.html'},
      {label:'전자기 유도', href:'./물리학2_전자기 유도.html'},
      {label:'전기와 자기 종합', href:'./물리학2_전기와 자기 종합.html'}
    ],
    light: [
      {label:'빛의 중첩과 간섭', href:'./물리학3_빛의 중첩과 간섭.html'},
      {label:'빛의 굴절', href:'./물리학3_빛의 굴절.html'},
      {label:'빛과 물질의 이중성', href:'./물리학3_빛과 물질의 이중성.html'},
      {label:'스펙트럼과 에너지 준위', href:'./물리학3_스펙트럼과 에너지 준위.html'},
      {label:'에너지띠와 반도체', href:'./물리학3_에너지띠와 반도체.html'},
      {label:'특수 상대성 이론', href:'./물리학3_특수 상대성 이론.html'},
      {label:'빛과 물질 종합', href:'./물리학3_빛과 물질 종합.html'}
    ],
    motion: [
      {label:'힘과 운동', href:'./역학1_힘과 운동.html'},
      {label:'포물선 운동', href:'./역학1_포물선 운동.html'},
      {label:'원운동', href:'./역학1_원운동.html'},
      {label:'케플러 법칙과 중력', href:'./역학1_케플러 법칙과 중력.html'},
      {label:'탈출 속도', href:'./역학1_탈출 속도.html'},
      {label:'일반 상대성 이론', href:'./역학1_일반 상대성 이론.html'},
      {label:'시공간과 운동 종합', href:'./역학1_시공간과 운동 종합.html'}
    ],
    heat: [
      {label:'단열과 열팽창', href:'./역학2_단열과 열팽창.html'},
      {label:'이상 기체 법칙', href:'./역학2_이상 기체 법칙.html'},
      {label:'열역학 제1법칙', href:'./역학2_열역학 제1법칙.html'},
      {label:'열기관과 열효율', href:'./역학2_열기관과 열효율.html'},
      {label:'열역학 제2법칙', href:'./역학2_열역학 제2법칙.html'},
      {label:'열과 에너지 종합', href:'./역학2_열과 에너지 종합.html'}
    ],
    sound: [
      {label:'단진동', href:'./역학3_단진동.html'},
      {label:'탄성파', href:'./역학3_탄성파.html'},
      {label:'도플러 효과', href:'./역학3_도플러 효과.html'},
      {label:'소리의 간섭', href:'./역학3_소리의 간섭.html'},
      {label:'정상파', href:'./역학3_정상파.html'},
      {label:'탄성파와 소리 종합', href:'./역학3_탄성파와 소리 종합.html'}
    ],
    fields: [
      {label:'전기장과 전위', href:'./02_전기장과 전위.html'},
      {label:'정전기 유도와 유전 분극', href:'./02_정전기 유도와 유전 분극.html'},
      {label:'전류에 의한 자기장', href:'./02_전류에 의한 자기장.html'},
      {label:'로런츠 힘', href:'./02_로런츠 힘.html'},
      {label:'전자기 유도', href:'./02_전자기 유도.html'},
      {label:'회로 소자와 반도체 소자', href:'./02_회로 소자와 반도체 소자.html'},
      {label:'전자기적 상호작용 종합', href:'./02_전자기적 상호작용 종합.html'}
    ],
    optics: [
      {label:'파동의 간섭과 회절', href:'./03_파동의 간섭과 회절.html'},
      {label:'렌즈와 상', href:'./03_렌즈와 상.html'},
      {label:'편광의 원리와 활용', href:'./03_편광의 원리와 활용.html'},
      {label:'레이저의 원리와 활용', href:'./03_레이저의 원리와 활용.html'},
      {label:'빛과 정보 통신 종합', href:'./03_빛과 정보 통신 종합.html'}
    ],
    quantum: [
      {label:'광전 효과', href:'./04_광전 효과.html'},
      {label:'물질파', href:'./04_물질파.html'},
      {label:'양자 기술', href:'./04_양자 기술.html'},
      {label:'양자 터널 효과', href:'./04_양자 터널 효과.html'},
      {label:'현대 원자 모형', href:'./04_현대 원자 모형.html'},
      {label:'별의 에너지와 스펙트럼', href:'./04_별의 에너지와 스펙트럼.html'},
      {label:'양자와 미시 세계 종합', href:'./04_양자와 미시 세계 종합.html'}
    ]
  };

  window.PLANET_COURSES = {
    'integrated-1': {
      problemIndex: './통합과학1 - 문제풀이.html',
      name: '통합과학1', world: '별빛 관측섬', globe: 'planet-labs.webp', tone: '#9dd5ff',
      units: [
        unit('foundations', '과학의 기초', { problems: problemSets.foundations }),
        unit('matter', '물질과 규칙성', { problems: problemSets.matter }),
        unit('systems', '시스템과 상호작용', { problems: problemSets.systems, labs: [projectile, satellite, collision] })
      ]
    },
    'integrated-2': {
      problemIndex: './통합과학2 - 문제풀이.html',
      name: '통합과학2', world: '산호빛 라군', globe: 'planet-career.webp', tone: '#83efde',
      units: [
        unit('change', '변화와 다양성', { problems: problemSets.change }),
        unit('environment', '환경과 에너지', { problems: problemSets.environment }),
        unit('future', '과학과 미래 사회', { problems: problemSets.future })
      ]
    },
    physics: {
      problemIndex: './물리학 - 문제풀이.html',
      name: '물리학', world: '용암의 황금 도시', globe: 'planet-library.webp', tone: '#ffc180',
      units: [
        unit('forces', '힘과 에너지', { problems: problemSets.forces, labs: [collision, projectile, satellite] }),
        unit('electricity', '전기와 자기', { problems: problemSets.electricity }),
        unit('light', '빛과 물질', { problems: problemSets.light, labs: [interference, refraction] })
      ]
    },
    mechanics: {
      problemIndex: './역학과 에너지 - 문제풀이.html',
      name: '역학과 에너지', world: '설산 연구 마을', globe: 'planet-practice.webp', tone: '#bbe5ff',
      units: [
        unit('motion', '시공간과 운동', { problems: problemSets.motion, lessons: forceLessons, labs: [projectile, satellite, collision] }),
        unit('heat', '열과 에너지', { problems: problemSets.heat }),
        unit('sound', '탄성파와 소리', { problems: problemSets.sound, labs: [interference] })
      ]
    },
    'em-quantum': {
      problemIndex: './전자기와 양자 - 문제풀이.html',
      name: '전자기와 양자', world: '오로라 결정 지대', globe: 'globe-em-quantum.webp', tone: '#dec0ff',
      units: [
        unit('fields', '전자기적 상호작용', {problems: problemSets.fields}),
        unit('optics', '빛과 정보 통신', { problems: problemSets.optics, labs: [interference, refraction] }),
        unit('quantum', '양자와 미시 세계', {problems: problemSets.quantum})
      ]
    },
    experiments: {
      name: '과학실험', world: '초록빛 온실 정원', globe: 'globe-experiments.webp', tone: '#c1eaa2',
      units: [
        unit('history', '과학의 본성과 역사 속의 과학 탐구', { labs: [satellite] }),
        unit('methods', '과학 탐구의 과정과 절차', { labs: [projectile, interference] }),
        unit('everyday', '생활 속의 과학 탐구', { labs: [collision] }),
        unit('advanced', '미래 사회와 첨단 과학 탐구', { labs: [refraction] })
      ]
    }
  };

  // The doorway and the four hosted classroom pages share the same room artwork.
  const roomTitles = {
    'integrated-1': {worksheets:'관측 기록 서가', lessons:'별자리 강의실', labs:'천문 광학 실험실', problems:'항성 지도 서재'},
    'integrated-2': {worksheets:'산호초 기록 서가', lessons:'라군 수중 교실', labs:'해수 관측 실험실', problems:'바닷속 공부방'},
    physics: {worksheets:'황금도시 문서고', lessons:'석조 강의실', labs:'태양 신전 실험실', problems:'피라미드 서재'},
    mechanics: {worksheets:'산장 서가', lessons:'설산 교실', labs:'산장 역학 실험실', problems:'눈 내리는 산장 공부방'},
    'em-quantum': {worksheets:'수정 기록 보관실', lessons:'오로라 강의실', labs:'결정 광학 실험실', problems:'오로라 서재'},
    experiments: {worksheets:'식물 기록 서가', lessons:'온실 교실', labs:'식물 관찰 실험실', problems:'정원 공부방'}
  };
  const assetRoot = new URL('.', document.currentScript.src);
  for (const [slug, titles] of Object.entries(roomTitles)) {
    const rooms = {};
    for (const [kind, title] of Object.entries(titles)) {
      rooms[kind] = {title, image:new URL('room-' + slug + '-' + kind + '.webp', assetRoot).href};
    }
    window.PLANET_COURSES[slug].rooms = rooms;
  }
})();
