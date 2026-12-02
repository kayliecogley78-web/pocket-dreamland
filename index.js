(() => {
  const plugin = {
    onLoad() {
      vendetta.ui.toasts.showToast("Pocket Dreamland loaded!");
    },
    onUnload() {}
  };
  return { ...plugin, default: plugin };
})()
