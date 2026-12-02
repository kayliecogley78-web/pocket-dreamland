(() => {
  const { React, ReactNative: RN } = vendetta.metro.common;
  const h = React.createElement;
  let unpatch;
  let enabled = false;
  const listeners = new Set();

  function Particle({ index, heart }) {
    const motion = React.useRef(
      new RN.Animated.Value(0)
    ).current;

    React.useEffect(() => {
      const animation = RN.Animated.loop(
        RN.Animated.timing(motion, {
          toValue: 1,
          duration: heart
            ? 7000 + index * 350
            : 2000 + index * 180,
          useNativeDriver: true
        })
      );

      animation.start();
      return () => animation.stop();
    }, []);

    return h(RN.Animated.Text, {
      style: {
        position: "absolute",
        left: ((index * 37 + 9) % 93) + "%",
        top: heart
          ? "100%"
          : ((index * 23 + 7) % 90) + "%",
        color: "#FFFFFF",
        fontSize: heart ? 17 : 12,
        textShadowColor: "#FFFFFF",
        textShadowRadius: 8,
        opacity: motion.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [0, 0.85, 0]
        }),
        transform: [{
          translateY: heart
            ? motion.interpolate({
                inputRange: [0, 1],
                outputRange: [
                  0,
                  -RN.Dimensions.get("window").height
                ]
              })
            : 0
        }]
      }
    }, heart ? "\u2661" : "\u2726");
  }

  function DreamlandOverlay() {
    const [visible, setVisible] =
      React.useState(enabled);

    React.useEffect(() => {
      listeners.add(setVisible);
      setVisible(enabled);
      return () => listeners.delete(setVisible);
    }, []);

    if (!visible) return null;

    const decorations = [];

    for (let i = 0; i < 12; i++) {
      decorations.push(
        h(Particle, {
          key: "heart-" + i,
          index: i,
          heart: true
        })
      );
    }

    for (let i = 0; i < 18; i++) {
      decorations.push(
        h(Particle, {
          key: "star-" + i,
          index: i,
          heart: false
        })
      );
    }

    decorations.push(
      h(RN.Text, {
        key: "moon",
        style: {
          position: "absolute",
          top: 85,
          right: 20,
          fontSize: 38,
          color: "#FFFFFF",
          textShadowColor: "#FFFFFF",
          textShadowRadius: 15
        }
      }, "\u263E")
    );

    return h(RN.View, {
      pointerEvents: "none",
      style: {
        ...RN.StyleSheet.absoluteFillObject,
        zIndex: 9999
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
            typeof root.default !== "function" ||
            root.default.prototype?.render) {
          vendetta.ui.toasts.showToast(
            "Dreamland: overlay target unavailable"
          );
          return;
        }

        enabled = true;

        unpatch = vendetta.patcher.after(
          "default",
          root,
          (_, result) => {
            if (!result) return result;

            return h(React.Fragment, null,
              result,
              h(DreamlandOverlay, {
                key: "pocket-dreamland"
              })
            );
          }
        );

        vendetta.ui.toasts.showToast(
          "Celestial Dreamland ready! \u2661"
        );
      } catch (error) {
        enabled = false;
        vendetta.ui.toasts.showToast(
          "Dreamland: " + error.message
        );
      }
    },

    onUnload() {
      enabled = false;
      listeners.forEach(fn => fn(false));
      if (unpatch) unpatch();
    }
  };
})()