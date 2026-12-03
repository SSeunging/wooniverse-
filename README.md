# WOONIVERSE 물리우주

첫 화면은 Three.js로 구현한 쌍성계입니다. 질량비가 2 대 1인 두 별이 공통 질량중심(◇)을 초점으로 하는 타원 궤도를 그립니다. 같은 순간에 푸른 별에서 질량중심까지의 거리는 주황 별의 절반입니다. 궤도의 작은 점은 같은 시간 간격을 표시합니다. 별의 크기와 색, 화면에서 한 바퀴 도는 시간은 설명을 위해 정한 값입니다.

실제 쌍성의 관측 사례와 공통 질량중심에 대한 설명은 [NASA 쌍성 수업 자료](https://imagine.gsfc.nasa.gov/educators/lessons/time/binary_stars.html)에서 볼 수 있습니다.

‘공전 멈춤’을 누른 뒤 ‘위에서 보기’를 선택하면 동일한 순간의 두 궤도를 비교할 수 있습니다. 장면을 드래그하거나 장면에 키보드 초점을 맞추고 방향키를 눌러 시점을 돌립니다. Home 키는 기본 시점으로 돌아갑니다. 동작 줄이기 설정에서는 멈춘 상태로 시작하며, WebGL을 사용할 수 없는 기기에는 같은 모형의 정지 이미지가 표시됩니다.

## 내 컴퓨터에서 미리보기

Node.js가 설치되어 있다면 이 폴더에서 다음 명령을 실행하고 브라우저에서 주소를 여세요.

    node preview.cjs

기본 주소는 http://127.0.0.1:4173/ 입니다. 서버를 종료하려면 터미널에서 Ctrl+C를 누르세요.

## 운영 중인 홈페이지 업데이트

WOONIVERSE-거점-업데이트.zip의 압축을 풀고 안에 있는 파일 9개를 [GitHub 업로드 화면](https://github.com/SSeunging/wooniverse-/upload/main/)에 끌어다 놓은 뒤 Commit changes를 누릅니다. 같은 이름의 파일은 수정되고 새로운 파일은 추가됩니다. 기존 content.js와 수업자료 폴더는 그대로 유지됩니다. 공지를 올린 뒤에는 초기 notices.txt를 다시 업로드하지 마세요.

## 시험과 수행평가 공지

1. [공지 편집 화면](https://github.com/SSeunging/wooniverse-/edit/main/notices.txt)을 엽니다.
2. 맨 위에 새 공지를 쓰고 기존 글은 아래에 남깁니다. 제목 앞에 [시험], [수행평가], [알림] 중 하나를 붙입니다. 다음 줄부터 일시와 범위 등을 씁니다.
3. Commit changes를 누릅니다. 첫 공지 제목이 홈페이지 상단에 표시되고 모든 공지의 본문은 공지사항에서 볼 수 있습니다. #으로 시작하는 줄은 학생들에게 표시되지 않습니다.

## 학습 사이트 주소 바꾸기

시뮬레이션은 [물리 탐험 기지](https://sseunging.github.io/wooniverse-base/#base)로 연결합니다. 수업자료, 문제풀이, 진로탐구는 기존 콘텐츠를 각각 별도 페이지에서 보여줍니다.

새 사이트를 공개하면 [portal.js](https://github.com/SSeunging/wooniverse-/edit/main/portal.js) 맨 위에서 해당 메뉴의 작은따옴표 사이 주소를 https://로 시작하는 새 주소로 바꿔 저장하세요. library는 수업자료, practice는 문제풀이, career는 진로탐구입니다. 기존 자료가 새 사이트에 자동으로 복사되지는 않습니다. 아래의 자료 등록 방법은 기존 페이지에만 적용됩니다.

## 새 저장소에 처음 배포하는 경우

1. 전체 사이트 폴더 속 파일을 저장소 최상위에 나란히 올립니다. 업데이트 압축 파일만으로는 처음부터 배포할 수 없습니다.
2. Settings → Pages → Build and deployment에서 Deploy from a branch를 선택합니다.
3. Branch에서 main과 /(root)를 선택한 뒤 Save를 누릅니다.
4. Pages 설정에 나타나는 Visit site로 접속합니다. main에 자료를 추가해 커밋하면 같은 주소에 반영됩니다.

GitHub Free에서 Pages를 사용하려면 공개 저장소를 이용합니다. 학생이 열람해도 되는 수업 자료만 업로드하세요.

- [GitHub Pages 사이트 만들기](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)
- [배포할 브랜치 설정](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 새 수업 자료 등록

1. GitHub 저장소에서 Add file → Upload files로 PDF 학습지 또는 HTML 수업자료를 올리고 커밋합니다. HTML이 별도 그림이나 스타일 파일을 사용한다면 컴퓨터에서 열 때와 같은 폴더 구조로 함께 올립니다.
2. content.js의 materials 배열에 아래 항목을 추가하고 커밋합니다. file은 파일 이름과 확장자까지 정확히 적습니다.
3. 홈페이지의 수업 자료 메뉴에서 제목 옆에 표시된 파일 형식을 확인하고 자료를 열어 봅니다.

```js
{ unit: 'motion', title: '속도 그래프 활동지', summary: '그래프를 읽고 이동 거리를 계산합니다.',
  file: './velocity-worksheet.pdf', fileLabel: 'PDF 열기' },
{ unit: 'wave', title: '파동 수업', summary: '진동수에 따른 파형의 변화를 관찰합니다.',
  file: './wave-lesson/index.html', fileLabel: 'HTML 수업 열기' },
```

unit 값은 시공간과 운동, motion(역학), wave(파동), circuit(전기) 중 하나를 사용합니다. 개념 정리나 탐구 활동을 페이지에서 바로 보여주려면 concepts와 activity에 문장을 배열로 넣으세요. 사이트의 ‘교사용 자료 등록’에서도 같은 순서를 볼 수 있습니다. 파일 등록은 GitHub 저장소 편집 권한이 있는 계정에서 이루어집니다.

## 문제와 진로 주제 추가

- 문제는 content.js의 questions 배열에 추가합니다. correct는 선택지 순서를 0부터 센 값입니다. 예를 들어 두 번째 선택지가 정답이면 1을 적습니다.
- 진로는 같은 파일의 careers를 수정합니다. terms에는 학생이 입력할 진로 이름이나 유사어를 적습니다. ideas에는 탐구 질문, 방법, 기록할 데이터, 연결 개념을 넣습니다. 브라우저에서 입력한 단어를 목록과 대조합니다.
