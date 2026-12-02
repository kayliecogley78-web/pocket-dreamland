(() => {
  const { React, ReactNative: RN } = vendetta.metro.common;
  const h = React.createElement;
  let unpatch;
  let active = false;
  const listeners = new Set();

  function Particle({ index, type }) {
    const motion = React.useRef(
      new RN.Animated.Value(0)
    ).current;

    const heart = type === "heart";
    const shooting = type === "shooting";
    const { width, height } = RN.useWindowDimensions();

    React.useEffect(() => {
      let stopped = false;
      let timer;
      let animation;

      function play() {
        if (stopped) return;

        motion.setValue(0);

        animation = RN.Animated.timing(motion, {
          toValue: 1,
          duration: heart
            ? 7500 + index * 250
            : shooting
              ? 1600
              : 1800 + index * 150,
          easing: RN.Easing.linear,
          useNativeDriver: true,
          isInteraction: false
        });

        animation.start(({ finished }) => {
          if (finished && !stopped) {
            timer = setTimeout(
              play,
              shooting ? 3500 : 100
            );
          }
        });
      }

      timer = setTimeout(
        play,
        shooting ? 1000 : index * 300
      );

      return () => {
        stopped = true;
        clearTimeout(timer);
        if (animation) animation.stop();
      };
    }, []);

    return h(RN.Animated.Text, {
      style: {
        position: "absolute",
        left: shooting
          ? 10
          : ((index * 37 + 9) % 90) + "%",
        top: heart
          ? "100%"
          : shooting
            ? "8%"
            : ((index * 23 + 7) % 90) + "%",
        color: "#FFFFFF",
        fontSize: heart ? 19 : shooting ? 26 : 11,
        textShadowColor: "#FFFFFF",
        textShadowOffset: {
          width: 0,
          height: 0
        },
        textShadowRadius: shooting ? 12 : 8,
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
                heart
                  ? -height - 40
                  : shooting
                    ? height * 0.35
                    : 0
              ]
            })
          },
          {
            translateX: motion.interpolate({
              inputRange: [0, 1],
              outputRange: [
                0,
                shooting
                  ? width * 0.7
                  : heart
                    ? 15
                    : 0
              ]
            })
          }
        ]
      }
    }, heart
      ? "\u2661"
      : shooting
        ? "\u2604\uFE0E"
        : "\u2726"
    );
  }

  function DreamlandOverlay() {
    const [visible, setVisible] = React.useState(active);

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

    decorations.push(h(Particle, {
      key: "shooting",
      index: 16,
      type: "shooting"
    }));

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

        if (!root || typeof root.default !== "function") {
          vendetta.ui.toasts.showToast(
            "Dreamland target missing"
          );
          return;
        }

        active = true;

        unpatch = vendetta.patcher.after(
          "default", root, (_, result) => {
            return h(RN.View, {
              style: { flex: 1 }
            },
              result,
              h(DreamlandOverlay)
            );
          }
        );

        vendetta.ui.toasts.showToast(
          "Pocket Dreamland V1.1 loaded! \u2661"
        );
      } catch (error) {
        active = false;
        vendetta.ui.toasts.showToast(String(error));
      }
    },

    onUnload() {
      active = false;
      listeners.forEach(fn => fn(false));
      if (unpatch) unpatch();
    }
  };
})()