# Codyssey 도구학습 1-1

## 나를 소개하는 웹페이지 처음부터 만들기

HTML, CSS, JavaScript로 만든 반응형 개인 포트폴리오입니다.
자기소개와 기술 목록, GitHub 공개 저장소, 문의 폼을 한 페이지에 담았습니다.

- 배포 주소 — https://ilhyeonchoo.github.io/Codyssey1-1/
- 저장소 — https://github.com/IlhyeonChoo/Codyssey1-1

### 로컬 실행

VS Code에서 프로젝트 폴더를 열고 `index.html`을 오른쪽 클릭한 뒤
**Open with Live Server**를 선택합니다. 별도 빌드나 패키지 설치는 필요 없습니다.

터미널에서는 프로젝트 루트에서 다음 명령으로 실행할 수 있습니다.

```sh
uv run --python 3.11 python -m http.server 8000 --bind 127.0.0.1
```

브라우저에서 http://127.0.0.1:8000/ 을 엽니다.

### 사이트 설정

- `index.html`에서 소개 문구, 프로필 이미지, 기술 목록과 연락처를 관리합니다.
- `js/main.js`의 `githubUser`로 공개 저장소를 조회합니다.
- 문의 폼은 `formId`에 지정한 Formspree 양식으로 이름, 이메일, 메시지를
  전송합니다. 빈 문자열을 지정하면 입력값만 검사합니다.

### 전체 구조

```text
Codyssey01-1
├── index.html
├── css/style.css
├── js/main.js
├── images/
│   ├── computer.svg
│   ├── profile.svg
│   ├── desktop.png
│   ├── mobile.png
│   ├── dark.png
│   └── test_mail.png
└── README.md
```

### 사용 기술과 동작

- HTML5 시맨틱 태그와 앵커로 여섯 구역을 구성했습니다.
- CSS 변수로 테마를 정의하고 Flexbox로 메뉴를, Grid로 카드를 배치합니다.
  모바일부터 시작해 768px과 1024px에서 레이아웃을 확장합니다.
- JavaScript의 DOM 이벤트와 Intersection Observer로 메뉴, 스크롤,
  애니메이션을 제어합니다. 동작 줄이기 환경에서는 애니메이션을 생략합니다.
- GitHub REST API를 `fetch`와 `async/await`로 호출합니다.
  마지막 푸시 순으로 공개 저장소를 최대 100개 조회합니다.
  Projects에는 고정 저장소를 먼저 배치하고 나머지는 푸시 순으로 채워
  최대 12개를 표시합니다. 검색과 언어 필터는 이 목록에 적용됩니다.
- 고정 순서는 `js/main.js`의 `pinnedRepos` 배열에서 관리합니다.
  GitHub 프로필의 고정 목록을 바꾸면 이 배열도 같은 순서로 수정하세요.
  조회 결과에 없는 저장소는 건너뜁니다. 오른쪽 최근 푸시 순서는 유지됩니다.

### 화면 구성과 탐색

[개인 블로그](https://blog.ilhyeon.com/)의 색상과 글 목록을 참고해
포트폴리오를 구성했습니다. 본문은 순수 HTML, CSS, JavaScript로 구현했습니다.

- 상단 메뉴에서 원하는 구역으로 이동하고 현재 위치를 확인합니다.
  768px 미만에서는 햄버거 버튼으로 메뉴를 여닫습니다.
- 상단 돋보기를 눌러 저장소 이름과 설명을 검색합니다.
  Enter를 누르면 결과로 이동하며, 언어 필터도 함께 사용할 수 있습니다.
- 최근 푸시에는 GitHub의 `pushed_at` 내림차순으로 저장소 5개와 한국 기준 날짜를 표시합니다.
  저장소의 모든 브랜치가 대상이며, 1024px 이상에서 본문 오른쪽에 표시됩니다.

### 이벤트와 상태 변화

1. 테마 버튼을 누르면 테마 값과 CSS 변수가 바뀝니다.
   직접 선택한 값은 `localStorage`에 저장하고, 저장값이 없으면 시스템을 따릅니다.
2. 저장소를 요청하면 로딩 문구가 나타납니다. 응답에 따라 카드나 빈 목록을
   표시하고, 403 등 요청 실패 시 다시 시도 버튼을 표시합니다.
3. 문의 내용을 입력하면 필드별 유효성을 검사합니다. 오류가 있는 칸 아래에
   안내가 나타나고 값을 고치면 사라집니다.

### 스크롤 기준값

- 60px 이상에서 헤더 배경색 변경
- 300px 이상에서 맨 위로 버튼 표시
- 관찰 대상의 20%가 보이면 등장 효과 실행 (`threshold: 0.2`)

### GitHub Pages

별도 빌드 없이 저장소 루트의 `index.html`을 게시합니다.
CSS, JavaScript와 이미지는 프로젝트 경로를 기준으로 불러옵니다.

### 화면 미리보기

Chrome에서 촬영한 포트폴리오 첫 화면입니다.

#### 데스크톱

![데스크톱 첫 화면](images/desktop.png)

#### 모바일

![모바일 첫 화면](images/mobile.png)

#### 다크 모드

![다크 모드 첫 화면](images/dark.png)

### 문의 폼 이메일 수신 테스트

문의 폼에 입력한 이름, 이메일, 메시지가 Formspree를 통해
수신 메일함에 도착한 화면입니다.

![Formspree가 전달한 테스트 문의의 이름, 이메일, 메시지가 표시된 메일](images/test_mail.png)
