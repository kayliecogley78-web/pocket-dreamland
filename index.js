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

  // Independent white heart sparkles; no touch interception.
  function Sparkles({ width, height, still }) {
    const values = React.useRef(null);
    if (!values.current) values.current = [0, 1, 2].map(() => new A.Value(0));
    const pulses = values.current;
    React.useEffect(() => {
      if (still) return;
      const loops = pulses.map((v, i) => {
        v.setValue(0);
        return A.loop(A.sequence([
          A.delay(350 + i * 600),
          A.timing(v, { toValue: 1, duration: 1600 + i * 250, useNativeDriver: true, isInteraction: false }),
          A.timing(v, { toValue: 0, duration: 0, useNativeDriver: true, isInteraction: false })
        ]));
      });
      loops.forEach(loop => loop.start());
      return () => loops.forEach(loop => loop.stop());
    }, [still]);
    if (still) return null;
    const points = [[14,22],[76,17],[45,65],[87,49],[28,84],[61,35],[8,56],[93,78],[39,12],[55,91],[70,71],[23,42]];
    return h(RN.View, { pointerEvents: "none", style: RN.StyleSheet.absoluteFillObject }, points.map(([x,y], i) => {
      const v = pulses[i % 3];
      return h(A.View, { key: i, pointerEvents: "none", style: {
        position: "absolute", left: width*x/100, top: height*y/100,
        opacity: v.interpolate({ inputRange: [0,.25,.55,1], outputRange: [0,1,.8,0] }),
        transform: [{ scale: v.interpolate({ inputRange: [0,.35,1], outputRange: [.4,1.15,.6] }) }]
      } }, h(RN.Text, { allowFontScaling: false, style: { color: "#ffffff", fontSize: 8 + i%3*2, textShadowColor: "#ffffff", textShadowOffset: {width:0,height:0}, textShadowRadius: 5 } }, (i%2 ? "♡" : "♥") + TEXT_STYLE));
    }));
  }

  const burstListeners = new Set();
  const eventCleanups = [];
  let burstId = 0;
  function emitBurst(kind, position) {
    if (enabled) burstListeners.forEach(fn => fn({id: ++burstId, kind, ...position}));
  }
  function installBurstEvents() {
    const metro = vd.metro;
    const sender = metro.findByProps("sendMessage", "_sendMessage");
    if (sender && typeof sender.sendMessage === "function") {
      eventCleanups.push(vd.patcher.before("sendMessage", sender, () => {
        try { emitBurst("message"); } catch (_) {}
      }));
    }
    const store = metro.findByProps("getChannelId", "addChangeListener", "removeChangeListener");
    if (store) {
      let previous = store.getChannelId();
      const onChange = () => {
        const next = store.getChannelId();
        if (next && next !== previous) { previous = next; emitBurst("channel"); }
      };
      store.addChangeListener(onChange);
      eventCleanups.push(() => store.removeChangeListener(onChange));
    }
  }
  function HeartBurst({item, width, height, done}) {
    const p = React.useRef(new A.Value(0)).current;
    React.useEffect(() => {
      const animation = A.timing(p, {toValue: 1, duration: 950, easing: RN.Easing.out(RN.Easing.cubic), useNativeDriver: true, isInteraction: false});
      animation.start(({finished}) => { if (finished) done(item.id); });
      return () => animation.stop();
    }, [p]);
    return h(RN.View, {pointerEvents: "none", style: RN.StyleSheet.absoluteFillObject},
      Array.from({length: item.kind === "tap" ? 12 : 24}, (_, i) => {
        const angle = i * 2.399963, radius = item.kind === "tap" ? 18 + (i % 6) * 8 : 35 + (i % 6) * 13;
        return h(A.View, {key: i, pointerEvents: "none", style: {
          position: "absolute", left: item.kind === "tap" ? item.x - 7 : width * (item.kind === "message" ? .82 : .5), top: item.kind === "tap" ? item.y - 7 : height * (item.kind === "message" ? .35 : .42),
          opacity: p.interpolate({inputRange: [0,.15,.65,1], outputRange: [0,1,.85,0]}),
          transform: [{translateX: p.interpolate({inputRange:[0,1],outputRange:[0,Math.cos(angle)*radius]})}, {translateY: p.interpolate({inputRange:[0,1],outputRange:[0,Math.sin(angle)*radius-15]})}, {scale: p.interpolate({inputRange:[0,.3,1],outputRange:[.4,1.1,.5]})}]
        }}, h(RN.Text, {allowFontScaling:false, style:{color:"#ffffff",fontSize:item.kind === "tap" ? 8+i%5*2 : 10+i%5*3,textShadowColor:"#ffffff",textShadowOffset:{width:0,height:0},textShadowRadius:4}}, (i%4===0?"✧":i%2?"♡":"♥")+TEXT_STYLE));
      }));
  }
  function Bursts({width,height,still}) {
    const [items,setItems] = React.useState([]);
    React.useEffect(() => {
      if (still) { setItems([]); return; }
      const listener = item => setItems(old => [...old.slice(-3),item]);
      burstListeners.add(listener);
      return () => burstListeners.delete(listener);
    }, [still]);
    const done = id => setItems(old => old.filter(item => item.id !== id));
    return still ? null : h(React.Fragment,null,items.map(item => h(HeartBurst,{key:item.id,item,width,height,done})));
  }

  // Native-view star geometry, no emoji or extra dependencies.
  function ShootingStar({width, height, still}) {
    const p = React.useRef(new A.Value(0)).current;
    React.useEffect(() => {
      p.setValue(0);
      if (still) return;
      let stopped = false, timer, animation;
      function fly() {
        if (stopped) return;
        p.setValue(0);
        animation = A.timing(p, {toValue:1, duration:2600, easing:RN.Easing.linear, useNativeDriver:true, isInteraction:false});
        animation.start(({finished}) => { if (finished && !stopped) timer=setTimeout(fly,5000); });
      }
      timer=setTimeout(fly,1800);
      return () => { stopped=true; clearTimeout(timer); if(animation) animation.stop(); };
    }, [p,still]);
    if (still) return null;
    const path = (lag, dx=0, dy=0) => [
      {translateX:p.interpolate({inputRange:[lag,.72+lag],outputRange:[-44+dx,width+4+dx],extrapolate:"clamp"})},
      {translateY:p.interpolate({inputRange:[lag,.72+lag],outputRange:[height*.12+dy-20,height*.58+dy-20],extrapolate:"clamp"})}
    ];
    const fade = (lag,strength) => p.interpolate({inputRange:[0,lag+.001,lag+.06,lag+.64,lag+.72,1],outputRange:[0,0,strength,strength,0,0]});
    const diamond = (w,hh,rotation,color) => h(RN.View,{style:{position:"absolute",left:20-w/2,top:20-hh/2,width:w,height:hh,backgroundColor:color,borderRadius:Math.min(w,hh)/2,transform:[{rotate:rotation}]}});
    const trail = Array.from({length:24},(_,i)=>{
      const lag=(i+1)*.008, strength=(1-i/25)*.78, size=5-i*.15;
      return h(A.View,{key:"trail"+i,style:{position:"absolute",left:0,top:0,width:40,height:40,overflow:"visible",opacity:fade(lag,strength),transform:path(lag)}},diamond(size*2,size,"35deg","#ffffff"));
    });
    const dust = Array.from({length:12},(_,i)=>{
      const lag=.035+i*.017, dy=(i%2?1:-1)*(9+i%4*6), dx=(i%3-1)*7;
      return h(A.View,{key:"dust"+i,style:{position:"absolute",left:0,top:0,width:40,height:40,overflow:"visible",opacity:fade(lag,.8-i*.035),transform:path(lag,dx,dy)}},diamond(2,7,"0deg","#ffffff"),diamond(7,2,"0deg","#ffffff"));
    });
    const head=h(A.View,{key:"head",style:{position:"absolute",left:0,top:0,width:40,height:40,overflow:"visible",opacity:fade(0,1),transform:path(0)}},
      diamond(34,34,"45deg","#ffffff12"),diamond(24,24,"45deg","#ffffff24"),
      diamond(15,15,"45deg","#ffffff"),diamond(4,32,"0deg","#ffffff"),diamond(32,4,"0deg","#ffffff"),
      diamond(3,19,"45deg","#ffffff"),diamond(3,19,"-45deg","#ffffff"));
    return h(RN.View,{pointerEvents:"none",style:RN.StyleSheet.absoluteFillObject},...trail,...dust,head);
  }

  // Decorative native-shape kitty, never intercepts touches.
  function StarlightNeko({still,width,height}) {
    const motion = React.useRef(new A.Value(0)).current;
    const [blink, setBlink] = React.useState(false);
    React.useEffect(() => {
      if (still) { motion.setValue(0); setBlink(false); return; }
      const loop = A.loop(A.sequence([
        A.timing(motion,{toValue:1,duration:1100,easing:RN.Easing.inOut(RN.Easing.sin),useNativeDriver:true,isInteraction:false}),
        A.timing(motion,{toValue:0,duration:1100,easing:RN.Easing.inOut(RN.Easing.sin),useNativeDriver:true,isInteraction:false})
      ]));
      loop.start();
      let timer;
      const interval = setInterval(()=>{setBlink(true);timer=setTimeout(()=>setBlink(false),150);},3600);
      return ()=>{loop.stop();clearInterval(interval);clearTimeout(timer);};
    },[still,motion]);
    const shape = (key,style) => h(RN.View,{key,collapsable:false,pointerEvents:"none",style:{position:"absolute",...style}});
    const white = "#ffffff", black = "#000000";
    return h(A.View,{pointerEvents:"none",style:{position:"absolute",left:Math.max(0,width-90),top:Math.max(0,height*.48-33),width:76,height:76,zIndex:1000,elevation:12,transform:[{translateY:motion.interpolate({inputRange:[0,1],outputRange:[0,-5]})}]}},
      h(A.View,{pointerEvents:"none",style:{position:"absolute",left:42,top:25,width:20,height:29,transform:[{rotate:motion.interpolate({inputRange:[0,1],outputRange:["-15deg","15deg"]})}]}},
        shape("tail",{left:1,top:0,width:16,height:25,borderWidth:3,borderColor:white,borderLeftColor:"transparent",borderBottomColor:"transparent",borderRadius:12})),
      shape("body",{left:17,top:29,width:31,height:30,borderRadius:15,backgroundColor:black,borderWidth:1.5,borderColor:white}),
      ...[10,35].map((x,i)=>shape("ear"+i,{left:x,top:4,width:17,height:17,backgroundColor:black,borderColor:white,borderWidth:1.5,borderRadius:3,transform:[{rotate:i?"35deg":"-35deg"}]})),
      shape("head",{left:7,top:12,width:47,height:33,borderRadius:16,backgroundColor:black,borderWidth:1.5,borderColor:white}),
      ...[19,39].map((x,i)=>shape("eye"+i,{left:x,top:25,width:5,height:blink?1.5:6,borderRadius:3,backgroundColor:white})),
      shape("nose",{left:29,top:32,width:4,height:3,borderRadius:2,backgroundColor:white}),
      ...[25,31].map((x,i)=>shape("mouth"+i,{left:x,top:34,width:7,height:5,borderBottomWidth:1,borderColor:white,borderRadius:4})),
      ...[16,35].map((x,i)=>shape("paw"+i,{left:x,top:51,width:13,height:9,borderRadius:5,backgroundColor:black,borderWidth:1.5,borderColor:white})),
      h(RN.Text,{pointerEvents:"none",allowFontScaling:false,style:{position:"absolute",left:0,top:0,color:white,fontSize:12,textShadowColor:white,textShadowRadius:4,textShadowOffset:{width:0,height:0}}},"✦"));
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
      ...hearts.map((data, i) => h(Layer, { key: "h" + i, data, width, height, star: false, still: reduced })),
      h(Sparkles, { key: "sparkles", width, height, still: reduced }),
      h(ShootingStar, { key: "shooting-star", width, height, still: reduced }),
      h(Bursts, { key: "bursts", width, height, still: reduced }),
      h(StarlightNeko, { key: "neko", still: reduced, width, height })
    ] : null);
  }

  // Observe bubbling touch events without becoming the gesture responder.
  function TapObserver({children}) {
    const start = React.useRef(null);
    const lastTap = React.useRef(0);
    const onStart = e => {
      const n = e.nativeEvent;
      if (!enabled || n.touches?.length > 1) { start.current = null; return; }
      start.current = {x:n.pageX, y:n.pageY, time:Date.now(), id:n.identifier};
    };
    const onMove = e => {
      const a = start.current, n = e.nativeEvent;
      if (a && (n.touches?.length > 1 || Math.hypot(n.pageX-a.x,n.pageY-a.y)>12)) start.current = null;
    };
    const onEnd = e => {
      const a = start.current, n = e.nativeEvent;
      start.current = null;
      const now = Date.now();
      if (!enabled || !a || n.identifier !== a.id || now-a.time>350 || now-lastTap.current<90 || n.touches?.length || !Number.isFinite(n.pageX) || !Number.isFinite(n.pageY) || Math.hypot(n.pageX-a.x,n.pageY-a.y)>12) return;
      lastTap.current = now;
      emitBurst("tap", {x:n.pageX,y:n.pageY});
    };
    return h(RN.View, {style:{flex:1}, collapsable:false,
      onTouchStart:onStart, onTouchMove:onMove, onTouchEnd:onEnd,
      onTouchCancel:()=>{start.current=null;}
    }, children, h(Overlay));
  }

  const withOverlay = res =>
    enabled && React.isValidElement(res) ? h(TapObserver, null, res) : res;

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
    try { installBurstEvents(); } catch (e) { toast("Dreamland events: " + String(e.message || e)); }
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
    eventCleanups.splice(0).forEach(fn => { try { fn(); } catch (_) {} });
    burstListeners.clear();
    refresh();
    patches.splice(0).forEach(unpatch => { try { unpatch(); } catch (_) {} });
  };

  return exports;
})({}, vendetta);
