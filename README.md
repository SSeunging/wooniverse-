# WOONIVERSE 물리우주

네 행성에서 각 학습 사이트로 이동합니다. 가운데 별이나 오른쪽 위 날짜를 누르면 시험·수행평가 달력이 열립니다. 첫 화면에서 가장 가까운 일정도 확인할 수 있습니다.

## 홈페이지 업데이트

이미 운영 중인 [거점 저장소](https://github.com/SSeunging/wooniverse-/upload/main/)에 WOONIVERSE-우주지도-업데이트.zip의 압축을 풀고 파일 10개를 올립니다. 저장소 맨 위의 index.html과 같은 위치에 두고 Commit changes를 누르세요. 기존 notices.txt, portal.js, three.module.js, three.core.js는 그대로 사용합니다. 다른 사이트에는 올릴 필요가 없습니다.

## 시험과 수행평가 게시

1. [공개 홈페이지](https://sseunging.github.io/wooniverse-/)에서 공지사항을 열고 날짜를 고릅니다.
2. 공지사항 추가를 누르고 교사용 암호를 입력합니다.
3. 종류, 제목, 상세 안내를 작성한 다음 게시할 내용 확인을 누릅니다.
4. 내용 복사를 누른 뒤 GitHub 열기를 누릅니다. 저장소 소유자 계정으로 로그인하세요.
5. notices.txt 편집창 안을 누르고 Ctrl+Home으로 맨 위로 이동해 Ctrl+V로 붙여 넣습니다. 기존 글을 지우지 마세요.
6. Commit changes를 눌러 main에 저장합니다. 공개 홈페이지가 업데이트되면 달력을 다시 열어 확인합니다.

작성창에서 나가면 초안은 저장되지 않습니다. 교사용 암호는 작성창을 여는 용도입니다. 실제 게시 권한은 GitHub가 확인합니다. 본인만 공지를 올리려면 저장소에 다른 사람의 쓰기 권한을 부여하지 마세요. 학생 개인정보는 입력하지 마세요.

## 수정과 삭제

[공지 파일](https://github.com/SSeunging/wooniverse-/edit/main/notices.txt)에서 해당 제목과 아래의 상세 안내를 수정하거나 지운 뒤 Commit changes를 누릅니다. 날짜는 YYYY-MM-DD로 씁니다. 날짜가 없는 기존 글은 일반 공지로 표시됩니다. #으로 시작하는 줄은 표시되지 않습니다.

## 학습 사이트

- [시뮬레이션](https://sseunging.github.io/wooniverse-base/#base)
- [수업자료](https://sseunging.github.io/wooniverse-core/)
- [문제풀이](https://sseunging.github.io/wooniverse-alps/)
- [진로탐구](https://sseunging.github.io/wooniverse-reef/)

새 자료는 해당 사이트에서 관리하세요. 주소를 바꾸려면 portal.js 맨 위와 index.html의 같은 링크를 함께 수정하세요.

## 미리보기

컴퓨터에서 node preview.cjs를 실행하고 브라우저에서 http://127.0.0.1:4173/ 을 엽니다. 미리보기의 일정은 컴퓨터에 저장된 notices.txt에서 읽습니다. 공개 사이트에서 저장한 공지는 공개 홈페이지에서 확인하세요.
