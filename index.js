(function (exports, vd) {
  "use strict";
  const { React, ReactNative: RN } = vd.metro.common;
  const h = React.createElement, A = RN.Animated;

  const hearts = [
    { g: "♥", size: 12, duration: 4000, phase: 2000,
      points: [[5, 12], [17, 38], [28, 72], [39, 18], [47, 86], [58, 43], [69, 9], [78, 65], [88, 28], [94, 91], [12, 57], [53, 64]],
      path: [[0, 0, 20], [0.35, 5, -5], [0.65, -4, -25], [1, 8, -55]],
      opacity: [[0, 0], [0.15, 0.8], [0.65, 0.7], [0.85, 0.6], [1, 0]] },
    { g: "♡", size: 21, duration: 5000, phase: 3000,
      points: [[8, 32], [19, 81], [31, 11], [42, 54], [54, 93], [63, 24], [73, 48], [82, 77], [92, 15], [25, 62], [46, 29], [67, 85]],
      path: [[0, 3, 30], [0.4, -6, -10], [0.7, 5, -30], [1, -8, -60]],
      opacity: [[0, 0], [0.15, 0.75], [0.7, 0.65], [1, 0]] },
    { g: "♥", size: 27, duration: 6000, phase: 4000,
      points: [[11, 19], [23, 46], [35, 88], [49, 32], [61, 70], [74, 13], [85, 56], [96, 83], [16, 94], [56, 8], [79, 39], [38, 67]],
      path: [[0, -4, 15], [0.35, 7, -15], [0.65, -5, -35], [1, 9, -65]],
      opacity: [[0, 0], [0.15, 0.6], [0.65, 0.7], [1, 0]] },
    { g: "♡", size: 10, duration: 3000, phase: 1000,
      points: [[3, 49], [14, 24], [26, 95], [37, 37], [48, 15], [59, 79], [71, 53], [83, 6], [93, 69], [21, 73], [65, 34], [90, 45]],
      path: [[0, 0, 25], [0.4, -8, -10], [0.75, 6, -40], [1, -4, -70]],
      opacity: [[0, 0], [0.1, 0.9], [0.75, 0.8], [1, 0]] },
    { g: "♥", size: 18, duration: 4500, phase: 3000,
      points: [[7, 83], [18, 14], [29, 55], [41, 96], [52, 38], [64, 61], [76, 25], [87, 89], [97, 47], [33, 22], [45, 76], [81, 58]],
      path: [[0, 4, 20], [0.3, -5, 0], [0.65, 8, -35], [1, -7, -60]],
      opacity: [[0, 0], [0.15, 0.85], [0.65, 0.7], [1, 0]] },
    { g: "♡", size: 32, duration: 5500, phase: 2000,
      points: [[9, 65], [22, 28], [34, 79], [43, 12], [55, 51], [66, 92], [77, 36], [89, 73], [95, 21], [15, 42], [50, 84], [72, 17]],
      path: [[0, -3, 30], [0.4, 9, -5], [0.7, -7, -35], [1, 4, -65]],
      opacity: [[0, 0], [0.15, 0.6], [0.7, 0.65], [1, 0]] }
  ];

  const stars = [
    { g: "✦", size: 19, glow: 4, duration: 2000, phase: 0,
      points: [[5, 12], [12, 35], [19, 72], [27, 18], [34, 85], [42, 48], [49, 8], [56, 65], [63, 28], [71, 91], [78, 42], [85, 15], [92, 76], [97, 52]] },
    { g: "✧", size: 25, glow: 6, duration: 3000, phase: 1500,
      points: [[8, 58], [15, 91], [23, 44], [31, 9], [38, 62], [45, 29], [52, 82], [59, 13], [66, 51], [73, 32], [81, 69], [89, 95], [95, 23]] }
  ];

  const TWINKLE = Array.from({ length: 21 }, (_, i) => [i / 20, 0.45 + 0.55 * (1 - Math.cos(2 * Math.PI * i / 20)) / 2]);
  const TEXT_STYLE = "︎"; // keeps ♥ as a white text glyph instead of a red emoji on some Android fonts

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

  function Layer({ data, width, height, star, still }) {
    const phase = data.phase / data.duration;
    const ref = React.useRef(null);
    if (!ref.current) ref.current = new A.Value(phase);
    const p = ref.current;

    React.useEffect(() => {
      p.setValue(phase);
      if (still) return undefined;
      let loop, stopped = false;
      const timing = duration => A.timing(p, { toValue: 1, duration, easing: RN.Easing.linear, useNativeDriver: true, isInteraction: false });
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

    return h(A.View, { pointerEvents: "none", style: { ...RN.StyleSheet.absoluteFillObject, opacity, transform } },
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
          ...(star ? { textShadowColor: "#ffffff", textShadowOffset: { width: 0, height: 0 }, textShadowRadius: data.glow } : {})
        }
      }, data.g + TEXT_STYLE)));
  }

  function Overlay() {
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
      pointerEvents: "none",
      accessible: false,
      importantForAccessibility: "no-hide-descendants",
      onLayout,
      style: { ...RN.StyleSheet.absoluteFillObject, zIndex: 999, elevation: 999, overflow: "hidden" }
    }, show ? [
      ...stars.map((data, i) => h(Layer, { key: "s" + i, data, width, height, star: true, still: reduced })),
      ...hearts.map((data, i) => h(Layer, { key: "h" + i, data, width, height, star: false, still: reduced }))
    ] : null);
  }

  const withOverlay = res =>
    enabled && React.isValidElement(res) ? h(React.Fragment, null, res, h(Overlay)) : res;

  // forwardRef components read .render on every render, so patching it in place
  // also reaches the copy that is already on screen (patching an export does not).
  function patchRender(obj) {
    if (!obj || typeof obj.render !== "function") return false;
    patches.push(vd.patcher.after("render", obj, (args, res) => (args[0] && args[0].independent ? res : withOverlay(res))));
    return true;
  }

  function patchAppContainer() {
    const mod = vd.metro.findByName("AppContainer", false);
    if (!mod || typeof mod.default !== "function") return false;
    patches.push(vd.patcher.after("default", mod, (_, res) => withOverlay(res)));
    return true;
  }

  exports.onLoad = function () {
    enabled = true;
    announced = false;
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
    } catch (e) {
      toast("Dreamland: " + String((e && e.message) || e));
    }
  };

  exports.onUnload = function () {
    enabled = false;
    refresh();
    patches.splice(0).forEach(unpatch => { try { unpatch(); } catch (_) {} });
  };

  return exports;
})({}, vendetta);
