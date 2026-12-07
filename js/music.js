/* =====================================================================
   music.js — 배경 음악: 브라우저가 직접 연주하는 느린 스윙 재즈 발라드 (오리지널)
   - 일렉트릭 피아노(코드) + 워킹 베이스 + 브러시 드럼 + 비브라폰(멜로디)
   - 음원 파일이 없어 저작권 걱정이 없고, 용량도 0입니다.
   - 실제 음원 파일로 바꾸려면 js/content.js 의 MUSIC.src 를 쓰세요.

   createJazz(ctx, out) → { schedule(untilTime), start(time) }
   ===================================================================== */
function createJazz(ctx, out) {
  const BPM = 84;
  const BEAT = 60 / BPM;
  const SWING = 2 / 3; // 스윙 리듬: 8분음표 "뒷박"의 위치
  const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);

  /* 8마디 진행 (5도권 순환 — 재즈에서 흔히 쓰이는 진행)
     v: 피아노 코드(루트 없는 보이싱), r: 베이스 루트, q: 코드 종류, g: 멜로디(가이드 톤) */
  const BARS = [
    { v: [60, 64, 67, 71], r: 45, q: "m", g: 79 }, // Am9
    { v: [60, 64, 65, 69], r: 38, q: "m", g: 77 }, // Dm9
    { v: [59, 64, 65, 69], r: 43, q: "7", g: 77 }, // G13
    { v: [59, 62, 64, 67], r: 48, q: "M", g: 76 }, // Cmaj9
    { v: [57, 60, 64, 67], r: 41, q: "M", g: 76 }, // Fmaj9
    { v: [57, 60, 62, 65], r: 47, q: "h", g: 74 }, // Bm7b5
    { v: [56, 59, 62, 65], r: 40, q: "7", g: 74 }, // E7b9
    { v: [57, 60, 64, 67], r: 45, q: "m", g: 72 }, // Am7
  ];

  // ---- 공용: 잔향(작은 재즈 바 느낌) + 전체 음색
  const master = ctx.createGain();
  master.gain.value = 0.5;
  // 리미터: 순간적으로 큰 소리가 나도 깨지지 않게
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -12;
  limiter.knee.value = 6;
  limiter.ratio.value = 8;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.25;
  limiter.connect(out);
  out = limiter;
  const tone = ctx.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 5200;
  const dry = ctx.createGain();
  dry.gain.value = 0.85;
  const wet = ctx.createGain();
  wet.gain.value = 0.28;
  const verb = ctx.createConvolver();
  const len = Math.floor(ctx.sampleRate * 2.2);
  const ir = ctx.createBuffer(2, len, ctx.sampleRate);
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1; // 매번 같은 소리
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = rand() * Math.pow(1 - i / len, 3);
  }
  verb.buffer = ir;
  master.connect(tone);
  tone.connect(dry).connect(out);
  tone.connect(verb).connect(wet).connect(out);

  // 브러시용 잡음
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const nd = noise.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = rand();

  function env(g, t, peak, attack, dur) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }
  function osc(type, f, t, dur, dest) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = f;
    o.connect(dest);
    o.start(t);
    o.stop(t + dur + 0.05);
    return o;
  }

  // 일렉트릭 피아노 (부드러운 종소리 느낌의 FM)
  function epiano(notes, t, dur, vol) {
    notes.forEach((m, i) => {
      const f = midi(m);
      const g = ctx.createGain();
      env(g, t + i * 0.012, vol, 0.008, dur); // 살짝 흩뿌려 치는 느낌
      g.connect(master);
      const car = osc("sine", f, t, dur, g);
      const mod = ctx.createOscillator();
      const mg = ctx.createGain();
      mod.frequency.value = f;
      mg.gain.setValueAtTime(f * 1.2, t);
      mg.gain.exponentialRampToValueAtTime(f * 0.05, t + 0.5);
      mod.connect(mg).connect(car.frequency);
      mod.start(t);
      mod.stop(t + dur + 0.05);
    });
  }
  // 콘트라베이스 (손가락으로 튕기는 소리)
  function bass(m, t, dur) {
    const f = midi(m);
    const g = ctx.createGain();
    env(g, t, 0.32, 0.012, dur);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(900, t);
    lp.frequency.exponentialRampToValueAtTime(260, t + dur);
    g.connect(lp).connect(master);
    osc("triangle", f, t, dur, g);
    osc("sine", f * 2, t, dur * 0.4, g);
  }
  // 비브라폰 (떨림이 있는 맑은 소리)
  function vibes(m, t, dur, vol) {
    const f = midi(m);
    const g = ctx.createGain();
    env(g, t, vol, 0.006, dur);
    const trem = ctx.createGain();
    trem.gain.value = 0.75;
    const lfo = ctx.createOscillator();
    const lg = ctx.createGain();
    lfo.frequency.value = 5.2;
    lg.gain.value = 0.25;
    lfo.connect(lg).connect(trem.gain);
    lfo.start(t);
    lfo.stop(t + dur + 0.05);
    g.connect(trem).connect(master);
    osc("sine", f, t, dur, g);
    const h = ctx.createGain();
    h.gain.value = 0.12;
    h.connect(g);
    osc("sine", f * 4, t, dur * 0.25, h);
  }
  // 브러시 (드럼을 쓸어내리는 소리 / 하이햇)
  function brush(t, dur, vol, freq) {
    const s = ctx.createBufferSource();
    s.buffer = noise;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = freq;
    bp.Q.value = 0.7;
    const g = ctx.createGain();
    env(g, t, vol, dur * 0.35, dur);
    s.connect(bp).connect(g).connect(master);
    s.start(t, Math.random() * 0.5);
    s.stop(t + dur + 0.05);
  }

  function playBeat(i, t) {
    const barNo = Math.floor(i / 4);
    const bar = BARS[barNo % BARS.length];
    const next = BARS[(barNo + 1) % BARS.length];
    const b = i % 4;
    const third = bar.q === "M" || bar.q === "7" ? 4 : 3;
    const fifth = bar.q === "h" ? 6 : 7;
    // 워킹 베이스: 루트 → 3음 → 5음 → 다음 코드로 반음 접근
    const lead = bar.r + fifth;
    const approach = next.r + (Math.abs(next.r - 1 - lead) < Math.abs(next.r + 1 - lead) ? -1 : 1);
    bass([bar.r, bar.r + third, lead, approach][b], t, BEAT * 0.92);
    // 브러시: 매 박 쓸기, 2·4박 하이햇, 4박 뒷박에 살짝
    brush(t, BEAT * 0.9, 0.035, 2500);
    if (b === 1 || b === 3) brush(t, 0.09, 0.05, 7500);
    if (b === 3) brush(t + BEAT * SWING, 0.07, 0.025, 7500);
    // 피아노: 1박 + 2박 뒷박 (찰스턴 리듬)
    if (b === 0) epiano(bar.v, t, BEAT * 1.7, 0.045);
    if (b === 1) epiano(bar.v, t + BEAT * SWING, BEAT * 0.9, 0.03);
    // 멜로디: 마디 첫 박에 긴 음, 두 마디마다 다음 음으로 이어지는 꾸밈음
    if (b === 0) vibes(bar.g, t, BEAT * 3.4, 0.06);
    if (b === 3 && barNo % 2 === 1) vibes(next.g + 2, t + BEAT * SWING, BEAT * 0.9, 0.04);
  }

  let nextTime = 0,
    beatNo = 0;
  return {
    start(time) {
      nextTime = time;
      beatNo = 0;
    },
    // time 직전까지 연주할 음을 미리 예약
    schedule(until) {
      while (nextTime < until) {
        playBeat(beatNo, nextTime);
        nextTime += BEAT;
        beatNo++;
      }
    },
  };
}
