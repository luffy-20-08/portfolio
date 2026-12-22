(function () {
  "use strict";
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const EMAIL = "shindehimanshu26@gmail.com";
  const el = (tag, props = {}, ...kids) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...kids);
    return node;
  };
  const cssVar = (name, node = document.documentElement) => getComputedStyle(node).getPropertyValue(name).trim();
  // Size a canvas to its box and return a context in CSS pixels
  function fit(canvas) {
    const r = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.round(w * r); canvas.height = Math.round(h * r);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(r, 0, 0, r, 0, 0);
    return [ctx, w, h];
  }
  const redraws = [];

  /* ---------- Error messages ---------- */
  let toastTimer;
  function toast(text, ms = 2600) {
    const box = $("#toast");
    box.textContent = text;
    box.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => box.classList.remove("show"), ms);
  }
  const warn = (text) => toast(text, 7000);
  // Only this page's own failures: browser extensions and harmless resize notices are left out
  addEventListener("error", (e) => {
    if (e.error && e.filename.startsWith(location.origin)) warn("Something on this page stopped working. Refresh the page to try again.");
  });
  // Show a problem where the result would have been, with a retry button if trying again can help
  function fault(box, text, retry) {
    box.replaceChildren(el("span", { className: "fault", textContent: text }));
    if (!retry) return;
    const b = el("button", { className: "btn", type: "button", textContent: "Try again" });
    b.addEventListener("click", () => { box.textContent = "Loading…"; retry(); });
    box.append(b);
  }
  const loadScript = (src) => new Promise((done, failed) => {
    const s = el("script", { src });
    s.onload = done;
    s.onerror = () => { s.remove(); failed(new Error(src)); };
    document.body.append(s);
  });
  // Run one demo. If its file is missing, or it crashes, say so in its own box and leave the rest of the page working
  async function start({ name, box, form, src, ready, run }) {
    const lock = (on) => form.forEach((f) => { f.disabled = on; });
    if (!ready()) {
      try { await loadScript(src); } catch (e) {}
      if (!ready()) {
        lock(true);
        fault(box, navigator.onLine === false
          ? `You’re offline, so the ${name} couldn’t load. Reconnect, then try again.`
          : `The ${name} couldn’t load. Check your connection, then try again.`,
        () => start({ name, box, form, src, ready, run }));
        return;
      }
    }
    lock(false);
    try { run(); } catch (e) {
      console.error(e);
      lock(true);
      fault(box, `The ${name} hit a problem and stopped. Refresh the page to start it again.`);
    }
  }
  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[target="_blank"]');
    if (!link || navigator.onLine !== false) return;
    e.preventDefault();
    warn("You’re offline, so that link can’t open. Reconnect, then try again.");
  });

  /* ---------- Page basics ---------- */
  $("#year").textContent = new Date().getFullYear();
  const themeBtn = $("#theme");
  const labelTheme = () => {
    const light = document.documentElement.dataset.theme === "light";
    themeBtn.setAttribute("aria-label", `Switch to ${light ? "dark" : "light"} theme`);
    $('meta[name="theme-color"]').content = light ? "#ffffff" : "#071630";
  };
  labelTheme();
  themeBtn.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("portfolio-theme", next); }
    catch (e) { warn("Theme changed, but your browser blocked saving it. It will reset next time."); }
    labelTheme();
    redraws.forEach((draw) => draw());
  });

  $$("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(EMAIL); toast("Email copied"); }
    catch (e) { warn(`Couldn’t copy the email. Here it is: ${EMAIL}`); }
  }));
  $("#print").addEventListener("click", () => {
    try { window.print(); }
    catch (e) { warn("This browser can’t print. Open the page in Chrome, Edge or Safari to save the CV."); }
  });

  // Marks the link for whichever section is on screen
  const spyOn = (links, ids) => {
    const spy = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) links.forEach((a) => a.hash === "#" + e.target.id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
    }), { rootMargin: "-40% 0px -55% 0px" });
    ids.forEach((id) => spy.observe(document.getElementById(id)));
  };
  spyOn($$(".bar nav a"), ["hero", "work", "background", "tools", "contact"]);
  spyOn($$(".tabs a"), ["clips", "machine", "wallet"]);

  /* ---------- Hero: scene, travelling crop, captions ---------- */
  function hero() {
    const box = $("#hero"), stage = $("#stage"), crop = $("#crop"), caption = $("#caption"), pan = $("#pan"), play = $("#play");
    const lit = document.createElement("canvas");
    const LIT = { sky: ["#0f56cf", "#58bdf0", "#fff0c4"], sun: "#fffbe8", far: ["#7db9ee", "#4a92e2", "#2266cb"], bars: ["#0f469f", "#062763"] };
    const DIM = {
      dark: { sky: ["#071630", "#0a1f42", "#10305e"], sun: "#1a4077", far: ["#0e2a54", "#0c2549", "#0a2040"], bars: ["#081a37", "#05122a"] },
      light: { sky: ["#ffffff", "#f2f7ff", "#e3eefd"], sun: "#ffffff", far: ["#dce9fb", "#d2e2f9", "#c6daf6"], bars: ["#b9d1f3", "#a9c6ee"] }
    };
    const ridge = (x, i) => {
      const a = i * 2.7 + 1;
      return .5 + .24 * Math.sin(x * 3.1 + a * 1.9) + .15 * Math.sin(x * 7.3 + a * 3.1) + .08 * Math.sin(x * 17 + a) + .04 * Math.sin(x * 41 + a * 5);
    };
    // The scene starts at y = t, so on phones it sits behind the crop and not the text
    function paint(ctx, w, full, p, t, sunX) {
      const h = full - t, sky = ctx.createLinearGradient(0, t, 0, t + h * .8);
      p.sky.forEach((c, i) => sky.addColorStop(i / 2, c));
      ctx.fillStyle = sky; ctx.fillRect(0, 0, w, full);
      ctx.fillStyle = p.sun; ctx.beginPath(); ctx.arc(sunX, t + h * .34, Math.min(w, h) * .12, 0, 7); ctx.fill();
      const unit = 1 / Math.max(620, h);
      p.far.forEach((c, i) => {
        ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, full);
        for (let x = 0; x <= w + 6; x += 6) ctx.lineTo(x, t + h * (.62 + i * .08) - ridge(x * unit, i) * h * .26);
        ctx.lineTo(w + 6, full); ctx.fill();
      });
      p.bars.forEach((c, i) => {
        ctx.fillStyle = c;
        const step = 11 + i * 3;
        for (let x = 0, n = 0; x < w; x += step, n++) {
          const jitter = .82 + .18 * Math.sin(n * 12.9898 + i) * Math.cos(n * 4.1);
          const top = t + h * (.95 + i * .1) - ridge(x * unit, i + 4) * h * .4 * jitter;
          ctx.beginPath(); ctx.roundRect(x, top, step - 4, Math.max(20, full - top + 20), (step - 4) / 2); ctx.fill();
        }
      });
    }

    let W = 0, H = 0, ox = 0, oy = 0, range = 0, x = 0, target = .55, held = false, ctxLit, cw, ch;
    function layout() {
      const [ctx, w, h] = fit($("#scene"));
      W = w; H = h;
      const a = box.getBoundingClientRect(), b = stage.getBoundingClientRect();
      ox = b.left - a.left; oy = b.top - a.top;
      const t = ox < w * .3 ? oy - 40 : 0, sunX = ox + stage.clientWidth * .6;
      paint(ctx, w, h, DIM[document.documentElement.dataset.theme] || DIM.dark, t, sunX);
      const r = Math.min(devicePixelRatio || 1, 2);
      lit.width = w * r; lit.height = h * r;
      const c = lit.getContext("2d"); c.setTransform(r, 0, 0, r, 0, 0);
      paint(c, w, h, LIT, t, sunX);
      [ctxLit, cw, ch] = fit($("#lit"));
      range = Math.max(0, stage.clientWidth - crop.offsetWidth);
      x = target * range; place();
    }
    function place() {
      crop.style.transform = `translateX(${x}px)`;
      const r = lit.width / W;
      ctxLit.drawImage(lit, (ox + x) * r, oy * r, cw * r, ch * r, 0, 0, cw, ch);
      if (document.activeElement !== pan) pan.value = range ? (x / range) * 100 : 50;
    }

    const LINES = ["Hi, I’m Himanshu", "Third-year computer science", "I interned at DRDO in Pune", "I turn long streams into shorts", "I predict machine failures", "I read payments, carefully", "Scroll down and try them"];
    const STOPS = [.55, .1, .85, .4, 1, .2, .6];
    let line = 0, word = 0, playing = !still.matches, visible = true, next = 0, raf = 0;
    function showLine() {
      caption.replaceChildren(...LINES[line].split(" ").map((w) => el("b", { textContent: w })));
      if (!held) target = STOPS[line];
      showWord();
    }
    function showWord() {
      [...caption.children].forEach((b, i) => { b.className = i === word ? "on" : i < word ? "said" : ""; });
    }
    function tick(now) {
      raf = 0;
      if (playing && now > next) {
        if (next) word++;
        if (word > caption.children.length + 1) { word = 0; line = (line + 1) % LINES.length; showLine(); }
        else if (word < caption.children.length) showWord();
        next = now + 330;
      }
      const goal = target * range;
      if (Math.abs(goal - x) > .3) { x += (goal - x) * (held ? .35 : .045); place(); }
      run();
    }
    function run() {
      const moving = Math.abs(target * range - x) > .3;
      if (!raf && visible && (playing || moving)) raf = requestAnimationFrame(tick);
    }
    function setPlaying(on) {
      playing = on;
      play.setAttribute("aria-label", on ? "Pause captions" : "Play captions");
      play.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="${on ? "M7 5h4v14H7zM13 5h4v14h-4z" : "M7 4l13 8-13 8z"}"/></svg>`;
      run();
    }
    play.addEventListener("click", () => setPlaying(!playing));
    $$("[data-cap]").forEach((b) => b.addEventListener("click", () => {
      caption.dataset.style = b.dataset.cap;
      $$("[data-cap]").forEach((o) => o.setAttribute("aria-pressed", o === b));
    }));
    const jump = () => { if (still.matches) { x = target * range; place(); } else run(); };
    pan.addEventListener("input", () => { held = true; target = pan.value / 100; jump(); });
    pan.addEventListener("change", () => { held = false; });
    let from = null;
    crop.addEventListener("pointerdown", (e) => { from = e.clientX - x; held = true; crop.setPointerCapture(e.pointerId); });
    crop.addEventListener("pointermove", (e) => {
      if (from === null || !range) return;
      target = Math.max(0, Math.min(1, (e.clientX - from) / range)); jump();
    });
    ["pointerup", "pointercancel"].forEach((n) => crop.addEventListener(n, () => { from = null; held = false; }));
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); });
    seen.observe(box);
    const resize = new ResizeObserver(layout);
    resize.observe(box);
    redraws.push(layout);
    showLine(); layout(); setPlaying(playing);
  }
  try { hero(); } catch (e) {
    console.error(e);
    fault($("#stage"), "The animation couldn’t start in this browser. The projects below don’t depend on it.");
  }

  /* ---------- 1. Clip finder ---------- */
  function clips() {
    const { find, energy, DURATION } = window.ClipFinder;
    const form = $("#clip-form"), wave = $("#wave"), picks = $("#picks"), out = $("#clip-out");
    const time = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
    let result, chosen = 0;
    for (let i = 0; i <= 4; i++) $("#ticks").append(el("span", { textContent: time((DURATION * i) / 4) }));

    function draw() {
      const [ctx, w, h] = fit(wave);
      ctx.fillStyle = cssVar("--raised"); ctx.fillRect(0, 0, w, h);
      const on = cssVar("--accent"), off = cssVar("--soft"), step = w < 700 ? 5 : 7;
      for (let x = 0; x < w; x += step) {
        const t = (x / w) * DURATION, i = Math.floor((x / w) * energy.length);
        const v = Math.max(...energy.slice(i, i + Math.max(1, Math.ceil((step / w) * energy.length))));
        const inside = result.picked.some((c) => t >= c.start && t <= c.end);
        ctx.fillStyle = inside ? on : off; ctx.globalAlpha = inside ? 1 : .45;
        const bar = Math.max(3, v * (h - 60));
        ctx.beginPath(); ctx.roundRect(x, h - 12 - bar, step - 2, bar, 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    function markPhrase(text, phrase) {
      const quote = el("blockquote"), at = phrase ? text.toLowerCase().indexOf(phrase) : -1;
      if (at < 0) quote.append(text);
      else quote.append(text.slice(0, at), el("mark", { textContent: text.slice(at, at + phrase.length) }), text.slice(at + phrase.length));
      return quote;
    }
    function detail() {
      const c = result.picked[chosen];
      [...picks.children].forEach((b, i) => b.setAttribute("aria-pressed", i === chosen));
      const bars = el("div", { className: "score" });
      [["Loud reactions", c.audio], ["Hook phrases", c.hook], ["Talking pace", c.density]].forEach(([name, v]) => {
        const bar = el("i"); bar.style.setProperty("--v", v * 100 + "%");
        bars.append(el("span", { textContent: name }), bar, el("span", { textContent: Math.round(v * 100) }));
      });
      out.replaceChildren(
        el("h3", { textContent: `Clip ${chosen + 1} scores ${(c.score * 10).toFixed(1)} out of 10` }),
        el("p", { className: "reason", textContent: `${time(c.start)} to ${time(c.end)}, ${Math.round(c.covered * 100)}% speech. Picked from ${result.considered} candidate windows.` }),
        bars, markPhrase(c.text, c.phrase));
    }
    function update() {
      const v = Object.fromEntries(["audio", "hook", "density", "length", "count"].map((k) => [k, Number($("#w-" + k).value)]));
      const sum = v.audio + v.hook + v.density;
      ["audio", "hook", "density"].forEach((k) => { $(`output[for="w-${k}"]`).textContent = sum ? Math.round((v[k] / sum) * 100) + "%" : "0%"; });
      $('output[for="w-length"]').textContent = v.length + " s";
      $('output[for="w-count"]').textContent = v.count;
      result = sum ? find(v) : { picked: [] };
      chosen = Math.max(0, Math.min(chosen, result.picked.length - 1));
      while (picks.children.length > result.picked.length) picks.lastChild.remove();
      result.picked.forEach((c, i) => {
        let b = picks.children[i];
        if (!b) { b = el("button", { type: "button", textContent: i + 1 }); b.addEventListener("click", () => { chosen = i; detail(); }); picks.append(b); }
        b.setAttribute("aria-label", `Clip ${i + 1}, ${time(c.start)} to ${time(c.end)}`);
        b.style.left = (c.start / DURATION) * 100 + "%";
        b.style.width = ((c.end - c.start) / DURATION) * 100 + "%";
      });
      draw();
      if (sum) detail();
      else fault(out, "Nothing to score: all three signals are at 0%. Raise loud reactions, hook phrases or talking pace.");
    }
    form.addEventListener("input", update);
    form.addEventListener("submit", (e) => e.preventDefault());
    form.addEventListener("reset", () => setTimeout(update));
    const resize = new ResizeObserver(() => result && draw());
    update();
    resize.observe(wave);
    redraws.push(draw);
  }
  start({ name: "clip finder", box: $("#clip-out"), form: [...$("#clip-form").elements], src: "lab/clips.js", ready: () => window.ClipFinder, run: clips });

  /* ---------- 2. Random forest ---------- */
  (function machine() {
    const SENSORS = [
      [1, "Air temperature", 295.3, 304.5, .1, "K"], [2, "Process temperature", 305.7, 313.8, .1, "K"],
      [3, "Rotational speed", 1168, 2886, 1, "rpm"], [4, "Torque", 3.8, 76.6, .1, "Nm"], [5, "Tool wear", 0, 253, 1, "min"]
    ];
    // Rows from the held-out test split
    const PRESETS = [
      ["Running normally", [1, 303.7, 312.4, 1513, 40.1, 135], 4],
      ["Overheating", [1, 302.6, 310.4, 1359, 57.2, 67], 3],
      ["Overloaded", [1, 300.8, 309.9, 1312, 65.3, 192], 4],
      ["Spinning too fast", [1, 298.9, 310.2, 2737, 8.8, 142], 3],
      ["A failure it missed", [2, 298.4, 308, 1416, 38.2, 198], 5]
    ];
    const form = $("#machine-form"), sensors = $("#sensors"), presets = $("#presets"), verdict = $("#verdict");
    let model = null, active = 4, state = PRESETS[2][1].slice(), chosen = 2;

    SENSORS.forEach(([i, name, min, max, step, unit]) => {
      const input = el("input", { type: "range", id: "m-" + i, min, max, step });
      input.dataset.unit = unit;
      sensors.append(el("label", { htmlFor: "m-" + i }, name, el("output")), input);
      input.addEventListener("input", () => { state[i] = Number(input.value); active = i; chosen = -1; render(); });
    });
    $("#m-0").addEventListener("change", (e) => { state[0] = Number(e.target.value); chosen = -1; render(); });
    form.addEventListener("submit", (e) => e.preventDefault());
    PRESETS.forEach(([name, values, focus], i) => {
      const b = el("button", { type: "button", textContent: name });
      b.addEventListener("click", () => { state = values.slice(); active = focus; chosen = i; render(); });
      presets.append(b);
    });

    function decode(F) {
      const bytes = Uint8Array.from(atob(F.nodes), (c) => c.charCodeAt(0)), n = bytes.length / 4;
      return { value: new Uint16Array(bytes.buffer, 0, n), link: new Uint16Array(bytes.buffer, n * 2, n), starts: F.starts, scale: F.scale };
    }
    function vote(row, each) {
      const { value, link, starts, scale } = model, q = row.map((v, i) => v * scale[i]);
      let sum = 0;
      for (let t = 0; t < starts.length - 1; t++) {
        let i = starts[t], f;
        while ((f = link[i] & 7) !== 7) i += q[f] <= value[i] + 1e-6 ? 1 : link[i] >> 3;
        const p = value[i] / 65535;
        sum += p;
        if (each) each[t] = p;
      }
      return sum / (starts.length - 1);
    }
    window.machineVote = (row) => vote(row);

    function drawTrees(votes) {
      const [ctx, w, h] = fit($("#trees")), cols = 30, d = w / cols, r = d * .36;
      votes.forEach((p, i) => {
        const x = (i % cols + .5) * d, y = (Math.floor(i / cols) + .5) * (h / 10);
        ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
        ctx.strokeStyle = "#7fa4ee"; ctx.lineWidth = 1.5; ctx.stroke();
        if (p > .02) { ctx.globalAlpha = .25 + .75 * p; ctx.fillStyle = "#ffe600"; ctx.fill(); ctx.globalAlpha = 1; }
      });
    }
    function drawResponse() {
      const [, name, min, max, , unit] = SENSORS[active - 1];
      const [ctx, w, h] = fit($("#response")), top = 14, base = h - 28, N = 90, row = state.slice();
      const X = (v) => ((v - min) / (max - min)) * (w - 16) + 8, Y = (p) => base - p * (base - top);
      $("#chart-title").textContent = `Failure risk if only ${name.toLowerCase()} changes`;
      ctx.font = "500 14px Archivo, sans-serif"; ctx.fillStyle = "#d3e2ff";
      ctx.fillText(`${min} ${unit}`, 0, h - 4);
      ctx.textAlign = "right"; ctx.fillText(`${max} ${unit}`, w, h - 4); ctx.fillText("Alarm at 50%", w, Y(.5) - 6);
      ctx.strokeStyle = "#7fa4ee"; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.moveTo(0, Y(.5)); ctx.lineTo(w, Y(.5)); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(0, base); ctx.lineTo(w, base); ctx.stroke();
      ctx.beginPath();
      for (let i = 0; i <= N; i++) {
        row[active] = min + ((max - min) * i) / N;
        ctx[i ? "lineTo" : "moveTo"](X(row[active]), Y(vote(row)));
      }
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.5; ctx.lineJoin = "round"; ctx.stroke();
      ctx.beginPath(); ctx.arc(X(state[active]), Y(vote(state)), 7, 0, 7); ctx.fillStyle = "#ffe600"; ctx.fill();
    }
    let queued = 0;
    function render() {
      $("#m-0").value = state[0];
      SENSORS.forEach(([i]) => {
        const input = $("#m-" + i);
        input.value = state[i];
        input.previousElementSibling.lastChild.textContent = `${state[i]} ${input.dataset.unit}`;
      });
      [...presets.children].forEach((b, i) => b.setAttribute("aria-pressed", i === chosen));
      if (model && !queued) queued = requestAnimationFrame(() => {
        queued = 0;
        const votes = new Array(300), p = vote(state, votes), pct = Math.round(p * 100);
        const text = chosen === 4 ? `${pct}% risk, no alarm. This machine did fail, from tool wear.`
          : p > .5 ? `${pct}% risk. The model raises the alarm.` : `${pct}% risk. The model stays quiet.`;
        if (verdict.textContent !== text) verdict.textContent = text;
        drawTrees(votes); drawResponse();
      });
    }
    render();
    const load = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      load.disconnect();
      start({
        name: "300-tree model", box: verdict, form: [...form.elements], src: "lab/forest.js", ready: () => window.FOREST,
        run() { model = decode(window.FOREST); delete window.FOREST; render(); resize.observe($("#trees")); }
      });
    }, { rootMargin: "900px" });
    const resize = new ResizeObserver(render);
    load.observe($("#machine"));
  })();

  /* ---------- 3. Payment reader ---------- */
  function wallet() {
    const SAMPLES = [
      ["A normal payment", "Every detail gets filled in", "Payment Successful\n₹1,240.00\nPaid to\nSharma Kirana Store\n21 Dec 2026, 07:42 PM\nUTR: 635512345678\nDebited from A/c XX4321\nPhonePe"],
      ["A Swiggy order", "It works out the category: Food", "Google Pay\n₹349\nPaid to\nSwiggy\n19 Dec 2026, 9:15 PM\nUPI transaction ID\n635498761234"],
      ["Two different amounts", "It asks which one is right", "Payment Successful\n₹500\n₹650\nPaid to\nMetro Card Recharge\n18/12/2026"],
      ["A date that doesn’t exist", "It won’t accept 31 February", "31/02/2026\nPaid ₹80 to Chai Point\nDebited from A/c XX4321"]
    ];
    const box = $("#message"), entry = $("#entry"), chips = $("#samples");
    const money = (n) => "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: n % 1 ? 2 : 0 });
    // Something written like a date, for when the parser turns it down
    const DATE = /\b(?:\d{1,4}[/.-]\d{1,2}[/.-]\d{2,4}|\d{1,2}(?:st|nd|rd|th)?\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*,?\s+\d{2,4}|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2},?\s+\d{2,4})\b/i;
    // One message for each thing that needs fixing
    function problems(text, r) {
      const found = [], rivals = [...new Set(r.diagnostic.amountCandidates.map((c) => c.amount))];
      if (r.amount === null) found.push(rivals.length > 1 ? `Which amount is right, ${rivals.slice(0, 3).map(money).join(" or ")}?`
        : rivals.length ? `Not sure ${money(rivals[0])} is the amount. Please check it.`
        : "Couldn’t find an amount. Please fill it in.");
      const date = text.match(DATE);
      if (r.date === null) found.push(date ? `${date[0]} isn’t a valid date. Please correct it.` : "Couldn’t find a date. Please fill it in.");
      if (!r.merchant) found.push("Couldn’t find who was paid. Please fill it in.");
      return found;
    }
    function read() {
      const text = box.value.trim();
      let r;
      try { r = window.PaymentParser.parsePaymentText(text); } catch (e) {
        console.error(e);
        fault(entry, "Wallet couldn’t read this message. Edit it, or choose one of the samples.");
        return;
      }
      [...chips.children].forEach((b, i) => b.setAttribute("aria-pressed", SAMPLES[i][2] === box.value));
      const asks = text ? problems(text, r) : [];
      const status = el("div", { className: "status" + (asks.length ? " ask" : "") });
      (asks.length ? asks : [text ? "All clear, ready to save." : "Paste a payment message to start."])
        .forEach((line) => status.append(el("p", { textContent: line })));
      const list = el("dl");
      [["Paid to", r.merchant], ["Category", r.merchant || r.amount ? r.category : ""], ["Date", r.date && new Date(r.date + "T00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })],
        ["Time", r.time], ["Reference", r.referenceId], ["Paid with", text ? r.paymentMethod : ""]]
        .forEach(([k, v]) => list.append(el("div", {}, el("dt", { textContent: k }), el("dd", { textContent: v || "Not found" }))));
      entry.replaceChildren(
        el("p", { className: "amount", textContent: r.amount === null ? "₹ ?" : money(r.amount) }),
        status, list);
    }
    SAMPLES.forEach(([name, result, text]) => {
      const b = el("button", { type: "button" }, el("strong", { textContent: name }), el("span", { textContent: result }));
      b.addEventListener("click", () => { box.value = text; read(); });
      chips.append(b);
    });
    box.value = SAMPLES[0][2];
    box.addEventListener("input", read);
    read();
  }
  start({ name: "payment reader", box: $("#entry"), form: [$("#message")], src: "lab/payment-parser.js", ready: () => window.PaymentParser, run: wallet });

  if (document.fonts) document.fonts.ready.then(() => redraws.forEach((draw) => draw()));
})();
