/* kr/index.html 만들기 (계좌 안내가 보이는 /kr/ 주소용 페이지)

   index.html 을 그대로 복사하고 다음 세 가지만 바꿉니다.
   1. <base href="../">  → 사진·CSS·JS 는 기본 초대장과 같은 파일을 함께 사용
   2. 링크 미리보기 주소(og:url)를 /kr/ 로
   3. kr/accounts.js(계좌 정보)를 추가로 불러옴

   index.html 을 고친 뒤에는 이 파일을 실행해 kr/index.html 도 다시 만들어야 합니다.
   실행: node tools/make-kr.js
*/
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
let html = fs.readFileSync(path.join(root, "index.html"), "utf8");

const steps = [
  [
    '<meta charset="utf-8" />',
    '<meta charset="utf-8" />\n    <!-- ⚠ 자동 생성 파일: 직접 고치지 말고 index.html 을 고친 뒤 node tools/make-kr.js 실행 -->\n    <base href="../" />',
  ],
  [
    'content="https://minsuuu1.github.io/minsu-nanako-wedding/"',
    'content="https://minsuuu1.github.io/minsu-nanako-wedding/kr/"',
  ],
  [
    /<script src="js\/main\.js[^"]*"><\/script>/,
    (m) => '<script src="kr/accounts.js?v=20261223"></script>\n    ' + m,
  ],
];
for (const [from, to] of steps) {
  if (typeof from === "string" ? !html.includes(from) : !from.test(html)) throw new Error("index.html 에서 찾을 수 없음: " + from);
  html = html.replace(from, to);
}
fs.writeFileSync(path.join(root, "kr", "index.html"), html);
console.log("kr/index.html 을 만들었습니다.");
