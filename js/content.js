/* =====================================================================
   content.js — 초대장의 "내용"은 모두 이 파일에서 고칩니다.
   (디자인은 css/style.css, 동작은 js/main.js)

   1. WEDDING  결혼식 날짜·시간·링크  → 여기만 바꾸면 페이지 전체에 반영
   2. PHOTOS   자리가 정해진 사진 (메인, 프로필, 엔딩)
   3. SLIDES   "Our Story" 슬라이드 사진 (추가·삭제·순서 변경 자유)
   4. ACCOUNTS 마음 전하실 곳 (한국어 화면 전용 계좌 안내)
   5. CONNECT  회신(RSVP)·방명록을 저장할 주소
   6. T        일본어(ja) / 한국어(ko) 문구

   문구 안의 {ceremony} 같은 표시는 WEDDING의 값으로 자동 치환됩니다.
   사용할 수 있는 표시: {year} {month} {day} {weekday} {date} {weekdayEn}
                       {reception} {ceremony} {ceremonyEnd} {partyEnd}
   ===================================================================== */

/* ===== 1. WEDDING ===== */
const WEDDING = {
  year: 2027,
  month: 3,
  day: 1, // 요일은 날짜에서 자동 계산됩니다
  reception: "11:30", // 受付 / 접수
  ceremony: "12:00", // 挙式 / 예식 (카운트다운 기준 시각, 일본 시간)
  ceremonyEnd: "12:30",
  partyEnd: "14:00",

  // "Guest Information" 일정표: [시각, 문구 키(T 안의 이름)]
  schedule: [
    ["{reception}", "t1"],
    ["{ceremony}", "t2"],
    ["{ceremonyEnd}", "t3"],
  ],

  mapUrl:
    "https://www.google.com/maps/search/?api=1&query=THE%20NANZAN%20HOUSE%20%E3%80%92466-0837%20%E6%84%9B%E7%9F%A5%E7%9C%8C%E5%90%8D%E5%8F%A4%E5%B1%8B%E5%B8%82%E6%98%AD%E5%92%8C%E5%8C%BA%E6%B1%90%E8%A6%8B%E7%94%BA6",
  siteUrl: "https://www.nanzanhouse.com/",
};

/* ===== 2. PHOTOS (자리가 정해진 사진) =====
   사진 파일은 images/ 폴더에 넣고 이름만 적으면 됩니다.
   pos: 사진이 잘릴 때 보여줄 위치 ("가로% 세로%", 예: "50% 85%" = 아래쪽 위주)
   src를 ""로 비우면 회색 자리 표시가 나타납니다. */
const PHOTOS = {
  hero: { src: "images/hero.jpg", pos: "50% 50%", alt: "MINSU & NANAKO" },
  minsu: { src: "images/minsu.jpg", alt: "MINSU" },
  nanako: { src: "images/nanako.jpg", alt: "NANAKO" },
  ending: { src: "images/ending.jpg", pos: "50% 85%", alt: "MINSU & NANAKO" },
};

/* ===== 3. SLIDES ("Our Story" 사진) =====
   한 줄 = 사진 1장. 줄을 추가·삭제하거나 순서를 바꾸면 그대로 반영됩니다.
   (images/invite.jpg 는 현재 쓰이지 않지만 나중을 위해 남겨 두었습니다) */
const SLIDES = [
  { src: "images/s1.jpg", ja: "夕焼けの道を、ふたりで", ko: "해 질 무렵의 산책길" },
  { src: "images/story1.jpg", ja: "韓服を着て、ふたりで歩いた日", ko: "한복 입고 둘이 걸었던 날" },
  { src: "images/s5.jpg", ja: "手をつないで、一歩ずつ", ko: "손잡고, 한 걸음씩" },
  { src: "images/s2.jpg", ja: "光の中を、並んで歩く", ko: "빛 속을 나란히 걷다" },
  { src: "images/s3.jpg", ja: "東京タワーが灯る頃", ko: "도쿄타워에 불이 켜질 때" },
  { src: "images/s4.jpg", ja: "笑いが止まらない夜", ko: "웃음이 멈추지 않던 밤" },
];

/* ===== 4. ACCOUNTS (마음 전하실 곳 — 한국어 화면에만 표시) =====
   ⚠ GitHub Pages 저장소는 공개되므로, 여기에 적은 계좌번호는 누구나 볼 수 있습니다.
   number를 ""로 두면 "입력 예정"으로 표시되고 복사 버튼이 비활성화됩니다.
   한 그룹에 여러 계좌를 넣으려면 items 안에 { ... } 줄을 추가하세요. */
const ACCOUNTS = [
  {
    title: "신랑 측에게",
    items: [{ who: "신랑 정민수", bank: "", number: "", holder: "" }],
  },
  {
    title: "신부 측에게",
    items: [{ who: "신부 나나코", bank: "", number: "", holder: "" }],
  },
];

/* ===== 5. CONNECT (회신·방명록 저장 주소) =====
   Google Apps Script 배포 후 받은 "웹 앱 URL"을 붙여 넣으세요. (설치 방법: docs/rsvp-setup.md)
   비어 있으면 "준비 중" 표시로 동작하고, 아무것도 저장되지 않습니다. */
const CONNECT = {
  endpoint: "https://script.google.com/macros/s/AKfycby4mbp6Rd66KLpQxyW11lx8N0KjbJOEl2VqfZCiBlPbdDzzvncDXAWW1UxFkcAhekQw/exec",
};

/* ===== MUSIC (배경 음악) =====
   audio/ 폴더의 음원을 반복 재생합니다. (♪ 버튼을 눌렀을 때만 내려받아 데이터 절약)
   현재 곡: Kevin MacLeod "Night in Venice" — CC BY 4.0 (무료, 출처 표기 조건)
   ⚠ 곡을 바꿀 때는 사용 허가가 있는 음원만 쓰고, credit(출처 표기)도 함께 바꾸세요.
     출처 표기가 필요 없는 곡이면 credit 을 "" 로 두면 됩니다. */
const MUSIC = {
  src: "audio/night-in-venice.mp3",
  volume: 0.6, // 0 ~ 1 (iPhone 은 기기 볼륨을 따름)
  credit:
    'Music: "Night in Venice" by Kevin MacLeod (<a href="https://incompetech.com" target="_blank" rel="noopener">incompetech.com</a>) · Licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>',
};

/* ===== 6. TEXT — 일본어(ja)와 한국어(ko)는 직역이 아니라 각각 자연스럽게 쓴 문장입니다.
   두 언어에 같은 이름(키)이 있어야 합니다. 줄바꿈은 \n ===== */
const T = {
  ja: {
    issue: "WEDDING ISSUE — SPRING 2027",
    s_inv: "ご挨拶",
    s_story: "ふたりのこと",
    s_info: "当日のご案内",
    s_guest: "ゲストの皆さまへ",
    s_rsvp: "ご出欠のお返事",
    ph_hero: "写真：草原を走るふたり",
    ph_end: "写真：韓服のふたり",
    inv_lead: "ふたりで過ごす時間が、いつの間にか、いちばん心地いい場所になりました。",
    inv_body:
      "日本と韓国、ちがう場所で育ったふたりが、これから一緒に歩いていくことになりました。春のはじまりの一日、大切な皆さまと笑顔で過ごせたら嬉しいです。かしこまらず、気軽に遊びに来てください。",
    st1_h: "出会って、少しずつ",
    st1_p:
      "ここに、ふたりの出会いのエピソードを入れます。初めて話した日のこと、最初のデートのことなど。",
    st2_h: "これから",
    st2_p: "ここに、プロポーズや結婚を決めた時のことを入れます。短い一言でも大丈夫です。",
    l_date: "日にち",
    v_date: "{year}年{month}月{day}日（{weekday}）",
    l_time: "時間",
    v_time: "受付 {reception} ／ 挙式 {ceremony}（〜{ceremonyEnd}）／ 披露宴 〜{partyEnd}",
    l_place: "会場",
    v_place: "THE NANZAN HOUSE（ザ ナンザンハウス）\n〒466-0837 愛知県名古屋市昭和区汐見町6番地",
    map: "Google マップで確認する",
    site: "公式サイトを見る",
    l_access: "アクセス",
    v_access:
      "地下鉄鶴舞線「いりなか駅」2番出入口から徒歩約8分／地下鉄名城線「八事駅」から車で約5分\n名古屋駅からの送迎については確認中です。決まり次第お知らせします。",
    t1: "受付開始",
    t2: "挙式（〜{ceremonyEnd}）",
    t3: "披露宴・歓談（{partyEnd}まで）",
    l_dress: "服装",
    v_dress:
      "平服で大丈夫です。普段より少しだけおしゃれして来てください。韓服での参加も大歓迎です。",
    l_gift: "お祝いについて",
    v_gift: "お気持ちだけで十分です。皆さまに来ていただけることが何よりの贈り物です。",
    l_stay: "宿泊・移動",
    v_stay: "遠方からお越しの方向けに、近くのホテルなどを後日ご案内します。",
    g_note: "アレルギーや同伴される方については、下のお返事フォームでお知らせください。",
    // --- RSVP
    rsvp_lead: "お手数ですが、下のフォームからお返事をお願いします。",
    f_name: "お名前（代表者）",
    f_name_hint: "ご家族やお連れさまと一緒に来られる場合は、代表の方がまとめてお返事ください。",
    f_side: "どちらのゲストですか？",
    side_g: "新郎（ミンス）側",
    side_b: "新婦（ななこ）側",
    f_att: "ご出欠",
    yes: "出席します",
    no: "欠席します",
    f_adults: "大人",
    f_kids: "お子さま",
    f_comp: "一緒に来られる方のお名前",
    f_comp_hint: "代表者以外の方のお名前を、1行におひとりずつお書きください。",
    f_diet: "アレルギー・お食事のご要望（任意）",
    f_diet_ph: "例：えび・かにアレルギー、ベジタリアン",
    f_contact: "連絡先（任意）",
    f_contact_hint: "メールアドレスまたは電話番号。ご連絡が必要な場合にのみ使います。",
    f_msg: "メッセージ（任意）",
    send: "送信する",
    sending: "送信中…",
    err_name: "お名前を入力してください。",
    err_side: "新郎側・新婦側のどちらかを選んでください。",
    err_att: "ご出欠を選んでください。",
    err_count: "人数を1名以上にしてください。",
    err_send: "送信できませんでした。通信環境をご確認のうえ、あらためてお試しください。",
    th_h: "ありがとうございます",
    th_p_yes: "お返事を受け取りました。当日お会いできるのを楽しみにしています。",
    th_p_no: "お返事ありがとうございます。お会いできず残念ですが、お気持ちとても嬉しいです。",
    th_edit:
      "内容を修正したいときは、あらためて送信してください（いちばん新しいお返事を優先します）。",
    th_again: "内容を修正する",
    sum_side: "区分",
    sum_people: "人数",
    sum_people_v: "大人 {a}名・お子さま {k}名",
    th_test:
      "※ 送信先がまだ設定されていないため、この回答は保存されていません（準備中の表示です）。",
    // --- Guestbook
    s_gb: "ゲストブック",
    gb_lead:
      "ふたりへのひとことを、名前なしで気軽に残してください。書き込んだメッセージは、このページにみんなに見える形で表示されます。",
    gb_label: "メッセージ",
    gb_ph: "おめでとう！ など",
    gb_send: "書き込む",
    gb_notice: "※ ふさわしくない内容は、ふたりの判断で非表示にすることがあります。",
    gb_empty: "まだメッセージはありません。最初のひとことをどうぞ。",
    gb_more: "もっと見る",
    gb_err_empty: "メッセージを入力してください。",
    gb_err_load: "メッセージを読み込めませんでした。",
    gb_done: "書き込みました。ありがとうございます！",
    gb_test: "※ 準備中のため、この書き込みは保存されません。",
    // （「Gift」欄は韓国語の画面にだけ表示されるため、日本語の文言はありません）
    dd_pre: "結婚式まで",
    u_d: "日",
    u_h: "時間",
    u_m: "分",
    u_s: "秒",
    m1: "日本と韓国、ちがう場所で育ったふたりが",
    m2: "春のはじまりに、結婚式を挙げます。",
    m3: "大切な皆さまに、ぜひ来てほしくて。",
    intro_t: "結婚します",
    intro_cue: "下にスクロールして、招待状を開く",
    hint: "横にスワイプして、写真をもっと見る",
    p1_role: "新郎",
    p1_nm: "チョン・ミンス",
    p1_bio: "韓国出身。ここにひとこと紹介が入ります。",
    p2_role: "新婦",
    p2_nm: "ななこ",
    p2_bio: "日本出身。ここにひとこと紹介が入ります。",
    end_p:
      "遠くからでも、近くからでも、ふたりの門出を見守ってくれてありがとうございます。当日、会場でお待ちしています。",
    // 画面には出ない、読み上げ用の説明
    a_lang: "言語",
    a_illust: "新郎新婦のイラスト",
    a_prev: "前の写真",
    a_next: "次の写真",
    a_music: "BGM（音楽）",
    a_minus: "人数 −1",
    a_plus: "人数 ＋1",
  },
  ko: {
    issue: "WEDDING ISSUE — SPRING 2027",
    s_inv: "초대의 말",
    s_story: "우리 이야기",
    s_info: "예식 안내",
    s_guest: "하객 여러분께",
    s_rsvp: "참석 여부 회신",
    ph_hero: "사진: 초원을 달리는 두 사람",
    ph_end: "사진: 한복 입은 두 사람",
    inv_lead: "함께 있는 시간이 어느새 가장 편안한 곳이 되었어요.",
    inv_body:
      "한국과 일본, 서로 다른 곳에서 자란 두 사람이 이제 같은 길을 걸어가려고 해요. 봄이 시작되는 날, 소중한 분들과 웃으며 보내고 싶습니다. 편한 마음으로 놀러 와 주세요.",
    st1_h: "조금씩, 천천히",
    st1_p:
      "여기에 두 사람이 만난 이야기를 넣을 거예요. 처음 말을 나눈 날, 첫 데이트 같은 이야기요.",
    st2_h: "그리고 이제",
    st2_p: "여기에 프러포즈나 결혼을 결심한 순간을 넣을 거예요. 한두 줄이면 충분해요.",
    l_date: "날짜",
    v_date: "{year}년 {month}월 {day}일 ({weekday})",
    l_time: "시간",
    v_time: "접수 {reception} / 예식 {ceremony} (~{ceremonyEnd}) / 피로연 ~{partyEnd}",
    l_place: "장소",
    v_place:
      "THE NANZAN HOUSE (더 난잔 하우스)\n〒466-0837 아이치현 나고야시 쇼와구 시오미초 6번지",
    map: "구글 지도에서 확인하기",
    site: "공식 홈페이지 보기",
    l_access: "오시는 길",
    v_access:
      "지하철 쓰루마이선 이리나카역 2번 출구에서 도보 약 8분 / 지하철 메이조선 야고토역에서 차로 약 5분\n나고야역에서의 송영(셔틀)은 확인 중이에요. 정해지면 알려드릴게요.",
    t1: "접수 시작",
    t2: "예식 (~{ceremonyEnd})",
    t3: "피로연 및 식사 ({partyEnd}까지)",
    l_dress: "복장",
    v_dress: "편한 복장이면 충분해요. 평소보다 조금만 멋을 내고 오세요. 한복을 입고 오셔도 좋아요.",
    l_gift: "축하의 마음",
    v_gift: "마음만으로 충분합니다. 와 주시는 것이 가장 큰 선물이에요.",
    l_stay: "숙소·이동",
    v_stay: "멀리서 오시는 분들을 위해 근처 숙소 등을 추후 안내해 드릴게요.",
    g_note: "알레르기나 함께 오시는 분은 아래 회신 양식에서 알려 주세요.",
    // --- Gift (한국어 화면 전용)
    s_gift: "마음 전하실 곳",
    gift_lead: "축하의 마음을 전하고 싶으신 분들을 위해 계좌번호를 안내해 드려요.",
    gift_copy: "복사",
    gift_copied: "복사했어요",
    gift_tbd: "계좌 정보 입력 예정",
    // --- RSVP
    rsvp_lead: "번거로우시겠지만 아래에서 회신 부탁드려요.",
    f_name: "성함 (대표자)",
    f_name_hint: "가족이나 일행과 함께 오시는 경우, 대표 한 분이 모아서 회신해 주세요.",
    f_side: "어느 쪽 하객이신가요?",
    side_g: "신랑(민수) 측",
    side_b: "신부(나나코) 측",
    f_att: "참석 여부",
    yes: "참석할게요",
    no: "참석이 어려워요",
    f_adults: "성인",
    f_kids: "어린이",
    f_comp: "함께 오시는 분 성함",
    f_comp_hint:
      "대표자 외에 함께 오시는 분의 성함을 적어 주세요. 여러 분이면 줄을 바꿔 적어 주세요.",
    f_diet: "알레르기·식사 관련 요청 (선택)",
    f_diet_ph: "예: 새우·게 알레르기, 채식",
    f_contact: "연락처 (선택)",
    f_contact_hint: "이메일 또는 전화번호. 연락이 꼭 필요할 때만 사용해요.",
    f_msg: "메시지 (선택)",
    send: "보내기",
    sending: "보내는 중…",
    err_name: "성함을 입력해 주세요.",
    err_side: "신랑 측·신부 측 중 하나를 선택해 주세요.",
    err_att: "참석 여부를 선택해 주세요.",
    err_count: "인원을 1명 이상으로 해 주세요.",
    err_send: "전송하지 못했어요. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.",
    th_h: "감사합니다",
    th_p_yes: "회신이 잘 도착했어요. 당일에 만나 뵙기를 기대하고 있을게요.",
    th_p_no: "회신 감사합니다. 함께하지 못해 아쉽지만, 마음 전해 주셔서 정말 고마워요.",
    th_edit: "내용을 바꾸고 싶으시면 다시 보내 주세요 (마지막 회신을 기준으로 할게요).",
    th_again: "다시 작성하기",
    sum_side: "구분",
    sum_people: "인원",
    sum_people_v: "성인 {a}명 · 어린이 {k}명",
    th_test: "※ 아직 전송처가 연결되지 않아 이 회신은 저장되지 않았어요 (준비 중 화면이에요).",
    // --- Guestbook
    s_gb: "방명록",
    gb_lead:
      "두 사람에게 한마디, 이름 없이 편하게 남겨 주세요. 남긴 메시지는 이 페이지에서 모두에게 보여요.",
    gb_label: "메시지",
    gb_ph: "축하해! 등",
    gb_send: "남기기",
    gb_notice: "※ 적절하지 않은 내용은 두 사람이 숨길 수 있어요.",
    gb_empty: "아직 메시지가 없어요. 첫 한마디를 남겨 주세요.",
    gb_more: "더 보기",
    gb_err_empty: "메시지를 입력해 주세요.",
    gb_err_load: "메시지를 불러오지 못했어요.",
    gb_done: "남겨 주셔서 고마워요!",
    gb_test: "※ 준비 중이라 이 메시지는 저장되지 않아요.",
    dd_pre: "결혼식까지",
    u_d: "일",
    u_h: "시간",
    u_m: "분",
    u_s: "초",
    m1: "일본과 한국, 서로 다른 곳에서 자란 두 사람이",
    m2: "봄이 시작되는 날, 결혼식을 올려요.",
    m3: "소중한 분들이 꼭 와 주셨으면 해서요.",
    intro_t: "결혼합니다",
    intro_cue: "아래로 스크롤해서 초대장 열기",
    hint: "옆으로 넘겨서 사진 더 보기",
    p1_role: "신랑",
    p1_nm: "정민수",
    p1_bio: "한국 출신. 여기에 한 줄 소개가 들어가요.",
    p2_role: "신부",
    p2_nm: "나나코",
    p2_bio: "일본 출신. 여기에 한 줄 소개가 들어가요.",
    end_p: "멀리서도 가까이서도 두 사람의 시작을 응원해 주셔서 감사합니다. 당일에 뵙겠습니다.",
    // 화면에는 보이지 않는, 화면 낭독용 설명
    a_lang: "언어",
    a_illust: "신랑 신부 일러스트",
    a_prev: "이전 사진",
    a_next: "다음 사진",
    a_music: "배경 음악",
    a_minus: "인원 줄이기",
    a_plus: "인원 늘리기",
  },
};
