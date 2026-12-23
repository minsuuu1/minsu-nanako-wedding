/* =====================================================================
   main.js — 페이지의 "동작"을 담당합니다. 문구·날짜·사진은 js/content.js 에서 고치세요.
   ===================================================================== */

/* ===== 1. 결혼식 정보 → 문구 안의 {표시} 치환 ===== */
const pad2 = (n) => String(n).padStart(2, "0");
const WEEKDAYS = {
  ja: ["日", "月", "火", "水", "木", "金", "土"],
  ko: ["일", "월", "화", "수", "목", "금", "토"],
  en: ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"],
};
const weekdayIndex = new Date(Date.UTC(WEDDING.year, WEDDING.month - 1, WEDDING.day)).getUTCDay();

// extra: 그 자리에서만 쓰는 값 (예: 인원 수 {a}, {k})
function fill(text, l, extra) {
  const v = {
    ...extra,
    year: WEDDING.year,
    month: WEDDING.month,
    day: WEDDING.day,
    weekday: WEEKDAYS[l][weekdayIndex],
    weekdayEn: WEEKDAYS.en[weekdayIndex],
    date: WEDDING.year + "." + pad2(WEDDING.month) + "." + pad2(WEDDING.day),
    reception: WEDDING.reception,
    ceremony: WEDDING.ceremony,
    ceremonyEnd: WEDDING.ceremonyEnd,
    partyEnd: WEDDING.partyEnd,
  };
  return String(text).replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
}

/* ===== 2. 내용 만들기 (일정표, 링크, 사진, 슬라이드) ===== */
// 일정표
const scheduleEl = document.getElementById("schedule");
WEDDING.schedule.forEach(([time, key]) => {
  const li = document.createElement("li");
  const b = document.createElement("b");
  b.dataset.fill = time;
  const span = document.createElement("span");
  span.dataset.i18n = key;
  li.append(b, span);
  scheduleEl.appendChild(li);
});

// 지도·공식 사이트 링크
document.querySelectorAll("[data-link]").forEach((a) => {
  a.href = WEDDING[a.dataset.link] || "#";
});

// 자리가 정해진 사진 (src가 비어 있으면 자리 표시가 남음)
document.querySelectorAll("[data-photo]").forEach((f) => {
  const p = PHOTOS[f.dataset.photo];
  if (p && p.src) {
    const img = new Image();
    img.src = p.src;
    img.alt = p.alt || "";
    img.loading = "lazy";
    if (p.pos) img.style.objectPosition = p.pos;
    f.querySelector(".tag").remove();
    f.prepend(img);
  }
});

// "Gallery" 사진 (2열 액자) + 크게 보기용 사진
const grid = document.getElementById("grid"),
  lbRail = document.getElementById("lbRail");
// 마가렛(데이지) 일러스트: 꽃잎 8장 + 노란 가운데
const DAISY =
  '<svg viewBox="-12 -12 24 24">' +
  [0, 45, 90, 135, 180, 225, 270, 315]
    .map((r) => '<ellipse class="pt" rx="2.7" ry="5.4" cy="-5.6" transform="rotate(' + r + ')"/>')
    .join("") +
  '<circle class="ct" r="3.3"/></svg>';
GALLERY.forEach((src, i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "frame";
  b.innerHTML = '<img alt="MINSU &amp; NANAKO" loading="lazy">';
  b.firstChild.src = src;
  b.onclick = () => openLightbox(i);
  // 마지막 사진(마무리 사진)에는 흔들리는 마가렛 꽃을 붙임
  if (i === GALLERY.length - 1 && i > 0)
    ["d1", "d2", "d3"].forEach((c) =>
      b.insertAdjacentHTML(
        "beforeend",
        '<span class="daisy ' + c + '" aria-hidden="true">' + DAISY + "</span>",
      ),
    );
  grid.appendChild(b);
  const s = document.createElement("div");
  s.className = "lb-slide";
  s.innerHTML = '<img alt="MINSU &amp; NANAKO" loading="lazy">';
  s.firstChild.src = src;
  lbRail.appendChild(s);
});

/* ===== 3. 언어 전환 (새로고침 없이 즉시) ===== */
let lang = "ja";

// 전환 전후로 화면 위쪽에 보이던 요소의 위치를 맞춰, 보던 곳이 밀리지 않게 함
function findAnchor() {
  const top = 60; // 상단 바 아래
  const els = document.querySelectorAll(
    ".sheet section, .sheet [data-i18n], .sheet .ph, .sheet .frame, .sheet input, .sheet textarea, .sheet .btn",
  );
  for (const el of els) {
    const r = el.getBoundingClientRect();
    if (r.height && r.top >= top) return r.top < innerHeight ? { el, top: r.top } : null;
  }
  return null;
}

function setLang(l) {
  const anchor = findAnchor();
  lang = l;
  const L = T[l];
  document.documentElement.lang = l;
  document.title = fill("MINSU & NANAKO — {date}", l);
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = fill(
      L[el.dataset.i18n] || "",
      l,
      el.dataset.vars && JSON.parse(el.dataset.vars),
    );
  });
  document.querySelectorAll("[data-fill]").forEach((el) => {
    el.textContent = fill(el.dataset.fill, l);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    el.setAttribute("aria-label", L[el.dataset.i18nAria] || el.getAttribute("aria-label"));
  });
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
    el.placeholder = L[el.dataset.i18nPh] || "";
  });
  document
    .querySelectorAll(".lang button")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === l));
  try {
    localStorage.setItem("lang", l);
  } catch (e) {}

  if (anchor) {
    const dy = anchor.el.getBoundingClientRect().top - anchor.top;
    if (Math.abs(dy) > 0.5) {
      const html = document.documentElement;
      html.style.scrollBehavior = "auto"; // 부드러운 스크롤 없이 즉시 보정
      window.scrollBy(0, dy);
      html.style.scrollBehavior = "";
    }
  }
}

document
  .querySelectorAll(".lang button")
  .forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));
let saved = null;
try {
  saved = localStorage.getItem("lang");
} catch (e) {}
// /kr/ 주소(계좌 안내용)는 항상 한국어 화면으로 시작
const forceLang = typeof ACCOUNTS !== "undefined" ? "ko" : null;
setLang(forceLang || saved || ((navigator.language || "").startsWith("ko") ? "ko" : "ja"));
document.documentElement.classList.remove("i18n-wait");

/* ===== 4. 카운트다운 (예식 시작 시각, 일본 시간 기준) ===== */
const weddingStart = new Date(
  WEDDING.year +
    "-" +
    pad2(WEDDING.month) +
    "-" +
    pad2(WEDDING.day) +
    "T" +
    WEDDING.ceremony +
    ":00+09:00",
);
function tick() {
  const t = Math.max(0, Math.floor((weddingStart - Date.now()) / 1000)),
    v = {
      d: Math.floor(t / 86400),
      h: Math.floor((t % 86400) / 3600),
      m: Math.floor((t % 3600) / 60),
      s: t % 60,
    };
  for (const k in v)
    document.getElementById("cd-" + k).textContent = String(v[k]).padStart(k === "d" ? 1 : 2, "0");
}
tick();
setInterval(tick, 1000);

/* ===== 5. 사진 크게 보기 (누르면 열리고, 옆으로 넘기기) ===== */
const lb = document.getElementById("lb"),
  lbCnt = document.getElementById("lbCnt"),
  N = GALLERY.length;
const lbIndex = () => Math.round(lbRail.scrollLeft / (lbRail.clientWidth || 1));
const lbUpd = () => (lbCnt.textContent = Math.min(N, lbIndex() + 1) + " / " + N);
const lbGo = (d) =>
  lbRail.scrollTo({ left: (lbIndex() + d) * lbRail.clientWidth, behavior: "smooth" });
function openLightbox(i) {
  lb.showModal();
  lbRail.scrollTo({ left: i * lbRail.clientWidth, behavior: "instant" });
  lbUpd();
}
lbRail.addEventListener("scroll", lbUpd, { passive: true });
document.getElementById("lbPrev").onclick = () => lbGo(-1);
document.getElementById("lbNext").onclick = () => lbGo(1);
document.getElementById("lbClose").onclick = () => lb.close();
// 사진 바깥(어두운 부분)을 누르면 닫기
lbRail.addEventListener("click", (e) => {
  if (e.target.tagName !== "IMG") lb.close();
});
lb.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") lbGo(-1);
  if (e.key === "ArrowRight") lbGo(1);
});

/* ===== 6. BGM (배경 음악: js/content.js 의 MUSIC) ===== */
const mb = document.getElementById("music");
let musicOn = false,
  audioEl,
  fadeTimer;

// 소리를 서서히 키우거나 줄임 (iPhone 은 볼륨 조절을 지원하지 않아 바로 켜지고 꺼짐)
function fadeTo(target, ms, done) {
  clearInterval(fadeTimer);
  const start = audioEl.volume,
    t0 = Date.now();
  fadeTimer = setInterval(() => {
    const k = Math.min(1, (Date.now() - t0) / ms);
    audioEl.volume = start + (target - start) * k;
    if (k === 1) {
      clearInterval(fadeTimer);
      if (done) done();
    }
  }, 40);
}
function setMusic(on) {
  if (!MUSIC.src) return;
  musicOn = on;
  mb.setAttribute("aria-pressed", on);
  if (on) {
    if (!audioEl) {
      audioEl = new Audio(MUSIC.src);
      audioEl.loop = true;
      audioEl.preload = "auto";
    }
    audioEl.volume = 0;
    audioEl.play().then(
      () => fadeTo(MUSIC.volume, 1500),
      () => setMusic(false), // 재생 실패 시 버튼 원래대로
    );
  } else if (audioEl) {
    fadeTo(0, 600, () => {
      if (!musicOn) audioEl.pause();
    });
  }
}
mb.hidden = !MUSIC.src;
mb.addEventListener("click", () => setMusic(!musicOn));
// 다른 앱·탭으로 가면 자동으로 멈춤
document.addEventListener("visibilitychange", () => {
  if (document.hidden && musicOn) setMusic(false);
});
// 음원 출처 표기 (라이선스 조건)
document.getElementById("musicCredit").innerHTML = MUSIC.credit || "";

/* ===== 7. 스크롤 연출: 프롤로그 문장 등장, 상단 바 배경 ===== */
const bar = document.getElementById("bar");
const hero = document.querySelector(".hero"),
  pro = document.getElementById("prologue"),
  l1 = document.getElementById("l1"),
  ml = document.querySelectorAll("#l2 p");
const cl = (v) => Math.min(1, Math.max(0, v));
const onScroll = () => {
  const t = hero.getBoundingClientRect();
  bar.classList.toggle("dark", t.top > 50);
  bar.classList.toggle("solid", t.bottom < 60);
  const r = pro.getBoundingClientRect(),
    p = cl(-r.top / (r.height - innerHeight));
  l1.style.opacity = cl(1 - (p - 0.1) / 0.2);
  ml.forEach((el, i) => {
    const k = cl((p - (0.34 + i * 0.17)) / 0.12);
    el.style.opacity = k;
    el.style.transform = "translateY(" + 14 * (1 - k) + "px)";
  });
};
addEventListener("resize", onScroll);
addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ===== 8. 공통: 저장 서버(Google Apps Script)와 통신 ===== */
const API = (CONNECT.endpoint || "").trim(); // 비어 있으면 "준비 중" 모드
const inviteCode = (new URLSearchParams(location.search).get("g") || "").slice(0, 30); // 개인 링크용 (선택)

// 보내기: { ok: true } 를 받으면 성공
async function apiPost(payload) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20000);
  try {
    // 본문을 문자열로 보내면 text/plain 으로 전송되어 Apps Script 와 바로 통신 가능
    const r = await fetch(API, {
      method: "POST",
      body: JSON.stringify(payload),
      signal: ctrl.signal,
    });
    const j = await r.json();
    return !!(j && j.ok === true);
  } catch (e) {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

// 안내·오류 문구 표시 (언어를 바꿔도 따라 바뀌도록 키로 기억)
function say(el, key, extra) {
  if (key) {
    el.dataset.i18n = key;
    if (extra) el.dataset.vars = JSON.stringify(extra);
    else delete el.dataset.vars;
    el.textContent = fill(T[lang][key] || "", lang, extra);
  } else {
    delete el.dataset.i18n;
    delete el.dataset.vars;
    el.textContent = "";
  }
}

const today = () => {
  const d = new Date();
  return d.getFullYear() + "." + pad2(d.getMonth() + 1) + "." + pad2(d.getDate());
};

/* ===== 9. 마음 전하실 곳 (/kr/ 주소 전용 · 한국어 화면에서만, 계좌 복사) =====
   계좌 정보(ACCOUNTS)는 kr/accounts.js 에만 있고, 기본 주소에서는 이 칸이 나타나지 않습니다. */
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (e) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:0;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (_) {}
    ta.remove();
    return ok;
  }
}
const accountsEl = document.getElementById("accounts");
const ACCTS = typeof ACCOUNTS !== "undefined" ? ACCOUNTS : [];
document.getElementById("gift").hidden = !ACCTS.length;
ACCTS.forEach((group) => {
  const det = document.createElement("details");
  det.className = "acct";
  det.open = true; // 처음부터 펼친 상태
  const sum = document.createElement("summary");
  sum.textContent = group.title;
  const ul = document.createElement("ul");
  group.items.forEach((it) => {
    const li = document.createElement("li");
    const info = document.createElement("div");
    const who = document.createElement("span");
    who.className = "who";
    who.textContent = it.who || "";
    const num = document.createElement("span");
    num.className = "num";
    if (it.number) num.textContent = [it.bank, it.number].filter(Boolean).join(" ");
    else say(num, "gift_tbd");
    info.append(who, num);
    if (it.holder) {
      const h = document.createElement("span");
      h.className = "who";
      h.textContent = "예금주 " + it.holder;
      info.append(h);
    }
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copy";
    say(btn, "gift_copy");
    btn.disabled = !it.number;
    btn.addEventListener("click", async () => {
      if (await copyText([it.bank, it.number].filter(Boolean).join(" "))) {
        say(btn, "gift_copied");
        setTimeout(() => say(btn, "gift_copy"), 1800);
      }
    });
    li.append(info, btn);
    ul.appendChild(li);
  });
  det.append(sum, ul);
  accountsEl.appendChild(det);
});

/* ===== 10. RSVP (참석 여부 회신) ===== */
const form = document.getElementById("rsvpForm"),
  err = document.getElementById("err"),
  sendBtn = form.querySelector('button[type="submit"]'),
  ifYes = document.getElementById("ifYes"),
  compBox = document.getElementById("compBox"),
  thanks = document.getElementById("thanks");
const counts = { adults: 1, kids: 0 };
const LIMITS = { adults: [1, 10], kids: [0, 10] }; // [최소, 최대]
const val = (n) => ((form.elements[n] && form.elements[n].value) || "").trim();

function renderCounts() {
  for (const k in counts) {
    document.getElementById(k).textContent = counts[k];
    form.querySelectorAll('.stepper button[data-target="' + k + '"]').forEach((b) => {
      const next = counts[k] + Number(b.dataset.step);
      b.disabled = next < LIMITS[k][0] || next > LIMITS[k][1];
    });
  }
  compBox.hidden = counts.adults + counts.kids <= 1; // 2명 이상일 때만 동행자 이름 칸
}
form.querySelectorAll(".stepper button").forEach((b) =>
  b.addEventListener("click", () => {
    const k = b.dataset.target;
    counts[k] = Math.min(LIMITS[k][1], Math.max(LIMITS[k][0], counts[k] + Number(b.dataset.step)));
    renderCounts();
  }),
);
form.addEventListener("change", (e) => {
  if (e.target.name === "attend") ifYes.hidden = val("attend") !== "yes";
});
renderCounts();

function showThanks(d, saved) {
  say(document.getElementById("thp"), d.attend === "yes" ? "th_p_yes" : "th_p_no");
  // 보낸 내용 요약
  const dl = document.getElementById("sum");
  dl.replaceChildren();
  const row = (labelKey, valueKey, extra) => {
    const dt = document.createElement("dt");
    const dd = document.createElement("dd");
    say(dt, labelKey);
    say(dd, valueKey, extra);
    dl.append(dt, dd);
  };
  row("sum_side", d.side === "groom" ? "side_g" : "side_b");
  row("f_att", d.attend);
  if (d.attend === "yes") row("sum_people", "sum_people_v", { a: d.adults, k: d.kids });
  document.getElementById("thnote").hidden = saved;
  form.hidden = true;
  thanks.style.display = "block";
  document.getElementById("rsvp").scrollIntoView({ behavior: "smooth" });
  thanks.focus({ preventScroll: true });
}
document.getElementById("again").addEventListener("click", () => {
  thanks.style.display = "none";
  form.hidden = false; // 입력했던 내용은 그대로 남아 있어 고쳐서 다시 보낼 수 있음
  document.getElementById("rsvp").scrollIntoView({ behavior: "smooth" });
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (sendBtn.disabled) return;
  const attend = val("attend");
  const yes = attend === "yes";
  const data = {
    type: "rsvp",
    name: val("name"),
    side: val("side"),
    attend,
    adults: yes ? counts.adults : 0,
    kids: yes ? counts.kids : 0,
    companions: yes && !compBox.hidden ? val("companions") : "",
    diet: yes ? val("diet") : "",
    contact: val("contact"),
    message: val("message"),
    invite: inviteCode,
    lang,
    website: val("website"), // 스팸 방지용 (사람은 비워 둠)
  };
  const problem = !data.name
    ? ["err_name", "nm"]
    : !data.side
      ? ["err_side", null]
      : !attend
        ? ["err_att", null]
        : yes && data.adults + data.kids < 1
          ? ["err_count", null]
          : null;
  if (problem) {
    say(err, problem[0]);
    if (problem[1]) document.getElementById(problem[1]).focus();
    return;
  }
  say(err, "");
  sendBtn.disabled = true;
  say(sendBtn, "sending");
  const saved = API ? await apiPost(data) : false;
  sendBtn.disabled = false;
  say(sendBtn, "send");
  if (API && !saved) {
    say(err, "err_send"); // 실패하면 입력 내용을 지우지 않고 다시 시도할 수 있게
    return;
  }
  showThanks(data, saved);
});

/* ===== 11. 방명록 (익명, 두 언어 공용) ===== */
const gbForm = document.getElementById("gbForm"),
  gbText = document.getElementById("gbText"),
  gbCount = document.getElementById("gbCount"),
  gbErr = document.getElementById("gbErr"),
  gbList = document.getElementById("gbList"),
  gbMore = document.getElementById("gbMore"),
  gbBtn = gbForm.querySelector('button[type="submit"]');
const GB_PAGE = 10; // 한 번에 보여줄 개수
let gbEntries = [],
  gbShown = GB_PAGE;

function renderGuestbook() {
  gbList.replaceChildren();
  if (!gbEntries.length) {
    const li = document.createElement("li");
    li.className = "empty-msg";
    say(li, "gb_empty");
    gbList.appendChild(li);
  }
  gbEntries.slice(0, gbShown).forEach((en) => {
    const li = document.createElement("li");
    const p = document.createElement("p");
    p.textContent = en.t; // 글자 그대로 표시 (HTML로 해석하지 않음)
    const time = document.createElement("time");
    time.textContent = en.d || "";
    li.append(p, time);
    gbList.appendChild(li);
  });
  gbMore.hidden = gbEntries.length <= gbShown;
}
async function loadGuestbook() {
  if (!API) return renderGuestbook();
  try {
    const r = await fetch(API + (API.includes("?") ? "&" : "?") + "action=guestbook");
    const j = await r.json();
    if (!j || !j.ok) throw new Error("bad response");
    gbEntries = Array.isArray(j.entries) ? j.entries : [];
    renderGuestbook();
  } catch (e) {
    const li = document.createElement("li");
    li.className = "empty-msg";
    say(li, "gb_err_load");
    gbList.replaceChildren(li);
  }
}
gbText.addEventListener("input", () => (gbCount.textContent = gbText.value.length));
gbMore.addEventListener("click", () => {
  gbShown += GB_PAGE;
  renderGuestbook();
});
gbForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (gbBtn.disabled) return;
  const text = gbText.value.trim();
  gbErr.classList.remove("ok");
  if (!text) {
    say(gbErr, "gb_err_empty");
    gbText.focus();
    return;
  }
  gbBtn.disabled = true;
  say(gbBtn, "sending");
  const saved = API
    ? await apiPost({ type: "guestbook", text, lang, website: gbForm.elements.website.value })
    : false;
  gbBtn.disabled = false;
  say(gbBtn, "gb_send");
  if (API && !saved) {
    say(gbErr, "err_send");
    return;
  }
  gbEntries.unshift({ t: text, d: today() });
  gbShown = Math.max(gbShown, GB_PAGE);
  renderGuestbook();
  gbText.value = "";
  gbCount.textContent = "0";
  gbErr.classList.add("ok");
  say(gbErr, saved ? "gb_done" : "gb_test");
});
loadGuestbook();
