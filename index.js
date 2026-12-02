(function (exports, vd) {
  "use strict";
  // Pocket Dreamland: mobile port of the Starlight Hearts V4 theme overlay
  // and the StarlightNeko (Dreamland Edition) Vencord plugin.
  const { React, ReactNative: RN } = vd.metro.common;
  const h = React.createElement, A = RN.Animated, E = RN.Easing;
  const FILL = RN.StyleSheet.absoluteFillObject;
  const store = (vd.plugin && vd.plugin.storage) || {};
  const useProxy = (vd.storage && vd.storage.useProxy) || function () {};

  // ---------------------------------------------------------------- settings

  const DEFAULTS = {
    hearts: true, stars: true, moon: true, shootingStars: true, branding: true,
    kitty: true, bedroom: true, speech: true, paws: true, clickHearts: true, messageHearts: true,
    randomActivities: true,
    heartCount: 12, starInterval: 7, speechInterval: 14, kittySize: 48, kittySpeed: 160,
    sitDelay: 5, attackDelay: 10, groomDelay: 15, yarnDelay: 20, rollDelay: 25, zoomDelay: 30, sleepDelay: 45
  };
  const on = k => store[k] !== false; // every toggle defaults to on
  function num(k, min, max) {
    const n = Number(store[k]);
    return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : DEFAULTS[k];
  }
  function initStore() {
    Object.keys(DEFAULTS).forEach(k => { if (store[k] === undefined) store[k] = DEFAULTS[k]; });
  }

  // ------------------------------------------------- theme hearts and stars

  const hearts = [
    { g: "♥", size: 12, duration: 4000, phase: 2000,
      points: [[0, 0], [5, 12], [17, 38], [28, 72], [39, 18], [47, 86], [58, 43], [69, 9], [78, 65], [88, 28], [94, 91], [12, 57], [53, 64]],
      path: [[0, 0, 20], [0.35, 5, -5], [0.65, -4, -25], [1, 8, -55]],
      opacity: [[0, 0], [0.15, 0.8], [0.65, 0.7], [0.85, 0.6], [1, 0]] },
    { g: "♡", size: 21, duration: 5000, phase: 3000,
      points: [[0, 0], [8, 32], [19, 81], [31, 11], [42, 54], [54, 93], [63, 24], [73, 48], [82, 77], [92, 15], [25, 62], [46, 29], [67, 85]],
      path: [[0, 3, 30], [0.4, -6, -10], [0.7, 5, -30], [1, -8, -60]],
      opacity: [[0, 0], [0.15, 0.75], [0.7, 0.65], [1, 0]] },
    { g: "♥", size: 27, duration: 6000, phase: 4000,
      points: [[0, 0], [11, 19], [23, 46], [35, 88], [49, 32], [61, 70], [74, 13], [85, 56], [96, 83], [16, 94], [56, 8], [79, 39], [38, 67]],
      path: [[0, -4, 15], [0.35, 7, -15], [0.65, -5, -35], [1, 9, -65]],
      opacity: [[0, 0], [0.15, 0.6], [0.65, 0.7], [1, 0]] },
    { g: "♡", size: 10, duration: 3000, phase: 1000,
      points: [[0, 0], [3, 49], [14, 24], [26, 95], [37, 37], [48, 15], [59, 79], [71, 53], [83, 6], [93, 69], [21, 73], [65, 34], [90, 45]],
      path: [[0, 0, 25], [0.4, -8, -10], [0.75, 6, -40], [1, -4, -70]],
      opacity: [[0, 0], [0.1, 0.9], [0.75, 0.8], [1, 0]] },
    { g: "♥", size: 18, duration: 4500, phase: 3000,
      points: [[0, 0], [7, 83], [18, 14], [29, 55], [41, 96], [52, 38], [64, 61], [76, 25], [87, 89], [97, 47], [33, 22], [45, 76], [81, 58]],
      path: [[0, 4, 20], [0.3, -5, 0], [0.65, 8, -35], [1, -7, -60]],
      opacity: [[0, 0], [0.15, 0.85], [0.65, 0.7], [1, 0]] },
    { g: "♡", size: 32, duration: 5500, phase: 2000,
      points: [[0, 0], [9, 65], [22, 28], [34, 79], [43, 12], [55, 51], [66, 92], [77, 36], [89, 73], [95, 21], [15, 42], [50, 84], [72, 17]],
      path: [[0, -3, 30], [0.4, 9, -5], [0.7, -7, -35], [1, 4, -65]],
      opacity: [[0, 0], [0.15, 0.6], [0.7, 0.65], [1, 0]] }
  ];

  const stars = [
    { g: "✦", size: 19, glow: 4, duration: 2000, phase: 0,
      points: [[0, 0], [5, 12], [12, 35], [19, 72], [27, 18], [34, 85], [42, 48], [49, 8], [56, 65], [63, 28], [71, 91], [78, 42], [85, 15], [92, 76], [97, 52]] },
    { g: "✧", size: 25, glow: 6, duration: 3000, phase: 1500,
      points: [[0, 0], [8, 58], [15, 91], [23, 44], [31, 9], [38, 62], [45, 29], [52, 82], [59, 13], [66, 51], [73, 32], [81, 69], [89, 95], [95, 23]] }
  ];

  const TWINKLE = Array.from({ length: 21 }, (_, i) => [i / 20, 0.45 + 0.55 * (1 - Math.cos(2 * Math.PI * i / 20)) / 2]);
  const TEXT_STYLE = "︎"; // keeps ♥ as a white text glyph instead of a red emoji on some Android fonts
  const GLOW = r => ({ textShadowColor: "#ffffff", textShadowOffset: { width: 0, height: 0 }, textShadowRadius: r });

  let enabled = false, announced = false, nextId = 0;
  const patches = [];
  const hosts = new Map();

  const toast = msg => { try { vd.ui.toasts.showToast(msg); } catch (_) {} };

  // Only one overlay draws at a time: the biggest mounted host wins.
  function refresh() {
    let owner = -1, best = -1;
    hosts.forEach((host, id) => { if (host.area > best) { best = host.area; owner = id; } });
    hosts.forEach((host, id) => host.set(enabled && id === owner));
  }

  // --------------------------------------------------------- anim helpers

  function useValue(init) {
    const ref = React.useRef(null);
    if (!ref.current) ref.current = new A.Value(init);
    return ref.current;
  }
  function useXY() {
    const ref = React.useRef(null);
    if (!ref.current) ref.current = new A.ValueXY({ x: 0, y: 0 });
    return ref.current;
  }
  // A native-driven 0 → 1 loop that only runs while `run` is true.
  function useLoop(duration, run) {
    const v = useValue(0);
    React.useEffect(() => {
      v.setValue(0);
      if (!run) return undefined;
      const anim = A.loop(A.timing(v, { toValue: 1, duration, easing: E.linear, useNativeDriver: true, isInteraction: false }));
      anim.start();
      return () => anim.stop();
    }, [v, duration, run]);
    return v;
  }
  const STEPS = Array.from({ length: 17 }, (_, i) => i / 16);
  const ease = t => (1 - Math.cos(2 * Math.PI * t)) / 2;
  // a → b → a with ease-in-out, like CSS "0%,100% {a} 50% {b}"
  const wave = (v, a, b) => v.interpolate({ inputRange: STEPS, outputRange: STEPS.map(t => a + (b - a) * ease(t)) });
  const waveDeg = (v, a, b) => v.interpolate({ inputRange: STEPS, outputRange: STEPS.map(t => (a + (b - a) * ease(t)) + "deg") });
  const keys = (v, input, output) => v.interpolate({ inputRange: input, outputRange: output });
  const rand = (a, b) => a + Math.random() * (b - a);

  // ------------------------------------------------ floating hearts layer

  function Layer({ data, width, height, star, still }) {
    const phase = data.phase / data.duration;
    const p = useValue(phase);

    React.useEffect(() => {
      p.setValue(phase);
      if (still) return undefined;
      let loop, stopped = false;
      const timing = duration => A.timing(p, { toValue: 1, duration, easing: E.linear, useNativeDriver: true, isInteraction: false });
      const first = timing(data.duration * (1 - phase));
      first.start(({ finished }) => {
        if (!finished || stopped) return;
        p.setValue(0);
        loop = A.loop(timing(data.duration));
        loop.start();
      });
      return () => { stopped = true; first.stop(); if (loop) loop.stop(); p.stopAnimation(); };
    }, [p, still]);

    const interp = (points, col, scale = 1) => p.interpolate({
      inputRange: points.map(v => v[0]),
      outputRange: points.map(v => v[col] * scale)
    });
    const opacity = star ? interp(TWINKLE, 1) : interp(data.opacity, 1);
    const transform = star ? [] : [
      { translateX: interp(data.path, 1, width / 100) },
      { translateY: interp(data.path, 2, height / 100) }
    ];

    return h(A.View, { pointerEvents: "none", style: { ...FILL, opacity, transform } },
      data.points.map(([x, y], i) => h(RN.Text, {
        key: i,
        allowFontScaling: false,
        style: {
          position: "absolute",
          left: x * width / 100,
          top: y * height / 100,
          color: "#ffffff",
          fontSize: data.size,
          includeFontPadding: false,
          ...(star ? GLOW(data.glow) : {})
        }
      }, data.g + TEXT_STYLE)));
  }

  // ------------------------------------------------------------ kitty sim
  // Mirrors StarlightNeko's update loop. There is no mouse on a phone, so the
  // kitty strolls between random spots instead of chasing the cursor. Opening
  // a screen, sending a message or opening the keyboard counts as activity
  // (like moving the mouse on PC) and wakes the kitty up.

  const PHRASES = ["mew ♡", "i love u ♡", "pet me!", "sleepy...", "you're my favorite ♡", "nya~", "sweet dreams...", "where are we going?", "little star ♡", "purrrr...", "let's play!", "stay with me ♡"];
  const MAX_PARTICLES = 90;

  const S = {
    W: 0, H: 0, x: 0, y: 0, dir: 1, activity: "follow", placed: false,
    lastMove: 0, nextActivity: 0, activityStart: 0, lastFrame: 0,
    tx: 0, ty: 0, pauseUntil: 0, yarnX: 0, yarnY: 0,
    px: 0, py: 0, pawsInit: false, lastPaw: 0, lastStar: 0, lastSpeech: 0,
    poked: false, timer: null, fx: null,
    shown: { activity: "follow", moving: false, dir: 1, size: 48 }
  };

  const poke = () => { S.poked = true; };
  const kittySize = () => num("kittySize", 24, 100);

  function pickTarget(range) {
    const size = kittySize();
    if (range) {
      S.tx = S.x + rand(-range, range);
      S.ty = S.y + rand(-range, range);
    } else {
      S.tx = rand(size, Math.max(size + 1, S.W - size));
      S.ty = rand(S.H * 0.12, S.H * 0.88);
    }
  }

  function setActivity(name) {
    S.activity = name;
    S.activityStart = Date.now();
    if (name === "yarn") { S.yarnX = Math.min(S.W - 20, S.x + 45); S.yarnY = S.y; }
    if (name === "zoom") pickTarget(0);
    if (name === "attack") pickTarget(110);
    if (name === "follow") { S.tx = S.x; S.ty = S.y; S.pauseUntil = Date.now() + 600; }
  }

  function chooseActivity(idle) {
    const available = [];
    [["sit", "sitDelay"], ["attack", "attackDelay"], ["groom", "groomDelay"], ["yarn", "yarnDelay"],
      ["roll", "rollDelay"], ["zoom", "zoomDelay"], ["sleep", "sleepDelay"]]
      .forEach(([name, k]) => { if (idle >= num(k, 0, 3600)) available.push(name); });
    if (!available.length) return;
    const alternatives = available.filter(n => n !== S.activity);
    const choices = alternatives.length ? alternatives : available;
    const chosen = on("randomActivities") ? choices[Math.floor(Math.random() * choices.length)] : available[available.length - 1];
    setActivity(chosen);
    S.nextActivity = Date.now() + (chosen === "sleep" ? 12000 : 4000 + Math.random() * 4000);
  }

  function moveTowards(tx, ty, speed, dt) {
    const dx = tx - S.x, dy = ty - S.y, d = Math.hypot(dx, dy);
    if (d < 3) return false;
    S.dir = dx >= 0 ? 1 : -1;
    const step = Math.min(d, speed * dt);
    S.x += dx / d * step;
    S.y += dy / d * step;
    return true;
  }

  // Centre of the bed in the bedroom box (bottom 85, right 25, 145×110).
  function bedSpot(size) {
    const x = S.W - 170 + 15 + 56.5, y = S.H - 195 + 57 + 20;
    return {
      x: Math.max(size / 2, Math.min(S.W - size / 2, x)),
      y: Math.max(size / 2, Math.min(S.H - size / 2, y))
    };
  }

  function burstList(x, y, count, kind) {
    const list = [];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, d = 25 + Math.random() * 65;
      list.push({ kind, x, y, g: ["♡", "♥", "✦", "✧"][i % 4], size: 10 + Math.random() * 12,
        dx: Math.cos(a) * d, dy: Math.sin(a) * d, dur: 700 + Math.random() * 500 });
    }
    return list;
  }
  const trailHeart = (x, y) => ({ kind: "trail", x, y, g: Math.random() > 0.5 ? "♡" : "♥",
    size: 9 + Math.random() * 12, dx: Math.random() * 50 - 25, dy: 0, dur: 900 });

  function tick() {
    S.timer = null;
    const fx = S.fx;
    if (!fx) return;
    const now = Date.now();
    const dt = Math.min((now - (S.lastFrame || now)) / 1000, 0.05);
    S.lastFrame = now;
    let fast = false;

    if (on("kitty")) {
      const size = kittySize(), speed = Math.max(20, num("kittySpeed", 20, 2000));
      if (S.poked) {
        S.poked = false; S.lastMove = now; S.nextActivity = 0;
        if (S.activity !== "follow") setActivity("follow");
      }
      const idle = (now - S.lastMove) / 1000, elapsed = (now - S.activityStart) / 1000;
      if (S.activity !== "sleep" && idle >= num("sitDelay", 0, 3600) && now >= S.nextActivity) chooseActivity(idle);

      let shown = S.activity, moving = false;
      switch (S.activity) {
        case "sleep": {
          if (on("bedroom")) {
            const bed = bedSpot(size);
            if (Math.hypot(bed.x - S.x, bed.y - S.y) > 5) {
              moveTowards(bed.x, bed.y, speed * 0.8, dt);
              shown = "follow"; moving = true;
            }
          }
          break;
        }
        case "follow": {
          if (Math.hypot(S.tx - S.x, S.ty - S.y) > 6) {
            moving = moveTowards(S.tx, S.ty, speed, dt);
          } else if (!S.pauseUntil) {
            S.pauseUntil = now + 800 + Math.random() * 2200;
          } else if (now >= S.pauseUntil) {
            S.pauseUntil = 0; pickTarget(0);
          }
          break;
        }
        case "attack":
          moving = moveTowards(S.tx, S.ty, elapsed < 1 ? speed * 0.4 : speed * 2.5, dt);
          break;
        case "yarn": {
          S.yarnX += Math.sin(elapsed * 5) * dt * 80;
          S.yarnY += Math.cos(elapsed * 3) * dt * 25;
          S.yarnX = Math.max(15, Math.min(S.W - 15, S.yarnX));
          S.yarnY = Math.max(15, Math.min(S.H - 15, S.yarnY));
          fx.yarn.setValue({ x: S.yarnX, y: S.yarnY });
          moveTowards(S.yarnX - 22, S.yarnY, speed * 0.7, dt);
          fast = true;
          break;
        }
        case "zoom": {
          moveTowards(S.tx, S.ty, speed * 2.5, dt);
          if (Math.hypot(S.tx - S.x, S.ty - S.y) < 15) pickTarget(0);
          moving = true;
          break;
        }
        case "happy":
          if (elapsed > 2) setActivity("follow");
          break;
      }
      fast = fast || moving;

      S.x = Math.max(size / 2, Math.min(S.W - size / 2, S.x));
      S.y = Math.max(size / 2, Math.min(S.H - size / 2, S.y));
      fx.pos.setValue({ x: S.x, y: S.y });

      const prev = S.shown;
      if (prev.activity !== shown || prev.moving !== moving || prev.dir !== S.dir || prev.size !== size)
        fx.setView({ activity: shown, moving, dir: S.dir, size });

      if (!S.pawsInit) { S.px = S.x; S.py = S.y; S.pawsInit = true; }
      if (Math.hypot(S.x - S.px, S.y - S.py) > 13 && now - S.lastPaw > 130) {
        if (on("paws") && shown !== "sleep")
          fx.spawn([{ kind: "paw", x: S.px, y: S.py + 12, g: "🐾" + TEXT_STYLE, size: 10, dx: 0, dy: 0, dur: 2200 }]);
        S.px = S.x; S.py = S.y; S.lastPaw = now;
      }

      if (on("speech") && now - S.lastSpeech >= num("speechInterval", 5, 60) * 1000) {
        fx.say(shown === "sleep" ? "sweet dreams... ♡" : PHRASES[Math.floor(Math.random() * PHRASES.length)]);
        S.lastSpeech = now;
      }
    }

    if (on("shootingStars") && now - S.lastStar >= num("starInterval", 2, 30) * 1000) {
      fx.spawn([{ kind: "shoot", x: Math.random() * S.W, y: Math.random() * S.H * 0.5, dur: 1100 }]);
      S.lastStar = now;
    }

    if (fast) S.timer = { raf: requestAnimationFrame(tick) };
    else S.timer = { to: setTimeout(tick, 150) };
  }

  function stopLoop() {
    const t = S.timer;
    S.timer = null;
    if (!t) return;
    if (t.raf !== undefined) cancelAnimationFrame(t.raf);
    else clearTimeout(t.to);
  }

  function pet() {
    const fx = S.fx;
    if (!fx) return;
    const list = [];
    for (let i = 0; i < 8; i++) list.push(trailHeart(S.x + Math.random() * 40 - 20, S.y + Math.random() * 30 - 20));
    if (on("clickHearts")) list.push(...burstList(S.x, S.y, Math.round(num("heartCount", 2, 40)), "burst"));
    fx.spawn(list);
    setActivity("happy");
    S.nextActivity = Date.now() + 2000;
    stopLoop();
    tick();
  }

  function onMessageSent() {
    poke();
    const fx = S.fx;
    if (!fx || !on("messageHearts")) return;
    let y = S.H - 80;
    try { const m = RN.Keyboard.metrics && RN.Keyboard.metrics(); if (m && m.screenY) y = m.screenY - 60; } catch (_) {}
    fx.spawn(burstList(S.W / 2, Math.max(60, y), 28, "burst"));
  }

  // ------------------------------------------------------------ particles

  function Particle({ p, onDone }) {
    const v = useValue(0);
    React.useEffect(() => {
      const anim = A.timing(v, { toValue: 1, duration: p.dur, easing: p.kind === "shoot" ? E.linear : E.out(E.quad), useNativeDriver: true, isInteraction: false });
      anim.start(({ finished }) => { if (finished) onDone(p.id); });
      return () => anim.stop();
    }, []);

    if (p.kind === "shoot") {
      return h(A.View, {
        style: {
          position: "absolute", left: p.x, top: p.y, width: 100, height: 2, flexDirection: "row",
          opacity: keys(v, [0, 0.2, 1], [0, 1, 0]),
          transform: [{ translateX: keys(v, [0, 1], [0, 300]) }, { translateY: keys(v, [0, 1], [0, 210]) }, { rotate: "35deg" }]
        }
      }, Array.from({ length: 10 }, (_, i) => h(RN.View, { key: i, style: { flex: 1, backgroundColor: "rgba(255,255,255," + ((i + 1) / 10) + ")" } })));
    }

    const transform = p.kind === "trail" ? [
      { translateX: keys(v, [0, 0.25, 1], [0, 0, p.dx]) },
      { translateY: keys(v, [0, 0.25, 1], [0, -p.size * 0.1, -45]) },
      { rotate: keys(v, [0, 0.25, 1], ["0deg", "0deg", "20deg"]) },
      { scale: keys(v, [0, 0.25, 1], [0.7, 1.1, 0.3]) }
    ] : [
      { translateX: keys(v, [0, 1], [0, p.dx]) },
      { translateY: keys(v, [0, 1], [0, p.dy]) },
      { scale: keys(v, [0, 1], [1, 0.3]) }
    ];
    const opacity = p.kind === "trail" ? keys(v, [0, 0.25, 1], [1, 0.9, 0]) : keys(v, [0, 1], [1, 0]);
    const box = p.size * 2;
    return h(A.View, {
      style: { position: "absolute", left: p.x - box / 2, top: p.y - box / 2, width: box, height: box,
        alignItems: "center", justifyContent: "center", opacity, transform }
    }, h(RN.Text, {
      allowFontScaling: false,
      style: { color: "#ffffff", fontSize: p.size, includeFontPadding: false, ...GLOW(p.kind === "trail" ? 5 : 6) }
    }, p.kind === "paw" ? p.g : p.g + TEXT_STYLE));
  }

  // ---------------------------------------------------- moon and bedroom

  const glyph = (size, extra) => ({ color: "#ffffff", fontSize: size, includeFontPadding: false, ...extra });

  const Moon = React.memo(function Moon({ still }) {
    const m = useLoop(4000, !still), s = useLoop(2000, !still);
    const sparkle = still ? { opacity: 0.7 } : { opacity: wave(s, 0.35, 1), transform: [{ scale: wave(s, 0.8, 1.2) }] };
    return h(A.View, {
      style: { position: "absolute", top: 65, right: 35, opacity: still ? 0.9 : wave(m, 0.8, 1),
        transform: [{ translateY: still ? 0 : wave(m, 0, -6) }] }
    },
      h(RN.Text, { allowFontScaling: false, style: glyph(55, GLOW(14)) }, "☾"),
      h(A.Text, { allowFontScaling: false, style: [glyph(15), { position: "absolute", top: 0, left: -15 }, sparkle] }, "✦"),
      h(A.Text, { allowFontScaling: false, style: [glyph(20), { position: "absolute", bottom: 0, right: -15 }, sparkle] }, "✧"));
  });

  const Bedroom = React.memo(function Bedroom({ still }) {
    const m = useLoop(4000, !still), s = useLoop(3000, !still);
    return h(RN.View, {
      style: { position: "absolute", bottom: 85, right: 25, width: 145, height: 110, backgroundColor: "#080808ee",
        borderWidth: 1, borderColor: "#ffffff88", borderRadius: 20 }
    },
      h(RN.Text, { allowFontScaling: false, style: { position: "absolute", top: 8, width: "100%", textAlign: "center", fontSize: 11, color: "#ffffff", ...GLOW(5) } }, "☾ neko's room ♡"),
      h(A.Text, { allowFontScaling: false, style: [glyph(25, GLOW(8)), { position: "absolute", top: 24, right: 14 },
        still ? null : { opacity: wave(m, 0.8, 1), transform: [{ translateY: wave(m, 0, -6) }] }] }, "☾"),
      h(A.Text, { allowFontScaling: false, style: [glyph(12, GLOW(5)), { position: "absolute", top: 29, left: 15, letterSpacing: 3 },
        still ? { opacity: 0.7 } : { opacity: wave(s, 0.35, 1), transform: [{ scale: wave(s, 0.8, 1.2) }] }] }, "✦ ⋆ ✧"),
      h(RN.View, {
        style: { position: "absolute", bottom: 13, left: 15, width: 113, height: 40, backgroundColor: "#262626",
          borderWidth: 2, borderColor: "#dddddd", borderRadius: 15 }
      },
        h(RN.View, { style: { position: "absolute", bottom: -9, left: 6, width: 7, height: 8, backgroundColor: "#ffffff", borderRadius: 3 } }),
        h(RN.View, { style: { position: "absolute", bottom: -9, right: 6, width: 7, height: 8, backgroundColor: "#ffffff", borderRadius: 3 } }),
        h(RN.View, { style: { position: "absolute", top: 2, left: 3, width: 30, height: 27, backgroundColor: "#ffffff", borderRadius: 10 } }),
        h(RN.View, {
          style: { position: "absolute", top: 1, right: 1, width: 68, height: 32, backgroundColor: "#111111",
            borderWidth: 1, borderColor: "#777777", borderTopLeftRadius: 8, borderBottomLeftRadius: 8,
            borderTopRightRadius: 12, borderBottomRightRadius: 12, alignItems: "center", justifyContent: "center" }
        }, h(RN.Text, { allowFontScaling: false, style: glyph(22, GLOW(5)) }, "♡" + TEXT_STYLE))));
  });

  const Branding = React.memo(function Branding({ still }) {
    const v = useLoop(4000, !still);
    return h(A.Text, {
      allowFontScaling: false,
      style: { position: "absolute", bottom: 8, right: 16, color: "#ffffff", fontSize: 10, letterSpacing: 1.5,
        ...GLOW(6), opacity: still ? 0.5 : wave(v, 0.45, 0.9) }
    }, "☾ ST★RLIGHT ♡ — Dreamland Edition");
  });

  // ---------------------------------------------------------------- kitty

  const BLACK = "#151515";
  const box = (left, top, width, height, extra) => ({ position: "absolute", left, top, width, height, ...extra });

  const Sprite = React.memo(function Sprite({ activity, moving, dir, size }) {
    const s = size;
    const run = (activity === "follow" && moving) || activity === "zoom";
    const sleep = activity === "sleep", happy = activity === "happy", attack = activity === "attack";
    const yarn = activity === "yarn", groom = activity === "groom", roll = activity === "roll", sit = activity === "sit";

    const blink = useLoop(4000, !sleep && !happy);
    const tail = useLoop(1200, !sleep);
    const hop = useLoop(run ? 230 : 500, run || happy);
    const paws = useLoop(400, run);
    const pounce = useLoop(650, attack);
    const swat = useLoop(yarn ? 1000 : 600, attack || yarn);
    const groomV = useLoop(700, groom);
    const rollV = useLoop(3000, roll);
    const breathe = useLoop(2500, sleep);
    const zzz = useLoop(2000, sleep);
    const love = useLoop(1000, happy);

    const spriteT = [{ scaleX: dir }];
    if (run || happy) spriteT.push({ translateY: wave(hop, 0, -5) });
    else if (sleep) spriteT.push({ scaleY: wave(breathe, 0.75, 0.8) });
    else if (attack) spriteT.push(
      { translateY: keys(pounce, [0, 0.45, 1], [0, -14, 0]) },
      { rotate: keys(pounce, [0, 0.45, 1], ["0deg", "-12deg", "0deg"]) },
      { scaleY: keys(pounce, [0, 0.45, 1], [0.85, 1, 0.85]) });
    else if (roll) spriteT.push({ rotate: keys(rollV, [0, 0.4, 0.6, 1], ["0deg", "180deg", "180deg", "0deg"]) });

    let leftPawT = [], rightPawT = [];
    if (run) {
      leftPawT = [{ translateX: wave(paws, -3, 3) }];
      rightPawT = [{ translateX: wave(paws, 3, -3) }];
    } else if (attack || yarn) {
      rightPawT = [{ translateX: wave(swat, 0, 9) }, { translateY: wave(swat, 0, -8) }];
    } else if (groom) {
      rightPawT = [{ translateX: wave(groomV, 0, -5) }, { translateY: wave(groomV, 0, -13) }];
    }

    const eyesClosed = sleep || happy;
    const eye = side => h(A.View, {
      style: {
        position: "absolute", top: "42%", width: "9%", height: eyesClosed ? 2 : "13%", backgroundColor: "#eeeeee",
        borderRadius: s * 0.03, [side]: side === "left" ? "23%" : "20%",
        transform: eyesClosed ? [] : [{ scaleY: keys(blink, [0, 0.44, 0.46, 0.48, 1], [1, 1, 0.1, 1, 1]) }]
      }
    });

    // Pixel ear: a three-step staircase plus a grey inner triangle.
    const earW = s * 0.6 * 0.35, earH = s * 0.48 * 0.5;
    const ear = side => h(RN.View, {
      style: { position: "absolute", top: "-37%", width: "35%", height: "50%", [side]: 0,
        transform: side === "right" ? [{ scaleX: -1 }] : [] }
    },
      h(RN.View, { style: box(0, 0, "30%", "100%", { backgroundColor: BLACK }) }),
      h(RN.View, { style: box("30%", "20%", "30%", "80%", { backgroundColor: BLACK }) }),
      h(RN.View, { style: box("60%", "50%", "40%", "50%", { backgroundColor: BLACK }) }),
      h(RN.View, { style: box("25%", "35%", 0, 0, {
        borderLeftWidth: earW * 0.5, borderLeftColor: "#999999",
        borderTopWidth: earH * 0.65, borderTopColor: "transparent" }) }));

    const paw = (side, t) => h(A.View, {
      style: { position: "absolute", top: "79%", width: "23%", height: "15%", backgroundColor: "#ffffff",
        borderRadius: s * 0.04, [side]: side === "left" ? "22%" : "12%", transform: t }
    });

    const body = sit ? box("25%", "40%", "55%", "48%") : box("15%", "46%", "70%", "42%");
    const head = sleep ? box("35%", "37%", "60%", "48%") : box("31%", "20%", "60%", "48%");

    return h(RN.View, { pointerEvents: "none", style: FILL },
      h(A.View, { style: { ...FILL, transform: spriteT } },
        // wiggly tail
        h(A.View, {
          style: box(0, "30%", "27%", "37%", {
            borderLeftWidth: 5, borderBottomWidth: 5, borderColor: BLACK, borderBottomLeftRadius: s * 0.16,
            transformOrigin: "bottom right",
            transform: sleep ? [] : [{ rotate: waveDeg(tail, -15, 20) }]
          })
        }),
        // chubby black body with white belly
        h(RN.View, {
          style: { ...body, backgroundColor: BLACK, borderWidth: 1, borderColor: "#555555",
            borderTopLeftRadius: s * 0.17, borderTopRightRadius: s * 0.2, borderBottomLeftRadius: s * 0.1, borderBottomRightRadius: s * 0.1 }
        }, h(RN.View, { style: { position: "absolute", right: "8%", bottom: 0, width: "45%", height: "75%", backgroundColor: "#ffffff", borderRadius: s * 0.1 } })),
        // little head with tuxedo face
        h(RN.View, {
          style: { ...head, backgroundColor: BLACK, borderWidth: 1, borderColor: "#555555",
            borderTopLeftRadius: s * 0.13, borderTopRightRadius: s * 0.13, borderBottomLeftRadius: s * 0.15, borderBottomRightRadius: s * 0.15 }
        },
          ear("left"), ear("right"),
          h(RN.View, { style: { position: "absolute", left: "20%", bottom: 0, width: "65%", height: "48%", backgroundColor: "#ffffff",
            borderTopLeftRadius: s * 0.1, borderTopRightRadius: s * 0.1, borderBottomLeftRadius: s * 0.07, borderBottomRightRadius: s * 0.07 } }),
          eye("left"), eye("right"),
          h(RN.View, { style: box("49%", "65%", "12%", "9%", { backgroundColor: "#333333", borderRadius: s * 0.02 }) },
            h(RN.Text, { allowFontScaling: false, style: { position: "absolute", top: 1, left: -1, fontSize: 7, color: "#333333", includeFontPadding: false } }, "ᴗ"))),
        paw("left", leftPawT),
        paw("right", rightPawT),
        h(RN.Text, { allowFontScaling: false, style: { position: "absolute", top: "65%", left: "57%", width: "20%", textAlign: "center",
          color: "#ffffff", fontSize: 9, fontWeight: "bold", includeFontPadding: false, ...GLOW(4) } }, "♥" + TEXT_STYLE)),
      sleep ? h(A.Text, {
        allowFontScaling: false,
        style: { position: "absolute", top: "-20%", right: "-30%", color: "#ffffff", fontSize: 12, fontWeight: "bold",
          opacity: keys(zzz, [0, 0.3, 1], [0, 1, 0]),
          transform: [{ translateX: keys(zzz, [0, 1], [0, 10]) }, { translateY: keys(zzz, [0, 1], [5, -25]) }] }
      }, "z Z z") : null,
      happy ? h(A.Text, {
        allowFontScaling: false,
        style: { position: "absolute", top: "-25%", left: "40%", color: "#ffffff", fontSize: 20, fontWeight: "bold", ...GLOW(6),
          transform: [{ translateY: wave(love, 0, -6) }, { scale: wave(love, 0.8, 1.2) }] }
      }, "♡" + TEXT_STYLE) : null);
  });

  function Kitty({ pos, view }) {
    const s = view.size;
    return h(A.View, {
      pointerEvents: "box-none",
      style: { position: "absolute", left: -s / 2, top: -s / 2, width: s, height: s,
        transform: [{ translateX: pos.x }, { translateY: pos.y }] }
    }, h(RN.Pressable, { onPress: pet, hitSlop: 8, accessible: false, style: { width: s, height: s } }, h(Sprite, view)));
  }

  function Yarn({ pos }) {
    const v = useLoop(800, true);
    return h(A.View, {
      style: { position: "absolute", left: -8.5, top: -8.5, width: 17, height: 17,
        transform: [{ translateX: pos.x }, { translateY: pos.y }, { rotate: keys(v, [0, 1], ["0deg", "360deg"]) }] }
    },
      h(RN.View, { style: { ...FILL, borderRadius: 8.5, borderWidth: 1, borderColor: "#888888", backgroundColor: "#ffffff", overflow: "hidden" } },
        [3, 7, 11].map(t => h(RN.View, { key: t, style: { position: "absolute", left: -4, top: t, width: 25, height: 2, backgroundColor: "#aaaaaa", transform: [{ rotate: "45deg" }] } }))),
      h(RN.View, { style: { position: "absolute", right: -10, bottom: -4, width: 13, height: 10, borderBottomWidth: 2, borderColor: "#ffffff", borderRadius: 6.5 } }));
  }

  function Speech({ pos, width, msg }) {
    const v = useValue(0);
    React.useEffect(() => {
      v.setValue(0);
      if (!msg) return undefined;
      const anim = A.timing(v, { toValue: 1, duration: 3200, easing: E.linear, useNativeDriver: true, isInteraction: false });
      anim.start();
      return () => anim.stop();
    }, [msg && msg.id]);
    if (!msg) return null;
    const hi = Math.max(71, width - 70);
    const left = pos.x.interpolate({ inputRange: [70, hi], outputRange: [70 - 120, hi - 120], extrapolate: "clamp" });
    const top = pos.y.interpolate({ inputRange: [70, 1070], outputRange: [30, 1030], extrapolateLeft: "clamp", extrapolateRight: "extend" });
    return h(A.View, {
      pointerEvents: "none",
      style: { position: "absolute", left: 0, top: 0, width: 240, alignItems: "center", transform: [{ translateX: left }, { translateY: top }] }
    }, h(A.View, {
      style: { paddingVertical: 6, paddingHorizontal: 12, backgroundColor: "#080808", borderWidth: 1, borderColor: "#ffffff", borderRadius: 14,
        opacity: keys(v, [0, 0.15, 0.8, 1], [0, 1, 1, 0]),
        transform: [{ translateY: keys(v, [0, 0.15, 1], [5, 0, -8]) }] }
    },
      h(RN.Text, { allowFontScaling: false, numberOfLines: 1, style: { color: "#ffffff", fontSize: 11 } }, msg.text),
      h(RN.View, { style: { position: "absolute", bottom: -4, left: "50%", marginLeft: -4, width: 7, height: 7, backgroundColor: "#080808",
        borderRightWidth: 1, borderBottomWidth: 1, borderColor: "#ffffff", transform: [{ rotate: "45deg" }] } })));
  }

  // Everything from the Dreamland plugin. Only the owning overlay renders it.
  function Dreamland({ width, height, still }) {
    const pos = useXY(), yarn = useXY();
    const [view, setView] = React.useState(() => ({ ...S.shown, size: kittySize() }));
    const [parts, setParts] = React.useState([]);
    const [msg, setMsg] = React.useState(null);
    S.W = width; S.H = height;

    React.useEffect(() => {
      const now = Date.now();
      if (!S.placed) {
        S.x = width / 2; S.y = height / 2; S.placed = true;
        S.lastMove = now; S.nextActivity = 0;
        setActivity("follow");
      }
      S.lastFrame = 0; S.pawsInit = false; S.lastStar = now; S.lastSpeech = now;
      pos.setValue({ x: S.x, y: S.y });
      let seq = 0;
      S.fx = {
        pos, yarn,
        setView: v => { S.shown = v; setView(v); },
        spawn: list => setParts(cur => {
          const next = cur.concat(list.map(p => ({ ...p, id: seq++ })));
          return next.length > MAX_PARTICLES ? next.slice(next.length - MAX_PARTICLES) : next;
        }),
        say: text => setMsg({ text, id: seq++ })
      };
      let kb = null;
      try { kb = RN.Keyboard.addListener("keyboardDidShow", poke); } catch (_) {}
      tick();
      return () => {
        S.fx = null;
        stopLoop();
        if (kb && kb.remove) kb.remove();
      };
    }, []);

    const done = React.useCallback(id => setParts(cur => cur.filter(p => p.id !== id)), []);
    const kitty = on("kitty");

    return h(RN.View, { pointerEvents: "box-none", style: FILL },
      h(RN.View, { pointerEvents: "none", style: FILL },
        on("moon") ? h(Moon, { still }) : null,
        on("bedroom") ? h(Bedroom, { still }) : null,
        on("branding") ? h(Branding, { still }) : null,
        kitty && view.activity === "yarn" ? h(Yarn, { pos: yarn }) : null,
        parts.map(p => h(Particle, { key: p.id, p, onDone: done })),
        kitty && on("speech") ? h(Speech, { pos, width, msg }) : null),
      kitty ? h(Kitty, { pos, view }) : null);
  }

  // -------------------------------------------------------------- overlay

  function Overlay() {
    useProxy(store);
    const [show, setShow] = React.useState(false);
    const [reduced, setReduced] = React.useState(false);
    const { width, height } = RN.useWindowDimensions();
    const hostRef = React.useRef(null);

    React.useEffect(() => {
      const id = nextId++;
      const host = { area: 0, set: setShow };
      hostRef.current = host;
      hosts.set(id, host);
      refresh();

      let alive = true;
      RN.AccessibilityInfo?.isReduceMotionEnabled?.().then(v => { if (alive) setReduced(!!v); }).catch(() => {});
      const sub = RN.AccessibilityInfo?.addEventListener?.("reduceMotionChanged", v => setReduced(!!v));

      return () => {
        alive = false;
        hostRef.current = null;
        hosts.delete(id);
        refresh();
        sub?.remove?.();
      };
    }, []);

    React.useEffect(() => {
      if (show && !announced) { announced = true; toast("Celestial overlay mounted!"); }
    }, [show]);

    const onLayout = e => {
      const { width: w, height: hh } = e.nativeEvent.layout;
      if (hostRef.current) { hostRef.current.area = w * hh; refresh(); }
    };

    return h(RN.View, {
      pointerEvents: "box-none",
      accessible: false,
      importantForAccessibility: "no-hide-descendants",
      onLayout,
      style: { ...FILL, zIndex: 999, elevation: 999, overflow: "hidden" }
    }, show ? [
      ...(on("stars") ? stars.map((data, i) => h(Layer, { key: "s" + i, data, width, height, star: true, still: reduced })) : []),
      ...(on("hearts") ? hearts.map((data, i) => h(Layer, { key: "h" + i, data, width, height, star: false, still: reduced })) : []),
      h(Dreamland, { key: "dreamland", width, height, still: reduced })
    ] : null);
  }

  const withOverlay = res =>
    enabled && React.isValidElement(res) ? h(React.Fragment, null, res, h(Overlay)) : res;

  // forwardRef components read .render on every render, so patching it in place
  // also reaches the copy that is already on screen (patching an export does not).
  function patchRender(obj) {
    if (!obj || typeof obj.render !== "function") return false;
    patches.push(vd.patcher.after("render", obj, (args, res) => {
      if (args[0] && args[0].independent) return res;
      poke(); // a navigation change counts as activity, like moving the mouse
      return withOverlay(res);
    }));
    return true;
  }

  function patchAppContainer() {
    const mod = vd.metro.findByName("AppContainer", false);
    if (!mod || typeof mod.default !== "function") return false;
    patches.push(vd.patcher.after("default", mod, (_, res) => withOverlay(res)));
    return true;
  }

  // Hearts when you send a message (the PC plugin listens for Enter).
  function patchSend() {
    try {
      const actions = vd.metro.findByProps("sendMessage", "receiveMessage");
      if (!actions || typeof actions.sendMessage !== "function") return;
      patches.push(vd.patcher.before("sendMessage", actions, () => { setTimeout(onMessageSent, 0); }));
    } catch (_) {}
  }

  // ------------------------------------------------------------- settings UI

  const UI = {
    page: { flex: 1, backgroundColor: "#000000" },
    header: { color: "#b3b3b3", fontSize: 12, fontWeight: "bold", letterSpacing: 1, marginTop: 22, marginBottom: 6, marginHorizontal: 16 },
    card: { backgroundColor: "#0a0a0a", borderRadius: 16, borderWidth: 1, borderColor: "#262626", marginHorizontal: 12, overflow: "hidden" },
    row: { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 10, minHeight: 48 },
    divider: { height: 1, backgroundColor: "#1a1a1a", marginLeft: 14 },
    label: { flex: 1, color: "#ffffff", fontSize: 15, marginRight: 12 },
    input: { width: 72, color: "#ffffff", backgroundColor: "#1a1a1a", borderRadius: 10, paddingVertical: 6, paddingHorizontal: 10, textAlign: "center", fontSize: 15 },
    note: { color: "#b3b3b3", fontSize: 13, marginHorizontal: 16, marginTop: 16, lineHeight: 18 },
    button: { marginHorizontal: 12, marginTop: 22, marginBottom: 40, paddingVertical: 12, borderRadius: 16, borderWidth: 1, borderColor: "#ffffff88", alignItems: "center" }
  };

  const SECTIONS = [
    ["SKY", [
      ["hearts", "Floating hearts"], ["stars", "Twinkling stars"], ["moon", "Glowing crescent moon"],
      ["shootingStars", "Shooting stars"], ["starInterval", "Shooting star every … seconds (2–30)"],
      ["branding", "ST★RLIGHT signature"]]],
    ["KITTY", [
      ["kitty", "Tuxedo kitty"], ["bedroom", "Kitty bedroom"], ["speech", "Speech bubbles"],
      ["speechInterval", "Speech every … seconds (5–60)"], ["paws", "Paw prints"],
      ["clickHearts", "Heart burst when you pet the kitty"], ["heartCount", "Hearts per burst (2–40)"],
      ["messageHearts", "Hearts when you send a message"],
      ["kittySize", "Kitty size in pixels (24–100)"], ["kittySpeed", "Kitty speed"]]],
    ["IDLE ACTIVITIES (SECONDS IDLE BEFORE…)", [
      ["randomActivities", "Randomly alternate activities"],
      ["sitDelay", "Sitting"], ["attackDelay", "Pouncing"], ["groomDelay", "Grooming"], ["yarnDelay", "Playing with yarn"],
      ["rollDelay", "Rolling over"], ["zoomDelay", "Zoomies"], ["sleepDelay", "Sleeping"]]]
  ];

  function NumberInput({ k }) {
    const [text, setText] = React.useState(String(store[k] === undefined ? DEFAULTS[k] : store[k]));
    return h(RN.TextInput, {
      value: text,
      keyboardType: "number-pad",
      selectTextOnFocus: true,
      style: UI.input,
      onChangeText: t => {
        setText(t);
        const n = Number(t);
        if (t.trim() !== "" && Number.isFinite(n)) store[k] = n;
      }
    });
  }

  function Settings() {
    useProxy(store);
    const [resets, setResets] = React.useState(0);
    return h(RN.ScrollView, { style: UI.page, keyboardShouldPersistTaps: "handled" },
      h(RN.Text, { style: UI.note }, "Tap the kitty to pet her ♡ The overlay appears after you open any screen. With no mouse on a phone, the kitty strolls around on her own, and she wakes up when you change screens, open the keyboard or send a message."),
      SECTIONS.map(([title, rows]) => h(RN.View, { key: title },
        h(RN.Text, { style: UI.header }, title),
        h(RN.View, { style: UI.card }, rows.map(([k, label], i) => h(RN.View, { key: k },
          i ? h(RN.View, { style: UI.divider }) : null,
          h(RN.View, { style: UI.row },
            h(RN.Text, { style: UI.label }, label),
            typeof DEFAULTS[k] === "boolean"
              ? h(RN.Switch, { value: on(k), onValueChange: v => { store[k] = v; }, trackColor: { false: "#262626", true: "#b3b3b3" }, thumbColor: "#ffffff" })
              : h(NumberInput, { key: k + resets, k }))))))),
      h(RN.Pressable, {
        style: UI.button,
        onPress: () => { Object.keys(DEFAULTS).forEach(k => { store[k] = DEFAULTS[k]; }); setResets(r => r + 1); toast("Dreamland settings reset ♡"); }
      }, h(RN.Text, { style: { color: "#ffffff", fontSize: 15 } }, "Reset to defaults")));
  }

  // ------------------------------------------------------------- lifecycle

  exports.onLoad = function () {
    enabled = true;
    announced = false;
    S.placed = false;
    initStore();
    try {
      const base = vd.metro.findByProps("BaseNavigationContainer");
      const nav = vd.metro.findByProps("NavigationContainer");
      if (patchRender(base && base.BaseNavigationContainer) || patchRender(nav && nav.NavigationContainer)) {
        toast("Dreamland ready! Open any screen to start the hearts");
      } else if (patchAppContainer()) {
        toast("Dreamland ready (fallback). Restart Discord if hearts don't show");
      } else {
        throw new Error("no place to mount the overlay");
      }
      patchSend();
    } catch (e) {
      toast("Dreamland: " + String((e && e.message) || e));
    }
  };

  exports.onUnload = function () {
    enabled = false;
    refresh();
    stopLoop();
    S.fx = null;
    patches.splice(0).forEach(unpatch => { try { unpatch(); } catch (_) {} });
  };

  exports.settings = Settings;

  return exports;
})({}, vendetta);
