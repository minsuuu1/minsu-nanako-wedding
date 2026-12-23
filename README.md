# minsu-nanako-wedding
A bilingual wedding invitation website for Minsu &amp; Nanako.

## 파일 구성

| 파일 | 내용 |
|---|---|
| `index.html` | 페이지 뼈대 (섹션 순서) |
| `js/content.js` | **내용**: 결혼식 날짜·시간·링크, 사진 목록, 일본어/한국어 문구 |
| `css/style.css` | 디자인 (색, 글꼴, 레이아웃) |
| `js/main.js` | 동작 (언어 전환, 갤러리, 카운트다운, RSVP) |
| `images/` | 사진 파일 |
| `gas/Code.gs` | 회신·방명록 저장 코드 (Google Apps Script에 붙여 넣어 사용) |
| `docs/rsvp-setup.md` | 회신 저장 설정 방법 |

## 링크 두 가지

- 기본: `https://minsuuu1.github.io/minsu-nanako-wedding/`
- 계좌 안내 포함 (한국어 화면에서만 보임): `.../minsu-nanako-wedding/kr/`
  - 계좌 정보: `kr/accounts.js` (⚠ 공개 저장소이므로 누구나 볼 수 있음)
  - `kr/index.html` 은 자동 생성 파일입니다. `index.html` 을 고친 뒤 `node tools/make-kr.js` 를 실행하세요.

## 자주 하는 수정

- **문구 수정**: `js/content.js` 아래쪽의 `T` → `ja`(일본어) / `ko`(한국어)
- **날짜·시간 변경**: `js/content.js` 맨 위 `WEDDING` (문구 속 `{ceremony}` 같은 표시가 자동으로 바뀜)
- **갤러리 사진 추가·삭제**: 사진을 `images/`에 넣고 `GALLERY`에 한 줄 추가 (삭제는 줄 삭제)
- **배경색 변경**: `css/style.css` 맨 위 `--paper`
- **메인·프로필·엔딩 사진 교체**: `PHOTOS`의 파일 이름 변경
- **회신 저장 연결**: `CONNECT.endpoint` → [docs/rsvp-setup.md](docs/rsvp-setup.md)

## 확인 방법

`index.html`을 브라우저로 열면 바로 볼 수 있습니다.
