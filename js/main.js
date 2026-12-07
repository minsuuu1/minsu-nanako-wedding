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

function fill(text, l) {
  const v = {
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

// "Our Story" 슬라이드
const rail = document.getElementById("rail");
SLIDES.forEach((s, i) => {
  const d = document.createElement("div");
  d.className = "slide";
  d.innerHTML = '<figure class="ph"><img alt=""></figure><div class="cap"></div>';
  const im = d.querySelector("img");
  im.src = s.src;
  im.alt = s.alt || "MINSU & NANAKO";
  d.querySelector(".cap").dataset.slide = i;
  rail.appendChild(d);
});

/* ===== 3. 언어 전환 (새로고침 없이 즉시) ===== */
let lang = "ja";

// 전환 전후로 화면 위쪽에 보이던 요소의 위치를 맞춰, 보던 곳이 밀리지 않게 함
function findAnchor() {
  const top = 60; // 상단 바 아래
  const els = document.querySelectorAll(
    ".sheet section, .sheet [data-i18n], .sheet .ph, .sheet .rail, .sheet input, .sheet textarea, .sheet .btn",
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
    el.textContent = fill(L[el.dataset.i18n] || "", l);
  });
  document.querySelectorAll("[data-fill]").forEach((el) => {
    el.textContent = fill(el.dataset.fill, l);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    el.setAttribute("aria-label", L[el.dataset.i18nAria] || el.getAttribute("aria-label"));
  });
  document.querySelectorAll("[data-slide]").forEach((el) => {
    el.textContent = SLIDES[el.dataset.slide][l] || "";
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
setLang(saved || ((navigator.language || "").startsWith("ko") ? "ko" : "ja"));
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

/* ===== 5. 슬라이드 넘기기 / 번호 표시 ===== */
const cnt = document.getElementById("cnt"),
  N = rail.children.length;
const upd = () => {
  const m = rail.scrollWidth - rail.clientWidth;
  cnt.textContent = (m > 0 ? Math.round((rail.scrollLeft / m) * (N - 1)) + 1 : 1) + " / " + N;
};
rail.addEventListener("scroll", upd, { passive: true });
upd();
document.getElementById("prev").onclick = () =>
  rail.scrollBy({ left: -rail.clientWidth * 0.7, behavior: "smooth" });
document.getElementById("next").onclick = () =>
  rail.scrollBy({ left: rail.clientWidth * 0.7, behavior: "smooth" });

/* ===== 6. BGM (샘플: 브라우저가 직접 만드는 부드러운 화음. 나중에 실제 음원으로 교체 가능) ===== */
const mb = document.getElementById("music");
let ac,
  lp,
  tm,
  nx = 0,
  st = 0,
  on = false;
const CH = [
    [261.63, 329.63, 392],
    [220, 261.63, 329.63],
    [174.61, 220, 261.63],
    [196, 246.94, 293.66],
  ],
  PT = [0, 1, 2, 1, 2, 1, 2, 1];
function nt(f, t, d, v) {
  const o = ac.createOscillator(),
    g = ac.createGain();
  o.type = "triangle";
  o.frequency.value = f;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + 0.04);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(lp);
  o.start(t);
  o.stop(t + d + 0.05);
}
function sch() {
  while (nx < ac.currentTime + 0.6) {
    const c = CH[Math.floor(st / 8) % 4];
    nt(c[PT[st % 8]] * 2, nx, 1.3, 0.09);
    if (st % 8 === 0) nt(c[0] / 2, nx, 3, 0.14);
    nx += 0.375;
    st++;
  }
}
mb.addEventListener("click", () => {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const m = ac.createGain();
    m.gain.value = 0.6;
    lp = ac.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1700;
    lp.connect(m).connect(ac.destination);
  }
  on = !on;
  mb.setAttribute("aria-pressed", on);
  if (on) {
    ac.resume();
    nx = ac.currentTime + 0.1;
    sch();
    tm = setInterval(sch, 200);
  } else clearInterval(tm);
});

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

/* ===== 8. RSVP =====
   RSVP_ENDPOINT: 회신을 저장할 주소 (다음 단계에서 연결).
   비어 있는 동안에는 완료 화면에 "아직 저장되지 않음" 안내가 함께 표시됩니다. */
const RSVP_ENDPOINT = "";
async function sendRSVP(d) {
  if (!RSVP_ENDPOINT) return false;
  try {
    const r = await fetch(RSVP_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        name: d.name,
        attendance: d.attend === "yes" ? "出席 / 참석" : "欠席 / 불참",
        message: d.message,
      }),
    });
    return r.ok;
  } catch (e) {
    return false;
  }
}
document.getElementById("rsvpForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target,
    err = document.getElementById("err");
  const data = {
    name: f.name.value.trim(),
    attend: f.attend.value || "",
    message: f.message.value.trim(),
  };
  if (!data.name) {
    err.textContent = T[lang].err_name;
    return;
  }
  if (!data.attend) {
    err.textContent = T[lang].err_att;
    return;
  }
  err.textContent = "";
  f.querySelector(".btn").disabled = true;
  const sent = await sendRSVP(data);
  f.style.display = "none";
  document.getElementById("thanks").style.display = "block";
  document.getElementById("thnote").hidden = sent;
});
