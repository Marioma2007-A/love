(() => {
  "use strict";
  const C = window.CONFIG;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  $$(".name").forEach((el) => (el.textContent = C.herName));
  document.title = `إلى ${C.herName} 🤍`;

  /* =====================================================
     🎨 الكانفاس: قلوب في الخلفية + انفجارات قلوب
     ===================================================== */
  const bg = $("#bg-hearts"), fx = $("#fx");
  const bctx = bg.getContext("2d"), fctx = fx.getContext("2d");
  let W = 0, H = 0;
  const COLORS = ["#ff4f81", "#ff9ec4", "#ffd1e3", "#ffd59e", "#ff6b9a", "#ffffff"];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    for (const c of [bg, fx]) {
      c.width = W * dpr; c.height = H * dpr;
      c.style.width = W + "px"; c.style.height = H + "px";
      c.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }
  resize();
  addEventListener("resize", resize);

  function heart(ctx, x, y, s) {
    // قلب مركزه (x, y) وحجمه s
    y -= s / 2;
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.3);
    ctx.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3);
    ctx.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.78, x, y + s);
    ctx.bezierCurveTo(x, y + s * 0.78, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3);
    ctx.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3);
    ctx.closePath();
  }

  const floaters = [], stars = [];
  function initBg() {
    floaters.length = 0; stars.length = 0;
    const n = W < 600 ? 18 : 32;
    for (let i = 0; i < n; i++) floaters.push(newFloater(true));
    for (let i = 0; i < (W < 600 ? 40 : 80); i++) {
      stars.push({ x: rand(0, W), y: rand(0, H), r: rand(0.4, 1.4), p: rand(0, 6.28), sp: rand(0.01, 0.03) });
    }
  }
  function newFloater(anywhere) {
    return {
      x: rand(0, W), y: anywhere ? rand(0, H) : H + 30,
      s: rand(8, 26), vy: rand(0.25, 0.8), ph: rand(0, 6.28), sw: rand(0.3, 1),
      a: rand(0.12, 0.45), c: pick(COLORS.slice(0, 5)), rot: rand(-0.4, 0.4),
    };
  }
  initBg();
  addEventListener("resize", initBg);

  const parts = [];
  function burst(x, y, n = 40, power = 1) {
    for (let i = 0; i < n; i++) {
      const ang = rand(0, Math.PI * 2), sp = rand(2, 9) * power;
      parts.push({
        x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 2 * power,
        s: rand(8, 20), life: 1, decay: rand(0.008, 0.018),
        c: pick(COLORS), rot: rand(-1, 1), vr: rand(-0.08, 0.08), g: 0.12,
      });
    }
  }
  function rain(duration = 3000) {
    const end = performance.now() + duration;
    (function drop() {
      for (let i = 0; i < 4; i++) {
        parts.push({
          x: rand(0, W), y: -20, vx: rand(-1, 1), vy: rand(1, 3),
          s: rand(10, 22), life: 1, decay: 0.004, c: pick(COLORS),
          rot: rand(-1, 1), vr: rand(-0.05, 0.05), g: 0.03,
        });
      }
      if (performance.now() < end) setTimeout(drop, 60);
    })();
  }

  let t = 0;
  function loop() {
    t += 0.016;
    // الخلفية
    bctx.clearRect(0, 0, W, H);
    for (const s of stars) {
      s.p += s.sp;
      bctx.globalAlpha = 0.25 + Math.sin(s.p) * 0.25;
      bctx.fillStyle = "#fff";
      bctx.beginPath(); bctx.arc(s.x, s.y, s.r, 0, 6.28); bctx.fill();
    }
    for (let i = 0; i < floaters.length; i++) {
      const f = floaters[i];
      f.y -= f.vy;
      f.x += Math.sin(t * f.sw + f.ph) * 0.4;
      if (f.y < -40) floaters[i] = newFloater(false);
      bctx.save();
      bctx.globalAlpha = f.a;
      bctx.translate(f.x, f.y); bctx.rotate(f.rot + Math.sin(t + f.ph) * 0.15);
      bctx.fillStyle = f.c;
      bctx.shadowColor = f.c; bctx.shadowBlur = 12;
      heart(bctx, 0, 0, f.s); bctx.fill();
      bctx.restore();
    }
    // المؤثرات
    fctx.clearRect(0, 0, W, H);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.vx *= 0.985; p.vy = p.vy * 0.985 + p.g;
      p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      p.life -= p.decay;
      if (p.life <= 0 || p.y > H + 40) { parts.splice(i, 1); continue; }
      fctx.save();
      fctx.globalAlpha = Math.min(1, p.life * 1.5);
      fctx.translate(p.x, p.y); fctx.rotate(p.rot);
      fctx.fillStyle = p.c;
      heart(fctx, 0, 0, p.s); fctx.fill();
      fctx.restore();
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // قلوب صغيرة مع كل لمسة
  document.addEventListener("pointerdown", (e) => {
    if (e.target.closest("input, .player, .lightbox")) return;
    burst(e.clientX, e.clientY, 7, 0.45);
  });

  /* =====================================================
     🎵 الموسيقى
     ===================================================== */
  const Music = (() => {
    const player = $("#player");
    const songs = (C.songs || []).filter((s) => s && s.src);
    const audio = new Audio();
    audio.preload = "auto";
    let idx = 0, mode = "audio", actx = null, box = null, wantPlay = false;
    const failed = new Set();

    function ensureCtx() {
      if (!actx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) actx = new AC();
      }
      if (actx && actx.state === "suspended") actx.resume();
      return actx;
    }

    function ui(title, artist) {
      $("#track-title").textContent = title;
      $("#track-artist").textContent = artist || "";
    }
    function setPlaying(on) { player.classList.toggle("playing", on); }

    function load(i) {
      idx = (i + songs.length) % songs.length;
      audio.src = songs[idx].src;
      ui(songs[idx].title || "أغنيتنا", songs[idx].artist);
    }
    function playAudio() {
      wantPlay = true;
      const p = audio.play();
      if (p) p.catch((err) => { if (err && err.name === "NotAllowedError") setPlaying(false); });
    }
    function nextIndex(dir) {
      for (let k = 1; k <= songs.length; k++) {
        const j = (idx + dir * k + songs.length) % songs.length;
        if (!failed.has(j)) return j;
      }
      return -1;
    }

    audio.addEventListener("playing", () => setPlaying(true));
    audio.addEventListener("pause", () => setPlaying(false));
    audio.addEventListener("ended", () => step(1));
    audio.addEventListener("error", () => {
      failed.add(idx);
      const j = nextIndex(1);
      if (j === -1) toBox(); else { load(j); if (wantPlay) playAudio(); }
    });

    function toBox() {
      mode = "box";
      player.classList.add("single");
      ui("لحن صغير ليكي 🎶", "");
      if (ensureCtx()) { box = box || musicBox(actx); if (wantPlay) { box.start(); setPlaying(true); } }
    }

    function step(dir) {
      if (mode !== "audio") return;
      const j = nextIndex(dir);
      if (j !== -1) { load(j); playAudio(); }
    }

    function toggle() {
      if (mode === "box") {
        if (!box) return;
        if (box.running) { box.stop(); setPlaying(false); wantPlay = false; }
        else { ensureCtx(); box.start(); setPlaying(true); wantPlay = true; }
      } else if (audio.paused) playAudio();
      else { wantPlay = false; audio.pause(); }
    }

    function start() {
      ensureCtx(); // لازم يتعمل جوه ضغطة المستخدم
      wantPlay = true;
      if (songs.length) {
        if (songs.length === 1) player.classList.add("single");
        load(0); playAudio();
      } else toBox();
    }

    $("#p-play").addEventListener("click", toggle);
    $("#p-next").addEventListener("click", () => step(1));
    $("#p-prev").addEventListener("click", () => step(-1));
    return { start, show: () => player.classList.remove("hidden") };
  })();

  // لحن صندوق موسيقى بسيط بيتعمل بالكود (لو مفيش أغاني)
  function musicBox(ctx) {
    const master = ctx.createGain();
    master.gain.value = 0;
    const delay = ctx.createDelay(); delay.delayTime.value = 0.36;
    const fb = ctx.createGain(); fb.gain.value = 0.32;
    const wet = ctx.createGain(); wet.gain.value = 0.4;
    master.connect(ctx.destination);
    master.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(ctx.destination);

    const chords = [[60, 64, 67, 72], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]];
    const melody = [
      [76, null, 79, 76, 74, null, 72, null],
      [74, null, 71, 74, 79, null, 74, null],
      [72, null, 76, 79, 81, null, 79, 76],
      [77, null, 76, 74, 72, null, null, null],
    ];
    const STEP = 0.32;
    let timer = null, next = 0, n = 0;

    function note(midi, time, vol, dur) {
      const f = 440 * Math.pow(2, (midi - 69) / 12);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, time);
      g.gain.exponentialRampToValueAtTime(vol, time + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      g.connect(master);
      const o1 = ctx.createOscillator(); o1.type = "sine"; o1.frequency.value = f;
      const o2 = ctx.createOscillator(); o2.type = "triangle"; o2.frequency.value = f * 2;
      const g2 = ctx.createGain(); g2.gain.value = 0.25;
      o1.connect(g); o2.connect(g2); g2.connect(g);
      o1.start(time); o2.start(time); o1.stop(time + dur + 0.05); o2.stop(time + dur + 0.05);
    }
    function schedule() {
      while (next < ctx.currentTime + 0.25) {
        const bar = Math.floor(n / 8) % 4, s = n % 8, ch = chords[bar];
        if (s === 0) note(ch[0] - 12, next, 0.13, 2.4);
        note(ch[s % 4], next, 0.045, 1.1);
        const m = melody[bar][s];
        if (m) note(m, next, 0.11, 1.4);
        next += STEP; n++;
      }
    }
    const api = {
      running: false,
      start() {
        if (api.running) return;
        api.running = true;
        if (ctx.state === "suspended") ctx.resume();
        next = ctx.currentTime + 0.1;
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(0.9, ctx.currentTime, 0.4);
        timer = setInterval(schedule, 60);
        schedule();
      },
      stop() {
        api.running = false;
        clearInterval(timer);
        master.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
      },
    };
    return api;
  }

  /* =====================================================
     🔐 كلمة السر
     ===================================================== */
  const inD = $("#in-d"), inM = $("#in-m"), inY = $("#in-y");
  const toLatin = (s) => s
    .replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 0x0660)
    .replace(/[۰-۹]/g, (c) => c.charCodeAt(0) - 0x06f0)
    .replace(/\D/g, "");

  const order = [inD, inM, inY];
  order.forEach((inp, i) => {
    inp.addEventListener("input", () => {
      inp.value = toLatin(inp.value).slice(0, inp.maxLength);
      if (inp.value.length >= inp.maxLength && order[i + 1]) order[i + 1].focus();
    });
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Backspace" && !inp.value && order[i - 1]) order[i - 1].focus();
    });
  });

  const wrongMsgs = [
    "لأ يا قلبي 🙈 فكّري تاني",
    "معقول نسيتي؟ 🥺",
    "قريبة… بس لأ 😅",
    "ركّزي يا حبيبتي 💭",
    "هزعل منك كده 😤❤",
  ];
  let tries = 0;

  $("#gate-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const d = +inD.value, m = +inM.value;
    let y = +inY.value;
    if (inY.value.length === 2) y += 2000;
    const T = C.firstMeetDate;
    if (d === T.day && m === T.month && y === T.year) return unlock();

    tries++;
    const card = $("#gate-card");
    card.classList.remove("shake"); void card.offsetWidth; card.classList.add("shake");
    $("#gate-msg").textContent = wrongMsgs[(tries - 1) % wrongMsgs.length];
    if (tries >= 2) {
      const hint = $("#gate-hint");
      hint.textContent = "💡 " + C.passwordHint;
      hint.classList.add("show");
    }
    if (navigator.vibrate) navigator.vibrate(120);
  });

  function unlock() {
    Music.start();
    $$("#gate-form input").forEach((i) => i.blur());
    $("#lock").classList.add("open");
    $("#gate-msg").textContent = "صح يا روحي 🥹❤";
    const r = $("#lock").getBoundingClientRect();
    setTimeout(() => burst(r.left + r.width / 2, r.top + r.height / 2, 90, 1.3), 450);
    setTimeout(() => $("#gate").classList.add("fade-out"), 900);
    setTimeout(() => {
      $("#gate").classList.add("hidden");
      $("#intro").classList.remove("hidden");
      Music.show();
    }, 1800);
  }

  /* =====================================================
     💌 الجواب
     ===================================================== */
  const env = $("#envelope");
  let opened = false;
  function openEnvelope() {
    if (opened) return;
    opened = true;
    env.classList.add("open");
    const r = env.getBoundingClientRect();
    setTimeout(() => burst(r.left + r.width / 2, r.top, 50, 0.9), 700);
    setTimeout(() => $("#intro").classList.add("fade-out"), 2600);
    setTimeout(() => {
      $("#intro").classList.add("hidden");
      $("#main").classList.remove("hidden");
      document.body.classList.remove("locked");
      scrollTo(0, 0);
      startMain();
    }, 3400);
  }
  env.addEventListener("click", openEnvelope);
  env.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") openEnvelope(); });

  /* =====================================================
     ⌨️ كتابة حرف حرف
     ===================================================== */
  function typeWriter(el, text, speed, onDone) {
    let i = 0, timer = null, done = false;
    const chars = [...text];
    function tick() {
      i++;
      el.textContent = chars.slice(0, i).join("");
      if (i >= chars.length) return finish();
      const c = chars[i - 1];
      const pause = c === "\n" ? speed * 8 : "،.…؟!".includes(c) ? speed * 5 : speed;
      timer = setTimeout(tick, pause);
    }
    function finish() {
      if (done) return;
      done = true; clearTimeout(timer);
      el.textContent = text;
      onDone && onDone();
    }
    timer = setTimeout(tick, speed);
    return { finish };
  }

  /* =====================================================
     ❤️ الموقع
     ===================================================== */
  function startMain() {
    rain(2500);

    // الاسم
    const name = $("#hero-name");
    name.textContent = C.herName;
    requestAnimationFrame(() => name.classList.add("show"));
    name.addEventListener("click", (e) => burst(e.clientX, e.clientY, 60, 1.1));
    setTimeout(() => {
      const caret = $(".hero-sub .caret");
      typeWriter($("#hero-sub"), C.heroSubtitle, 55, () => setTimeout(() => caret.classList.add("done"), 1500));
    }, 1600);

    buildCounter();
    buildQuotes();
    buildLetter();
    buildStory();
    buildGallery();
    buildReasons();
    buildQuestion();
    $("#f-me").textContent = C.myName;

    // ظهور مع النزول
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.15 });
    $$(".reveal").forEach((el) => io.observe(el));
  }

  // ⏳ العداد
  function buildCounter() {
    const T = C.firstMeetDate;
    const start = new Date(T.year, T.month - 1, T.day);
    $("#c-since").textContent = `${T.day} / ${T.month} / ${T.year}`;
    const set = (id, v) => { const el = $(id); const s = String(v); if (el.textContent !== s) el.textContent = s; };
    function tick() {
      const now = new Date();
      if (now < start) return;
      let y = now.getFullYear() - start.getFullYear();
      let mo = now.getMonth() - start.getMonth();
      let d = now.getDate() - start.getDate();
      if (d < 0) { mo--; d += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
      if (mo < 0) { y--; mo += 12; }
      set("#c-y", y); set("#c-mo", mo); set("#c-d", d);
      set("#c-h", now.getHours()); set("#c-mi", now.getMinutes()); set("#c-s", now.getSeconds());
      set("#c-total", Math.floor((now - start) / 86400000).toLocaleString("en-US"));
    }
    tick();
    setInterval(tick, 1000);
  }

  // 💬 كلام من القلب
  function buildQuotes() {
    const lines = C.loveLines || [];
    if (!lines.length) return $("#lines").remove();
    const q = $("#quote"), dots = $("#quote-dots");
    dots.innerHTML = lines.map(() => "<i></i>").join("");
    let i = -1, timer;
    function show(n) {
      i = (n + lines.length) % lines.length;
      q.classList.add("out");
      setTimeout(() => {
        q.textContent = lines[i];
        q.classList.remove("out");
        $$("i", dots).forEach((d, k) => d.classList.toggle("on", k === i));
      }, i === 0 && !q.textContent ? 0 : 550);
      clearInterval(timer);
      timer = setInterval(() => show(i + 1), 5000);
    }
    show(0);
    $("#quote-box").addEventListener("click", () => show(i + 1));
  }

  // 💌 الجواب
  function buildLetter() {
    const paper = $("#paper"), el = $("#letter-text"), caret = $("#paper .caret");
    const sig = $("#signature");
    sig.textContent = "— " + C.myName + " 🤍";
    let tw = null;
    const done = () => {
      caret.classList.add("done"); sig.classList.add("show"); $("#paper-tip").classList.add("gone");
    };
    const io = new IntersectionObserver((en) => {
      if (en[0].isIntersecting && !tw) { tw = typeWriter(el, C.letter, 32, done); io.disconnect(); }
    }, { threshold: 0.35 });
    io.observe(paper);
    paper.addEventListener("click", () => {
      if (!tw) tw = typeWriter(el, C.letter, 32, done);
      tw.finish();
    });
  }

  // 📖 حكايتنا
  function buildStory() {
    const tl = $("#timeline");
    (C.story || []).forEach((s) => {
      const item = document.createElement("div");
      item.className = "t-item reveal";
      item.innerHTML = `<div class="t-dot"></div><div class="t-card"><div class="t-date"></div><h3 class="t-title"></h3><p class="t-text"></p></div>`;
      $(".t-dot", item).textContent = s.icon || "❤";
      $(".t-date", item).textContent = s.date || "";
      $(".t-title", item).textContent = s.title || "";
      $(".t-text", item).textContent = s.text || "";
      tl.appendChild(item);
    });
    if (!tl.children.length) $("#story").remove();
  }

  // 📸 الصور
  const loaded = [];
  function buildGallery() {
    const grid = $("#gallery-grid");
    const photos = C.photos || [];
    if (!photos.length) return $("#gallery").remove();
    photos.forEach((p, i) => {
      const fig = document.createElement("figure");
      fig.className = "polaroid reveal";
      fig.style.setProperty("--r", rand(-5, 5).toFixed(1) + "deg");
      fig.style.transitionDelay = (i % 3) * 0.12 + "s";
      const img = new Image();
      img.alt = p.caption || "";
      img.loading = "lazy";
      img.src = p.src;
      const cap = document.createElement("figcaption");
      cap.textContent = p.caption || "";
      fig.append(img, cap);
      img.addEventListener("load", () => { loaded.push(i); loaded.sort((a, b) => a - b); });
      img.addEventListener("error", () => {
        const ph = document.createElement("div");
        ph.className = "ph";
        ph.innerHTML = "<span>❤</span>صورتنا هنا";
        img.replaceWith(ph);
        fig.classList.add("ph-only");
      });
      fig.addEventListener("click", () => { if (loaded.includes(i)) openLightbox(i); });
      grid.appendChild(fig);
    });
  }

  const lb = $("#lightbox");
  let lbIdx = 0;
  function openLightbox(i) {
    lbIdx = i;
    const p = C.photos[i];
    const img = $("#lb-img");
    img.style.animation = "none"; void img.offsetWidth; img.style.animation = "";
    img.src = p.src; img.alt = p.caption || "";
    $("#lb-cap").textContent = p.caption || "";
    lb.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() { lb.classList.add("hidden"); document.body.style.overflow = ""; }
  function lbStep(dir) {
    if (!loaded.length) return;
    const pos = loaded.indexOf(lbIdx);
    openLightbox(loaded[(pos + dir + loaded.length) % loaded.length]);
  }
  $("#lb-close").addEventListener("click", closeLightbox);
  $("#lb-next").addEventListener("click", () => lbStep(1));
  $("#lb-prev").addEventListener("click", () => lbStep(-1));
  lb.addEventListener("click", (e) => { if (e.target === lb) closeLightbox(); });
  addEventListener("keydown", (e) => {
    if (lb.classList.contains("hidden")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") lbStep(1);
    if (e.key === "ArrowRight") lbStep(-1);
  });
  let tx = 0;
  lb.addEventListener("touchstart", (e) => (tx = e.touches[0].clientX), { passive: true });
  lb.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) lbStep(dx > 0 ? 1 : -1);
  });

  // 💗 الأسباب
  function buildReasons() {
    const grid = $("#reasons-grid");
    const reasons = C.reasons || [];
    if (!reasons.length) return $("#reasons").remove();
    const seen = new Set();
    const count = $("#reasons-count");
    const upd = () => (count.textContent = `(${seen.size} / ${reasons.length})`);
    upd();
    reasons.forEach((r, i) => {
      const card = document.createElement("div");
      card.className = "r-card reveal";
      card.style.transitionDelay = (i % 4) * 0.08 + "s";
      card.innerHTML = `<div class="r-inner"><div class="r-front"><span>💗</span><small>${i + 1}</small></div><div class="r-back"></div></div>`;
      $(".r-back", card).textContent = r;
      card.addEventListener("click", (e) => {
        card.classList.toggle("flipped");
        if (!seen.has(i)) {
          seen.add(i); upd();
          burst(e.clientX, e.clientY, 14, 0.6);
          if (seen.size === reasons.length) {
            $("#reasons-done").classList.add("show");
            const b = $("#reasons-done").getBoundingClientRect();
            setTimeout(() => burst(b.left + b.width / 2, b.top, 70, 1.1), 300);
          }
        }
      });
      grid.appendChild(card);
    });
  }

  // ❓ السؤال
  function buildQuestion() {
    $("#q-text").textContent = C.finalQuestion;
    const area = $("#q-area"), yes = $("#btn-yes"), no = $("#btn-no");
    const noTexts = ["لأ", "متأكدة؟ 🥺", "فكّري تاني", "مش هتعرفي 😜", "طب ليه كده 😢", "دوسي على أكيد بقى", "مستحيل 😂"];
    let k = 0, scale = 1, answered = false;

    function dodge(e) {
      if (e) e.preventDefault();
      if (answered) return;
      const a = area.getBoundingClientRect();
      const y = yes.getBoundingClientRect();
      no.textContent = noTexts[++k % noTexts.length];
      no.classList.add("fly");
      const nb = no.getBoundingClientRect();
      let x, top, tries = 0;
      do {
        x = rand(0, Math.max(0, a.width - nb.width));
        top = rand(0, Math.max(0, a.height - nb.height));
        tries++;
      } while (
        tries < 30 &&
        x < y.right - a.left + 10 && x + nb.width > y.left - a.left - 10 &&
        top < y.bottom - a.top + 10 && top + nb.height > y.top - a.top - 10
      );
      no.style.left = x + "px";
      no.style.top = top + "px";
      scale = Math.min(scale + 0.1, 1.7);
      yes.style.transform = `scale(${scale})`;
    }
    no.addEventListener("mouseenter", dodge);
    no.addEventListener("pointerdown", dodge);
    no.addEventListener("click", dodge);

    yes.addEventListener("click", (e) => {
      if (answered) return;
      answered = true;
      no.style.display = "none";
      yes.textContent = "❤️";
      yes.style.transform = "scale(1.4)";
      const ans = $("#q-answer");
      ans.textContent = C.finalAnswer;
      ans.classList.add("show");
      burst(e.clientX, e.clientY, 120, 1.5);
      setTimeout(() => burst(W * 0.2, H * 0.4, 60, 1.1), 400);
      setTimeout(() => burst(W * 0.8, H * 0.4, 60, 1.1), 700);
      rain(4500);
    });
  }
})();
