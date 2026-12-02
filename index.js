
({
  onLoad() {
    vendetta.ui.toasts.showToast(
      "Pocket Dreamland is working!"
    );
  },

  onUnload() {
    vendetta.ui.toasts.showToast(
      "Pocket Dreamland disabled"
    );
  }
})
