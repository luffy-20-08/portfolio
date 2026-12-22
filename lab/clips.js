/**
 * Browser port of the local scoring rule in AutoShorts AI
 * (backend/pipeline/highlight_detector.py). Same windows, weights, penalties
 * and overlap rule. The stream itself is a written sample: no video, no Whisper.
 */
(function () {
  const HIGH = ["look at this","watch this","secret","never","unbelievable","omg","oh my god","crazy","why you should","how to","wait until","the truth about","i can't believe","mind-blowing","insane","you won't believe","this changes everything","stop doing","biggest mistake","number one","first thing","here is why","did you know","listen to this","pay attention","the crazy thing","shocking","wtf","life hack","game changer","don't do this","listen closely","here is the thing","the reason why","nobody talks about","rule number one","what if i told you"];
  const MEDIUM = ["actually","important","remember","always","proven","best","worst","mistake","warning","money","fast","easy","simple","hack","trick","tip","everyone","nobody","million","dollar","free","dangerous","power","protect","win"];
  const PAYOFF = ["crazy","secret","never","wait","actually","turns out","here's why","nobody","insane","unbelievable","mind-blowing","shocking","stop doing","biggest mistake","watch this","you won't believe","the truth about"];

  // [start, end, text], in seconds
  const SEGMENTS = [
    [4, 10, "Okay we are live, give me one second to fix the audio."],
    [12, 19, "Hello hello, can everyone hear me, type one in the chat please."],
    [22, 30, "So today we are doing the survival run again, same map, no armour."],
    [33, 41, "Last time I lost the base because I forgot to close the back gate."],
    [44, 52, "First we collect wood, then stone, then we go up to the ridge before night."],
    [58, 63, "It is quiet on this side of the river."],
    [70, 76, "Let me check the inventory, one torch, two ropes, some bread."],
    [84, 90, "Wait, did you hear that? Something is behind the wall."],
    [91, 98, "Watch this, I am going to open the gate and run straight through them!"],
    [99, 105, "Oh my god there are six of them, go go go, jump, jump!"],
    [106, 113, "I can't believe that worked, one heart left, that was insane!"],
    [114, 121, "Chat, clip that, nobody has ever crossed that bridge on one heart."],
    [128, 134, "Okay, breathe. Let me eat something and heal."],
    [142, 149, "Someone asked about my keyboard, it is a normal office keyboard."],
    [156, 162, "I will put the settings in the description later."],
    [171, 178, "Let us walk back and repair the fence before it gets dark."],
    [190, 195, "Planks here, planks there."],
    [204, 212, "People ask me how to get past the ridge, so listen closely."],
    [213, 221, "The biggest mistake is running at night, you should always move at sunrise."],
    [222, 230, "Rule number one, carry two torches, because one of them will go out."],
    [231, 239, "Here is why it matters, the torch light actually stops them from spawning."],
    [240, 247, "Simple trick, and it saves you twenty minutes every single run."],
    [255, 261, "Okay, back to the farm for a minute."],
    [272, 277, "Wheat is almost ready."],
    [290, 296, "I am just waiting for the sun to come up here."],
    [309, 315, "Nice, morning. Let us go to the ridge."],
    [320, 327, "Slowly, slowly, there is a drop on the left side."],
    [330, 337, "Wait, what is that light? That is not on the map."],
    [338, 345, "You won't believe this, there is a whole village under the ridge!"],
    [346, 353, "Look at this place, it was here the whole time and we never saw it!"],
    [354, 361, "Three hundred hours in this game, this is crazy, this changes everything!"],
    [368, 375, "Let me mark it before I lose it again."],
    [384, 390, "Okay, let us see what they are trading."],
    [402, 408, "Bread for iron, that is fair."],
    [421, 427, "I think we stop here for today."],
    [436, 444, "Thank you for watching, the next stream is on Saturday evening."],
    [450, 456, "Good night everyone, take care."]
  ];
  // Loud moments: [centre, height, spread]
  const LOUD = [[15,.25,6],[92,.5,5],[101,.95,6],[110,.85,5],[118,.5,4],[145,.18,6],[216,.3,8],[236,.38,7],[312,.3,4],[332,.45,4],[343,.9,6],[351,.8,5],[359,.75,5],[404,.2,5],[440,.3,7]];
  const DURATION = 465, HOP = 0.5;

  const words = [];
  SEGMENTS.forEach(([s, e, text]) => {
    const list = text.split(" "), d = (e - s) / list.length;
    list.forEach((word, i) => words.push({ word, start: s + i * d, end: s + (i + 1) * d }));
  });
  const boundaries = SEGMENTS.flatMap(([s, e]) => [s, e]);

  // Loudness every half second, normalised to 0..1 like compute_audio_rms_profile
  const energy = (function () {
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const raw = [];
    for (let t = 0; t < DURATION; t += HOP) {
      const speaking = SEGMENTS.some(([s, e]) => t >= s && t <= e);
      let v = speaking ? 0.1 + rnd() * 0.12 : 0.015 + rnd() * 0.03;
      LOUD.forEach(([c, h, w]) => { v += h * Math.exp(-(((t - c) / w) ** 2)) * (0.72 + rnd() * 0.28); });
      raw.push(v);
    }
    const lo = Math.min(...raw), hi = Math.max(...raw);
    return raw.map((v) => (v - lo) / (hi - lo));
  })();

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  function snap(t, isStart) {
    const near = boundaries.filter((b) => Math.abs(b - t) <= 2).sort((a, b) => Math.abs(a - t) - Math.abs(b - t))[0];
    if (near !== undefined) return [near, true];
    const w = words.find((x) => x.start < t && t < x.end);
    return [w ? (isStart ? w.start : w.end) : t, false];
  }

  function loudness(s, e) {
    const part = energy.slice(Math.floor(s / HOP), Math.floor(e / HOP) + 1);
    return part.length ? 0.5 * (part.reduce((a, b) => a + b, 0) / part.length) + 0.5 * Math.max(...part) : 0.5;
  }

  function speech(list, dur) {
    if (!list.length) return { hook: 0, density: 0, phrase: null };
    const rate = list.length / dur;
    const density = rate < 2.2 ? Math.max(0.2, rate / 2.2) : rate <= 3.8 ? 1 : Math.max(0.4, 1 - (rate - 3.8) * 0.3);
    const full = list.map((w) => w.word).join(" ").toLowerCase();
    const opening = list.filter((w) => w.start - list[0].start <= 8).map((w) => w.word).join(" ").toLowerCase();
    let hook = 0, phrase = null;
    HIGH.forEach((h) => {
      if (!full.includes(h)) return;
      hook += opening.includes(h) ? 0.65 : 0.35;
      phrase = phrase || h;
    });
    MEDIUM.forEach((h) => { if (full.includes(h)) hook += opening.includes(h) ? 0.25 : 0.15; });
    if (/[?!]/.test(full)) hook += 0.15;
    hook = Math.min(1, hook);
    const pay = PAYOFF.filter((k) => new RegExp("\\b" + escapeRe(k) + "\\b").test(full));
    if (pay.length) {
      hook = Math.min(1, hook + Math.min(0.4, 0.2 + 0.08 * pay.length));
      phrase = phrase || pay[0];
    }
    return { hook, density, phrase };
  }

  function find({ audio = 0.4, hook = 0.35, density = 0.25, length = 45, count = 3 } = {}) {
    const total = audio + hook + density || 1;
    const min = Math.min(30, length), step = Math.max(5, length * 0.25), pool = [];
    for (let raw = 0; raw + min <= DURATION; raw += step) {
      let [s, sOk] = snap(raw, true);
      let [e, eOk] = snap(Math.min(DURATION, raw + length), false);
      s = clamp(s, 0, DURATION - min);
      e = Math.min(DURATION, Math.max(s + min, e));
      const dur = e - s;
      const list = words.filter((w) => w.start >= s - 0.1 && w.end <= e + 0.1);
      const a = loudness(s, e), t = speech(list, dur);
      const covered = list.reduce((sum, w) => sum + (w.end - w.start), 0) / dur;
      const quiet = Math.max(0, 1 - covered - 0.3) * 1.5;
      const score = clamp((audio * a + hook * t.hook + density * t.density) / total + (sOk && eOk ? 0.05 : 0) - quiet, 0.1, 1);
      pool.push({ start: s, end: e, score, audio: a, hook: t.hook, density: t.density, phrase: t.phrase, covered: Math.min(1, covered), text: list.map((w) => w.word).join(" ") });
    }
    const picked = [];
    pool.slice().sort((x, y) => y.score - x.score).forEach((c) => {
      if (picked.length >= count) return;
      if (picked.every((p) => Math.min(c.end, p.end) - Math.max(c.start, p.start) <= 10)) picked.push(c);
    });
    return { picked: picked.sort((x, y) => x.start - y.start), considered: pool.length };
  }

  window.ClipFinder = { find, energy, DURATION, HOP };
})();
