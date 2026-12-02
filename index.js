(() => {
  const { React, ReactNative: RN } = vendetta.metro.common;
  const h = React.createElement;
  let unpatch;
  let active = false;
  const listeners = new Set();

  function useMotion(duration, delay, pause) {
    const motion = React.useRef(
      new RN.Animated.Value(0)
    ).current;

    React.useEffect(() => {
      let stopped = false;
      let timer;
      let animation;

      function play() {
        if (stopped) return;

        motion.setValue(0);

        animation = RN.Animated.timing(motion, {
          toValue: 1,
          duration,
          easing: RN.Easing.linear,
          useNativeDriver: true,
          isInteraction: false
        });

        animation.start(({ finished }) => {
          if (finished && !stopped) {
            timer = setTimeout(play, pause);
          }
        });
      }

      timer = setTimeout(play, delay);

      return () => {
        stopped = true;
        clearTimeout(timer);
        if (animation) animation.stop();
      };
    }, [duration, delay, pause]);

    return motion;
  }

  function Particle({ index, type }) {
    const heart = type === "heart";
    const { height } = RN.useWindowDimensions();

    const motion = useMotion(
      heart
        ? 7500 + index * 250
        : 1800 + index * 150,
      index * 300,
      100
    );

    return h(RN.Animated.Text, {
      style: {
        position: "absolute",
        left: ((index * 37 + 9) % 90) + "%",
        top: heart
          ? "100%"
          : ((index * 23 + 7) % 90) + "%",
        color: "#FFFFFF",
        fontSize: heart ? 19 : 11,
        textShadowColor: "#FFFFFF",
        textShadowOffset: {
          width: 0,
          height: 0
        },
        textShadowRadius: 8,
        opacity: motion.interpolate({
          inputRange: [0, 0.15, 0.8, 1],
          outputRange: [0, 1, 0.85, 0]
        }),
        transform: [
          {
            translateY: motion.interpolate({
              inputRange: [0, 1],
              outputRange: [
                0,
                heart ? -height - 40 : 0
              ]
            })
          },
          {
            translateX: motion.interpolate({
              inputRange: [0, 1],
              outputRange: [
                0,
                heart ? 15 : 0
              ]
            })
          }
        ]
      }
    }, heart ? "\u2661" : "\u2726");
  }

  function MagicalShootingStar({ index }) {
    const { width, height } =
      RN.useWindowDimensions();

    const motion = useMotion(
      2300,
      1000 + index * 3500,
      5000 + index * 1000
    );

    const trail = [];

    for (let i = 1; i <= 24; i++) {
      trail.push(h(RN.View, {
        key: "trail-" + i,
        style: {
          position: "absolute",
          left: -i * 4,
          top: -i * 2.4,
          width: 5,
          height: Math.max(1, 3 - i * 0.08),
          borderRadius: 3,
          backgroundColor: "#FFFFFF",
          opacity: 1 - i / 25,
          transform: [
            { rotate: "31deg" }
          ]
        }
      }));
    }

    for (let i = 0; i < 12; i++) {
      trail.push(h(RN.Animated.Text, {
        key: "dust-" + i,
        style: {
          position: "absolute",
          left: -12 - i * 8,
          top: -8 - i * 4.8
            + (i % 2 === 0 ? 9 : -12),
          fontSize: 5 + (i % 4) * 2,
          color: "#FFFFFF",
          textShadowColor: "#FFFFFF",
          textShadowOffset: {
            width: 0,
            height: 0
          },
          textShadowRadius: 7,
          opacity: motion.interpolate({
            inputRange: [0, 0.25, 0.6, 1],
            outputRange: [
              0,
              i % 2 === 0 ? 1 : 0.3,
              i % 2 === 0 ? 0.3 : 1,
              0
            ]
          }),
          transform: [{
            translateY: motion.interpolate({
              inputRange: [0, 1],
              outputRange: [
                0,
                i % 2 === 0 ? 12 : -12
              ]
            })
          }]
        }
      }, i % 2 === 0
        ? "\u2726"
        : "\u2727"
      ));
    }

    trail.push(h(RN.Text, {
      key: "star-head",
      style: {
        position: "absolute",
        left: -12,
        top: -15,
        fontSize: 26,
        color: "#FFFFFF",
        textShadowColor: "#FFFFFF",
        textShadowOffset: {
          width: 0,
          height: 0
        },
        textShadowRadius: 15
      }
    }, "\u2726"));

    return h(RN.Animated.View, {
      pointerEvents: "none",
      style: {
        position: "absolute",
        left: 20,
        top: height * (index === 0 ? 0.12 : 0.3),
        width: 30,
        height: 30,
        overflow: "visible",
        opacity: motion.interpolate({
          inputRange: [0, 0.12, 0.8, 1],
          outputRange: [0, 1, 1, 0]
        }),
        transform: [
          {
            translateX: motion.interpolate({
              inputRange: [0, 1],
              outputRange: [0, width * 0.8]
            })
          },
          {
            translateY: motion.interpolate({
              inputRange: [0, 1],
              outputRange: [0, width * 0.48]
            })
          }
        ]
      }
    }, trail);
  }

  function DreamlandOverlay() {
    const [visible, setVisible] =
      React.useState(active);

    React.useEffect(() => {
      listeners.add(setVisible);
      setVisible(active);

      return () => listeners.delete(setVisible);
    }, []);

    if (!visible) return null;

    const decorations = [];

    for (let i = 0; i < 12; i++) {
      decorations.push(h(Particle, {
        key: "heart-" + i,
        index: i,
        type: "heart"
      }));
    }

    for (let i = 0; i < 18; i++) {
      decorations.push(h(Particle, {
        key: "star-" + i,
        index: i,
        type: "star"
      }));
    }

    for (let i = 0; i < 2; i++) {
      decorations.push(h(MagicalShootingStar, {
        key: "magical-star-" + i,
        index: i
      }));
    }

    decorations.push(h(RN.Text, {
      key: "moon",
      style: {
        position: "absolute",
        top: 85,
        right: 20,
        color: "#FFFFFF",
        fontSize: 38,
        textShadowColor: "#FFFFFF",
        textShadowOffset: {
          width: 0,
          height: 0
        },
        textShadowRadius: 15
      }
    }, "\u263E"));

    return h(RN.View, {
      pointerEvents: "none",
      style: {
        ...RN.StyleSheet.absoluteFillObject,
        zIndex: 99999,
        elevation: 99
      }
    }, decorations);
  }

  return {
    onLoad() {
      try {
        const root = vendetta.metro.findByName(
          "AppContainer", false
        );

        if (!root ||
            typeof root.default !== "function") {
          vendetta.ui.toasts.showToast(
            "Dreamland target missing"
          );
          return;
        }

        active = true;

        unpatch = vendetta.patcher.after(
          "default",
          root,
          (_, result) => {
            return h(RN.View, {
              style: { flex: 1 }
            },
              result,
              h(DreamlandOverlay)
            );
          }
        );

        vendetta.ui.toasts.showToast(
          "Pocket Dreamland V1.2 loaded! \u2661"
        );
      } catch (error) {
        active = false;
        vendetta.ui.toasts.showToast(
          String(error)
        );
      }
    },

    onUnload() {
      active = false;
      listeners.forEach(fn => fn(false));
      if (unpatch) unpatch();
    }
  };
})()