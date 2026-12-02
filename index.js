
(() => {
  const { React, ReactNative: RN } =
    vendetta.metro.common;

  const h = React.createElement;
  const toast = vendetta.ui.toasts.showToast;

  let unpatch;
  let active = false;
  let renderReported = false;

  function TestOverlay() {
    React.useEffect(() => {
      toast("Dreamland: Overlay mounted!");
    }, []);

    if (!active) return null;

    return h(RN.View, {
      pointerEvents: "none",
      onLayout: event => {
        const { width, height } =
          event.nativeEvent.layout;

        toast(
          "Dreamland size: " +
          width + " x " + height
        );
      },
      style: {
        ...RN.StyleSheet.absoluteFillObject,
        zIndex: 99999,
        elevation: 99,
        alignItems: "center",
        justifyContent: "center"
      }
    },
      h(RN.Text, {
        style: {
          color: "#FF69B4",
          fontSize: 100,
          textShadowColor: "#FF69B4",
          textShadowOffset: {
            width: 0,
            height: 0
          },
          textShadowRadius: 20
        }
      }, "\u2661")
    );
  }

  return {
    onLoad() {
      try {
        active = true;
        renderReported = false;

        const root = vendetta.metro.findByName(
          "AppContainer", false
        );

        if (!root ||
            typeof root.default !== "function") {
          toast("Dreamland: Target missing");
          return;
        }

        unpatch = vendetta.patcher.after(
          "default",
          root,
          (_, result) => {
            if (!renderReported) {
              renderReported = true;
              setTimeout(() => {
                toast("Dreamland: Root rendered!");
              }, 1000);
            }

            if (!active) return result;

            return h(RN.View, {
              style: {
                flex: 1,
                position: "relative"
              }
            },
              result,
              h(TestOverlay)
            );
          }
        );

        toast("Dreamland V1.4: Patch installed");

      } catch (error) {
        toast("Dreamland error: " + String(error));
      }
    },

    onUnload() {
      active = false;
      if (unpatch) unpatch();
    }
  };
})()
