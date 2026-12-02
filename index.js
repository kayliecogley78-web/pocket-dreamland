(() => {
  const { React, ReactNative: RN } = vendetta.metro.common;
  const h = React.createElement;
  let unpatch;
  let rendered = false;

  function TestOverlay() {
    React.useEffect(() => {
      vendetta.ui.toasts.showToast(
        "Dreamland overlay mounted!"
      );
    }, []);

    return h(RN.View, {
      pointerEvents: "none",
      style: {
        ...RN.StyleSheet.absoluteFillObject,
        justifyContent: "center",
        alignItems: "center",
        zIndex: 99999,
        elevation: 99
      }
    }, h(RN.Text, {
      style: {
        color: "#FFFFFF",
        fontSize: 80,
        textShadowColor: "#FFFFFF",
        textShadowRadius: 15
      }
    }, "\u2661"));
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

        unpatch = vendetta.patcher.after(
          "default", root, (_, result) => {
            if (!rendered) {
              rendered = true;
              vendetta.logger.log(
                "Dreamland render detected"
              );
            }

            return h(RN.View, {
              style: { flex: 1 }
            },
              result,
              h(TestOverlay)
            );
          }
        );

        vendetta.ui.toasts.showToast(
          "Dreamland diagnostic active"
        );
      } catch (error) {
        vendetta.ui.toasts.showToast(
          String(error)
        );
      }
    },

    onUnload() {
      if (unpatch) unpatch();
    }
  };
})()