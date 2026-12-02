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
      const animation = RN.Animated.loop(
        RN.Animated.sequence([
          RN.Animated.delay(index * 350),
          RN.Animated.timing(motion, {
            toValue: 1,
            duration: heart ? 8500 + index * 300
              : shooting ? 1800 : 2200 + index * 170,
            useNativeDriver: true,
            isInteraction: false
          })
        ])
      );

      animation.start();
      return () => animation.stop();
    }, []);

    return h(RN.Animated.Text, {
      style: {
        position: "absolute",
        left: ((index * 37 + 9) % 90) + "%",
        top: heart ? "100%"
          : shooting ? "5%"
          : ((index * 23 + 7) % 90) + "%",
        color: "#FFFFFF",
        fontSize: heart ? 19 : shooting ? 24 : 11,
        textShadowColor: "#FFFFFF",
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 8,
        opacity: motion.interpolate({
          inputRange: [0, 0.25, 0.75, 1],
          outputRange: [0, 0.85, 0.65, 0]
        }),
        transform: [
          {
            translateY: motion.interpolate({
              inputRange: [0, 1],
              outputRange: [
                0,
                heart ? -height : shooting ? 240 : 0
              ]
            })
          },
          {
            translateX: motion.interpolate({
              inputRange: [0, 1],
              outputRange: [
                0,
                shooting ? width * 0.65 : heart ? 25 : 0
              ]
            })
          }
        ]
      }
    }, heart ? "\u2661" : shooting ? "\u2604" : "\u2726");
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
        textShadowOffset: { width: 0, height: 0 },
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
          "Pocket Dreamland V1 loaded! \u2661"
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