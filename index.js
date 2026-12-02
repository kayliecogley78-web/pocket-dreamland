({
  onLoad: function () {
    const common = vendetta.metro.common;
    const ready = !!(
      common.React &&
      common.ReactNative &&
      common.ReactNative.Animated &&
      vendetta.patcher.after
    );

    vendetta.ui.toasts.showToast(
      ready
        ? "Dreamland animation API ready! \u2661"
        : "Dreamland animation API unavailable"
    );
  },
  onUnload: function () {}
})