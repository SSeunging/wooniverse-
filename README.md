# WOONIVERSE 물리우주

강착 원반에서 출발하는 물리학 관측실입니다. 첫 화면은 HyperFrames로 렌더링한 8초 무음 영상이며, ‘중력 퍼텐셜’에서는 Three.js로 그린 Φ = −GM/r의 표면을 질량에 따라 관찰할 수 있습니다. 화면의 높이는 뉴턴 퍼텐셜 값을 나타냅니다.

## 내 컴퓨터에서 미리보기

Node.js가 설치되어 있다면 이 폴더에서 다음 명령을 실행하고 브라우저에서 주소를 여세요.

    node preview.cjs

기본 주소는 http://127.0.0.1:4173/ 입니다. 서버를 종료하려면 터미널에서 Ctrl+C를 누르세요.

## GitHub Pages에 올리기

1. 이 폴더 속 파일을 저장소 최상위에 나란히 올립니다. 기존 wooniverse- 저장소에서 디자인만 적용할 때는 index.html, observatory.css, observatory.js, horizon.jpg, horizon.mp4, site.js를 올리면 됩니다. 수업 자료와 문제 데이터는 content.js에서 관리합니다.
2. Settings → Pages → Build and deployment에서 Deploy from a branch를 선택합니다.
3. Branch에서 main과 /(root)를 선택한 뒤 Save를 누릅니다.
4. Pages 설정에 나타나는 Visit site로 접속합니다. main에 자료를 추가해 커밋하면 같은 주소에 반영됩니다.

GitHub Free에서 Pages를 사용하려면 공개 저장소를 이용합니다. 학생이 열람해도 되는 수업 자료만 업로드하세요.

- [GitHub Pages 사이트 만들기](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)
- [배포할 브랜치 설정](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 새 수업 자료 등록

1. GitHub 저장소 최상위에서 Add file → Upload files로 공개용 PDF, 이미지 또는 활동지를 올리고 커밋합니다. 파일명은 영문 소문자와 하이픈을 쓰면 경로를 입력하기 편합니다.
2. content.js의 materials 배열에 아래 항목을 추가하고 커밋합니다. file은 파일 이름과 확장자까지 정확히 적습니다.
3. 홈페이지의 수업 자료 메뉴에서 카드와 파일 링크를 확인합니다.

```js
{ unit: 'motion', title: '속도 그래프 활동지', summary: '그래프를 읽고 이동 거리를 계산합니다.',
  file: './velocity-worksheet.pdf', fileLabel: 'PDF 열기' },
```

unit 값은 motion(역학), wave(파동), circuit(전기) 중 하나를 사용합니다. 개념 정리나 탐구 활동을 페이지에서 바로 보여주려면 concepts와 activity에 문장을 배열로 넣으세요. 사이트의 ‘교사용 자료 올리기’에서도 같은 순서를 볼 수 있습니다. 파일 등록은 GitHub 저장소 편집 권한이 있는 계정에서 이루어집니다.

## 문제와 진로 주제 추가

- 문제는 content.js의 questions 배열에 추가합니다. correct는 선택지 순서를 0부터 센 값입니다. 예를 들어 두 번째 선택지가 정답이면 1을 적습니다.
- 진로는 같은 파일의 careers를 수정합니다. terms에는 학생이 입력할 진로 이름이나 유사어를 적습니다. ideas에는 탐구 질문, 방법, 기록할 데이터, 연결 개념을 넣습니다. 브라우저에서 입력한 단어를 목록과 대조합니다.
- 내장 시뮬레이션의 계산식과 그림 코드는 labs.js에 있습니다.

## 직접 만든 시뮬레이션 올리기

HTML, CSS, JavaScript로 만든 실험은 필요한 파일을 한 폴더에 모아 저장소에 추가합니다. 예를 들어 simulations/pendulum/index.html을 올렸다면 content.js의 extraSimulations 배열에 다음 항목을 넣습니다. image에 실행 화면의 이미지 경로를 입력하면 카드에 표시됩니다.

```js
{ unit: 'motion', title: '단진자 운동', summary: '진자의 길이에 따라 주기를 비교합니다.',
  url: './simulations/pendulum/index.html', image: './simulations/pendulum/preview.png' },
```

외부에서 이미 공개한 실험도 url에 전체 HTTPS 주소를 적어 연결할 수 있습니다.
