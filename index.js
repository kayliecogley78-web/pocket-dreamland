(function (exports, vd) {
  "use strict";
  const { React, ReactNative: RN } = vd.metro.common;
  const h = React.createElement, A = RN.Animated;
  const hearts = [{"g": "♥", "size": 12, "points": [[0, 0], [5, 12], [17, 38], [28, 72], [39, 18], [47, 86], [58, 43], [69, 9], [78, 65], [88, 28], [94, 91], [12, 57], [53, 64]], "duration": 4000.0, "phase": 2000.0, "path": [[0, 0, 20], [0.35, 5, -5], [0.65, -4, -25], [1, 8, -55]], "opacity": [[0, 0], [0.15, 0.8], [0.65, 0.7], [0.85, 0.6], [1, 0]]}, {"g": "♡", "size": 21, "points": [[0, 0], [8, 32], [19, 81], [31, 11], [42, 54], [54, 93], [63, 24], [73, 48], [82, 77], [92, 15], [25, 62], [46, 29], [67, 85]], "duration": 5000.0, "phase": 3000.0, "path": [[0, 3, 30], [0.4, -6, -10], [0.7, 5, -30], [1, -8, -60]], "opacity": [[0, 0], [0.15, 0.75], [0.7, 0.65], [1, 0]]}, {"g": "♥", "size": 27, "points": [[0, 0], [11, 19], [23, 46], [35, 88], [49, 32], [61, 70], [74, 13], [85, 56], [96, 83], [16, 94], [56, 8], [79, 39], [38, 67]], "duration": 6000.0, "phase": 4000.0, "path": [[0, -4, 15], [0.35, 7, -15], [0.65, -5, -35], [1, 9, -65]], "opacity": [[0, 0], [0.15, 0.6], [0.65, 0.7], [1, 0]]}, {"g": "♡", "size": 10, "points": [[0, 0], [3, 49], [14, 24], [26, 95], [37, 37], [48, 15], [59, 79], [71, 53], [83, 6], [93, 69], [21, 73], [65, 34], [90, 45]], "duration": 3000.0, "phase": 1000.0, "path": [[0, 0, 25], [0.4, -8, -10], [0.75, 6, -40], [1, -4, -70]], "opacity": [[0, 0], [0.1, 0.9], [0.75, 0.8], [1, 0]]}, {"g": "♥", "size": 18, "points": [[0, 0], [7, 83], [18, 14], [29, 55], [41, 96], [52, 38], [64, 61], [76, 25], [87, 89], [97, 47], [33, 22], [45, 76], [81, 58]], "duration": 4500.0, "phase": 3000.0, "path": [[0, 4, 20], [0.3, -5, 0], [0.65, 8, -35], [1, -7, -60]], "opacity": [[0, 0], [0.15, 0.85], [0.65, 0.7], [1, 0]]}, {"g": "♡", "size": 32, "points": [[0, 0], [9, 65], [22, 28], [34, 79], [43, 12], [55, 51], [66, 92], [77, 36], [89, 73], [95, 21], [15, 42], [50, 84], [72, 17]], "duration": 5500.0, "phase": 2000.0, "path": [[0, -3, 30], [0.4, 9, -5], [0.7, -7, -35], [1, 4, -65]], "opacity": [[0, 0], [0.15, 0.6], [0.7, 0.65], [1, 0]]}];
  const stars = [{"g": "✦", "size": 19, "duration": 2000, "phase": 0, "points": [[0, 0], [5, 12], [12, 35], [19, 72], [27, 18], [34, 85], [42, 48], [49, 8], [56, 65], [63, 28], [71, 91], [78, 42], [85, 15], [92, 76], [97, 52]]}, {"g": "✧", "size": 25, "duration": 3000, "phase": 1500, "points": [[0, 0], [8, 58], [15, 91], [23, 44], [31, 9], [38, 62], [45, 29], [52, 82], [59, 13], [66, 51], [73, 32], [81, 69], [89, 95], [95, 23]]}];
  let enabled = true, unpatch;
  const listeners = new Set();
  function Layer({ data, width, height, star }) {
    const phase = data.phase / data.duration;
    const p = React.useRef(new A.Value(phase)).current;
    React.useEffect(() => {
      let loop, stopped = false;
      const timing = duration => A.timing(p, {toValue: 1, duration, easing: RN.Easing.linear, useNativeDriver: true, isInteraction: false});
      p.setValue(phase);
      const first = timing(data.duration * (1-phase));
      first.start(({finished}) => {
        if (!finished || stopped) return;
        p.setValue(0);
        loop = A.loop(timing(data.duration));
        loop.start();
      });
      return () => { stopped = true; first.stop(); if(loop) loop.stop(); p.stopAnimation(); };
    }, [p]);
    const interp = (points, col, scale=1) => p.interpolate({inputRange: points.map(v=>v[0]), outputRange: points.map(v=>v[col]*scale)});
    const opacity = star ? interp(Array.from({length:21},(_,i)=>[i/20,.45+.55*(1-Math.cos(2*Math.PI*i/20))/2]),1) : interp(data.opacity,1);
    const transform = star ? [] : [{translateX:interp(data.path,1,width/100)}, {translateY:interp(data.path,2,height/100)}];
    return h(A.View,{pointerEvents:'none',style:{...RN.StyleSheet.absoluteFillObject,opacity,transform}},data.points.map(([x,y],i)=>h(RN.Text,{key:i,allowFontScaling:false,style:{position:'absolute',left:x*width/100,top:y*height/100,color:'#ffffff',fontSize:data.size,includeFontPadding:false,...(star?{textShadowColor:'#ffffff',textShadowOffset:{width:0,height:0},textShadowRadius:data.size===19?4:6}:{})}},data.g)));
  }
  function Overlay(){
    const [active,setActive]=React.useState(enabled);
    const [reduced,setReduced]=React.useState(false);
    const {width,height}=RN.useWindowDimensions();
    React.useEffect(()=>{
      listeners.add(setActive); setActive(enabled);
      let alive=true;
      RN.AccessibilityInfo?.isReduceMotionEnabled?.().then(v=>{if(alive)setReduced(v);}).catch(()=>{});
      const sub=RN.AccessibilityInfo?.addEventListener?.('reduceMotionChanged',setReduced);
      vd.ui.toasts.showToast('Celestial overlay mounted!');
      return ()=>{alive=false;listeners.delete(setActive);sub?.remove?.();};
    },[]);
    if(!active || reduced)return null;
    return h(RN.View,{pointerEvents:'none',accessible:false,importantForAccessibility:'no-hide-descendants',style:{...RN.StyleSheet.absoluteFillObject,zIndex:999,elevation:999,overflow:'hidden'}},...stars.map((data,i)=>h(Layer,{key:'s'+i,data,width,height,star:true})),...hearts.map((data,i)=>h(Layer,{key:'h'+i,data,width,height,star:false})));
  }
  try {
    const root=vd.metro.findByName('AppContainer',false);
    if(!root || typeof root.default!=='function')throw new Error('Root unavailable');
    unpatch=vd.patcher.after('default',root,(_,result)=>{
      if(!enabled || !React.isValidElement(result))return result;
      return h(React.Fragment,null,result,h(Overlay));
    });
    vd.ui.toasts.showToast('Celestial hearts installed!');
  }catch(e){vd.ui.toasts.showToast('Dreamland: '+String(e.message||e));}
  exports.onUnload=function(){enabled=false;if(unpatch)unpatch();listeners.forEach(fn=>fn(false));listeners.clear();};
  return exports;
})({}, vendetta);
