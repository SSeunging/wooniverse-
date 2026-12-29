(() => {
  'use strict';

  // A short original concept check accompanies each unit, including units
  // that do not have an uploaded worksheet yet.
  const questions = {
    'integrated-1': {
      foundations: {
        ask: '같은 책상의 길이를 두 학생이 각각 1.20 m와 120 cm로 기록했다. 두 측정값의 길이를 비교하면?',
        choices: ['1.20 m가 더 길다', '두 길이는 같다', '120 cm가 더 길다'], answer: 1,
        hint: '같은 단위로 바꾸어 비교해 보세요.',
        why: '1 m는 100 cm이므로 1.20 m와 120 cm는 같은 길이를 나타냅니다.'
      },
      matter: {
        ask: '리튬과 나트륨은 주기율표에서 같은 1족에 속한다. 두 원소의 화학적 성질이 비슷한 까닭은?',
        choices: ['원자핵의 양성자 수가 같아서', '전자 껍질 수가 같아서', '가장 바깥 전자 껍질의 전자 수가 같아서'], answer: 2,
        hint: '다른 원자와 결합할 때 주로 관여하는 전자를 떠올려 보세요.',
        why: '리튬과 나트륨은 모두 가장 바깥 전자 껍질에 전자가 하나 있습니다. 이 전자 배치가 두 원소의 비슷한 반응성을 설명합니다.'
      },
      systems: {
        ask: '같은 높이에서 쇠구슬 A를 가만히 놓는 순간, B를 수평으로 밀어 보냈다. 공기 저항을 무시하면 어느 구슬이 평평한 바닥에 먼저 닿을까?',
        choices: ['동시에 닿는다', 'A가 먼저 닿는다', 'B가 먼저 닿는다'], answer: 0,
        hint: '처음의 수직 속도와 수직 방향 가속도를 비교해 보세요.',
        why: '두 구슬의 처음 수직 속도는 모두 0이고 중력 가속도도 같습니다. B가 수평으로 이동해도 같은 높이를 떨어지는 데 걸리는 시간은 같습니다.'
      }
    },
    'integrated-2': {
      change: {
        ask: '어두운 용암 지대에서 새가 눈에 잘 띄는 딱정벌레를 더 많이 잡아먹는다. 등 색깔이 유전된다면 여러 세대 뒤 예상되는 변화는?',
        choices: ['밝은 개체 모두가 살아 있는 동안 어두워진다', '어두운 등 색깔을 가진 개체의 비율이 높아진다', '모든 개체가 같은 수의 자손을 남긴다'], answer: 1,
        hint: '어느 등 색깔을 가진 개체가 살아남아 자손을 남길 기회가 클까요?',
        why: '이미 존재하던 변이 중 어두운 등 색깔은 이 환경에서 포식자를 피하는 데 유리합니다. 세대가 지나면 그 형질을 가진 개체의 비율이 높아질 수 있습니다.'
      },
      environment: {
        ask: '태양광 패널에 빛에너지 800 J이 들어와 전기 에너지 160 J을 얻었다. 빛에너지를 전기 에너지로 바꾼 효율은?',
        choices: ['5%', '80%', '20%'], answer: 2,
        hint: '얻은 전기 에너지를 들어온 빛에너지로 나누어 보세요.',
        why: '전환 효율은 (160 J ÷ 800 J) × 100 = 20%입니다.'
      },
      future: {
        ask: '운동장 옆 센서 한 대가 하루 동안 측정한 미세먼지 수치로 학교 전체의 한 달 공기질을 판단하려 한다. 가장 먼저 보완할 점은?',
        choices: ['장소와 시간대를 늘려 반복 측정한다', '가장 높은 측정값만 남긴다', '측정값의 소수 자릿수만 늘린다'], answer: 0,
        hint: '자료가 결론을 내리려는 장소와 기간을 얼마나 잘 대표하는지 생각해 보세요.',
        why: '미세먼지 농도는 장소와 시간에 따라 달라집니다. 여러 장소에서 충분한 기간 동안 측정해야 학교 전체의 공기질을 판단할 근거가 생깁니다.'
      }
    },
    physics: {
      forces: {
        ask: '수평면 위 상자에 운동 방향으로 6 N의 일정한 힘을 가해 4 m 이동시켰다. 이 힘이 상자에 한 일은?',
        choices: ['1.5 J', '10 J', '24 J'], answer: 2,
        hint: '힘과 이동 방향이 같을 때, 일은 힘과 이동 거리의 곱입니다.',
        why: '이 힘이 한 일은 6 N × 4 m = 24 J입니다.'
      },
      electricity: {
        ask: '6 Ω 저항 두 개를 직렬로 연결하고 양 끝에 12 V의 전압을 걸었다. 각 저항에 흐르는 전류는?',
        choices: ['1 A', '2 A', '4 A'], answer: 0,
        hint: '직렬 회로의 전체 저항을 먼저 구해 보세요.',
        why: '전체 저항은 12 Ω입니다. 전류는 12 V ÷ 12 Ω = 1 A이고, 직렬 회로에서는 두 저항에 같은 전류가 흐릅니다.'
      },
      light: {
        ask: '빛이 공기에서 유리로 들어가며 속력이 줄었다. 빛의 진동수가 그대로라면 유리 속에서 파장은?',
        choices: ['길어진다', '짧아진다', '변하지 않는다'], answer: 1,
        hint: '한 번 진동하는 동안 빛이 나아가는 거리가 파장입니다.',
        why: '파동의 속력은 진동수와 파장의 곱입니다. 진동수가 일정한데 속력이 작아지면 파장은 짧아집니다.'
      }
    },
    mechanics: {
      motion: {
        ask: '두 예인선이 배를 각각 동쪽으로 3 kN, 북쪽으로 4 kN의 힘으로 끈다. 두 힘의 합력 크기는?',
        choices: ['1 kN', '5 kN', '7 kN'], answer: 1,
        hint: '두 힘은 서로 직각입니다. 화살표로 직각삼각형을 만들어 보세요.',
        why: '서로 수직인 두 힘의 합력 크기는 √(3² + 4²) = 5 kN입니다. 합력은 동쪽과 북쪽 사이를 향합니다.'
      },
      heat: {
        ask: '기체가 외부에서 열 500 J을 받고 팽창하면서 외부에 일 180 J을 했다. 기체의 내부 에너지는 얼마나 변했을까?',
        choices: ['680 J 증가', '320 J 감소', '320 J 증가'], answer: 2,
        hint: '들어온 열과 기체가 밖으로 전달한 일을 구분해 보세요.',
        why: '기체의 내부 에너지 변화는 받은 열에서 기체가 한 일을 뺀 500 J − 180 J = 320 J입니다.'
      },
      sound: {
        ask: '길이와 선밀도가 같은 줄을 양 끝에 고정했다. 줄의 장력을 처음의 4배로 바꾸면 기본 진동수는 어떻게 될까?',
        choices: ['2배가 된다', '4배가 된다', '절반이 된다'], answer: 0,
        hint: '줄을 따라가는 파동의 속력은 장력의 제곱근에 비례합니다.',
        why: '장력이 4배가 되면 파동 속력은 2배입니다. 줄의 길이가 같아 기본 모드의 파장이 같으므로 기본 진동수도 2배가 됩니다.'
      }
    },
    'em-quantum': {
      fields: {
        ask: '자석을 닫힌 코일 쪽으로 움직이자 검류계 바늘이 움직였다. 자석과 코일을 그 위치에서 모두 정지시키면 충분한 시간이 지난 뒤 바늘은?',
        choices: ['같은 눈금에 머문다', '반대쪽 끝을 계속 가리킨다', '0을 가리킨다'], answer: 2,
        hint: '코일을 지나는 자기 선속이 시간에 따라 변하는지 생각해 보세요.',
        why: '자석과 코일이 정지하고 자기장이 일정하면 자기 선속이 더 이상 변하지 않습니다. 유도 기전력이 사라져 유도 전류도 0이 됩니다.'
      },
      optics: {
        ask: '광섬유 중심부를 따라가던 빛이 중심부와 겉층의 경계에서 전반사하려면 어떤 조건이 필요할까?',
        choices: ['중심부의 굴절률이 더 크고, 입사각이 임계각보다 크다', '중심부의 굴절률이 더 작고, 입사각이 0°이다', '두 층의 굴절률이 같고, 입사각이 임계각보다 작다'], answer: 0,
        hint: '전반사가 가능한 진행 방향과 경계면의 법선을 기준으로 잰 입사각을 생각해 보세요.',
        why: '빛이 굴절률이 큰 매질에서 작은 매질 쪽으로 진행하면서 입사각이 임계각을 넘으면 전반사가 일어납니다.'
      },
      quantum: {
        ask: '문턱 진동수보다 높은 단색광을 금속판에 비춘다. 진동수는 그대로 두고 빛의 세기만 키우면 광전자의 최대 운동 에너지는?',
        choices: ['커진다', '그대로이다', '작아진다'], answer: 1,
        hint: '광자 한 개의 에너지는 무엇으로 결정될까요?',
        why: '광전자 한 개의 최대 운동 에너지는 광자 에너지에서 금속의 일함수를 뺀 값입니다. 같은 금속에 같은 진동수의 빛을 비추면 최대 운동 에너지는 같습니다.'
      }
    },
    experiments: {
      history: {
        ask: '경사면을 굴러 내려오는 공이 점점 빨라진다는 가설을 검증하려 한다. 어떤 기록이 가장 적절할까?',
        choices: ['공의 출발 위치만 기록한다', '경사면의 색깔을 기록한다', '같은 시간 간격마다 공의 위치를 기록한다'], answer: 2,
        hint: '속력이 달라지는지 알려면 같은 시간 동안 이동한 거리를 비교할 수 있어야 합니다.',
        why: '같은 시간 간격마다 공의 위치를 표시하면 구간별 이동 거리를 비교할 수 있습니다. 그 거리가 커질수록 구간의 평균 속력이 커진 것입니다.'
      },
      methods: {
        ask: '진자 길이가 주기에 주는 영향을 조사한다. 실험 조건을 어떻게 정하면 좋을까?',
        choices: ['줄의 길이와 추의 질량을 함께 바꾼다', '줄의 길이만 바꾸고 추와 작은 출발 각도를 같게 한다', '줄 길이를 고정하고 출발 각도만 바꾼다'], answer: 1,
        hint: '영향을 알아보려는 변인 하나를 바꾸고 다른 조건을 맞추세요.',
        why: '줄 길이는 조작 변인, 주기는 측정할 종속 변인입니다. 추의 질량과 출발 각도 등 나머지 조건을 같게 해야 길이의 영향을 비교할 수 있습니다.'
      },
      everyday: {
        ask: '컵을 감싸는 재료에 따른 보온 효과를 비교한다. 가장 공정한 실험 설계는?',
        choices: ['같은 컵과 같은 양·온도의 물을 쓰고, 같은 두께의 재료로 감싼 뒤 같은 시간 후 온도를 잰다', '컵마다 물의 양과 처음 온도를 다르게 한다', '각 컵은 손으로 만졌을 때 차갑게 느껴지는 시점에만 측정한다'], answer: 0,
        hint: '온도 변화에 영향을 주는 다른 조건을 찾아보세요.',
        why: '물의 양과 처음 온도, 컵, 단열층 두께, 측정 시간과 주변 환경을 같게 해야 감싼 재료에 따른 차이를 비교할 수 있습니다.'
      },
      advanced: {
        ask: '스마트폰 조도 센서로 같은 조명의 밝기를 반복 측정했다. 두 기기의 측정값에 일정한 차이가 날 때 우선 할 일은?',
        choices: ['큰 값만 참값으로 채택한다', '두 기기가 서로 다른 방향을 향하게 한다', '같은 위치와 방향에서 기준 조도계와 각 기기의 값을 비교한다'], answer: 2,
        hint: '측정 조건을 같게 한 뒤 독립적인 기준과 비교해 보세요.',
        why: '위치와 방향을 통제하고 기준 조도계와 비교하면 각 센서가 일정하게 높거나 낮게 표시하는 경향을 확인할 수 있습니다.'
      }
    }
  };

  function render(container, courseId, unitId) {
    const question = questions[courseId]?.[unitId];
    if (!question) return false;
    const form = document.createElement('form');
    form.className = 'concept-check';
    const group = document.createElement('fieldset');
    const prompt = document.createElement('legend');
    prompt.textContent = question.ask;
    group.append(prompt);
    const options = question.choices.map((choice, index) => {
      const row = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'answer';
      input.value = String(index);
      const label = document.createElement('span');
      label.textContent = choice;
      row.append(input, label);
      group.append(row);
      return input;
    });
    const check = document.createElement('button');
    check.type = 'submit';
    check.textContent = '정답 확인';
    const feedback = document.createElement('p');
    feedback.className = 'check-feedback';
    feedback.setAttribute('role', 'status');
    const clearFeedback = () => {
      delete form.dataset.verdict;
      feedback.textContent = '';
    };
    form.addEventListener('change', clearFeedback);
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (form.dataset.verdict === 'right') {
        form.reset();
        group.disabled = false;
        check.textContent = '정답 확인';
        clearFeedback();
        options[0].focus();
        return;
      }
      const index = options.findIndex(input => input.checked);
      if (index === -1) {
        feedback.textContent = '답을 하나 골라 주세요.';
        options[0].focus();
      } else if (index === question.answer) {
        form.dataset.verdict = 'right';
        feedback.textContent = '정답이에요. ' + question.why;
        group.disabled = true;
        check.textContent = '다시 풀기';
      } else {
        form.dataset.verdict = 'wrong';
        feedback.textContent = '다시 생각해 보세요. ' + question.hint;
      }
    });
    form.append(group, check, feedback);
    container.append(form);
    return true;
  }
  window.PlanetPractice = { render };
})();
