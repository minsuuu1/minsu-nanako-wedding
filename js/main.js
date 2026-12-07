/* ===== 3. LANGUAGE SWITCH (instant, no reload) ===== */
let lang = "ja";
function setLang(l) {
  lang = l;
  document.documentElement.lang = l;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = T[l][el.dataset.i18n] || "";
  });
  document
    .querySelectorAll(".lang button")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === l));
  try {
    localStorage.setItem("lang", l);
  } catch (e) {}
}
document
  .querySelectorAll(".lang button")
  .forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));
let saved = null;
try {
  saved = localStorage.getItem("lang");
} catch (e) {}
setLang(saved || ((navigator.language || "").startsWith("ko") ? "ko" : "ja"));

/* ===== 4. PHOTOS render ===== */
document.querySelectorAll("[data-photo]").forEach((f) => {
  const p = PHOTOS[f.dataset.photo];
  if (p && p.src) {
    const img = new Image();
    img.src = p.src;
    img.alt = p.alt || "";
    img.loading = "lazy";
    img.style.objectPosition = p.pos;
    f.querySelector(".tag").remove();
    f.prepend(img);
  }
});

/* Countdown to 2027-03-01 12:00 JST */
function tick() {
  const t = Math.max(0, Math.floor((new Date("2027-03-01T12:00:00+09:00") - Date.now()) / 1000)),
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

const rail = document.getElementById("rail");
[
  ["s1", "c1"],
  ["story1", "cap1"],
  ["s5", "c5"],
  ["s2", "c2"],
  ["s3", "c3"],
  ["s4", "c4"],
].forEach(([k, c]) => {
  const d = document.createElement("div");
  d.className = "slide";
  d.innerHTML = k
    ? '<figure class="ph"><img alt=""></figure><div class="cap" data-i18n="' + c + '"></div>'
    : '<figure class="ph empty"><span>Photo</span></figure><div class="cap">' + c + "</div>";
  if (k) {
    const im = d.querySelector("img");
    im.src = PHOTOS[k].src;
    im.alt = PHOTOS[k].alt;
  }
  rail.appendChild(d);
});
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
setLang(lang);

/* ===== BGM (sample: soft chords made in the browser; swap for a real audio file later) ===== */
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

/* ===== 5. Top bar turns solid after hero ===== */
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

/* ===== 6. RSVP =====
   RSVP_ENDPOINT: the address that stores replies (set up in a later step).
   While it is empty, the form shows the thank-you screen with a "not saved yet" note. */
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
