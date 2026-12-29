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

  window.PLANET_COURSES = {
    'integrated-1': {
      name: '통합과학1', world: '별빛 관측섬', globe: 'planet-labs.webp', tone: '#9dd5ff',
      units: [
        unit('foundations', '과학의 기초'),
        unit('matter', '물질과 규칙성'),
        unit('systems', '시스템과 상호작용', { labs: [projectile, satellite, collision] })
      ]
    },
    'integrated-2': {
      name: '통합과학2', world: '산호빛 라군', globe: 'planet-career.webp', tone: '#83efde',
      units: [
        unit('change', '변화와 다양성'),
        unit('environment', '환경과 에너지'),
        unit('future', '과학과 미래 사회')
      ]
    },
    physics: {
      name: '물리학', world: '용암의 황금 도시', globe: 'planet-library.webp', tone: '#ffc180',
      units: [
        unit('forces', '힘과 에너지', { labs: [collision, projectile, satellite] }),
        unit('electricity', '전기와 자기'),
        unit('light', '빛과 물질', { labs: [interference, refraction] })
      ]
    },
    mechanics: {
      name: '역학과 에너지', world: '설산 연구 마을', globe: 'planet-practice.webp', tone: '#bbe5ff',
      units: [
        unit('motion', '시공간과 운동', { lessons: forceLessons, labs: [projectile, satellite, collision] }),
        unit('heat', '열과 에너지'),
        unit('sound', '탄성파와 소리', { labs: [interference] })
      ]
    },
    'em-quantum': {
      name: '전자기와 양자', world: '오로라 결정 지대', globe: 'globe-em-quantum.webp', tone: '#dec0ff',
      units: [
        unit('fields', '전자기적 상호작용'),
        unit('optics', '빛과 정보 통신', { labs: [interference, refraction] }),
        unit('quantum', '양자와 미시 세계')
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
